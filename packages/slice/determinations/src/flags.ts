// The record's own flag on a determination, or on a record above that hangs on one: what set it, whom each thing that did
// may be told to, and what a member's look settles of it, by name.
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
import { keepStood, type Pinned } from "./kept.ts";
import { idOf, type State } from "./state.ts";
import { STOOD } from "./tables.ts";
import { readAs } from "./values.ts";

/** One event under a flag. Its name is another's never, since no two of one source and cause come under a flag at one
 *  instant but as one. */
type FlagEvent = {
  readonly name: string;
  readonly source: Id<string>;
  readonly cause: CascadeEvent["cause"];
  readonly at: Instant;
};
/** The causes that `substrate/time` sets off, which it alone says whom to tell of. */
const OF_TIME: ReadonlySet<CascadeEvent["cause"]> = new Set([
  "date_moved",
  "participant_corrected",
  "event_withdrawn",
] as const);
export const isOfTime = ({ cause }: Pick<FlagEvent, "cause">): boolean => OF_TIME.has(cause);

const nameOf = ({ source, cause, at }: Omit<FlagEvent, "name">): string => canonicalJson([source, cause, at]);
function eventIn(name: string): FlagEvent {
  const [source, cause, at] = readAs<[FlagEvent["source"], FlagEvent["cause"], Instant]>(name);
  return { source, cause, at, name };
}

/** What stands under the flag on a bundle, or stood under the flag of what it took the place of, but for what a look
 *  settled. */
// canon:cqpe2q — A cascade flags every direct dependent
export function flagEvents(state: State, bundle: string): readonly FlagEvent[] {
  const kept = (what: "settled" | "flagged") =>
    state
      .rows(sql`SELECT DISTINCT name FROM ${STOOD} WHERE about = ${bundle} AND what = ${what} ORDER BY name`)
      .map(({ name }) => String(name));
  return eventsUnder(state, bundle, { settled: kept("settled"), flagged: kept("flagged") });
}
type Known = { readonly settled: readonly string[]; readonly flagged: readonly string[] };
/** The same of any bundle, by what is settled there and what it took over. */
function eventsUnder(state: State, bundle: string, known: Known): readonly FlagEvent[] {
  const { record, whole } = state.given;
  const read = flagOn(record, whole(), idOf(bundle));
  const flag = read.ok ? read.value : null;
  const settled = new Set(known.settled);
  const under = flag === null ? [] : [{ event: flag.event, at: flag.setAt }, ...flag.later];
  const events = [
    ...known.flagged.map(eventIn),
    ...under.map(({ event: { source, cause }, at }) => ({
      ...{ source, cause, at },
      name: nameOf({ source, cause, at }),
    })),
  ];
  return events.filter(({ name }, n) => !settled.has(name) && events.findIndex((one) => one.name === name) === n);
}
/** Those of them that a call may be told of: a moved day, a corrected participant or an event withdrawn, as time answers;
 *  an act on a question, as the question's owner does; and anything else where the call sees what set the flag. */
// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
// canon:m3nb22 — A count is a disclosure
export const flagsTold = (eyes: Eyes, bundle: string): readonly FlagEvent[] =>
  flagEvents(eyes.state, bundle).filter(isTold(eyes));
const isTold =
  (eyes: Eyes) =>
  (one: FlagEvent): boolean => {
    const { state, ctx } = eyes;
    const { time, reading } = state.given;
    const { source, cause, at } = one;
    if (isOfTime(one))
      return !eyes.tellsOfSource(source) && eventMovesSeen(time, ctx, [{ source, at, cause }])[0] === "seen";
    if (!eyes.sees(source)) return false;
    const isAct = cause === "source_status" && parseId(INQUIRY_ID, source).ok;
    return !isAct || movesSeen(reading, ctx, source, [at])[0] === "seen";
  };
/** What stands under the flag on a bundle that hangs on a determination, and whether a call is told of each. */
export function flaggedBy(eyes: Eyes, bundle: string, known: Known): readonly C.Flagged[] {
  const told = isTold(eyes);
  return eventsUnder(eyes.state, bundle, known).map((one) => ({
    name: one.name,
    source: one.source,
    ofTime: isOfTime(one),
    told: told(one),
  }));
}

/** What a determination takes over that is made in the place of another: each thing under the flag
 *  on that one which its member was not told of, and somebody else may be, where it is about the act's own event or
 *  something that the new one names too. */
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export function leftUnderFlag(eyes: Eyes, whole: Eyes, bundle: string, names: ReadonlySet<string>): readonly Pinned[] {
  const told = new Set(flagsTold(eyes, bundle).map(({ name }) => name));
  return flagsTold(whole, bundle)
    .filter((one) => !told.has(one.name) && (isOfTime(one) || names.has(one.source)))
    .map(({ name }) => ({ what: "flagged", name, pin: "" }));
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
  const isAll = flagsTold(whole, bundle).every(({ name }) => names.has(name));
  // What it took over from another stands under no flag of its own, and so is settled by name whatever goes.
  keepStood(
    tx,
    look,
    bundle,
    told.map(({ name }) => ({ what: "settled", name, pin: "" })),
  );
  if (isAll) clearFlag(eyes, tx, bundle, look);
}
/** The note the record keeps where nobody is left who could look. */
const SPENT = "Nobody can be told any more of what moved, so nobody can look at it.";
/** Clears a flag under which nothing is left but what was settled or what nobody can be told of any more: no member is
 *  shown it, and it would age into a finding that nobody can answer. */
// canon:92rbqw — A flag older than the policy age is a surfaced finding
export function clearSpent(whole: Eyes, tx: Transaction, bundle: Id<string>): void {
  if (flagsTold(whole, bundle).length === 0) clearFlag(whole, tx, bundle, SPENT);
}
