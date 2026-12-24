// The parts of a document that are interpreted or are to be: what is kept of each, why it was asked for, what it still
// owes, and how it is shown.
//
// Whoever opened a part leaves nothing: no row says that it was opened, by whom or when, and an opening is written under
// this package's own name. Of what a part was asked or cited for, a call is told only what it sees whole.
// canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
import { canonicalExtent, type Extent, extentCovers } from "@civicsmith/found-passages";
import type { Purpose } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { type Actor, allocateId, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import type * as C from "../../contract.ts";
import { documentRow } from "../documents.ts";
import { contentStanding } from "../names.ts";
import { PART_ASK_ID } from "../package.ts";
import type { Order } from "../positions.ts";
import { owe } from "../queue.ts";
import { blockOf } from "../regions.ts";
import { purposeSeen } from "../standing.ts";
import { asJson, jsonIn, numberIn, runIn, type State, textIn } from "../state.ts";
import { GIVEN, GIVEN_BY, PART, PART_KIND, PART_REASON } from "../tables.ts";
import { pageOf, seqOf } from "../units.ts";
import { must, WHAT_IS_READ } from "../values.ts";
import { staleOf } from "./given.ts";

/** A part as it is held: its canonical place, by which it is one, and its place as it was first given. */
export type PartRow = { readonly document: Id<string>; readonly part: string; readonly place: Extent };
const partIn = (row: Row): PartRow => ({
  document: String(row.document) as Id<string>,
  part: String(row.part),
  place: JSON.parse(String(row.place)) as Extent,
});
export function partRow(state: State, document: string, part: string): PartRow | null {
  const row = state.row(sql`SELECT * FROM ${PART} WHERE document = ${document} AND part = ${part}`);
  return row === null ? null : partIn(row);
}
export const partsOf = (state: State, document: string): readonly PartRow[] =>
  state.rows(sql`SELECT * FROM ${PART} WHERE document = ${document}`).map(partIn);
/** Who gives a thing drawn from a part, in `given_by`. */
export const giverOf = (part: string): string => `part:${part}`;

// ---- its kinds ----

export type KindRow = { readonly kind: C.InterpretKind; readonly state: C.InterpretStands };
function kindIn(row: Row): KindRow {
  const kind = String(row.kind) as C.InterpretKind;
  const stands = String(row.stands) as C.InterpretStands["stands"];
  if (stands === "waiting") return { kind, state: { stands } };
  if (stands === "not_done") {
    const why = String(row.why) as Extract<C.InterpretStands, { readonly stands: "not_done" }>["why"];
    return { kind, state: { stands, why } };
  }
  return { kind, state: { stands, found: Number(row.found), resolved: numberIn(row.resolved) } };
}
/** How each kind stands that the part can have, in the order `WHAT_IS_READ` names them. */
export function kindsHeld(state: State, { document, part }: Pick<PartRow, "document" | "part">): readonly KindRow[] {
  const rows = state.rows(sql`SELECT * FROM ${PART_KIND} WHERE document = ${document} AND part = ${part}`).map(kindIn);
  return WHAT_IS_READ.whenAsked.flatMap((kind) => rows.filter((row) => row.kind === kind));
}
export function setKind(
  tx: Transaction,
  { document, part }: Pick<PartRow, "document" | "part">,
  kind: C.InterpretKind,
  to: C.InterpretStands,
  reading: C.ReadingId | null,
): void {
  const done = to.stands === "done" ? to : { found: null, resolved: null };
  runIn(
    tx,
    sql`INSERT INTO ${PART_KIND} (document, part, kind, stands, found, resolved, why, reading) VALUES (${document}, ${part}, ${kind}, ${to.stands}, ${done.found}, ${done.resolved}, ${to.stands === "not_done" ? to.why : null}, ${reading}) ON CONFLICT (document, part, kind) DO UPDATE SET stands = excluded.stands, found = excluded.found, resolved = excluded.resolved, why = excluded.why, reading = excluded.reading`,
  );
}

/** The kind of document whose files belong to its items, by `found/recognisers`' name for it. */
const AGENDA = "meeting_agenda";
export function isAgenda(state: State, document: string): boolean {
  const row = documentRow(state, document);
  return row !== null && contentStanding(state, row)?.profile.kind.type === AGENDA;
}
export const isCells = (place: Extent): boolean =>
  place.kind === "sheet-range" || place.kind === "sheet-cell" || place.kind === "doc-table";
/** Has a part hold the kinds it can have as the document is now known: what a document is, is told only once its first
 *  piece was read, and may be told otherwise once it is read again. Dates are among them only for a reason. */
export function fitKinds(state: State, tx: Transaction, one: PartRow): void {
  const { document, part, place } = one;
  const may: readonly C.InterpretKind[] = [
    ...(isCells(place) ? (["cells"] as const) : []),
    "names",
    ...(reasonsOf(state, one).length > 0 ? (["dates"] as const) : []),
    ...(isAgenda(state, document) ? (["agenda_files"] as const) : []),
  ];
  const held = new Set(kindsHeld(state, one).map(({ kind }) => kind));
  for (const kind of may) if (!held.has(kind)) setKind(tx, one, kind, { stands: "waiting" }, null);
  if (held.has("agenda_files") && !may.includes("agenda_files")) {
    runIn(tx, sql`DELETE FROM ${PART_KIND} WHERE document = ${document} AND part = ${part} AND kind = 'agenda_files'`);
    runIn(
      tx,
      sql`DELETE FROM ${GIVEN_BY} WHERE document = ${document} AND giver = ${giverOf(part)} AND kind = 'agenda_files'`,
    );
    owe(state, tx, { document, kind: "stale" });
  }
}

// ---- why ----

/** Whether a part's dates were given for one reason: still `owed`, `given`, or `refused`, where they could not be, or the
 *  package that keeps dates said that the reason doesn't stand; which is tried again once somebody cites or asks. */
export type Dated = "owed" | "given" | "refused";
/** `part_reason.dated`, by its number. */
const DATED: readonly Dated[] = ["owed", "given", "refused"];

export type Reason = {
  readonly n: number;
  readonly dated: Dated;
  /** The id that dates are drawn for: the request's, or the finding's. */
  readonly id: Id<string>;
  readonly why: C.InterpretedFor;
};
function reasonIn(row: Row): Reason {
  const finding = textIn(row.finding) as Id<string> | null;
  const base = { n: Number(row.n), dated: DATED[Number(row.dated)] ?? "owed" };
  if (finding !== null) return { ...base, id: finding, why: { how: "cited", finding } };
  const proposal = textIn(row.proposal) as WorkProposalId | null;
  const ask = String(row.ask) as Id<"PART">;
  return {
    ...base,
    id: ask,
    why: {
      how: "asked",
      ask,
      by: String(row.by_actor) as Actor,
      at: String(row.at) as Instant,
      for: { question: textIn(row.question), project: textIn(row.project) } as Purpose,
      from: proposal === null ? null : { proposal, uptake: jsonIn<C.ReadingUptake>(row.uptake) as C.ReadingUptake },
    },
  };
}
export const reasonsOf = (state: State, { document, part }: Pick<PartRow, "document" | "part">): readonly Reason[] =>
  state
    .rows(sql`SELECT * FROM ${PART_REASON} WHERE document = ${document} AND part = ${part} ORDER BY n`)
    .map(reasonIn);
/** A request by its id, with the document it is of: for the record's resolver. */
export function reasonAsked(
  state: State,
  ask: string,
): { readonly document: Id<string>; readonly why: C.InterpretedFor } | null {
  const row = state.row(sql`SELECT * FROM ${PART_REASON} WHERE ask = ${ask}`);
  return row === null ? null : { document: String(row.document) as Id<string>, why: reasonIn(row).why };
}
export const setDated = (tx: Transaction, { n }: Pick<Reason, "n">, to: Dated): void =>
  void runIn(tx, sql`UPDATE ${PART_REASON} SET dated = ${DATED.indexOf(to)} WHERE n = ${n}`);
/** Whether a call sees a reason, whole. */
export const reasonSeen = (state: State, ctx: CallContext, why: C.InterpretedFor): boolean =>
  why.how === "asked" ? purposeSeen(state, ctx, why.for) : heldAndVisible(state.given.record, ctx, why.finding).ok;

// ---- asking ----

/** What a part was asked for, `null` where it was only opened. */
export type AskedFor =
  | {
      readonly how: "asked";
      readonly by: Actor;
      readonly for: Purpose;
      readonly from: { readonly proposal: WorkProposalId; readonly uptake: C.ReadingUptake } | null;
    }
  | { readonly how: "cited"; readonly finding: Id<string> }
  | null;
/** Has a part interpreted, in the asker's transaction: what is not done yet, and, for a reason, its dates for that reason.
 *  Where nothing is owed nothing is written. A kind that is done stays so: that its dates are owed for one reason more is
 *  shown to nobody, since it would tell of a reason that some may not see. The act awaits `arm` after it. */
export function want(state: State, tx: Transaction, document: Id<string>, place: Extent, asked: AskedFor): PartRow {
  const part: string = canonicalExtent(place);
  if (partRow(state, document, part) === null)
    runIn(tx, sql`INSERT INTO ${PART} (document, part, place) VALUES (${document}, ${part}, ${asJson(place)})`);
  const one = partRow(state, document, part) ?? { document, part, place };
  if (asked !== null) keepReason(state, tx, one, asked);
  fitKinds(state, tx, one);
  for (const { kind, state: stands } of kindsHeld(state, one)) {
    if (stands.stands !== "not_done" || (kind === "dates" && asked === null)) continue;
    setKind(tx, one, kind, { stands: "waiting" }, null);
    tryRefusedAgain(tx, one, kind);
    if (kind === "dates") for (const reason of reasonsOf(state, one)) setDated(tx, reason, "owed");
  }
  if (kindsOwed(state, one).length > 0) owe(state, tx, { document, kind: "part", about: part });
  return one;
}
function keepReason(state: State, tx: Transaction, one: PartRow, asked: NonNullable<AskedFor>): void {
  const { document, part } = one;
  if (asked.how === "asked") {
    const at = state.instant();
    const ask = must(allocateId(tx, PART_ASK_ID, new Date(at).getUTCFullYear(), null), "the id of a request");
    const { proposal, uptake } = asked.from ?? { proposal: null, uptake: null };
    runIn(
      tx,
      sql`INSERT INTO ${PART_REASON} (document, part, ask, by_actor, at, question, project, proposal, uptake) VALUES (${document}, ${part}, ${ask}, ${asked.by}, ${at}, ${asked.for.question}, ${asked.for.project}, ${proposal}, ${uptake === null ? null : asJson(uptake)})`,
    );
    return;
  }
  const held = reasonsOf(state, one).find(({ id }) => id === asked.finding);
  if (held === undefined)
    runIn(
      tx,
      sql`INSERT INTO ${PART_REASON} (document, part, finding) VALUES (${document}, ${part}, ${asked.finding})`,
    );
  else if (held.dated === "refused") setDated(tx, held, "owed");
}
const tryRefusedAgain = (tx: Transaction, { document, part }: PartRow, kind: C.InterpretKind): void =>
  void runIn(
    tx,
    sql`UPDATE ${GIVEN} SET state = 'giving', answered = NULL WHERE document = ${document} AND kind = ${kind} AND state = 'refused' AND digest IN (SELECT digest FROM ${GIVEN_BY} WHERE document = ${document} AND kind = ${kind} AND giver = ${giverOf(part)})`,
  );
/** Has a part interpreted once more from another reading, for the reasons it has. What was given stands until it is given
 *  anew, or not. */
export function wantAnew(state: State, tx: Transaction, one: PartRow): void {
  fitKinds(state, tx, one);
  for (const { kind } of kindsHeld(state, one)) {
    setKind(tx, one, kind, { stands: "waiting" }, null);
    tryRefusedAgain(tx, one, kind);
  }
  for (const reason of reasonsOf(state, one)) setDated(tx, reason, "owed");
  owe(state, tx, { document: one.document, kind: "part", about: one.part });
}
/** The text that a document's parts were interpreted from is given no longer: they wait, with what each was asked for. What
 *  was drawn from it stands where it is held until another reading ends (`partsAfterReading`). */
export function partsWait(state: State, tx: Transaction, document: Id<string>): void {
  for (const one of partsOf(state, document)) {
    for (const { kind } of kindsHeld(state, one)) setKind(tx, one, kind, { stands: "waiting" }, null);
    for (const reason of reasonsOf(state, one)) setDated(tx, reason, "owed");
  }
}
/** The document proved to be a public register's kept file, of which nothing is read: its parts wait, and give nothing of
 *  it any longer. What members stated of it is theirs, and stays. */
export function partsLeft(state: State, tx: Transaction, document: Id<string>): void {
  partsWait(state, tx, document);
  runIn(tx, sql`DELETE FROM ${GIVEN_BY} WHERE document = ${document} AND substr(giver, 1, 5) = 'part:'`);
  if (staleOf(state, document, 1).length > 0) owe(state, tx, { document, kind: "stale" });
}
/** The kinds of a part that are still owed, in the order they are done; its dates also where they are done and one more
 *  reason asks for them. */
export const kindsOwed = (state: State, one: PartRow): readonly C.InterpretKind[] =>
  kindsHeld(state, one)
    .filter(
      ({ kind, state: { stands } }) =>
        stands === "waiting" || (kind === "dates" && stands === "done" && datesOwed(state, one).length > 0),
    )
    .map(({ kind }) => kind);
export const datesOwed = (state: State, one: PartRow): readonly Reason[] =>
  reasonsOf(state, one).filter(({ dated }) => dated === "owed");

// ---- showing ----

/** A part as a call may see it. */
export const partShown = (state: State, ctx: CallContext, one: PartRow): C.InterpretedPart => ({
  part: one.place as AsData<Extent>,
  kinds: kindsHeld(state, one),
  for: reasonsOf(state, one)
    .map(({ why }) => why)
    .filter((why) => reasonSeen(state, ctx, why)),
});
/** Whether a place is interpreted: it is a part that is held, or lies in one, however its kinds stand. */
export const isInterpreted = (state: State, document: string, place: Extent): boolean => {
  const canonical: string = canonicalExtent(place);
  return partsOf(state, document).some((one) => one.part === canonical || extentCovers(one.place, place));
};
/** Where a part stands among a document's: the document whole first, then by where it begins. It says nothing of when a
 *  part was first asked for. */
export function orderOf(state: State, document: string, place: Extent): Order {
  const canonical: string = canonicalExtent(place);
  if (place.kind === "document") return [-1, 0, 0, canonical];
  const row = documentRow(state, document);
  const page = pageOf(place);
  const seq =
    page ?? (row === null || row.body === null ? 0 : seqOf(state, { document: row.document, body: row.body }, place));
  return [seq, ...withinOf(place), canonical];
}
function withinOf(place: Extent): readonly [number, number] {
  switch (place.kind) {
    case "sheet-cell":
    case "sheet-range": {
      const { top, left } = blockOf(place.kind === "sheet-cell" ? place.cell : place.range);
      return [top, left];
    }
    case "doc-table": {
      const { top, left } = place.cell === undefined ? { top: 0, left: 0 } : blockOf(place.cell);
      return [top, left];
    }
    case "pdf-page":
      // A page's space grows upward, so what stands higher comes first.
      return place.rect === undefined
        ? [Number.MIN_SAFE_INTEGER, place.run ?? 0]
        : [-Math.max(place.rect[1], place.rect[3]), Math.min(place.rect[0], place.rect[2])];
    case "doc-para":
      return [place.para, place.run ?? 0];
    case "slide-shape":
      return [place.shape ?? 0, place.run ?? 0];
    default:
      return [0, 0];
  }
}
/** Which of two places in a list comes first. */
export function compareOrders(one: Order, other: Order): number {
  for (const [i, own] of one.entries()) {
    const against = other[i];
    if (against === undefined || own === against) continue;
    return own < against ? -1 : 1;
  }
  return 0;
}
