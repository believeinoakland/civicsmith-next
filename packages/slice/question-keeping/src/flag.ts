// The record's flag on a question: what stands under it, what of a published edition's move the record can't say, and its
// clearing.
import { type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type CascadeEvent,
  type CascadePosition,
  type CascadeSetOff,
  cascade,
  cascadesSetOff,
  flagOn,
  recordReevaluation,
} from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import { CASE_KIND } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { INQUIRY_ID } from "./declare.ts";
import { tell } from "./effects.ts";
import { joined, keep, runIn, State, viewOf } from "./state.ts";
import { CHANGE, EDITION_MOVED } from "./tables.ts";
import { must } from "./values.ts";

type Event = Pick<C.HeldFlagEvent, "cause" | "source" | "at">;
type Became = NonNullable<C.HeldFlagEvent["edition"]>["became"];

/** Every event under the flag on a bundle, oldest first. */
export function eventsOn(state: State, ctx: CallContext, bundle: Id<string>): readonly Event[] {
  const flag = must(flagOn(state.given.record, ctx, bundle), "a flag");
  if (flag === null) return [];
  return [{ ...flag.event, at: flag.setAt }, ...flag.later.map(({ event, at }) => ({ ...event, at }))];
}

// ---- what is told of cascades that other packages set off ----

/** How many cascades are read at once. */
export const CASCADES = 50;
export type Feed = "corpus" | "meaning";
/** By which name the place in a feed is kept, up to which the consumer has come. */
export const placeOf = (feed: Feed) => `cascades of ${feed}`;
const placeKept = (state: State, name: string): CascadePosition | null => {
  const kept = state.kept(name);
  return kept === null ? null : (Number(kept) as CascadePosition);
};
export const cascadesOf = (state: State, ctx: CallContext, feed: Feed, after = placeKept(state, placeOf(feed))) =>
  must(cascadesSetOff(state.given.record, ctx, feed, after, CASCADES), "the feed of cascades").cascades;
/** Every cascade of this scope after a place, which is the consumer's own where none is given. */
export function* cascadesSince(state: State, from = placeKept(state, placeOf("meaning"))): Generator<CascadeSetOff> {
  const ctx = state.given.whole();
  for (let page = cascadesOf(state, ctx, "meaning", from); page.length > 0; ) {
    yield* page;
    page = page.length < CASCADES ? [] : cascadesOf(state, ctx, "meaning", page.at(-1)?.position ?? null);
  }
}
const OWN = "own cascades";
/** The place in the feed of this scope that every cascade of an act about to be written comes after: where the last act
 *  that set one off left it; or, where none has yet, as in a copy put back, the feed's end. */
export const placeBefore = (state: State): CascadePosition | null =>
  placeKept(state, OWN) ?? [...cascadesSince(state)].at(-1)?.position ?? placeKept(state, placeOf("meaning"));
/** Each instant at which an act on a question set a cascade off, once it has: the record gives it, and tells it by the
 *  feed alone where nothing of this scope was flagged. */
export function setOffAfter(
  state: State,
  tx: Transaction,
  from: CascadePosition | null,
  question: C.QuestionId,
): readonly Instant[] {
  const since = [...cascadesSince(state, from)];
  const last = since.at(-1);
  if (last !== undefined) keep(tx, OWN, String(last.position));
  return [...new Set(since.filter(({ event }) => event.source === question).map(({ at }) => at))];
}
/** Whether this package set a cascade off itself, and told then of what it flagged. */
export const isOwn = ({ event: { cause, source } }: CascadeSetOff): boolean =>
  (cause === "source_status" && parseId(INQUIRY_ID, source).ok) || parseId(CASE_KIND, source).ok;

/** Tells of each of these questions that has a cascade of this scope under its flag, but of none twice for one, as the
 *  feed says in a copy put back too. */
