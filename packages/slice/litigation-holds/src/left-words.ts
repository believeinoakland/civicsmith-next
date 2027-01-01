// What goes once no hold stands: every locked copy; and what a hold kept of an AI's words, as a member who isn't told them
// removed their own above them, which each package takes by one answer for the whole team. Here is told when, since the
// holds are.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { askHold, isLocked, releaseLocked, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { anyStands } from "./held.ts";
import { keep, State, unkeep } from "./state.ts";
import { DEED } from "./tables.ts";
import { accept, eachInTurn, must, refuse, textOf } from "./values.ts";

const NAME: C.LitigationHoldsConsumer = "left-words";
/** The most that each package takes in one transaction. */
const BATCH = 20;
/** The most rows of locked copies that go in one. */
const COPIES = 1000;
/** When a pass over every package last left nothing; and before when none is tried again, after one that didn't. */
const WHOLE = "left-words/whole";
const AGAIN = "left-words/again";
const aDayAfter = (instant: Instant): Instant => new Date(Date.parse(instant) + 86_400_000).toISOString() as Instant;

export const registerLeftWordsTakers: typeof C.registerLeftWordsTakers = (handle, takers) => {
  const state = State.of(handle);
  if (state.hasBegun || state.takers !== null) return refuse("source_taken");
  state.takers = takers;
  return accept(true);
};

/** When the next pass is, and whether a hold ended since the last, for which alone the instance is woken. A pass is a day
 *  after the last hold ended, so that nobody learns by it that one did, and what was removed as it ended is there too. */
// canon:18xbfb — An idle instance holds no alarm and spends nothing
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function next(state: State, now: Instant): { readonly at: Instant; readonly isOwed: boolean } | null {
  const isLeft = isLocked(state.given.store, null);
  if ((state.takers === null && !isLeft) || anyStands(state)) return null;
  const [last] = state.rows(sql`SELECT max(at) AS at FROM ${DEED} WHERE did = 'released'`);
  const released = textOf(last?.at) as Instant | null;
  const whole = state.kept(WHOLE) as Instant | null;
  const again = state.kept(AGAIN) as Instant | null;
  const isOwed = isLeft || (released !== null && (whole === null || released >= whole));
  const from = isOwed ? released : whole;
  const at = from === null ? now : aDayAfter(from);
  return { at: again !== null && again > at ? again : at, isOwed };
}

/** Notes how a pass begun at an instant went. */
const note = (state: State, began: Instant, isWhole: boolean): void =>
  void state.transact(null, (tx) => {
    if (isWhole) {
      keep(tx, WHOLE, began);
      unkeep(tx, AGAIN);
    } else keep(tx, AGAIN, aDayAfter(began));
    return accept(true);
  });

export const leftWordsConsumer = (state: State): ConsumerSpec => ({
  name: NAME,
  phase: must(parsePhase(8), "the phase"),
  wake(now) {
    const one = next(state, now);
    return one?.isOwed ? one.at : null;
  },
  due: (now) => next(state, now)?.at ?? null,
  holdsItself: false,
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  async run(_ctx, began) {
    let isMore: boolean | null;
    try {
      const { store } = state.given;
      // An asking is answered "none" where a hold stands that doesn't refuse it, so the holds themselves are looked at.
      isMore = await askHold(store, { form: "whole" }, (hold) =>
        hold.stands === false && !anyStands(state)
          ? eachInTurn(state.takers?.() ?? [], ({ take }) => take(hold, BATCH) >= BATCH)
          : null,
      );
      if (isMore === false) isMore = await releaseLocked(store, COPIES);
    } catch (failure) {
      note(state, began, false);
      throw failure;
    }
    // Where one may have more, nothing is noted, and it is run again.
    if (isMore !== true) note(state, began, isMore === false);
    return { endedRows: isMore === true };
  },
});
