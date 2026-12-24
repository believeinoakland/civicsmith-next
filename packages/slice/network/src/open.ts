// Opening the weeks that relate to a published edition: which editions there are, which lines each one's text names,
// and the openings' texts.
import type { Id, Instant, Sha256Hex, TeamSlug } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { EditionRef, PublishedPosition } from "@civicsmith/slice-public-docket";
import { editionsNaming, type Move, movesAfter } from "@civicsmith/slice-publication";
import {
  OPENING_BYTES,
  OPENING_LINES,
  type Opening,
  SEAL_FORMAT,
  type SealWeek,
  weekOf,
  writeOpening,
} from "@civicsmith/slice-seal-format";
import type { WorkCounted } from "../contract.ts";
import { toBase64, toHex, utf8 } from "./bytes.ts";
import { keepPosition, positionOf } from "./feeds.ts";
import type { Budget } from "./gather.ts";
import { add, bytes, change, type Kernel, text, whole } from "./kernel.ts";
import { EDITIONS, LINES, OPENINGS, PROJECTS, STAMPS, WEEKS } from "./tables.ts";

const PAGE = 200;
const PUBLISHED = "published";

type Published = Extract<Move, { readonly happened: "published" }>;
const isPublished = (move: Move): move is Published => move.happened === "published";

/** Takes up the editions published since the last look. */
function takeEditions(kernel: Kernel): boolean {
  let did = false;
  for (;;) {
    const from = positionOf(kernel, PUBLISHED) as PublishedPosition | null;
    const { items, next } = movesAfter(kernel.start.publication, from, PAGE);
    if (items.length === 0 || next === null) return did;
    kernel.write((tx) => {
      for (const move of items.filter(isPublished))
        change(
          tx,
          sql`INSERT OR IGNORE INTO ${EDITIONS} (case_id, edition, project, week, published_at, through) VALUES (${move.case}, ${move.edition}, ${move.project}, ${weekOf(move.at)}, ${move.at}, '')`,
        );
      keepPosition(tx, PUBLISHED, next);
    });
    did = true;
  }
}

/** Whether the edition's signed text names the record where no court order now withholds that. */
// canon:eehfxf — A reference to evidence not yet published is held privately, and becomes a link once that evidence is published
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function names(kernel: Kernel, ref: EditionRef, record: Id<string>): boolean {
  let after: PublishedPosition | null = null;
  do {
    const { items, next } = editionsNaming(kernel.start.publication, { id: record }, after, PAGE);
    if (items.some((one) => one.at.case === ref.case && one.at.edition === ref.edition && one.withheld === null))
      return true;
    after = next;
  } while (after !== null);
  return false;
}

const besideOf = (blob: Uint8Array): readonly Sha256Hex[] =>
  Array.from(
    { length: blob.length / 32 },
    (_, level) => toHex(blob.subarray(level * 32, level * 32 + 32)) as Sha256Hex,
  );

type Line = Opening["work"][number];

/** The texts of the openings those lines take, each within what an opening holds. */
function textsOf(base: Omit<Opening, "part" | "parts" | "work">, lines: readonly Line[]): readonly string[] {
  for (let most: number = OPENING_LINES; most >= 1; most = Math.floor(most / 2)) {
    const parts = Math.ceil(lines.length / most);
    const texts = Array.from({ length: parts }, (_, n) =>
      writeOpening({
        ...base,
        part: n + 1,
        parts,
        work: lines.slice(n * most, (n + 1) * most) as unknown as Opening["work"],
      }),
    );
    if (texts.every((one) => utf8(one).length <= OPENING_BYTES)) return texts;
  }
  throw new Error("network: one line is longer than an opening holds");
}

/** Whether the week was opened for the edition already, as in a copy made from an export. */
const isOpened = (kernel: Kernel, ref: EditionRef, week: SealWeek): boolean =>
  kernel.one(
    sql`SELECT 1 FROM ${OPENINGS} WHERE case_id = ${ref.case} AND edition = ${ref.edition} AND week = ${week} LIMIT 1`,
  ) !== null;

/** Opens one timestamped week for an edition, in one commit with the mark that it was looked at. */
// canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
function openWeek(kernel: Kernel, ref: EditionRef, project: Id<string>, week: SealWeek, lines: readonly Line[]): void {
  const row = kernel.one(
    sql`SELECT p.root AS project_root, p.salt, p.place, p.beside, w.team, w.root, s.service, s.states, s.token FROM ${PROJECTS} p JOIN ${WEEKS} w ON w.week = p.week JOIN ${STAMPS} s ON s.week = p.week WHERE p.project = ${project} AND p.week = ${week}`,
  );
  if (row === null) throw new Error("network: a week to open is not sealed and timestamped");
  const texts =
    lines.length === 0
      ? []
      : textsOf(
          {
            format: SEAL_FORMAT,
            case: ref.case,
            edition: ref.edition,
            team: text(row, "team") as TeamSlug,
            week,
            project: {
              project,
              root: text(row, "project_root") as Sha256Hex,
              salt: text(row, "salt"),
              place: { at: whole(row, "place"), beside: besideOf(bytes(row, "beside")) },
            },
            root: text(row, "root") as Sha256Hex,
            timestamp: {
              service: text(row, "service"),
              states: text(row, "states") as Instant,
              token: toBase64(bytes(row, "token")),
            },
          },
          lines,
        );
  kernel.write((tx) => {
    const at = kernel.now();
    for (const [n, its] of texts.entries())
      add(tx, OPENINGS, {
        case_id: ref.case,
        edition: ref.edition,
        week,
        part: n + 1,
        at,
        bytes: utf8(its).length,
        text: its,
      });
    change(tx, sql`UPDATE ${EDITIONS} SET through = ${week} WHERE case_id = ${ref.case} AND edition = ${ref.edition}`);
  });
}

