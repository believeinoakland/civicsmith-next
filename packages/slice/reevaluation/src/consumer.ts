// The consumer `reevaluation-moves`. It reads the feeds beneath, looks whole at every finding a change reaches, and comes
// round to each once a day. From a look it keeps what `lookAt` can't tell at a reading: when a cause was first met, how
// often a strength fell, and when it looked.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { purgesSoFar } from "@civicsmith/kernel-store";
import { basesOf } from "./bases.ts";
import { calculationMoves, isNewSince, marksUnder } from "./calculations.ts";
import { causeId } from "./causes.ts";
import { dutyMoves, isNewDutyMove } from "./duties.ts";
import { editionsOf } from "./editions.ts";
import { FEED_NAMES, hasTold, hear } from "./feeds.ts";
import { flagsOn } from "./heard.ts";
import { nextLeaving, removeLeaving } from "./leaving.ts";
import {
  flaggedAtLastLook,
  forgetLooked,
  lastLook,
  lookedAt,
  meet,
  nextLook,
  nextUp,
  owe,
  timesAsked,
  weigh,
} from "./met.ts";
import { type Look, lookAt, Reading } from "./reading.ts";
import { writeNamed, writeRests } from "./rests.ts";
import { keep, type State } from "./state.ts";
import { meetStrength } from "./strengths.ts";
import { tell } from "./telling.ts";
import { accept, must } from "./values.ts";

/** Each finding is looked at whole once in this long, and so is what a hold kept from being removed. */
const CADENCE = 24 * 60 * 60_000;
/** How many things told are read of each feed in a firing, and how many questions are looked at. */
const TOLD_A_FIRING = 200;
const LOOKS_A_FIRING = 20;
/** How many of those that wait are weighed anew in a firing by what work on them serves. */
const WEIGHED = 500;

const before = (now: Instant): Instant => instantAt(Date.parse(now) - CADENCE, "millisecond");

const WEIGHED_TO = "weighed to";
/** What is looked at in this firing. Where more waits than it takes, a part of all that waits is weighed anew first. */
function takes(state: State, now: Instant): readonly string[] {
  const next = nextUp(state, now, CADENCE, LOOKS_A_FIRING);
  if (next.length < LOOKS_A_FIRING) return next;
  state.transact(null, (tx) => {
    keep(tx, WEIGHED_TO, weigh(state, tx, before(now), state.kept(WEIGHED_TO) ?? "", WEIGHED) ?? "");
    return accept(true);
  });
  return nextUp(state, now, CADENCE, LOOKS_A_FIRING);
}

const PURGES = "purges";
const purges = (state: State): string => String(purgesSoFar(state.given.store));
/** After a purge, has every question looked at on which the record's flag stands: an event under it may be nobody's now,
 *  which only a look that sees everything can tell. Answers whether there was one. */
function hearPurges(state: State, at: Instant): boolean {
  const now = purges(state);
  if (now === state.kept(PURGES)) return false;
  state.transact(null, (tx) => {
    owe(state, tx, flaggedAtLastLook(state), at);
    keep(tx, PURGES, now);
    return accept(true);
  });
  return true;
}

/** The imported editions a question rests on that carry an open flag, each as one thing met: only a member may read a
 *  flag, so the look itself meets none. */
const flagsMet = (state: State, question: string, legs: Look["legs"]) =>
  legs.flatMap(({ target }) => {
    if (target.kind !== "imported_finding") return [];
    const thing = target.imported;
    const { open, raised, last } = flagsOn(state, thing);
    return open === 0
      ? []
      : [{ cause: causeId(question, "flagged", thing, raised), code: "flagged" as const, thing, since: last }];
  });

/** Looks whole at one question, and keeps what the look met. */
async function look(state: State, ctx: CallContext, question: string): Promise<void> {
  const asked = timesAsked(state, question);
  const at = state.instant();
  const known = basesOf(state, ctx, question);
  const marks = marksUnder(state, known.ok ? known.value : []);
  const looked = await lookAt(new Reading(state, ctx), question);
  state.transact(null, (tx) => {
    if (!looked.ok) {
      writeRests(tx, question, [], []);
      forgetLooked(tx, question);
      return accept(true);
    }
    const { question: its, bases, legs, causes, unread, strengths, heldBack, unseen, flag } = looked.value;
    writeRests(tx, question, legs, editionsOf(state, question));
    writeNamed(
      tx,
      legs,
      its.about.map((one) => ("entity" in one ? one.entity : one.document)),
    );
    for (const one of strengths) meetStrength(state, tx, question, one);
    const flagged = flagsMet(state, question, legs);
    // A calculation gone stale, or a duty moved, to others alone is no cause here: each of them is told of it by `lookAt` in
    // their own call.
    const elsewhere = calculationMoves(state, tx, ctx, bases, marks, at);
    const duties = dutyMoves(state, bases);
    const last = lastLook(state, question);
    const met = meet(state, tx, question, [...causes, ...flagged, ...unseen], state.instant());
    if (met.length > 0 || isNewSince(elsewhere.moved, last) || isNewDutyMove(duties, last))
      tell(state, tx, "finding_moved", question, null);
    lookedAt(state, tx, question, {
      at,
      due: before(at),
      asked,
      newest: [
        ...[...causes, ...flagged].map(({ since }) => since),
        ...elsewhere.stale,
        ...duties,
        // Neither what couldn't be read nor a conflict whose other side the reader may not see is told with a date.
        ...[...unread, ...unseen].map(() => null),
      ],
      heldBack,
      isFlagged: flag !== null,
      nobodys: flag?.nobodys ?? [],
    });
    return accept(true);
  });
}

export const movesConsumer = (state: State): ConsumerSpec => ({
  name: "reevaluation-moves",
  // After every package whose feed it reads.
  phase: must(parsePhase(8), "the phase"),
  wake: (now) => {
    if (purges(state) !== state.kept(PURGES) || FEED_NAMES.some((feed) => hasTold(state, feed))) return now;
    const wanted = [nextLook(state, now, CADENCE), nextLeaving(state, now, CADENCE)].filter((one) => one !== null);
    return wanted.sort()[0] ?? null;
  },
  // No feed tells that a calculation moved, so each firing compares how those rested on stand.
  due: () => "every_firing",
  holdsItself: false,
  async run(ctx, began) {
    let ended = hearPurges(state, began);
    for (const feed of FEED_NAMES) ended = hear(state, feed, TOLD_A_FIRING, began) || ended;
    ended = (await removeLeaving(state, before(began))) || ended;
    for (const question of takes(state, began)) {
      await look(state, ctx, question);
      ended = true;
    }
    return { endedRows: ended };
  },
});
