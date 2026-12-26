// The record's own flag on a determination or on a part of its harm: what set it, whom each thing that did may be told
// to, and what a member's look settles of it, by name.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { canonicalJson, parseId } from "@civicsmith/kernel-grammar";
import { type CascadeEvent, flagOn } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { INQUIRY_ID } from "@civicsmith/slice-inquiry";
import { movesSeen } from "@civicsmith/slice-question-reading";
import { eventMovesSeen } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { clearFlag } from "./acts.ts";
import type { Eyes } from "./eyes.ts";
import { keepStood } from "./kept.ts";
import { idOf, type State } from "./state.ts";
import { STOOD } from "./tables.ts";

/** One event under a flag. Its name is another's never, since no two of one source and cause come under a flag at one
 *  instant but as one. */
type FlagEvent = {
  readonly name: string;
  readonly source: Id<string>;
  readonly cause: CascadeEvent["cause"];
  readonly at: Instant;
};
/** The causes that `substrate/time` sets off, which it alone says whom to tell of. */
const OF_TIME: ReadonlySet<CascadeEvent["cause"]> = new Set(["date_moved", "participant_corrected"] as const);
export const isOfTime = ({ cause }: Pick<FlagEvent, "cause">): boolean => OF_TIME.has(cause);

/** What stands under the flag on a bundle, but for what a look settled. */
// canon:cqpe2q — A cascade flags every direct dependent
export function flagEvents(state: State, bundle: string): readonly FlagEvent[] {
  const { record, whole } = state.given;
  const read = flagOn(record, whole(), idOf(bundle));
  if (!read.ok || read.value === null) return [];
  const { event, setAt, later } = read.value;
  const settled = new Set(
    state.rows(sql`SELECT name FROM ${STOOD} WHERE about = ${bundle} AND what = 'settled'`).map(({ name }) => name),
  );
  const events = [{ event, at: setAt }, ...later].map(({ event: { source, cause }, at }) => ({
    ...{ source, cause, at },
    name: canonicalJson([source, cause, at]),
  }));
  return events.filter(({ name }, n) => !settled.has(name) && events.findIndex((one) => one.name === name) === n);
}
/** Those of them that a call may be told of: a moved day or a corrected participant, as time answers; an act on a
 *  question, as the question's owner does; and anything else where the call sees what set the flag. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export function flagsTold(eyes: Eyes, bundle: string): readonly FlagEvent[] {
  const { state, ctx } = eyes;
  const { time, reading } = state.given;
  return flagEvents(state, bundle).filter((one) => {
    const { source, cause, at } = one;
    if (isOfTime(one)) return !eyes.tellsOfSource(source) && eventMovesSeen(time, ctx, [{ source, at }])[0] === "seen";
    if (!eyes.sees(source)) return false;
    const isAct = cause === "source_status" && parseId(INQUIRY_ID, source).ok;
    return !isAct || movesSeen(reading, ctx, source, [at])[0] === "seen";
  });
}

/** Settles by a look what the member was told of under the flag on a bundle. The flag goes once nothing is left under it
 *  that somebody else may be told of. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function settleFlag(
  eyes: Eyes,
  whole: Eyes,
  tx: Transaction,
  bundle: Id<string>,
  look: C.DeterminationActId,
): void {
  const told = flagsTold(eyes, bundle);
  const names = new Set(told.map(({ name }) => name));
  if (flagsTold(whole, bundle).every(({ name }) => names.has(name))) return clearFlag(eyes, tx, bundle, look);
  keepStood(
    tx,
    look,
    bundle,
    told.map(({ name }) => ({ what: "settled", name, pin: "" })),
  );
}
/** The note the record keeps where nobody is left who could look. */
const SPENT = "Nobody can be told any more of what moved, so nobody can look at it.";
/** Clears a flag under which nothing is left but what was settled or what nobody can be told of any more: no member is
 *  shown it, and it would age into a finding that nobody can answer. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export function clearSpent(whole: Eyes, tx: Transaction, bundle: Id<string>): void {
  if (flagsTold(whole, bundle).length === 0) clearFlag(whole, tx, bundle, SPENT);
}
