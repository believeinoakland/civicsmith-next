// What members are told: that a reading they asked for ended, or a first one that took long or stopped short; and that
// an engine measures worse than what was read by it says. Each is worked out as it is read, under the caller's sight.
import { arrivalsOf } from "@civicsmith/intake-capture";
import { heldDocuments } from "@civicsmith/intake-review";
import { textsHeld } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { declareItemKind, type ItemProducerSpec } from "@civicsmith/kernel-notice";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, readAgain } from "./declare.ts";
import { type FoundWorse, foundWorse, restingOn } from "./drift.ts";
import { orderAfter, positionAt } from "./positions.ts";
import { standingOf } from "./standing.ts";
import type { State } from "./state.ts";
import { TOLD } from "./tables.ts";
import { accept, must, refuse } from "./values.ts";

const base = { owner: PACKAGE_NAME, aboutBody: false, machineWork: false } as const;
// The catalog ids are never given to another kind: what members did with items is kept under them.
const ENDED = must(
  declareItemKind<C.ReadingItemCode>({
    ...base,
    name: "reading_ended",
    id: "acquisition-1",
    says: [
      "read_whole",
      "read_in_part",
      "holds_no_text",
      "not_read",
      "pictures_unread",
      "asked",
      "took_long",
      "stopped_short",
    ],
    class: "noticed",
    // It is told to one member alone.
    setAside: false,
  }),
  "the kind of item for a reading that ended",
);
const WORSE = must(
  declareItemKind<C.CalibrationItemCode>({
    ...base,
    name: "engine_worse",
    id: "acquisition-2",
    says: ["engine_measures_worse", "by_measurement"],
    class: "to_do",
    resolves: "general_resolve",
  }),
  "the kind of item for an engine that measures worse",
);
export const ACQUISITION_ITEMS: typeof C.ACQUISITION_ITEMS = Object.freeze([ENDED, WORSE] as const);

type Read = Awaited<ReturnType<ItemProducerSpec["read"]>>;
type Items = Extract<Read, { readonly ok: true }>["value"]["items"];
const BATCH = 200;

// ---- a reading that ended ----

/** Who is told of a reading: whoever asked; or whoever brought the document in. */
function toldTo(state: State, { document, member }: Row): Actor | null {
  if (member !== null) return String(member) as Actor;
  return arrivalsOf(state.given.capturing, String(document) as Id<string>).find(({ by }) => by !== null)?.by ?? null;
}
/** What is said first: how the document stands now; or, where that is told of no document out of use or being read
 *  anew, that what was asked for stopped short, `null` for one that ended well. */
function saysOf(text: C.TextState, isShort: boolean): C.ReadingItemCode | null {
  if (text.text === "not_read") return "not_read";
  if (text.text !== "read") return isShort ? "stopped_short" : null;
  if (text.complete === "whole") return "read_whole";
  if (text.complete === "none") return "holds_no_text";
  return text.onlyPictures ? "pictures_unread" : "read_in_part";
}
/** An item for each reading of a page of rows that this member is told of, by its row. */
function endedItems(
  state: State,
  ctx: CallContext,
  rows: readonly Row[],
): readonly (readonly [number, Items[number]])[] {
  const own = rows.filter((row) => toldTo(state, row) === ctx.caller);
  const documents = own.map(({ document }) => String(document) as Id<string>);
  const files = heldDocuments(state.given.reviewing, ctx, documents);
  const standing = standingOf(state, ctx, documents);
  return own.flatMap((row, n) => {
    const [file, stands] = [files[n] ?? null, standing[n] ?? null];
    if (file === null || stands === null) return [];
    const isShort = Number(row.short) === 1;
    const code = saysOf(stands.state, isShort);
    if (code === null) return [];
    const why = isShort ? "stopped_short" : row.member === null ? "took_long" : "asked";
    const { text } = stands.state;
    const pictures = stands.state.text === "read" && stands.state.picturesUnread;
    const document = { kind: "document", id: file.document } as const;
    const item = {
      kind: ENDED,
      key: `${file.document} ${row.at} ${row.n}`,
      subject: { ...document, title: file.name },
      instances: [],
      case: null,
      summary: { code, values: text === "read" ? { pictures } : {} },
      detail: { code: why, values: {} },
      basis: { rests: [document], derivation: null },
      door: null,
      options: [],
      raised: { at: String(row.at) as Instant },
      deadline: null,
      addressed: [{ to: "member", member: ctx.caller }],
    } as const;
    return [[Number(row.n), item as Items[number]] as const];
  });
}
/** The newest first. */
// canon:gfggbf — A reading promises no finishing time: it shows its progress, an estimate marked "about", and a notice when it finishes or stops
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const endedProducer = (state: State): ItemProducerSpec => ({
  name: "readings_ended",
  raises: [ENDED],
  async read(ctx, after, limit): Promise<Read> {
    const from = orderAfter(state, "readings ended", after, Number.MAX_SAFE_INTEGER);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    if (ctx.class !== "interface") return accept({ items: [], next: null });
    const found: (readonly [number, Items[number]])[] = [];
    for (let before = from.value; found.length <= limit; ) {
      const rows = state.rows(
        sql`SELECT * FROM ${TOLD} WHERE n < ${before} AND (member IS NULL OR member = ${ctx.caller}) ORDER BY n DESC LIMIT ${BATCH}`,
      );
      found.push(...endedItems(state, ctx, rows));
      const last = rows.at(-1);
      if (last === undefined || rows.length < BATCH) break;
      before = Number(last.n);
    }
    const page = found.slice(0, limit);
    const last = page.at(-1);
    const next = found.length > limit && last !== undefined ? positionAt(state, "readings ended", last[0]) : null;
    return accept({ items: page.map(([, item]) => item), next });
  },
});