export function tellSetOff(
  state: State,
  tx: Transaction,
  one: CascadeSetOff,
  questions: readonly C.QuestionId[],
): void {
  if (isOwn(one)) return;
  const { cause, source } = one.event;
  const setOff = JSON.stringify([one.at, cause, source]);
  for (const question of questions) {
    const told =
      state.rows(sql`SELECT 1 FROM ${CHANGE} WHERE question = ${question} AND set_off = ${setOff}`).length > 0;
    const under = eventsOn(state, state.given.whole(), question).some(
      (event) => event.cause === cause && event.source === source && event.at === one.at,
    );
    if (under && !told) tell(tx, question, "flagged", null, state.instant(), setOff);
  }
}
/** Tells of what the consumer has yet to come to, before an act after which it would no longer find it: the flag is
 *  cleared, or the question names the thing no more. */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export function tellOwed(state: State, tx: Transaction, question: C.QuestionId): void {
  if (eventsOn(state, state.given.whole(), question).length === 0) return;
  for (const one of cascadesSince(state)) tellSetOff(state, tx, one, [question]);
}

// ---- moves of editions ----

/** What a move of an edition is to what rests on its case. An order says something of the edition, which stands. */
const CAUSE: Readonly<Record<Became, CascadeEvent["cause"]>> = {
  superseded: "upstream_retraction",
  withdrawn: "upstream_retraction",
  deleted: "upstream_retraction",
  withheld: "source_status",
};
/** Flags all that rests on an edition's case, and keeps which edition moved and how, since the event names the case
 *  alone; or does nothing for a move that was set off before, which a copy put back reads again from the first. It
 *  answers what was flagged. */
// canon:39qx6c — A superseded case leaves everything that cited it needing re-evaluation
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export function setOffMove(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { at, became, moved }: { readonly at: EditionRef; readonly became: Became; readonly moved: string },
): readonly Id<string>[] {
  const [done] = state.rows(
    sql`SELECT 1 FROM ${EDITION_MOVED} WHERE published_case = ${at.case} AND edition = ${at.edition} AND became = ${became} AND moved = ${moved}`,
  );
  if (done !== undefined) return [];
  const event: CascadeEvent = { cause: CAUSE[became], source: at.case };
  const { flagged } = must(cascade(state.given.record, tx, ctx, event), "a cascade of an edition");
  // The record gives an event its instant, which is read from what it flagged; nobody asks after one that flagged none.
  const [first] = flagged;
  const setOff = first === undefined ? null : (eventsOn(state, ctx, first).at(-1)?.at ?? null);
  runIn(
    tx,
    sql`INSERT INTO ${EDITION_MOVED} (published_case, edition, became, moved, at) VALUES (${at.case}, ${at.edition}, ${became}, ${moved}, ${setOff})`,
  );
  return flagged;
}

// canon:cqpe2q — A cascade flags every direct dependent
// canon:evhzgm — A withdrawal raises re-evaluation notices on everything that rests on the withdrawn edition
export const heldFlag: typeof C.heldFlag = (held, question) => {
  const state = State.of(held);
  const alike = (a: Event, b: Event) => a.source === b.source && a.at === b.at;
  const all = eventsOn(state, state.given.whole(), question);
  // One retirement can set off two, the record's own and this package's (`flagOthers`), in one act and at one instant.
  const events = all.filter(
    (event, place) =>
      !parseId(INQUIRY_ID, event.source).ok ||
      !all.slice(0, place).some((one) => one.cause === event.cause && alike(one, event)),
  );
  return events.map((event, place) => {
    const moves = state.rows(
      sql`SELECT edition, became FROM ${EDITION_MOVED} WHERE published_case = ${event.source} AND at = ${event.at} ORDER BY n`,
    );
    // Moves of one case set off at one instant are told apart by their order. A flag settled between two has the later.
    const after = events.slice(place + 1).filter((one) => alike(one, event)).length;
    const move = moves[moves.length - 1 - after];
    const edition =
      move === undefined
        ? null
        : {
            at: { case: event.source as Id<"CASE">, edition: Number(move.edition) },
            became: String(move.became) as Became,
          };
    return { ...event, edition };
  });
};

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const settleHeldFlag: typeof C.settleHeldFlag = (held, open, ctx, question, reevaluation) => {
  const state = State.of(held);
  const tx = joined(state, open);
  const view = viewOf(state, ctx, question);
  if (view === null) throw new Error("question-keeping: the flag of a question not held is settled");
  tellOwed(state, tx, question);
  must(recordReevaluation(state.given.record, tx, ctx, view.id, view.version, reevaluation), "a re-evaluation");
};
