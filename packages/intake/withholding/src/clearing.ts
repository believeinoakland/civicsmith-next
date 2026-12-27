// The consumer that clears what is kept beside a removal, and of a copy that a letter's file gave way to, once nothing
// holds the bytes any longer. A holder may go by an
// act of its own, by a purge, or by the inbox letting a file go, so all that is kept is looked at once a day. It is due
// at once after each removal too, whether or not anything is kept, so that a firing asks every other consumer then:
// those that read `documentsGone` are of packages above, whose alarm nothing here can arm.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { clearCopies, clearIfDone, isCopyNoted, keptAfter } from "./remains.ts";
import { keep, type State } from "./state.ts";
import { accept, must } from "./values.ts";

const DAY = 24 * 60 * 60_000;
/** How long a run may hold its claim, far past what one takes. */
const CLAIM = 10 * 60_000;
const BATCH = 100;

const later = (from: Instant, by: number): Instant => instantAt(Date.parse(from) + by, "millisecond");

/** When a run is wanted: once a claim ends; at once after a removal, or where a round is under way; else a day after the
 *  last one. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
function wanted(state: State, now: Instant): Instant | null {
  const until = state.kept("until");
  if (state.kept("removed") !== null) return (until as Instant | null) ?? now;
  if (keptAfter(state, 0, 1).length === 0 && !isCopyNoted(state)) return null;
  if (until !== null) return until as Instant;
  const looked = state.kept("looked");
  return state.kept("reached") !== null || looked === null ? now : later(looked as Instant, DAY);
}

export const clearConsumer = (state: State): ConsumerSpec => ({
  name: "withholding-clear",
  // Before the files themselves are cleared, and after whatever may let one go.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  async run() {
    const claimed = state.transact(null, (tx) => {
      const now = state.instant();
      const until = state.kept("until");
      if (until !== null && until > now) return accept(false);
      keep(tx, "until", later(now, CLAIM));
      keep(tx, "removed", null);
      return accept(true);
    });
    if (!must(claimed, "a claim")) return { endedRows: false };
    const done = state.transact(null, (tx) => {
      const share = keptAfter(state, Number(state.kept("reached") ?? 0), BATCH);
      const cleared = share.filter((removal) => clearIfDone(state, tx, removal)).length;
      const isWhole = share.length < BATCH;
      keep(tx, "reached", isWhole ? null : (share.at(-1) ?? null));
      if (isWhole) {
        clearCopies(state, tx);
        keep(tx, "looked", state.instant());
      }
      keep(tx, "until", null);
      return accept(cleared);
    });
    return { endedRows: must(done, "a round") > 0 };
  },
});
