// The pages of a complete copy's parts, as they are taken, and how far they are. `intake/source-parts` makes the parts,
// and settles whether a making stands the first time it is asked after all its pages were given out. So it is asked for
// a making only while no page of one is kept here, and then as the copy is completed; and never within a transaction,
// since each of its functions opens its own, but for `lockedOwners`, which only tells who is registered.
import { type PartsMade, partPage, partsMade } from "@civicsmith/intake-source-parts";
import { type Instant, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  ExportEnded,
  ExportId,
  ExportUnknown,
  SourcePageEntry,
  SourcePageUnknown,
  SourcePartsProgress,
} from "../contract.ts";
import { type Asking, askingOf, movesOf } from "./asking.ts";
import { toBase64 } from "./base64.ts";
import { accept, refuse } from "./outcome.ts";
import { dropManifest, openRun, type Run } from "./run.ts";
import { type ExportState, type Query, reached } from "./state.ts";
import { RUNS, SOURCE_PAGES } from "./tables.ts";
import { tally } from "./take.ts";

/** The making of the parts whose pages are taken, or `null` before the first page of one. */
export function madeKept(query: Query, id: ExportId): PartsMade | null {
  const [row] = query(sql`SELECT sources FROM ${RUNS} WHERE export = ${id}`);
  return typeof row?.sources === "string" ? (JSON.parse(row.sources) as PartsMade) : null;
}

const pagesKept = (query: Query, id: ExportId): number => {
  const [row] = query(sql`SELECT count(*) AS held FROM ${SOURCE_PAGES} WHERE export = ${id}`);
  return Number(row?.held);
};

/** Whether every page of the making's parts was taken. */
export const isEveryPageKept = (query: Query, id: ExportId, { pages, locks }: PartsMade): boolean =>
  pagesKept(query, id) === pages * locks.length;

/** Every page taken, as the manifest lists it: in the order of the parts and then of the pages. */
export function* sourceEntriesOf(query: Query, id: ExportId, atOnce: number): Generator<SourcePageEntry> {
  for (let after = [-1, -1]; ; ) {
    const rows = query(
      sql`SELECT part, page, size, fingerprint FROM ${SOURCE_PAGES} WHERE export = ${id} AND (part, page) > (${after[0] ?? -1}, ${after[1] ?? -1}) ORDER BY part, page LIMIT ${atOnce}`,
    );
    for (const { part, page, size, fingerprint } of rows)
      yield {
        entry: "source_page",
        part: Number(part),
        page: Number(page),
        size: Number(size),
        fingerprint: fingerprint as Sha256Hex,
      };
    const last = rows.at(-1);
    if (last === undefined || rows.length < atOnce) return;
    after = [Number(last.part), Number(last.page)];
  }
}

/** Forgets the making that was taken, with its pages and the manifest that lists them, so that the next is taken. */
export function forgetMaking(query: Query, run: Run): void {
  dropManifest(query, run);
  query(sql`DELETE FROM ${SOURCE_PAGES} WHERE export = ${run.export}`);
  query(sql`UPDATE ${RUNS} SET sources = NULL WHERE export = ${run.export}`);
}

type PageArgs = {
  readonly export: string;
  readonly making: number;
  readonly part: number;
  readonly page: number;
};

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export function takeSourcePageRun(
  state: ExportState,
  ctx: CallContext,
  { export: named, making, part, page }: PageArgs,
): Outcome<{ readonly page: SourcePageEntry; readonly body: string }, ExportUnknown | ExportEnded | SourcePageUnknown> {
  const opened = openRun(state, state.query, named);
  if (!opened.ok) return opened;
  const { export: id } = opened.value;
  const asking = askingOf(state, state.query, id);
  if (asking === null) return refuse("source_page_unknown");
  const { take } = movesOf(asking);
  if (take !== "begun") return refuse(take);
  const { sourceParts } = state.start;
  const kept = madeKept(state.query, id);
  const made = kept ?? partsMade(sourceParts, id);
  if (made?.making !== making) return refuse("source_page_unknown");
  const given = partPage(sourceParts, id, making, part, page);
  if (!given.ok) return refuse("source_page_unknown");
  const bytes = given.value;
  const entry: SourcePageEntry = {
    entry: "source_page",
    part,
    page,
    size: bytes.length,
    fingerprint: sha256(bytes),
  };
  // Nothing is awaited since the page was given out, so that it is kept with the making it is of or not given at all.
  return state.write(ctx, (_tx, query) => {
    if (kept === null) query(sql`UPDATE ${RUNS} SET sources = ${JSON.stringify(made)} WHERE export = ${id}`);
    query(
      sql`INSERT INTO ${SOURCE_PAGES} (export, part, page, size, fingerprint) VALUES (${id}, ${part}, ${page}, ${entry.size}, ${entry.fingerprint}) ON CONFLICT DO NOTHING`,
    );
    tally(state, query, id, { sourcePages: pagesKept(query, id) });
    return accept({ page: entry, body: toBase64(bytes) });
  });
}

/** How far the parts of a complete copy are. */
// canon:m3nb22 — A count is a disclosure
export function sourcesOf(state: ExportState, id: ExportId, asking: Asking): SourcePartsProgress {
  const { until } = asking.signed;
  if (asking.stands === "completed") return { until, stands: "completed" };
  const made = madeKept(state.query, id) ?? partsMade(state.start.sourceParts, id);
  if (made === null) return { until, stands: hasPassed(state, until) ? "making" : "choosing" };
  const { making, pages, locks } = made;
  return { until, stands: "made", making, parts: locks.length, pages, taken: pagesKept(state.query, id) };
}

const hasPassed = (state: ExportState, until: Instant): boolean => reached(state.now(), until);
