// Which work is next, and the consumers that do it.
import { landingReady, tiesKept } from "@civicsmith/intake-text";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { turn } from "./drive.ts";
import { follow, hasNews } from "./following.ts";
import { done, type State } from "./state.ts";
import { WORK } from "./tables.ts";
import { DAY, RUN } from "./trying.ts";
import { after, must } from "./values.ts";

/** Whether work was asked by a member, and so is `text-asked`'s, or is the system's own, and `text-reading`'s. */
type Whose = "asked" | "own";

const RANK: Readonly<Record<NonNullable<C.Serves> | "neither", number>> = {
  objective_gap: 0,
  aspiration: 1,
  neither: 2,
};
/** The work that is due, in the order it is done: what has waited longer than a day, the longest first, a request since
 *  something of it was read last; then the requests in their turns, so that one of many pictures holds up none; then by
 *  what it serves; then what has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function dueWork(state: State, whose: Whose): readonly Id<string>[] {
  const now = state.now();
  const long = after(now, -DAY);
  const rows = state.rows(
    sql`SELECT document, COALESCE(turned_at, since) AS waited, turned FROM ${WORK} WHERE out = 0 AND next_at <= ${now} AND (claim IS NULL OR claimed_until <= ${now}) AND (asked_by IS NULL) = ${whose === "own" ? 1 : 0} ORDER BY since, n`,
  );
  return rows
    .map((row) => {
      const document = String(row.document) as Id<string>;
      const waited = Date.parse(String(row.waited));
      if (waited <= Date.parse(long)) return { document, turned: -1, rank: waited };
      return { document, turned: Number(row.turned), rank: RANK[state.serves(document) ?? "neither"] };
    })
    .sort((one, other) => one.turned - other.turned || one.rank - other.rank)
    .map(({ document }) => document);
}
/** When the first of the work wants a run, `null` for none. */
function nextWork(state: State, whose: Whose): Instant | null {
  const [row] = state.rows(
    sql`SELECT min(max(next_at, COALESCE(claimed_until, ''))) AS next FROM ${WORK} WHERE out = 0 AND (asked_by IS NULL) = ${whose === "own" ? 1 : 0}`,
  );
  return row?.next === null || row === undefined ? null : (String(row.next) as Instant);
}

/** Does due work until the run's time is over; and answers whether any of it ended. */
export async function doWork(state: State, ctx: CallContext, whose: Whose): Promise<boolean> {
  const began = state.given.clock.now();
  const hasTime = () => state.given.clock.now() - began < RUN;
  let hasEnded = false;
  let due = dueWork(state, whose);
  for (let [document] = due; document !== undefined && hasTime(); [document] = due) {
    if (await turn(state, ctx, document, hasTime)) hasEnded = true;
    // A request of which something was read goes behind the others.
    due = whose === "asked" ? dueWork(state, whose) : due.slice(1);
  }
  return hasEnded;
}

/** Reads every document that this program reads itself, from its release to the end of its reading, and follows what
 *  moves a text from outside. While nothing can be landed in this copy it reads no feed either, so that it finds them
 *  whole on the day it can. Once a day it has what is kept of expunged documents looked through too (`tiesKept`). */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function readingConsumer(state: State): ConsumerSpec {
  const wake = (now: Instant): Instant | null => {
    const look = tiesKept(state.given.text)?.next ?? null;
    if (landingReady(state.given.landing) !== true) return look;
    const work = hasNews(state) ? now : nextWork(state, "own");
    return work === null || (look !== null && look < work) ? look : work;
  };
  return {
    name: "text-reading",
    phase: must(parsePhase(4), "the phase"),
    // Both are asked afresh from what is held, never remembered; with nothing to do it wants no alarm.
    // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
    wake,
    due: wake,
    // Every row that is not done waits for an instant of its own, and one that stands still is tried so often and no more.
    holdsItself: true,
    async run(ctx) {
      const kept = tiesKept(state.given.text);
      if (kept !== null && kept.next <= state.now())
        state.transact(null, (tx) => {
          kept.look(tx);
          return done;
        });
      if (landingReady(state.given.landing) !== true) return { endedRows: false };
      follow(state, ctx);
      return { endedRows: await doWork(state, ctx, "own") };
    },
  };
}

/** Does what members asked for: a reading again, a picture's, a page's transcription. It is apart from the first
 *  readings, so that what somebody waits for is not held up by a long backlog of them. */
export function askedConsumer(state: State): ConsumerSpec {
  const wake = (): Instant | null => (landingReady(state.given.landing) === true ? nextWork(state, "asked") : null);
  return {
    name: "text-asked",
    phase: must(parsePhase(4), "the phase"),
    // canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
    wake,
    due: wake,
    // Every row that is not done waits for an instant of its own, and one that stands still is tried so often and no more.
    holdsItself: true,
    async run(ctx) {
      return { endedRows: landingReady(state.given.landing) === true && (await doWork(state, ctx, "asked")) };
    },
  };
}
