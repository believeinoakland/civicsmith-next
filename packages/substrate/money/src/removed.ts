// What money tells of what it read in a letter whose file gave way since, or in a document that is gone itself: that a
// fact of an entity went, one in a set, or one beside another fact; what a source said of a figure's standing; what a
// fund's type rested on; or a fact of the letter's own; and the day. `kernel/passages` judges who is told and says it;
// here is where each is noted. A payment joins two parties, so what stands on one is told of as on a party, and so are
// the sets of them. Every row stays with its document and its time, only its words going, so the one mark left is of
// the entities a fact named.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type KeepsNotes,
  keepRemovedNote,
  type NotedField,
  type NotePlace,
  type ReadThen,
  type RemovedNote,
  removedNotes,
  wentAt,
} from "@civicsmith/kernel-passages";
import { bundlesGaveWay, expungedAt, expungedSeen } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { eventIdsSeen, eventsRemoved, knownBy } from "@civicsmith/substrate-time";
import { concernsKept, concernsOf, factSight, isEvent, type SourceSight, sourceSight, withdrawnOf } from "./facts.ts";
import { text, textOrNull } from "./shapes.ts";
import { type MoneyState, runIn } from "./state.ts";
import { EXPUNGED, FACT, WITHDRAWAL } from "./tables.ts";

/** What each place on an entity, a fact, a set, a fund or a letter is called. */
type Noted = "facts" | "asked" | "standing" | "beside" | "states" | "acts" | "basis";
const noted = (of: string, field: Noted): NotePlace => ({ of: of as Id<string>, field });
const keeps = ({ store, record }: MoneyState): KeepsNotes => ({ store, record, tables: EXPUNGED });

/** The letters of which a file ever gave way, and the documents that are gone themselves. */
type GaveWay = ReadonlySet<Id<string>>;

/** What something was read in, and when. */
export type Read = { readonly document: string; readonly at: Instant };

/** When what was read in a document went: each time, and which of them took all that was left, `-1` while it is held. */
function endsOf({ record }: MoneyState, document: Id<string>) {
  const each = wentAt(record, document).map((one) => Date.parse(one));
  return { each, last: expungedAt(record, document) === null ? -1 : each.length - 1 };
}

/** The things read, but of those read in one file of a document only the first: a ledger's facts are many, and all that
 *  was read in one file is told alike. One whose file still stands is left out, since it tells nothing. What no file took
 *  of a document that is gone went with the document, though its time be a moment ahead. */
function readsOf(state: MoneyState, reads: Iterable<Read>): readonly ReadThen[] {
  const ends = new Map<string, ReturnType<typeof endsOf>>();
  const once = new Map<string, ReadThen>();
  for (const { document, at } of reads) {
    const bundle = document as Id<string>;
    const gone = ends.get(document) ?? endsOf(state, bundle);
    ends.set(document, gone);
    const file = gone.each.findIndex((until) => Date.parse(at) <= until);
    const end = file < 0 ? gone.last : file;
    const key = `${document} ${end}`;
    if (end >= 0 && !once.has(key)) once.set(key, { readIn: [bundle], seenBy: [], at });
  }
  return [...once.values()];
}

/** What the call is told went from a field, given how what was read there and no longer stands is found, which is looked
 *  for only where a file ever gave way or a document went, by which of them did. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
const toldOf = (
  state: MoneyState,
  ctx: CallContext,
  of: string,
  field: Noted,
  about: NotedField["about"],
  read: (gaveWay: GaveWay) => Iterable<Read>,
): readonly RemovedNote[] => {
  const gaveWay = bundlesGaveWay(state.record, ctx);
  if (gaveWay.size === 0) return [];
  return removedNotes(keeps(state), ctx, noted(of, field), {
    ...{ holds: "several", about },
    rests: readsOf(state, read(gaveWay)),
  });
};

/** What each fact that no longer stands, and that nobody withdrew, was read in: a table's by its binding. */
function factsRead(state: MoneyState, ctx: CallContext, gaveWay: GaveWay, rows: readonly Row[]): readonly Read[] {
  const stands = state.standing();
  return rows.flatMap((row) => {
    const document = textOrNull(row.sight_document) ?? sourceSight(state, ctx, row).document;
    if (document === null || !gaveWay.has(document as Id<string>)) return [];
    const at = text(row.made_at) as Instant;
    const isGone = !stands(document, at) && withdrawnOf(state, text(row.id)) === null;
    return isGone ? [{ document, at }] : [];
  });
}

