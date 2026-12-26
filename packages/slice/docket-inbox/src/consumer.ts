// The consumer that expunges what was suggested of a document expunged. It reads the feed of `intake/withholding` by a
// position of its own, does a document before it marks it done, and may be stopped at any instant or run twice.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHold, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { removeWords, suggestedOf } from "./expunging.ts";
import { keep, kept, runIn, type State } from "./state.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

const FEED = "documents gone";
const BATCH = 20;
/** A document whose suggestions a hold keeps is remembered by itself, with the ground, the member and when it is tried
 *  again, so that the feed goes on past it and what is removed after it doesn't wait for that hold's end. */
const WAITS = "waits for a hold: ";
/** Nothing tells this package that a hold ended, so it asks once a day. */
const AGAIN_AFTER = 24 * 60 * 60_000;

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
  const again = instantAt(state.given.clock.now() + AGAIN_AFTER, "millisecond");
  const { document, ground, by } = gone;
  keep(tx, `${WAITS}${document}`, JSON.stringify({ document, ground, by, again } satisfies Waiting));
};
/** Whether the feed has something not read yet. */
const isOwed = (state: State): boolean => documentsGone(state.given.withholding, after(state), 1).gone.length > 0;

/** Expunges what was suggested of a document, and marks it done in the same commit; answers whether it did, or a hold
 *  keeps it. */
const removeOf = async (state: State, { document, ground, by }: Gone, mark: Parameters<State["transact"]>[1]) => {
  if (suggestedOf(state, document).length === 0) return state.transact(null, mark).ok;
  const done = await askHold(state.given.store, { form: "bundle", bundle: document }, (hold) =>
    state.transact(null, (tx) => {
      const removal = { ground, reason: null, by, at: state.instant() };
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
  wake: (now: Instant) => (isOwed(state) ? now : (waiting(state)[0]?.again ?? null)),
  due: () => (isOwed(state) ? "every_firing" : (waiting(state)[0]?.again ?? null)),
  holdsItself: false,
  async run() {
    let ended = false;
    const now = state.instant();
    for (const one of waiting(state).filter(({ again }) => again <= now)) {
      const done = await removeOf(state, one, (tx) => {
        runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${`${WAITS}${one.document}`}`);
        return accept(true);
      });
      if (!done)
        state.transact(null, (tx) => {
          keepWaiting(state, tx, one);
          return accept(true);
        });
      ended ||= done;
    }
    for (const { position, ...one } of documentsGone(state.given.withholding, after(state), BATCH).gone) {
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
      ended = true;
    }
    return { endedRows: ended };
  },
});
