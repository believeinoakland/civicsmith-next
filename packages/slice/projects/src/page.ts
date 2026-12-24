// A project's page, whether its work is watched, and what the record flagged of it.
import { compareInstants, type Id, type Instant } from "@civicsmith/kernel-grammar";
import { flagOn, type ReevaluationFlag } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { barShown } from "./bar.ts";
import { type Book, bookNamed, bookOf, booksOf, keepAct } from "./books.ts";
import { goesOn, watchedShown } from "./goes-on.ts";
import { standingOf } from "./life.ts";
import { TEXT_MAX } from "./limits.ts";
import { measure } from "./measure.ts";
import { ownAfter } from "./moves.ts";
import { conditionShown, objectiveShown } from "./objective.ts";
import { accept, must, refuse } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import type { RunOf } from "./runs.ts";
import { actsAs, type Reading, readAs } from "./sight.ts";
import { stageOf } from "./stage.ts";
import { foldStance } from "./stance.ts";
import { clearFlag } from "./standing.ts";
import { fitWatches, sourcesOf } from "./watches.ts";
import { closingHeld } from "./work.ts";
import { reasonOf, stirred, textOf, writing } from "./write.ts";

// ---- the page ----

/** Whether anything here was changed since the project was closed. */
function isChangedSince(reading: Reading, life: C.Life): boolean {
  if (life.is === "open") return false;
  const { shelf } = reading;
  const acts = reading.work().book?.acts ?? [];
  const closing = closingHeld(acts) ?? acts.findLast(({ did }) => did === "closed") ?? null;
  const since = closing?.at ?? life.at;
  if (since === null) return false;
  const closed = shelf.state.given.clock.now();
  let after: number | null = Date.parse(since) - 1;
  for (; after !== null && after <= closed; ) {
    const { items, next }: ReturnType<typeof ownAfter> = ownAfter(shelf, after, 200);
    if (items.some(({ act, did }) => did !== "closed" && act !== closing?.act)) return true;
    if (items.length === 0 || next === after) return false;
    after = next;
  }
  return false;
}

const STATES: readonly C.StanceState[] = ["open", "concluded", "deferred", "dismissed", "left"];

// canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
// canon:e7r034 — Project
export const readRun: RunOf<typeof C.readProject> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const reading = read.value;
  const { book, work } = reading.work();
  const said = reading.said(book?.id ?? "");
  const stage = await stageOf(reading);
  // canon:m3nb22 — A count is a disclosure
  const drawn = reading.stances();
  const seen = drawn.filter(({ stance }) => reading.eyes.question(stance.question) !== null);
  const counts = STATES.map((one) => [one, seen.filter(({ stance }) => stance.state === one).length]);
  return accept({
    objective: work.objective === null ? null : objectiveShown(said, work.objective),
    condition: work.condition === null ? null : conditionShown(reading, said, work.condition),
    progress: (await measure(reading, work)).progress,
    bar: barShown(said, work.bar),
    last: {
      objective: work.objective?.act ?? null,
      condition: work.last.condition?.act ?? null,
      bar: work.last.bar?.act ?? null,
    },
    stage,
    changedSinceClosed: isChangedSince(reading, stage.life),
    work: await goesOn(reading),
    watched: await watchedShown(reading),
    flagged: flagsIn(reading).shown.length > 0,
    questions: Object.fromEntries(counts) as C.ProjectShown["questions"],
    withheld: seen.length < drawn.length,
  });
};

// ---- watching ----

// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export const watchRun: RunOf<typeof C.watchWork> = async (state, ctx, args) => {
  const first = actsAs(state, ctx, args.project);
  if (!first.ok) return first;
  const why = reasonOf(args.reason, TEXT_MAX.reason);
  if (why === null) return refuse("text_malformed");
  const measured = await measure(first.value, first.value.work().work);
  const now = actsAs(state, ctx, args.project);
  if (!now.ok) return now;
  const reading = now.value;
  const { book, work } = reading.work();
  if (args.watched) {
    if (standingOf(reading.shelf, book?.acts ?? []) !== "open") return refuse("project_closed");
    if (work.objective === null) return refuse("objective_missing");
    if (work.condition === null) return refuse("condition_missing");
  }
  const named = args.watched ? sourcesOf(reading, measured) : [];
  const known = new Set<string>((work.watched?.sources ?? []).map(({ document }) => document));
  const isAsItStands = args.watched
    ? work.watched !== null && named.every((document) => known.has(document))
    : work.watched === null;
  if (isAsItStands || book === null) return refuse("watch_unchanged");
  const sources = fitWatches(reading, named);
  const done = writing(reading, (tx) =>
    accept(
      keepAct(
        reading.shelf,
        tx,
        ctx,
        book,
        { did: "watched", watched: args.watched, sources },
        { why },
        { did: "watched" },
      ),
    ),
  );
  if (!done.ok) return done;
  return accept(await stirred(reading, { watched: await watchedShown(reading.again()) }));
};

