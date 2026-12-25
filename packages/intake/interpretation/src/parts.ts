// The parts of documents that are interpreted, as they are kept: which kinds of interpretation one has, why it is
// interpreted, and how both are shown.
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { Purpose } from "@civicsmith/intake-capture";
import { ACQUISITION_PAGE_MAX, ASSISTANT_READS, citedFacts, passageParts } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PART_ASK_ID } from "./declare.ts";
import { orNull } from "./found.ts";
import { cornersOf } from "./grid.ts";
import { placeAfter, positionAt } from "./positions.ts";
import { runIn, type State, seesPurpose, soundAt, textStands } from "./state.ts";
import { PART, PART_KIND, PART_REASON } from "./tables.ts";
import { accept, limitOf, must } from "./values.ts";

/** The kind of document whose items files belong to, and no other's reader says where an item stands. */
export const AGENDA = "meeting_agenda";

/** A range of a sheet, one cell being one, or a table of a word-processing document. */
// canon:ka4v3v — Until an engine is measured, a table on a PDF page is a rectangle whose text is the page's
export type GridPlace = Extract<Extent, { readonly kind: "sheet-range" | "sheet-cell" | "doc-table" }>;
export const isGrid = (place: Extent): place is GridPlace =>
  place.kind === "sheet-range" || place.kind === "sheet-cell" || place.kind === "doc-table";

/** A member's request, or what they accepted of a proposal. */
export type Asked = {
  readonly how: "asked";
  readonly by: Actor;
  readonly for: Purpose;
  readonly from: Extract<C.InterpretedFor, { readonly how: "asked" }>["from"];
};

/** Why a part comes to be interpreted. That it was a member's opening it is kept nowhere, nor whose. */
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
export type Why = { readonly how: "opened" } | { readonly how: "cited"; readonly finding: string } | Asked;

// ---- what is kept ----

