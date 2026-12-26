// The consumer `reevaluation-moves`. It reads the feeds beneath, looks whole at every finding a change reaches, and comes
// round to each once a day. From a look it keeps what `lookAt` can't tell at a reading: when a cause was first met, how
// often a strength fell, and when it looked.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type QuestionId, servesNow } from "@civicsmith/slice-inquiry";
import { causeId } from "./causes.ts";
import { editionsOf } from "./editions.ts";
import { FEED_NAMES, hasTold, hear } from "./feeds.ts";
import { flagsOn } from "./heard.ts";
import { nextLeaving, removeLeaving } from "./leaving.ts";
import { forgetLooked, lookedAt, meet, nextLook, timesAsked, waiting } from "./met.ts";
import { type Look, lookAt, Reading } from "./reading.ts";
import { writeRests } from "./rests.ts";
import type { State } from "./state.ts";
import { meetStrength } from "./strengths.ts";
import { tell } from "./telling.ts";
import { accept, must } from "./values.ts";

/** Each finding is looked at whole once in this long, and so is what a hold kept from being removed. */
const CADENCE = 24 * 60 * 60_000;
/** How many things told are read of each feed in a firing, and how many questions are looked at. */
const TOLD_A_FIRING = 200;
const LOOKS_A_FIRING = 20;
/** How many of those that wait are weighed by what work on them serves. */
const WEIGHED = 500;

const before = (now: Instant): Instant => instantAt(Date.parse(now) - CADENCE, "millisecond");

/** What is looked at next: what has waited longer than a whole cadence, the longest first, then by what work serves. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
function nextUp(state: State, now: Instant): readonly string[] {
  const all = waiting(state, before(now), CADENCE, WEIGHED);
  if (all.length <= LOOKS_A_FIRING) return all.map(({ question }) => question);
  const late = all.filter(({ since }) => Date.parse(since) < Date.parse(before(now)));
  const rank = { objective_gap: 0, aspiration: 1 } as const;
  const others = all
    .slice(late.length)
    .map(({ question }) => {
      const serves = servesNow(state.given.inquiries, question as QuestionId);
      return { question, rank: serves === null ? 2 : rank[serves] };
    })
    .sort((a, b) => a.rank - b.rank);
  return [...late, ...others].slice(0, LOOKS_A_FIRING).map(({ question }) => question);
}

/** The imported editions a question rests on that carry an open flag, each as one thing met: only a member may read a
 *  flag, so the look itself meets none. */
const flagsMet = (state: State, question: string, legs: Look["legs"]) =>
  legs.flatMap(({ target }) => {
    if (target.kind !== "imported_finding") return [];
    const thing = target.imported;
    const { open, raised } = flagsOn(state, thing);
    return open === 0
      ? []
      : [{ cause: causeId(question, "flagged", thing, raised), code: "flagged" as const, thing, since: null }];
  });

/** Looks whole at one question, and keeps what the look met. */
async function look(state: State, ctx: CallContext, question: string): Promise<void> {
  const asked = timesAsked(state, question);
  const at = state.instant();
  const looked = await lookAt(new Reading(state, ctx), question);
  state.transact(null, (tx) => {
    if (!looked.ok) {
      writeRests(tx, question, [], []);
      forgetLooked(tx, question);
      return accept(true);
    }
    const { legs, causes, unread, strengths, heldBack } = looked.value;
    writeRests(tx, question, legs, editionsOf(state, question));
    for (const one of strengths) meetStrength(state, tx, question, one.strength, one.now, one.then);
    const flagged = flagsMet(state, question, legs);
    if (meet(state, tx, question, [...causes, ...flagged], state.instant()).length > 0)
      tell(state, tx, "finding_moved", question, null);
    lookedAt(tx, question, {
      at,
      asked,
      stands: flagged.length > 0 || causes.length > 0 || unread.length > 0,
      heldBack,
    });
    return accept(true);
  });
}

export const movesConsumer = (state: State): ConsumerSpec => ({
  name: "reevaluation-moves",
  // After every package whose feed it reads.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => {
    if (FEED_NAMES.some((feed) => hasTold(state, feed))) return now;
    const wanted = [nextLook(state, now, CADENCE), nextLeaving(state, now, CADENCE)].filter((one) => one !== null);
    return wanted.sort()[0] ?? null;
  },
  // The feed of the calculations can be read only in the call of a firing, so each firing reads it.
  due: () => "every_firing",
  holdsItself: false,
  async run(ctx, began) {
    let ended = false;
    for (const feed of FEED_NAMES) ended = hear(state, ctx, feed, TOLD_A_FIRING, began) || ended;
    ended = (await removeLeaving(state, before(began))) || ended;
    for (const question of nextUp(state, began)) {
      await look(state, ctx, question);
      ended = true;
    }
    return { endedRows: ended };
  },
});