/** A project's sealed lines of a week whose record is named, by their places. What stands beside a line is read only
 *  for one that is opened. */
function linesNamed(
  kernel: Kernel,
  project: Id<string>,
  week: SealWeek,
  isNamed: (record: string) => boolean,
): readonly Line[] {
  return kernel
    .rows(sql`SELECT record, kind FROM ${LINES} WHERE week = ${week} AND project = ${project} ORDER BY place`)
    .filter((row) => isNamed(text(row, "record")))
    .map((row): Line => {
      const [record, as] = [text(row, "record") as Id<string>, text(row, "kind") as WorkCounted];
      const kept = kernel.one(
        sql`SELECT salt, place, beside FROM ${LINES} WHERE week = ${week} AND project = ${project} AND record = ${record} AND kind = ${as}`,
      );
      if (kept === null) throw new Error("network: a line went while it was opened");
      const place = { at: whole(kept, "place"), beside: besideOf(bytes(kept, "beside")) };
      return { record, as, salt: text(kept, "salt"), place };
    });
}

/** Opens every timestamped week for every edition it relates to, and returns whether it did anything. */
export function openEditions(kernel: Kernel, budget: Budget): boolean {
  let did = takeEditions(kernel);
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  for (const edition of kernel.rows(sql`SELECT * FROM ${EDITIONS} ORDER BY published_at, case_id, edition`)) {
    const ref: EditionRef = { case: text(edition, "case_id") as Id<"CASE">, edition: whole(edition, "edition") };
    const project = text(edition, "project") as Id<string>;
    // A record is asked after once for an edition, in however many weeks it was worked on.
    const named = new Map<string, boolean>();
    for (const row of kernel.rows(
      sql`SELECT p.week FROM ${PROJECTS} p JOIN ${STAMPS} s ON s.week = p.week WHERE p.project = ${project} AND p.week > ${text(edition, "through")} AND p.week <= ${text(edition, "week")} ORDER BY p.week`,
    )) {
      if (budget.left <= 0) return true;
      const week = text(row, "week") as SealWeek;
      const isNamed = (record: string): boolean => {
        const known = named.get(record);
        if (known !== undefined) return known;
        budget.left--;
        const found = names(kernel, ref, record as Id<string>);
        named.set(record, found);
        return found;
      };
      const lines = isOpened(kernel, ref, week) ? [] : linesNamed(kernel, project, week, isNamed);
      openWeek(kernel, ref, project, week, lines);
      did = true;
    }
  }
  forgetDone(kernel);
  return did;
}

/** Drops the editions no week can be opened for any more: each up to the one it was published in is closed, and has
 *  its timestamp or no seal. */
function forgetDone(kernel: Kernel): void {
  const closed = kernel.closed();
  if (closed === null) return;
  const done = kernel.rows(
    sql`SELECT case_id, edition FROM ${EDITIONS} e WHERE e.week <= ${closed} AND NOT EXISTS (SELECT 1 FROM ${WEEKS} w WHERE w.week <= e.week AND NOT EXISTS (SELECT 1 FROM ${STAMPS} s WHERE s.week = w.week))`,
  );
  if (done.length > 0)
    kernel.write((tx) => {
      for (const row of done)
        change(
          tx,
          sql`DELETE FROM ${EDITIONS} WHERE case_id = ${text(row, "case_id")} AND edition = ${whole(row, "edition")}`,
        );
    });
}

/** When the openings want the alarm: at once for an edition with a timestamped week not yet opened for it, or when a
 *  failure is tried again. One that waits for its week to be sealed or timestamped wants nothing of its own. */
export function openWake(kernel: Kernel): Instant | null {
  const since = editionWaiting(kernel);
  return since === null ? null : (kernel.wait("opening")?.until ?? since);
}

function editionWaiting(kernel: Kernel): Instant | null {
  const kept = kernel.one(
    sql`SELECT e.published_at FROM ${EDITIONS} e WHERE EXISTS (SELECT 1 FROM ${PROJECTS} p JOIN ${STAMPS} s ON s.week = p.week WHERE p.project = e.project AND p.week > e.through AND p.week <= e.week) ORDER BY e.published_at LIMIT 1`,
  );
  if (kept !== null) return text(kept, "published_at") as Instant;
  let after = positionOf(kernel, PUBLISHED) as PublishedPosition | null;
  for (;;) {
    const { items, next } = movesAfter(kernel.start.publication, after, PAGE);
    const waiting = items
      .filter(isPublished)
      .find(
        ({ project, at }) =>
          kernel.one(
            sql`SELECT 1 FROM ${PROJECTS} p JOIN ${STAMPS} s ON s.week = p.week WHERE p.project = ${project} AND p.week <= ${weekOf(at)} LIMIT 1`,
          ) !== null,
      );
    if (waiting !== undefined) return waiting.at;
    if (items.length === 0) return null;
    after = next;
  }
}