const add = (tx: Transaction, part: number, kind: C.InterpretKind, document: string, turn: string, at: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${PART_KIND} (part, kind, document, stands, turn, parked, since, tries) VALUES (${part}, ${kind}, ${document}, 'waiting', ${turn}, 0, ${at}, 0) ON CONFLICT (part, kind) DO NOTHING`,
  );

/** Keeps that a part is interpreted, and why, by the contract's table of what an opening, a citation or a request does; and
 *  answers the part's number. `type` is what the document is judged to be, `null` where that isn't known yet. */
export function keepPart(
  state: State,
  tx: Transaction,
  document: string,
  place: Extent,
  type: string | null,
  why: Why,
): number {
  const at = state.instant();
  const canonical = canonicalExtent(place);
  runIn(
    tx,
    sql`INSERT INTO ${PART} (document, place, canonical) VALUES (${document}, ${JSON.stringify(place)}, ${canonical}) ON CONFLICT (document, canonical) DO NOTHING`,
  );
  const [row] = runIn(tx, sql`SELECT part FROM ${PART} WHERE document = ${document} AND canonical = ${canonical}`);
  const part = Number(row?.part);
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  const kinds: readonly C.InterpretKind[] = [
    ...(isGrid(place) ? (["cells"] as const) : []),
    "names",
    ...(why.how === "opened" ? [] : (["dates"] as const)),
    ...(type === AGENDA ? (["agenda_files"] as const) : []),
  ];
  for (const kind of kinds) {
    add(tx, part, kind, document, "asked", at);
    runIn(
      tx,
      sql`UPDATE ${PART_KIND} SET stands = 'waiting', turn = 'asked', parked = 0, since = ${at}, tries = 0, taken_until = NULL, why = NULL WHERE part = ${part} AND kind = ${kind} AND stands = 'not_done'`,
    );
    runIn(tx, sql`UPDATE ${PART_KIND} SET turn = 'asked', parked = 0 WHERE part = ${part} AND kind = ${kind}`);
  }
  // The dates of a part that is done may be waiting for another try, an earlier reason having been refused them. A run that
  // is at them yields to the one that gives them for this reason too, and what both give is held once.
  runIn(
    tx,
    sql`UPDATE ${PART_KIND} SET taken_until = NULL, tries = 0 WHERE part = ${part} AND kind = 'dates' AND stands = 'done'`,
  );
  if (why.how === "cited")
    runIn(
      tx,
      sql`INSERT INTO ${PART_REASON} (part, how, reason, document, at, dates_given) VALUES (${part}, 'cited', ${why.finding}, ${document}, ${at}, 0) ON CONFLICT (part, how, reason) DO NOTHING`,
    );
  if (why.how === "asked") {
    const ask = must(allocateId(tx, PART_ASK_ID, Number(at.slice(0, 4)), null), "the id of a request");
    const { question, project } = why.for;
    const uptake = why.from === null ? null : JSON.stringify(why.from.uptake);
    runIn(
      tx,
      sql`INSERT INTO ${PART_REASON} (part, how, reason, document, by_actor, at, question, project, proposal, uptake, dates_given) VALUES (${part}, 'asked', ${ask}, ${document}, ${why.by}, ${at}, ${question}, ${project}, ${why.from?.proposal ?? null}, ${uptake}, 0)`,
    );
  }
  return part;
}

/** Gives every part of a document that proved to be an agenda the kind that only an agenda's parts have. */
export function keepAgenda(state: State, tx: Transaction, document: string): void {
  const rows = runIn(
    tx,
    sql`SELECT n.part, n.turn FROM ${PART_KIND} n WHERE n.document = ${document} AND n.kind = 'names' AND NOT EXISTS (SELECT 1 FROM ${PART_KIND} a WHERE a.part = n.part AND a.kind = 'agenda_files')`,
  );
  for (const row of rows) add(tx, Number(row.part), "agenda_files", document, String(row.turn), state.instant());
}

// ---- how a part is shown ----

export type PartKept = { readonly part: number; readonly place: Extent };
const keptOf = (row: Row): PartKept => ({ part: Number(row.part), place: JSON.parse(String(row.place)) });
export const partsKept = (state: State, document: string): readonly PartKept[] =>
  state.rows(sql`SELECT part, place FROM ${PART} WHERE document = ${document} ORDER BY part`).map(keptOf);
export function partAt(state: State, document: string, place: Extent): PartKept | null {
  const [row] = state.rows(
    sql`SELECT part, place FROM ${PART} WHERE document = ${document} AND canonical = ${canonicalExtent(place)}`,
  );
  return row === undefined ? null : keptOf(row);
}

function standsOf(state: State, document: string, row: Row): C.InterpretStands {
  // What was drawn from bytes since found altered came from nobody knows which, so it is not told as done.
  if (row.stands === "waiting" || !soundAt(state, document, String(row.since))) return { stands: "waiting" };
  if (row.stands === "done")
    return { stands: "done", found: Number(row.found), resolved: row.resolved === null ? null : Number(row.resolved) };
  return { stands: "not_done", why: String(row.why) as Extract<C.InterpretStands, { stands: "not_done" }>["why"] };
}

/** One reason, `null` where the call doesn't see all of it. */
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
function reasonOf(state: State, ctx: CallContext, row: Row): C.InterpretedFor | null {
  if (row.how === "cited") {
    const finding = String(row.reason) as Id<string>;
    return heldAndVisible(state.given.record, ctx, finding).ok ? { how: "cited", finding } : null;
  }
  const purpose = { question: orNull(row.question), project: orNull(row.project) } as Purpose;
  if (!seesPurpose(state, ctx, purpose)) return null;
  const from =
    row.proposal === null ? null : { proposal: String(row.proposal), uptake: JSON.parse(String(row.uptake)) };
  return {
    how: "asked",
    ask: String(row.reason) as Id<"PART">,
    by: String(row.by_actor) as Actor,
    at: String(row.at) as Instant,
    for: purpose,
    from: from as Asked["from"],
  };
}

const ORDER: readonly C.InterpretKind[] = ["cells", "names", "dates", "agenda_files"];
/** A part as the call may see it. */
// canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
export function partShown(
  state: State,
  ctx: CallContext,
  document: string,
  { part, place }: PartKept,
): C.InterpretedPart {
  const kinds = state
    .rows(sql`SELECT kind, stands, since, found, resolved, why FROM ${PART_KIND} WHERE part = ${part}`)
    .map((row) => ({ kind: String(row.kind) as C.InterpretKind, state: standsOf(state, document, row) }));
  kinds.sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  const reasons = state.rows(sql`SELECT * FROM ${PART_REASON} WHERE part = ${part} ORDER BY at, reason`);
  return {
    part: place as unknown as C.InterpretedPart["part"],
    kinds,
    for: reasons.flatMap((row) => reasonOf(state, ctx, row) ?? []),
  };
}

// ---- the parts of a document, in its order ----

/** Where a place stands among the places of its document, for comparing two: the whole of it first; then by page,
 *  paragraph, slide or sheet, and within one of these. */
function orderOf(state: State, ctx: CallContext, document: string, place: Extent, sheets: readonly string[]) {
  switch (place.kind) {
    case "document":
      return [-1];
    case "pdf-page":
      return [0, place.page, place.rect === undefined ? 0 : 1, -(place.rect?.[3] ?? 0), place.run ?? 0];
    case "image":
      return "page" in place && typeof place.page === "number" ? [0, place.page, 1, 0, 1] : [2];
    case "doc-para":
      return [0, place.para, place.run ?? 0];
    case "doc-table": {
      // A table's cells are paragraphs of the body, and it stands where the first of them does.
      const found = passageParts(state.given.text, ctx, document as Id<string>, place);
      const [first] = found.ok ? found.value : [];
      const at = first?.place as Extent | undefined;
      return [0, at?.kind === "doc-para" ? at.para : Number.MAX_SAFE_INTEGER, -1, place.table];
    }
    case "slide-shape":
      return [0, place.slide, place.shape ?? -1, place.run ?? 0];
    case "sheet-cell":
    case "sheet-range": {
      const { top, left } = cornersOf(place.kind === "sheet-cell" ? place.cell : place.range);
      const sheet = sheets.indexOf(place.sheet);
      return [0, sheet === -1 ? sheets.length : sheet, top, left];
    }
    default:
      return [3];
  }
}
function compared(a: readonly number[], b: readonly number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const by = (a[i] ?? 0) - (b[i] ?? 0);
    if (by !== 0) return by;
  }
  return 0;
}
function inOrder(state: State, ctx: CallContext, document: string): readonly PartKept[] {
  const facts = citedFacts(state.given.text, document as Id<string>);
  const sheets = facts.ok ? [...(facts.value.facts.sheets?.keys() ?? [])] : [];
  const keyed = partsKept(state, document).map((one) => ({
    one,
    order: orderOf(state, ctx, document, one.place, sheets),
  }));
  return keyed.sort((a, b) => compared(a.order, b.order) || a.one.part - b.one.part).map(({ one }) => one);
}

type Listed = { readonly document: string; readonly after: string | null; readonly limit: number };
// canon:1q6wfe — That not all content is interpreted is stated in the intake contract as a choice, not an optimization
export function partsRun(state: State, ctx: CallContext, { document, after, limit }: Listed) {
  const text = textStands(state, ctx, document);
  // A document whose text is waited for still has the parts that somebody cited or asked for.
  if (!text.ok && (text.code === "document_unknown" || text.code === "document_not_in_use")) {
    const { code, ok, ...detail } = text;
    return { ok, code, ...detail } as const;
  }
  const list = `parts\n${document}`;
  const from = placeAfter(state, list, after);
  if (!from.ok) return from;
  const isAssistant = ctx.class === "assistant";
  const most = limitOf(limit, isAssistant ? ASSISTANT_READS.items : ACQUISITION_PAGE_MAX);
  let left = isAssistant ? ASSISTANT_READS.characters : Number.POSITIVE_INFINITY;
  const parts = inOrder(state, ctx, document);
  const begun = from.value === null ? 0 : parts.findIndex(({ part }) => String(part) === from.value) + 1;
  const items: C.InterpretedPart[] = [];
  let last: PartKept | null = null;
  for (const one of parts.slice(begun)) {
    const shown = partShown(state, ctx, document, one);
    left -= JSON.stringify(shown).length;
    if (items.length === most || (items.length > 0 && left < 0))
      return accept({ items, next: positionAt(state, list, String(last?.part)) });
    items.push(shown);
    last = one;
  }
  return accept({ items, next: null });
}