// ---- an engine that measures worse ----

/** The documents whose text, as it is told now, rests on one of these calibrations, and that the call may see. */
function restingFor(state: State, ctx: CallContext, worse: readonly FoundWorse[]) {
  const readings = new Map<string, Set<string>>();
  for (const { was } of worse)
    for (const { document, reading } of restingOn(state, String(was.calibration)))
      readings.set(String(document), (readings.get(String(document)) ?? new Set()).add(String(reading)));
  const documents = [...readings.keys()] as Id<string>[];
  const seen = [];
  for (let n = 0; n < documents.length; n += BATCH) {
    const some = documents.slice(n, n + BATCH);
    const files = heldDocuments(state.given.reviewing, ctx, some);
    const texts = textsHeld(state.given.text, ctx, some);
    for (const [m, file] of files.entries()) {
      const held = texts[m] ?? null;
      if (file === null || held === null || typeof held === "string") continue;
      if (readings.get(file.document)?.has(held.reading.reading) === true)
        seen.push({ kind: "document", id: file.document, title: file.name });
    }
  }
  return seen;
}
function worseItem(state: State, ctx: CallContext, worse: readonly FoundWorse[]): Items {
  const [first] = worse;
  if (first === undefined) return [];
  const { now, was } = worse.reduce(
    (last, one) => (Number(one.now.write_order) > Number(last.now.write_order) ? one : last),
    first,
  );
  const instances = restingFor(state, ctx, worse);
  if (instances.length === 0) return [];
  const engine = String(now.engine);
  const values = { engine, version: String(now.version), was: was.letter, now: now.letter } as const;
  const item = {
    kind: WORSE,
    // A later measurement that is worse again is another thing to do.
    key: `${engine} ${now.calibration}`,
    subject: { kind: "engine", id: engine, title: engine },
    instances,
    case: null,
    summary: { code: "engine_measures_worse", values: { ...values, documents: instances.length } },
    detail: { code: "by_measurement", values: { ...values, probe: String(now.probe), at: String(now.at) } },
    basis: { rests: [{ kind: "calibration", id: String(now.calibration) }], derivation: null },
    door: null,
    options: [{ op: readAgain, on: null }],
    raised: { at: String(now.recorded) as Instant },
    deadline: null,
    addressed: "nobody_yet",
  } as unknown as Items[number];
  return [item];
}
// canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
export const worseProducer = (state: State): ItemProducerSpec => ({
  name: "engines_worse",
  raises: [WORSE],
  async read(ctx, after, limit): Promise<Read> {
    const from = orderAfter(state, "engines worse", after, 0);
    if (!from.ok) return refuse(from.code as string as ForeignCode);
    const worse = foundWorse(state, null);
    const engines = [...new Set(worse.map(({ now }) => String(now.engine)))].sort();
    const found = engines.flatMap((engine, n) => {
      if (n < from.value) return [];
      return worseItem(
        state,
        ctx,
        worse.filter(({ now }) => now.engine === engine),
      ).map((item) => [n, item] as const);
    });
    const page = found.slice(0, limit);
    const last = page.at(-1);
    const next = found.length > limit && last !== undefined ? positionAt(state, "engines worse", last[0] + 1) : null;
    return accept({ items: page.map(([, item]) => item), next });
  },
});
