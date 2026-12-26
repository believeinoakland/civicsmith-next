// The consumer that expunges what was suggested of a document expunged, and what a member's expunging began and left. It
// reads the feed of `intake/withholding` by a position of its own, does a document before it marks it done, and may be
// stopped at any instant or run twice.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHold, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { againAt, expungeLeft, leftToExpunge, removeWords, suggestedOf } from "./expunging.ts";
import { keep, kept, runIn, type State } from "./state.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

const FEED = "documents gone";
/** The most of each that one firing takes: what a member's act left, documents that waited for a hold, and the feed. */
const BATCH = 20;
/** A document whose suggestions a hold keeps is remembered by itself, with the ground, the member and when it is tried
 *  again, so that the feed goes on past it and what is removed after it doesn't wait for that hold's end. */
const WAITS = "waits for a hold: ";

type Gone = { readonly document: Id<string>; readonly ground: ExpungeGround; readonly by: Actor };
type Waiting = Gone & { readonly again: Instant };

const after = (state: State): CaptureFeedPosition | null => {
  const held = kept(state, FEED);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
const waiting = (state: State): readonly Waiting[] =>
  state
    .rows(sql`SELECT value FROM ${KEPT} WHERE substr(name, 1, ${WAITS.length}) = ${WAITS}`)
    .map(({ value }) => JSON.parse(String(value)) as Waiting)
    .sort((a, b) => a.again.localeCompare(b.again));
const keepWaiting = (state: State, tx: Transaction, gone: Gone): void => {
  const again = againAt(state);
  const { document, ground, by } = gone;
  keep(tx, `${WAITS}${document}`, JSON.stringify({ document, ground, by, again } satisfies Waiting));
};
/** When something that waited is tried next; `null` where nothing waits. */
const nextAgain = (state: State): Instant | null => {
  const [soonest] = [waiting(state)[0], leftToExpunge(state, 1)[0]]
    .flatMap((one) => (one === undefined ? [] : [one.again]))
    .sort();
  return soonest ?? null;
};
/** Whether the feed has something not read yet. */
const isOwed = (state: State): boolean => documentsGone(state.given.withholding, after(state), 1).gone.length > 0;

/** Expunges what was suggested of a document, and marks it done in the same commit; answers whether it did, or a hold
 *  keeps it. */
const removeOf = async (state: State, { document, ground, by }: Gone, mark: Parameters<State["transact"]>[1]) => {
  if (suggestedOf(state, document).length === 0) return state.transact(null, mark).ok;
  const done = await askHold(state.given.store, { form: "bundle", bundle: document }, (hold) =>
    state.transact(null, (tx) => {
      const removal = { ground, reason: null, by, at: state.instant(), session: null };
      const removed = removeWords(tx, suggestedOf(state, document), removal, hold);
      return removed.ok ? mark(tx) : removed;
    }),
  );
  return done.ok;
};

export const goneConsumer = (state: State): ConsumerSpec => ({
  name: "docket-expunged",
  // After the packages whose feeds it reads: intake's consumers come before it.
  phase: must(parsePhase(6), "the phase"),
  // Both are asked afresh from what is held. What a hold keeps wants the alarm when it is tried again, and not before.
  wake: (now: Instant) => (isOwed(state) ? now : nextAgain(state)),
  due: () => (isOwed(state) ? "every_firing" : nextAgain(state)),
  holdsItself: false,
  async run() {
    const now = state.instant();
    const isDue = ({ again }: { readonly again: Instant }) => again <= now;
    const left = leftToExpunge(state, BATCH).filter(isDue);
    for (const one of left) await expungeLeft(state, one);
    const waited = waiting(state).filter(isDue).slice(0, BATCH);
    for (const one of waited) {
      const done = await removeOf(state, one, (tx) => {
        runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${`${WAITS}${one.document}`}`);
        return accept(true);
      });
      if (!done)
        state.transact(null, (tx) => {
          keepWaiting(state, tx, one);
          return accept(true);
        });
    }
    const { gone } = documentsGone(state.given.withholding, after(state), BATCH);
    for (const { position, ...one } of gone) {
      const mark = (tx: Transaction) => {
        keep(tx, FEED, position);
        return accept(true);
      };
      const done = await removeOf(state, one, mark);
      if (!done)
        state.transact(null, (tx) => {
          keepWaiting(state, tx, one);
          return mark(tx);
        });
    }
    // What a hold keeps was put off for a day, so each run gets on, though what is due next is as old as what it took.
    return { endedRows: left.length + waited.length + gone.length > 0 };
  },
});
