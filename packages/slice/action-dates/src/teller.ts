// Who tells of a date (the contract's rule): one function, for what a date's page says, for the item of one that
// passed, and for a step's own day.
import { type ObligationId, type OccurrenceKey, obligationOf, startedBy } from "@civicsmith/substrate-obligations";
import { theDay, toSecond } from "./days.ts";
import type { Eyes } from "./eyes.ts";
import type { HeldClock } from "./held.ts";
import { daysDue, dueOf } from "./stands.ts";
import { must } from "./values.ts";

/** The name under which the root registers `requestsSent` of `slice/action-keeping`: what the team sent, by which a duty
 *  to answer it starts. */
const SENT = "requests_sent";

/** The adopted duty that tells of a date to this call in this package's place, or `null` where none does and this one
 *  tells it: a duty that stands and that the call may see, that what the team sent set running, and that falls due on the same day.
 *  What can't be read is no such duty, so that a date is told by somebody. */
// canon:xenz0n — One date gives one reminder
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
export async function teller(
  eyes: Eyes,
  date: HeldClock,
): Promise<{ readonly obligation: ObligationId; readonly occurrence: OccurrenceKey } | null> {
  const { state, ctx } = eyes;
  const sending = sendingOf(eyes, date);
  if (sending === null || eyes.hides(date, date.event)) return null;
  const due = daysDue(dueOf(state, ctx, date.basis));
  if (due === null) return null;
  const asOf = toSecond(state.instant());
  const { started } = must(
    await startedBy(state.given.obligations, ctx, SENT, sending, asOf),
    "what a sending started",
  );
  for (const { obligation, occurrence } of started) {
    const its = daysDue(occurrence.due as Parameters<typeof daysDue>[0]);
    if (its === null || its.first !== due.first || its.last !== due.last) continue;
    // One withdrawn is still what the sending started, and tells nobody of anything.
    const duty = obligationOf(state.given.obligations, ctx, obligation, state.today());
    if (duty.ok && duty.value.withdrawn === null) return { obligation, occurrence: occurrence.key };
  }
  return null;
}
/** The sending a rule's date is counted from: the one that carries it, else the one received or sent on its first day. */
function sendingOf(eyes: Eyes, { action, entry, basis }: HeldClock) {
  if (basis.basis !== "rule") return null;
  const sent = eyes.entries(action).filter((one) => one.is === "sent" && one.stands);
  if (entry !== null) return sent.find((one) => one.entry === entry)?.entry ?? null;
  const from = "at" in basis.anchor ? theDay(basis.anchor.at) : null;
  return (from === null ? undefined : sent.find((one) => theDay((one.receipt ?? one).at) === from))?.entry ?? null;
}
