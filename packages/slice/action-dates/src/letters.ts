// Recording what was sent and what came back, with the date of the next stage in the same commit. The letter is
// written by `slice/action`, the date here; if either refuses, neither is written.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import {
  type ActRefused,
  armActions,
  type EntryShown,
  entryIn,
  receivedIn,
  responseOf,
} from "@civicsmith/slice-action";
import type * as C from "../contract.ts";
import type { State } from "./state.ts";
import { accept, isObject } from "./values.ts";
import { stateIn } from "./write.ts";

/** Records a letter by what writes it, and the date it carries, within an open transaction. */
function withNext<K extends string>(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  next: C.ClockAsked | null,
  written: Outcome<EntryShown, K, OffendingItems>,
): Outcome<EntryShown, K | ActRefused | C.ClockRefused, OffendingItems> {
  if (!written.ok || next === null) return written;
  const { action, entry } = written.value;
  const stated = stateIn(state, tx, ctx, { action, entry, states: next });
  return stated.ok ? written : stated;
}

/** What `recordSent` writes, within an open transaction, for `recordSentFor` too. */
// canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
export const sentIn = (state: State, tx: Transaction, ctx: CallContext, { next, ...sent }: C.SentWithNext) =>
  withNext(state, tx, ctx, next, entryIn(state.given.actions, tx, ctx, sent));

export async function recordSentRun(state: State, ctx: CallContext, states: C.SentWithNext) {
  const done = state.transact(ctx, (tx) => sentIn(state, tx, ctx, states));
  if (!done.ok) return done;
  await arm(state.given.scheduler);
  return accept({ entry: done.value });
}

/** The date a reply brings, where it states the day itself: said by this very reply, whose id it now has. */
// canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
function saidHere(next: C.ClockAsked | null, written: Outcome<EntryShown, string, OffendingItems>) {
  if (next === null || !written.ok || !isObject(next.basis)) return next;
  const { basis } = next;
  return basis.basis === "other_side" && basis.said === null
    ? { ...next, basis: { ...basis, said: written.value.entry } }
    : next;
}

/** The reply is committed before its follower is asked, and stands whatever comes of that. */
export async function recordReceivedRun(state: State, ctx: CallContext, { next, ...came }: C.ReceivedWithNext) {
  const { actions, scheduler } = state.given;
  const done = state.transact(ctx, (tx) => {
    const written = receivedIn(actions, tx, ctx, came);
    return withNext(state, tx, ctx, saidHere(next, written), written);
  });
  if (!done.ok) return done;
  await arm(scheduler);
  await armActions(actions);
  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  const reply = state.follower === null ? null : responseOf(actions, done.value.entry);
  if (reply !== null) {
    try {
      await state.follower?.(ctx, reply);
    } catch {
      // What it came to is told by its own package (`ReplyFollower`).
    }
  }
  return accept({ entry: done.value });
}
