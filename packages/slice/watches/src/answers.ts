// What the questions of links were answered: the answers that stand, and those that were being carried out by a watch's
// owner in a transaction of its own as the program stopped, which are worked out from what that owner shows.
import { compareInstants, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ActEntry, actHistory, OPERATIONS_PAGE_MAX, type OperationsPage } from "@civicsmith/slice-standing-acts";
import type * as C from "../contract.ts";
import { type Answers, type LinkSeen, linksOfWatch } from "./links.ts";
import { runIn, State, textOrNull } from "./state.ts";
import { ANSWER, CARRYING, LINK } from "./tables.ts";
import { type Watched, watchOf } from "./watched.ts";

type HistoryRead = { readonly ok: true; readonly value: OperationsPage<ActEntry> } | { readonly ok: false };

/** How long an answer that another package carries out is held to be under way. The owner's act is one transaction, so
 *  it has long ended by then, or never will. */
const CLAIM_MS = 2 * 60_000;

const answerOf = (until: string | null, by: string, at: string): C.WatchAnswer => ({
  answer: until === null ? "stop" : { keep: until },
  by: by as Actor,
  at: at as Instant,
});

/** The answers that stand on the links of a watch. */
export const answersStanding = (state: State, { of, id }: C.WatchRef): Answers =>
  new Map(
    state
      .rows(
        sql`SELECT a.* FROM ${ANSWER} a JOIN ${LINK} l ON l.link = a.link WHERE l.watch_of = ${of} AND l.watch_id = ${id}`,
      )
      .map((row) => [
        String(row.link) as C.WatchLinkId,
        answerOf(textOrNull(row.until), String(row.by_actor), String(row.at)),
      ]),
  );

/** The answers on the links of a watch, with those left half done that were given after all. It waits, so an act asks it
 *  before its transaction. */
export async function answersOf(state: State, ctx: CallContext, watch: C.WatchRef): Promise<Answers> {
  const answers = new Map(answersStanding(state, watch));
  const carrying = state.rows(
    sql`SELECT c.* FROM ${CARRYING} c JOIN ${LINK} l ON l.link = c.link WHERE l.watch_of = ${watch.of} AND l.watch_id = ${watch.id}`,
  );
  const watched = carrying.length === 0 ? null : watchOf(state, ctx, watch);
  if (watched === null) return answers;
  for (const row of carrying) {
    const answer = answerOf(textOrNull(row.until), String(row.by_actor), String(row.at));
    if (await wasGiven(state, ctx, watch, watched, answer, textOrNull(row.day_before)))
      answers.set(String(row.link) as C.WatchLinkId, answer);
  }
  return answers;
}

/** The answers on the links of a watch as they stand in an open transaction: those written by now, and with them those
 *  found given before it (`answersOf`), since an answer once given stands for good. */
export const answersNow = (state: State, watch: C.WatchRef, before: Answers): Answers =>
  new Map([...before, ...answersStanding(state, watch)]);

/** Whether an answer that was being carried out was given: the watch has ended; or it was to be kept, and its last day is
 *  the one answered or was stated anew since by the same member; or that member's stopping of it stands in its history,
 *  though it was set going again. A standing question's day is set by its own member alone, so another day than before
 *  is that member's word. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
async function wasGiven(
  state: State,
  ctx: CallContext,
  watch: C.WatchRef,
  watched: Watched,
  { answer, by, at }: C.WatchAnswer,
  dayBefore: string | null,
): Promise<boolean> {
  if (watched.ended || (answer !== "stop" && watched.until === answer.keep)) return true;
  if (watch.of !== "address") return answer !== "stop" && watched.until !== dayBefore;
  const did: ActEntry["did"] = answer === "stop" ? "stopped" : "end_set";
  let after: string | null = null;
  do {
    const read: HistoryRead = await call(state.given.ops, ctx, actHistory, {
      act: watch.id,
      after,
      limit: OPERATIONS_PAGE_MAX,
    });
    // What can't be read is not told as done: the question stands.
    if (!read.ok) return false;
    const { items, next }: OperationsPage<ActEntry> = read.value;
    if (items.some((entry) => entry.did === did && entry.by === by && compareInstants(entry.at, at) >= 0)) return true;
    // Newest first: once an entry is older than the answer, nothing after it can be of it.
    after = items.some((entry) => compareInstants(entry.at, at) < 0) ? null : next;
  } while (after !== null);
  return false;
}

/** Whether an answer to a link's question is under way now. */
export const isCarried = (state: State, link: C.WatchLinkId): boolean =>
  state
    .rows(sql`SELECT expires FROM ${CARRYING} WHERE link = ${link}`)
    .some((row) => compareInstants(String(row.expires) as Instant, state.instant()) > 0);

