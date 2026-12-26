// The consumer that removes the words written on a document expunged. It reads the feed of `intake/withholding` by a position
// of its own, does a piece before it marks it done, and may be stopped at any instant or run twice. What a litigation hold
// stops is set apart, so that what comes after it is read on, and is tried again once a day.
import type { CaptureFeedPosition } from "@civicsmith/intake-capture";
import { documentsGone } from "@civicsmith/intake-withholding";
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Actor, askHold, type ExpungeGround, sql, type Transaction } from "@civicsmith/kernel-store";
import { removeWords } from "./acts.ts";
import { keep, runIn, type State } from "./state.ts";
import { KEPT, NOTE } from "./tables.ts";
import { accept, must } from "./values.ts";

const FEED = "documents gone";
const BATCH = 20;
/** Before the position of a document set apart, the name under which `kept` holds it. */
const WAITING = "waiting/";
/** How long after a hold stopped a removal it is tried again: a hold's end is told to nobody here. */
const AGAIN = 24 * 60 * 60 * 1000;

type Gone = { readonly document: string; readonly ground: ExpungeGround; readonly by: Actor };
/** A document whose notes wait for a hold to end, and when they were last tried. */
type Waiting = Gone & { readonly tried: Instant };

const after = (state: State): CaptureFeedPosition | null => {
  const held = state.kept(FEED);
  return held === null ? null : (Number(held) as CaptureFeedPosition);
};
const isOwed = (state: State): boolean => documentsGone(state.given.withholding, after(state), 1).gone.length > 0;

/** What waits for a hold, each with its name and the instant from which it is tried again, the first of them first. */
const waiting = (state: State) =>
  state
    .rows(sql`SELECT name, value FROM ${KEPT} WHERE name LIKE ${`${WAITING}%`}`)
    .map(({ name, value }) => {
      const { tried, ...gone } = JSON.parse(String(value)) as Waiting;
      return { name: String(name), gone, again: instantAt(Date.parse(tried) + AGAIN, "millisecond") };
    })
    .sort((a, b) => Date.parse(a.again) - Date.parse(b.again));

/** When there is something to do, asked afresh of what is held and never remembered; `null` with nothing owed. While a
 *  hold stands it is an instant to come: a wake of now would change at each asking, and have the alarm fire without end. */
// canon:gcrkad — A consumer whose wake does not advance and is already past is held
const wanted = (state: State, now: Instant): Instant | null =>
  isOwed(state) ? now : (waiting(state)[0]?.again ?? null);

/** Removes the words of the notes on a document, with `mark` in the same transaction, as the last of it; or, where a hold
 *  stops that, sets the document apart under its name, with `stopped` beside. */
async function remove(
  state: State,
  { document, ground, by }: Gone,
  name: string,
  { mark, stopped }: { readonly mark: (tx: Transaction) => void; readonly stopped: (tx: Transaction) => void },
): Promise<void> {
  const done = await askHold(state.given.store, { form: "bundle", bundle: document as never }, (hold) =>
    state.transact(null, (tx) => {
      for (const { note } of state.rows(sql`SELECT note FROM ${NOTE} WHERE document = ${document}`)) {
        const removed = removeWords(state, tx, String(note), ground, by, hold);
        if (!removed.ok) return removed;
      }
      mark(tx);
      return accept(true);
    }),
  );
  if (done.ok) return;
  state.transact(null, (tx) => {
    keep(tx, name, JSON.stringify({ document, ground, by, tried: state.instant() } satisfies Waiting));
    stopped(tx);
    return accept(true);
  });
}

export const goneConsumer = (state: State): ConsumerSpec => ({
  name: "notes-gone",
  // After the packages whose feeds it reads: intake's consumers come before it.
  phase: must(parsePhase(6), "the phase"),
  wake: (now) => wanted(state, now),
  due: (now) => wanted(state, now),
  holdsItself: false,
  async run() {
    const again = waiting(state).filter((one) => Date.parse(one.again) <= state.given.clock.now());
    for (const { name, gone } of again.slice(0, BATCH))
      await remove(state, gone, name, {
        mark: (tx) => void runIn(tx, sql`DELETE FROM ${KEPT} WHERE name = ${name}`),
        stopped: () => undefined,
      });
    const { gone } = documentsGone(state.given.withholding, after(state), BATCH);
    for (const one of gone) {
      const read = (tx: Transaction) => keep(tx, FEED, one.position);
      await remove(state, one, `${WAITING}${one.position}`, { mark: read, stopped: read });
    }
    return { endedRows: again.length + gone.length > 0 };
  },
});
