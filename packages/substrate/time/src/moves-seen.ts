// Whom a cascade that time set off is told to. For whom an event's date moved turns on the documents that a reader sees,
// and who may be told of a corrected participant on the documents of the attestation that named them; so what is kept with
// each cascade is those documents, by id, and whether they are open to a call is judged as it asks.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHistory, type CascadeEvent } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Time } from "../contract.ts";
import { isOfOtherSince } from "./apart.ts";
import { type Basis, movedForReader } from "./day-moves.ts";
import { attestationIdSeen, documentsOf, nextSeq } from "./events.ts";
import { json } from "./shapes.ts";
import { NO_SIGHT, runIn, TimeState } from "./state.ts";
import { MOVED_FOR } from "./tables.ts";

/** Whom a cascade is told to. `by` holds, for each reader it was on something for, the documents they read that by, but
 *  for one who read all that another did: told to whoever sees all of one of these, who may be that reader, whatever else
 *  they see by now. `basis` is what a date rested on, where that is not everybody: told as well to whoever it moved for
 *  by what they see now, as though they had seen that then. `gone` is kept of one that no act set off, but that documents
 *  went, those deleted, expunged or purged, or the file it was read in: which. `among`, where it is there, is told to
 *  nobody but who sees all of one of these too. */
export type Readers = {
  readonly by: readonly (readonly string[])[];
  readonly among?: readonly (readonly string[])[];
  readonly basis: Basis | null;
  readonly gone?: readonly string[];
};
/** Those as they are kept, with the cause where that is not a moved date. */
type Kept = Readers & { readonly cause?: "participant_corrected" | "event_withdrawn" };

export const NOBODY: Readers = { by: [], basis: null };

/** Those that a move is told to, by the documents that each it moved for read it by and what the date rested on. */
export function readersBy(by: readonly (readonly string[])[], basis: Basis): Readers {
  if (by.some((one) => one.length === 0)) return { by: [[]], basis: null };
  return { by: [...new Map(by.map((one) => [canonicalJson(one), one])).values()], basis };
}

/** Whoever sees all the documents of any one of these. */
export const readersAmong = (by: readonly (readonly string[])[]): Readers => ({
  by: by.some((one) => one.length === 0)
    ? [[]]
    : [...new Map(by.map((one) => [canonicalJson(one), one] as const)).values()],
  basis: null,
});

/** The documents that a reader of an attestation sees, none for one that every member sees; or `null` where nobody sees
 *  it: the record holds one of them no more, or it was read in a file that gave way. */
export function documentsHeld(state: TimeState, by: string, tx: Transaction): readonly string[] | null {
  if (!attestationIdSeen(state, NO_SIGHT, by, tx)) return null;
  return documentsOf(state, by, tx).filter((document) => document !== null);
}

/** Those who see an attestation as it stands. */
export function readersOf(state: TimeState, by: string, tx: Transaction): Readers {
  const seeing = documentsHeld(state, by, tx);
  return seeing === null ? NOBODY : { by: [seeing], basis: null };
}

/** Keeps, for a cascade over the source, whom it is told to. The record stamps a cascade by the clock that time is given
 *  too, and answers no instant: the readings of it before and after the cascade enclose the record's. */
export function keepReaders(
  tx: Transaction,
  source: string,
  between: { readonly since: Instant; readonly until: Instant },
  readers: Kept,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${MOVED_FOR} (seq, source, since, until, readers) VALUES (${nextSeq(tx, MOVED_FOR)}, ${source}, ${between.since}, ${between.until}, ${canonicalJson(readers)})`,
  );
}

/** Whether the call sees a document, or could see one deleted or expunged since, as the record's history of it answers.
 *  That tells nothing of one purged, in a copy put back too. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export const documentSeen = (state: TimeState, ctx: CallContext, document: string): boolean =>
  state.sees(ctx, document) || bundleHistory(state.record, ctx, document as Id<string>, 0, 1).ok;

type Change = { readonly source: Id<string>; readonly at: Instant; readonly cause?: CascadeEvent["cause"] };
/** Whom each cascade over the source at the instant is told to, as it was kept. */
const keptOf = (state: TimeState, { source, at }: Change): readonly Kept[] =>
  state
    .rows(sql`SELECT readers FROM ${MOVED_FOR} WHERE source = ${source} AND since <= ${at} AND until >= ${at}`)
    .map(({ readers }) => json<Kept>(readers));

/** Those of them that are of the cause asked after, if one is. */
function askedOf(change: Change, all: readonly Kept[]): readonly Kept[] {
  const asked = all.filter(({ cause = "date_moved" }) => change.cause === undefined || change.cause === cause);
  // One kept before the cause was, as in an older export, is asked of by its source and its instant alone.
  return asked.length > 0 ? asked : all.filter(({ cause }) => cause === undefined);
}

/** Asked with the cause, it answers of that one alone. Where several were set off over one source at one instant and no
 *  cause is given, which is asked of can't be told, so each is told only to whoever all are told to: one whom a day moved
 *  for by a paper that another may not see is never told to that other. Nor is a call told by an event's id of what befell
 *  the one that it was joined to, where the two are two to it still (`sidesOf`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventMovesSeen(
  time: Time,
  ctx: CallContext,
  changes: readonly Change[],
): readonly ("seen" | "withheld")[] {
  const state = TimeState.of(time).serve();
  const known = new Map<string, boolean>();
  const sees = (document: string): boolean => {
    const isSeen = known.get(document) ?? documentSeen(state, ctx, document);
    known.set(document, isSeen);
    return isSeen;
  };
  const seesOne = (by: readonly (readonly string[])[]) => by.some((documents) => documents.every(sees));
  const tells = ({ by, among, basis }: Readers): boolean => {
    if (among !== undefined && !seesOne(among)) return false;
    if (seesOne(by)) return true;
    if (basis === null) return false;
    const seen = (side: "was" | "now") => (one: number) =>
      basis.rests[one]?.[side]?.every((document) => sees(basis.documents[document] ?? "")) ?? false;
    return movedForReader(basis, seen("was"), seen("now"));
  };
  return changes.map((change) => {
    const kept = askedOf(change, keptOf(state, change));
    const causes = [...new Set(kept.map(({ cause }) => cause))];
    const isTold = causes.every((one) => kept.some((other) => other.cause === one && tells(other)));
    const isSeen = causes.length > 0 && isTold && !isOfOtherSince(state, ctx, change.source, change.at);
    return isSeen ? "seen" : "withheld";
  });
}

/** Of several at one instant it answers what is so of all alike, else none, since which of them is asked of can't be
 *  told. */
// canon:tnxf4b — The removal of cited material is never silent
export function movesGone(state: TimeState, changes: readonly Change[]): readonly (readonly string[])[] {
  return changes.map((change) => {
    const [first = [], ...more] = keptOf(state, change).map(({ gone }) => gone ?? []);
    return more.every((other) => canonicalJson(other) === canonicalJson(first)) ? first : [];
  });
}

/** The documents by which `eventMovesSeen` judges each change, by id, one purged since among them. */
// canon:arfayn — Purging one record item leaves its observations, withheld from every member
export function movesOn(state: TimeState, changes: readonly Change[]): readonly (readonly string[])[] {
  return changes.map((change) => {
    const all = askedOf(change, keptOf(state, change)).flatMap(({ by, among = [], basis }) => [
      ...by.flat(),
      ...among.flat(),
      ...(basis?.documents ?? []),
    ]);
    return [...new Set(all)];
  });
}