/** Writes an answer on each link it settles, as it stands from then on. */
export function settle(tx: Transaction, links: readonly LinkSeen[], answer: C.WatchAnswer): void {
  for (const one of links) {
    runIn(tx, sql`DELETE FROM ${CARRYING} WHERE link = ${one.link}`);
    writeAnswer(tx, one, answer);
  }
}
function writeAnswer(tx: Transaction, one: LinkSeen, { answer, by, at }: C.WatchAnswer): void {
  const until = answer === "stop" ? null : answer.keep;
  runIn(
    tx,
    sql`INSERT INTO ${ANSWER} (link, plan, project, until, by_actor, at) VALUES (${one.link}, ${one.plan}, ${one.standing.project}, ${until}, ${by}, ${at})`,
  );
}

/** Writes an answer as being carried out, in place of one that came to nothing. */
export function claim(
  tx: Transaction,
  state: State,
  links: readonly LinkSeen[],
  { answer, by, at }: C.WatchAnswer,
  token: string,
): void {
  const until = answer === "stop" ? null : answer.keep;
  const expires = instantAt(state.given.clock.now() + CLAIM_MS, "millisecond");
  for (const one of links)
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${CARRYING} (link, plan, token, until, day_before, by_actor, at, expires) VALUES (${one.link}, ${one.plan}, ${token}, ${until}, ${one.watched.until}, ${by}, ${at}, ${expires})`,
    );
}
/** Ends a claim: its answer stands where the owner acted, and is as never given where they refused. A claim that a later
 *  answer has taken the place of is that one's to end. */
export function release(
  tx: Transaction,
  links: readonly LinkSeen[],
  token: string,
  answer: C.WatchAnswer | null,
): void {
  for (const one of links) {
    const [held] = runIn(tx, sql`SELECT link FROM ${CARRYING} WHERE link = ${one.link} AND token = ${token}`);
    if (held === undefined) continue;
    runIn(tx, sql`DELETE FROM ${CARRYING} WHERE link = ${one.link}`);
    if (answer !== null) writeAnswer(tx, one, answer);
  }
}

/** What a member is told of a duty ends by their own answers alone, the last of them, until they link the duty to a plan
 *  once more. A stop holds from the end of the day it was given. */
// canon:xjs68v — When its plan closes or is met, the member is asked once whether to keep a watch until a date or stop it
export const dutyTold: typeof C.dutyTold = (watches, member, duty) => {
  const state = State.of(watches);
  const watch = { of: "duty", id: duty } as const;
  const answers = answersStanding(state, watch);
  const given = [...answers.values()].filter(({ by }) => by === member);
  const last = given.reduce<C.WatchAnswer | null>(
    (latest, one) => (latest === null || compareInstants(one.at, latest.at) > 0 ? one : latest),
    null,
  );
  if (last === null) return null;
  const isLinkedSince = linksOfWatch(state, watch).some(
    ({ link, by, at }) => by === member && compareInstants(at, last.at) >= 0 && answers.get(link)?.by !== member,
  );
  if (isLinkedSince) return null;
  return { until: last.answer === "stop" ? state.dayOf(last.at) : last.answer.keep, since: last.at };
};
