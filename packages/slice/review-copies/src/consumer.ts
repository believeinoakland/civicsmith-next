// The one consumer: evidence drawn into a copy is cleared once it may no longer be shown (`locked.ts`), and a finding it states is
// marked once its question changed, if all who read the copy may be told so. Each copy keeps how far the three feeds were read for it, so a run stopped at any
// instant begins again where a copy was last dealt with. Where it can't be told whether evidence may still be shown, the
// copy keeps that it is to be asked again, and when, so no change is passed over.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type FeedName, feedPage, keptOf, moveTold, positionsIn, readOn, stillStands } from "./drawing.ts";
import { ASK_AGAIN, COPIES_A_FIRING } from "./limits.ts";
import { clearAsWent, lockedNext, lookAtLocked } from "./locked.ts";
import { must } from "./outcome.ts";
import { type CopiesState, runIn, type Shelf } from "./state.ts";
import { DRAWN, DRAWN_FINDING } from "./tables.ts";

/** After the packages whose changes it reads. */
const PHASE = must(parsePhase(4), "the consumer's phase");
const FEEDS: readonly FeedName[] = ["gone", "told", "asked"];

/** Every copy that holds evidence, with its project. */
function* copies(state: CopiesState): Generator<{ readonly shelf: Shelf; readonly row: Row }> {
  // canon:fsz981 — The scheduler sees every project, to do the team's own housekeeping
  for (const project of state.given.projects()) {
    const shelf = state.shelf(project);
    for (const row of shelf.rows(
      sql`SELECT * FROM ${DRAWN} WHERE project = ${project} AND state = 'drawn' ORDER BY draft`,
    ))
      yield { shelf, row };
  }
}

/** Reads each feed once from a position, however many copies stand at it. */
function reader<T>(read: (feed: FeedName, after: number | null) => T): (feed: FeedName, after: number | null) => T {
  const known = new Map<string, T>();
  return (feed, after) => {
    const key = `${feed} ${after}`;
    const had = known.get(key);
    if (had !== undefined) return had;
    const made = read(feed, after);
    known.set(key, made);
    return made;
  };
}

/** The moment from which there is work: now, where a feed has moved past a copy; else the first at which to ask again
 *  of one; `null` where nothing is left to do. */
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
// canon:aqe6nw — What a consumer costs a team
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function workFrom(state: CopiesState, now: Instant): Instant | null {
  const moved = reader((feed, after) => feedPage(state, feed, after, 1).count > 0);
  let first: number | null = null;
  for (const { row } of copies(state)) {
    const at = positionsIn(row);
    if (FEEDS.some((feed) => moved(feed, at[feed]))) return now;
    if (row.again !== null) first = Math.min(first ?? Number.POSITIVE_INFINITY, Number(row.again));
  }
  for (const project of state.given.projects()) {
    const next = lockedNext(state.shelf(project));
    if (next !== null) first = Math.min(first ?? Number.POSITIVE_INFINITY, next);
  }
  return first === null ? null : instantAt(first, "millisecond");
}

/** Whether the moment has come to ask again of a copy whether its evidence may be shown. */
const isToAsk = (state: CopiesState, row: Row): boolean => row.again !== null && Number(row.again) <= state.now();

/** Deals with one copy as far as its feeds go: clears it where it may no longer be shown, or else marks the findings
 *  whose questions changed. Where whether it may be shown can't be told, it stays, to be asked again, and no read shows
 *  it meanwhile. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
async function dealWith(
  { shelf, row }: { readonly shelf: Shelf; readonly row: Row },
  read: (feed: FeedName, after: number | null) => ReturnType<typeof readOn>,
): Promise<void> {
  const { state, project } = shelf;
  const draft = String(row.draft);
  const at = positionsIn(row);
  const [gone, told, asked] = [read("gone", at.gone), read("told", at.told), read("asked", at.asked)];
  const stated = shelf.rows(
    sql`SELECT finding, question, moved_at FROM ${DRAWN_FINDING} WHERE project = ${project} AND draft = ${draft}`,
  );
  const mine = asked.changes.filter(({ question }) => stated.some((one) => one.question === question));
  /** Keeps how far the feeds were read, where the copy holds the evidence yet that was looked at: answers whether it does. */
  const reads = (tx: Transaction): boolean =>
    runIn(
      tx,
      sql`UPDATE ${DRAWN} SET gone = ${gone.at}, told = ${told.at}, asked = ${asked.at} WHERE project = ${project} AND draft = ${draft} AND epoch = ${Number(row.epoch)} AND state = 'drawn' RETURNING draft`,
    ).length > 0;
  let again: number | null | undefined;
  // What was expunged from a question may be quoted in the evidence, which is more than having changed.
  const mayBeGone = gone.count + told.count > 0 || mine.some(({ what }) => what === "version_expunged");
  if (mayBeGone || isToAsk(state, row)) {
    const kept = keptOf(shelf, draft);
    const stands = kept === null ? false : stillStands(state, kept.rests);
    if (stands === false) return clearAsWent(shelf, draft, reads);
    again = stands === null ? state.now() + ASK_AGAIN : null;
  }
  const moved = new Map<string, Instant>();
  const beganAt = String(row.began ?? row.at) as Instant;
  for (const change of mine)
    if (!moved.has(change.question) && moveTold(shelf, beganAt, change)) moved.set(change.question, change.at);
  shelf.write(null, (tx) => {
    if (!reads(tx)) return;
    if (again !== undefined)
      runIn(tx, sql`UPDATE ${DRAWN} SET again = ${again} WHERE project = ${project} AND draft = ${draft}`);
    for (const [question, when] of moved)
      runIn(
        tx,
        sql`UPDATE ${DRAWN_FINDING} SET moved_at = ${when} WHERE project = ${project} AND draft = ${draft} AND question = ${question} AND moved_at IS NULL`,
      );
  });
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
export const reviewCopies = (state: CopiesState): ConsumerSpec => ({
  name: "review-copies",
  phase: PHASE,
  wake: (now) => workFrom(state, now),
  due: (now) => workFrom(state, now),
  run: async () => {
    const read = reader((feed, after) => readOn(state, feed, after));
    let dealt = 0;
    for (const copy of [...copies(state)]) {
      if (dealt >= COPIES_A_FIRING) break;
      const at = positionsIn(copy.row);
      if (!isToAsk(state, copy.row) && !FEEDS.some((feed) => read(feed, at[feed]).count > 0)) continue;
      await dealWith(copy, read);
      dealt += 1;
    }
    for (const project of state.given.projects())
      if (dealt < COPIES_A_FIRING) dealt += lookAtLocked(state.shelf(project), COPIES_A_FIRING - dealt);
    return { endedRows: dealt > 0 };
  },
  holdsItself: false,
});