/** What the call is told went from an entity's facts, given the rows that name it: those once emptied name it as what they
 *  concern alone, and by the mark. */
export const factsRemoved = (state: MoneyState, ctx: CallContext, entity: string, rows: readonly Row[]) =>
  toldOf(state, ctx, entity, "facts", "party", (gaveWay) => factsRead(state, ctx, gaveWay, rows));

/** What the call is told went from the facts read in a letter, those of a table of it among them. */
export const letterFactsRemoved = (state: MoneyState, ctx: CallContext, document: string) =>
  toldOf(state, ctx, document, "facts", "other", (gaveWay) =>
    gaveWay.has(document as Id<string>) ? readsWith(state, ctx, document) : [],
  );

/** When each fact that a document states, and that nobody withdrew, was read there. */
function readsWith(state: MoneyState, ctx: CallContext, document: string): readonly Read[] {
  const tables = new Map<string, SourceSight>();
  return state
    .rows(
      sql`SELECT DISTINCT made_at, sight_document, sight_table, sight_binding, table_document FROM ${FACT} WHERE (sight_document = ${document} OR (sight_table IS NOT NULL AND coalesce(table_document, ${document}) = ${document})) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
    )
    .flatMap((row) => {
      const key = `${row.sight_document}|${row.sight_table}|${row.sight_binding}|${row.table_document}`;
      const source = tables.get(key) ?? sourceSight(state, ctx, row);
      tables.set(key, source);
      return source.document === document ? [{ document, at: text(row.made_at) as Instant }] : [];
    });
}

/** What the call is told went from a set, given how the facts it has acts on are read. A member's act stands on it still, unseen. */
export const actsRemoved = (state: MoneyState, ctx: CallContext, set: string, facts: () => readonly Row[]) =>
  toldOf(state, ctx, set, "acts", "party", (gaveWay) => factsRead(state, ctx, gaveWay, facts()));

/** What the call is told went of facts taken together for a question, given those of them that no longer stand and nobody
 *  withdrew, each kept with its document, its time and what it concerns. A payment joins two, whatever it is asked by. */
export const askedRemoved = (state: MoneyState, ctx: CallContext, gone: readonly Row[]): readonly RemovedNote[] => {
  const [first] = gone;
  return first === undefined
    ? []
    : toldOf(state, ctx, text(first.id), "asked", "party", (gaveWay) => factsRead(state, ctx, gaveWay, gone));
};

/** What the call is told went of facts that count together, as one payment's do, and of the events by which those left
 *  are dated: nothing where it doesn't see each of them, or didn't till what it was read in, a file or a document, went. A withdrawn
 *  one counts, since whoever holds its id is answered it still. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:m3nb22 — A count is a disclosure
export function togetherRemoved(state: MoneyState, ctx: CallContext, rows: readonly Row[]): readonly RemovedNote[] {
  const stands = state.standing();
  const [gone, left]: [Read[], Row[]] = [[], []];
  for (const row of rows) {
    const source = sourceSight(state, ctx, row);
    const sight = factSight(state, ctx, row, stands, source);
    if (sight === "seen") left.push(row);
    else if (sight === "gone" && source.document !== null && sawDocument(state, ctx, source.document))
      gone.push({ document: source.document, at: text(row.made_at) as Instant });
    else return [];
  }
  const [first] = rows;
  if (first === undefined) return [];
  return oneEach([
    ...toldOf(state, ctx, text(first.id), "asked", "party", () => gone),
    ...datesRemoved(state, ctx, left),
  ]);
}

/** Whether the call sees a document, or could see one that is gone as it went. */
const sawDocument = (state: MoneyState, ctx: CallContext, document: string): boolean =>
  state.sees(ctx, document) || expungedSeen(state.record, ctx, document as Id<string>) !== null;

/** Each letter once, by its id, with the last day told of it. */
export function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** What the call is told went of the events that these facts concern, by which each is dated: of one joined into another,
 *  by an id that the call knew alone. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function datesRemoved(state: MoneyState, ctx: CallContext, facts: readonly Row[]): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const events = facts.flatMap(({ id }) =>
    concernsKept(state, text(id), ctx).flatMap(({ id: kept, at }) => {
      if (!isEvent(kept)) return [];
      const event = kept as Id<string>;
      const [stands] = eventIdsSeen(state.time, ctx, event);
      if (stands === undefined) return [event];
      return knownBy(state.time, ctx, event, at).length === 0 ? [] : [stands.id];
    }),
  );
  return [...new Set<Id<string>>(events)].flatMap((event) => eventsRemoved(state.time, ctx, { event }, "party"));
}

/** What a note on a fact stands on: on parties, where the fact names an entity on either side, or concerns one, or a
 *  line, which joins two; an event is none. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
const factAbout = (state: MoneyState, row: Row): NotedField["about"] =>
  [row.payer_entity, row.payer_fund, row.payer_account, row.payee_entity, row.payee_fund, row.payee_account].some(
    (entity) => entity !== null,
  ) || concernsOf(state, text(row.id)).some((id) => !isEvent(id))
    ? "party"
    : "other";

/** What the call is told went from beside a fact: the fact it adjusts, and those that adjust it. */
export function besideRemoved(state: MoneyState, ctx: CallContext, row: Row): readonly RemovedNote[] {
  if (bundlesGaveWay(state.record, ctx).size === 0) return [];
  const beside = state.rows(sql`SELECT * FROM ${FACT} WHERE adjusts = ${text(row.id)} OR id = ${text(row.adjusts)}`);
  return toldOf(state, ctx, text(row.id), "beside", factAbout(state, row), (gaveWay) =>
    factsRead(state, ctx, gaveWay, beside),
  );
}

/** What the call is told went from a fact's standing, given what was said of it and went later than what governs now: no
 *  mark is left of it, so nothing where nothing did. */
export const saidRemoved = (state: MoneyState, ctx: CallContext, row: Row, gone: readonly Read[]) =>
  gone.length === 0 ? [] : toldOf(state, ctx, text(row.id), "standing", factAbout(state, row), () => gone);

/** What the call is told went from the figure a fact states: what acts on its states named beside them, each with what it
 *  took to see the act. The facts stay, with their documents and their times, so no mark is left. */
export const statesRemoved = (
  state: MoneyState,
  ctx: CallContext,
  row: Row,
  rests: readonly ReadThen[],
): readonly RemovedNote[] =>
  rests.length === 0
    ? []
    : removedNotes(keeps(state), ctx, noted(text(row.id), "states"), {
        holds: "several",
        rests,
        about: factAbout(state, row),
      });

/** What the call is told went from what a fund's type now rests on, given where that was read. */
export const basisRemoved = (state: MoneyState, ctx: CallContext, fund: string, read: Read) =>
  toldOf(state, ctx, fund, "basis", "other", () => [read]);

/** Marks what goes from the entities that a document's facts name as a party, before the facts are emptied: of those made
 *  up to an instant, `null` for all. What a fact concerns stands in a row of its own, and stays. */
export function keepPartyNotes(state: MoneyState, tx: Transaction, document: string, until: string | null): void {
  const named = new Map<string, Read[]>();
  const sides = ["payer_entity", "payer_fund", "payer_account", "payee_entity", "payee_fund", "payee_account"] as const;
  for (const row of runIn(
    tx,
    sql`SELECT DISTINCT made_at, payer_entity, payer_fund, payer_account, payee_entity, payee_fund, payee_account FROM ${FACT} WHERE sight_document = ${document} AND figure <> 'null' AND (${until} IS NULL OR made_at <= ${until}) AND id NOT IN (SELECT fact FROM ${WITHDRAWAL})`,
  ))
    for (const side of sides) {
      const entity = row[side];
      if (entity === null || entity === undefined) continue;
      const reads = named.get(text(entity)) ?? [];
      reads.push({ document, at: text(row.made_at) as Instant });
      named.set(text(entity), reads);
    }
  for (const [entity, reads] of named) keepRemovedNote(tx, keeps(state), noted(entity, "facts"), readsOf(state, reads));
}
