// The consumer that expunges what was suggested of a document expunged, what an AI suggested of a letter's file that gave
// way while the letter stays, and what a member's expunging began and left. It reads the feed of `intake/withholding` and
// the record's cascades, each by a position of its own, does a document before it marks it done, and may be stopped at any
// instant or run twice.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadePosition, cascadesSetOff, originalsOf } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHoldOf, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { againAt, expungeLeft, leftToExpunge, removeWords, type Suggested, suggestedOf } from "./expunging.ts";
import { keep, kept, runIn, type State } from "./state.ts";
import { KEPT } from "./tables.ts";
import { accept, must } from "./values.ts";

const FEED = "documents gone";
/** The record's cascades, which tell of a letter whose file gave way. */
const CASCADES = "cascades of corpus";
const PAGE = 200;
/** The most of each that one firing takes: what a member's act left, documents that waited (`WAITS`), and the feed. */
const BATCH = 20;
/** What was suggested of a document goes the way that the document went, and no hold keeps it. Before locks are
 *  registered one may: such a document is remembered by itself, with the ground, the member and when it is tried again,
 *  so that the feed goes on past it and what is removed after it doesn't wait for that hold's end. */
const WAITS = "waits for a hold: ";

type Gone = Suggested & { readonly ground: ExpungeGround; readonly by: Actor };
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
/** The name under which it waits: each file of a letter by itself, beside the letter's own expunging. */
const waitsAs = ({ document, until }: Suggested): string => `${WAITS}${document}${until === null ? "" : `/${until}`}`;
const keepWaiting = (state: State, tx: Transaction, gone: Gone): void => {
  const again = againAt(state);
  const { document, until, ground, by } = gone;
  keep(tx, waitsAs(gone), JSON.stringify({ document, until, ground, by, again } satisfies Waiting));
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

/** Expunges what was suggested of a document, or of a file of it that gave way, and marks it done in the same commit;
 *  answers whether it did, or a hold keeps it, as one does only before locks are registered. */
const removeOf = async (state: State, gone: Gone, mark: Parameters<State["transact"]>[1]) => {
  const { document, ground, by } = gone;
  if (suggestedOf(state, gone).length === 0) return state.transact(null, mark).ok;
  // It goes the way that the document went, and with locks registered waits for nothing.
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  const asking = { over: { form: "bundle", bundle: document }, ground: ground.ground, follows: document } as const;
  const done = await askHoldOf(state.given.store, asking, (hold) =>
    state.transact(null, (tx) => {
      const removal = { ground, reason: null, by, at: state.instant(), session: null };
      const removed = removeWords(tx, suggestedOf(state, gone), removal, hold);
      return removed.ok ? mark(tx) : removed;
    }),
  );
  return done.ok;
};

/** Reads the record's cascades on, and removes what an AI suggested of each file that gave way since, on the ground and in
 *  the name of the act that it followed. It answers how many there were. No wake of this consumer's tells that more is
 *  left, so none is. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
async function filesGone(state: State, ctx: CallContext): Promise<number> {
  for (let files = 0; ; ) {
    const held = kept(state, CASCADES);
    const from = held === null ? null : (Number(held) as CascadePosition);
    const { record } = state.given;
    const { cascades, next } = must(cascadesSetOff(record, ctx, "corpus", from, PAGE), "the corpus's cascades");
    if (cascades.length === 0 || next === null) return files;
    const changed = cascades.flatMap(({ event }) => (event.cause === "source_status" ? [event.source] : []));
    for (const document of new Set(changed))
      for (const { at: until, ground, by } of originalsOf(record, document).gone) {
        const one: Gone = { document, until, ground, by };
        const done = await removeOf(state, one, () => accept(true));
        if (!done)
          state.transact(null, (tx) => {
            keepWaiting(state, tx, one);
            return accept(true);
          });
        files += 1;
      }
    state.transact(null, (tx) => accept(keep(tx, CASCADES, next)));
    if (cascades.length < PAGE) return files;
  }
}

export const goneConsumer = (state: State): ConsumerSpec => ({
  name: "docket-expunged",
  // After the packages whose feeds it reads: intake's consumers come before it.
  phase: must(parsePhase(6), "the phase"),
  // Asked afresh from what is held. What was refused wants the alarm when it is tried again, and not before. The
  // cascades can't be asked here, without a call's context: a file that gives way leaves the alarm at hand, and every
  // firing reads them.
  wake: (now: Instant) => (isOwed(state) ? now : nextAgain(state)),
  due: () => "every_firing",
  holdsItself: false,
  async run(ctx) {
    const now = state.instant();
    const isDue = ({ again }: { readonly again: Instant }) => again <= now;
    const left = leftToExpunge(state, BATCH).filter(isDue);
    for (const one of left) await expungeLeft(state, one);
    const waited = waiting(state).filter(isDue).slice(0, BATCH);
    for (const one of waited) {
      const done = await removeOf(state, one, (tx) => {
        runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${waitsAs(one)}`);
        return accept(true);
      });
      if (!done)
        state.transact(null, (tx) => {
          keepWaiting(state, tx, one);
          return accept(true);
        });
    }
    const { gone } = documentsGone(state.given.withholding, after(state), BATCH);
    for (const { position, document, ground, by } of gone) {
      const one: Gone = { document, until: null, ground, by };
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
    const files = await filesGone(state, ctx);
    // What was refused was put off for a day, so each run gets on, though what is due next is as old as what it took.
    return { endedRows: left.length + waited.length + gone.length + files > 0 };
  },
});