// ---- the flags on everything but a stance that stands concluded ----

type Flagged = { readonly on: C.FlagShown["on"]; readonly book: Book; readonly flag: ReevaluationFlag };

const flagOf = (reading: Reading, id: Id<string>): ReevaluationFlag | null =>
  must(flagOn(reading.shelf.record, reading.shelf.whole, id), "the reading of a flag");

/** What is flagged here that the call may see the thing of. */
function flagged(reading: Reading): readonly Flagged[] {
  const { shelf, eyes } = reading;
  const named = (on: C.FlagShown["on"], book: Book | null): readonly Flagged[] => {
    const flag = book === null ? null : flagOf(reading, book.id);
    return book === null || flag === null ? [] : [{ on, book, flag }];
  };
  const accounts = booksOf(shelf, "account").filter(({ acts }) => {
    const [kept] = acts;
    return kept?.did !== "kept" || kept.question === null || eyes.question(kept.question) !== null;
  });
  const stances = reading
    .stances()
    .filter(({ stance }) => stance.state !== "concluded" && eyes.question(stance.question) !== null);
  return [
    ...named("work", bookOf(shelf, "work")),
    ...named("selection", bookOf(shelf, "selection")),
    ...accounts.flatMap((book) => named(book.id as C.AccountId, book)),
    ...stances.flatMap(({ book }) => named(book.id as C.StanceId, book)),
  ];
}

/** A flag as the call may see it, `null` where it may see none of its causes. */
// canon:tnxf4b — The removal of cited material is never silent
function flagShown({ eyes }: Reading, { on, flag }: Flagged): C.FlagShown | null {
  const events = [{ at: flag.setAt, event: flag.event }, ...flag.later];
  const seen = events.filter(({ event }) => eyes.everSeen(event.source));
  const last = seen.reduce<Instant | null>(
    (latest, { at }) => (latest === null || compareInstants(at, latest) > 0 ? at : latest),
    null,
  );
  if (last === null) return null;
  return {
    on,
    moved: seen.map(({ at, event }) => ({ source: event.source, cause: event.cause, at })),
    last,
    withheld: seen.length < events.length,
  };
}
function flagsIn(reading: Reading): { readonly shown: readonly C.FlagShown[]; readonly withheld: boolean } {
  const all = flagged(reading).map((one) => flagShown(reading, one));
  const shown = all.filter((one) => one !== null);
  return { shown, withheld: shown.length < all.length };
}

export const flagsRun: RunOf<typeof C.flagsOn> = async (state, ctx, args) => {
  const read = readAs(state, ctx, args.project);
  if (!read.ok) return read;
  const { shown, withheld } = flagsIn(read.value);
  const page = pageOf(["flags", args.project], shown, ({ on }) => on, args.after, args.limit);
  if (!page.ok) return page;
  return accept({ ...page.value, withheld, sourceWithheld: false });
};

// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
export const lookedAtRun: RunOf<typeof C.lookedAtFlag> = async (state, ctx, args) => {
  const acting = actsAs(state, ctx, args.project);
  if (!acting.ok) return acting;
  const reading = acting.value;
  const stance = bookNamed(reading.shelf, "stance", args.on);
  const isStanding = stance !== null && foldStance(stance.acts).state === "concluded";
  if (isStanding && reading.eyes.question(foldStance(stance.acts).question) !== null) return refuse("stance_concluded");
  const one = flagged(reading).find(({ on }) => on === args.on);
  const shown = one === undefined ? null : flagShown(reading, one);
  if (one === undefined || shown === null) return refuse("not_flagged_here");
  if (shown.withheld) return refuse("cause_withheld");
  if (shown.last !== args.seen) return refuse("moved");
  const text = textOf(args.note, TEXT_MAX.reason);
  if (text === null) return refuse("text_malformed");
  const done = writing(reading, (tx) => {
    const { book } = keepAct(
      reading.shelf,
      tx,
      ctx,
      one.book,
      { did: "flag_looked_at" },
      { text },
      { did: "flag_looked_at" },
    );
    clearFlag(reading, tx, book);
    return accept(true);
  });
  return done.ok ? accept({ cleared: true }) : done;
};
