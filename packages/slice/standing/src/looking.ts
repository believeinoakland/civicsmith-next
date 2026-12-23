// A look: a question's search made again, page after page, each kept as it comes, so that one stopped at any instant is
// gone on with from where it was. What it finds that no earlier look did becomes one piece of news once it has come to
// its end, and nothing is known of it before.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { allocateId, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type FoundInThis,
  findStanding,
  type Held,
  HITS_MAX,
  type LaneAnswer,
  type MatchKey,
  type SearchAnswer,
  searchStanding,
  type TextTally,
} from "@civicsmith/slice-find";
import type { NewThing, NotLooked, StandingNewsId } from "../contract.ts";
import { daysLater, turnAfter } from "./days.ts";
import { STANDING_NEWS_ID } from "./names.ts";
import { must } from "./outcome.ts";
import { isOver, type Question, questionNow } from "./question.ts";
import { runIn, type StandingState } from "./state.ts";
import { GOING, KNOWN, NEWS, QUESTION } from "./tables.ts";
import { bit, READING_ENDED, RESTARTS, STANDING_LIMITS, written } from "./values.ts";

// ---- one page of a search ----

/** One page: what it found; the positions still to be read; and whether it looked at everything in its reach. */
type Page = { readonly found: readonly NewThing[]; readonly next: readonly string[]; readonly whole: boolean };
/** Why a page was not given: the position is no longer good, or the search is refused. */
type NoPage = { readonly lost: true } | { readonly why: NotLooked };

/** The things of a lane's page. */
// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
function thingsIn(answer: LaneAnswer): readonly NewThing[] {
  if (!answer.searched) return [];
  const { lane } = answer;
  const one = (hit: { readonly key: MatchKey; readonly undetermined: readonly string[] }, thing: Held): NewThing => ({
    key: hit.key,
    found: { lane },
    thing,
    undetermined: hit.undetermined.length > 0,
  });
  switch (answer.of) {
    case "documents":
      return answer.hits.map((hit) => one(hit, { id: hit.document }));
    case "passages":
      return answer.hits.map((hit) => one(hit, { document: hit.document, place: hit.place }));
    case "team":
      return answer.hits.map((hit) => one(hit, { id: hit.item }));
    case "content":
      return answer.hits.map((hit) => one(hit, { document: hit.piece.document, place: hit.piece.place }));
    case "subjects":
      return answer.hits.map((hit) => one(hit, { id: hit.subject.id }));
    case "records":
      return answer.hits.map((hit) => one(hit, { id: hit.found.record as Id<string> }));
  }
}

/** Whether a lane's page leaves nothing out that no later page gives: a cut is taken up by the next page, but where
 *  there is none, or where the hits are in the order of a field. */
const isTakenUp = (answer: LaneAnswer): boolean =>
  !answer.searched || answer.looked === "whole" || (answer.next !== null && answer.order.by !== "field");

/** Whether the text of every document that a search of passages looked in was searched whole. One that holds no text was
 *  read; one of which no bytes are held is not in the record to be looked in. */
// canon:5bp3ng — Absence at one level is not evidence of absence at the next
const isTextWhole = (tally: TextTally): boolean =>
  tally.cuts.length === 0 &&
  tally.counted === tally.inScope &&
  tally.part.length + tally.held.length + tally.underway + tally.notYet + tally.undetermined === 0 &&
  tally.none.every(({ why }) => why === "no_text");

function pageOfSearch(answer: SearchAnswer, isFirst: boolean): Page | NoPage {
  const { lanes, tally, unread } = answer;
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (lanes.some((one) => !one.searched && one.not.why === "unreadable")) return { why: "lane_not_searched" };
  return {
    found: lanes.flatMap(thingsIn),
    next: lanes.flatMap((one) => (one.searched && one.next !== null ? [one.next] : [])),
    whole:
      !unread &&
      lanes.every(isTakenUp) &&
      (tally === null || isTextWhole(tally)) &&
      (!isFirst || lanes.some(({ searched }) => searched)),
  };
}

const pageOfFind = ({ matches, next, notRead }: FoundInThis): Page => ({
  found: matches.map(({ key, kind, document, place }) => ({
    key,
    found: { kind },
    thing: { document, place },
    undetermined: false,
  })),
  next: next === null ? [] : [next],
  whole: notRead.every(({ why }) => why === "uncaptured" || why === "not_minutes"),
});

/** Asks a question's search for a page, as the member of the context would. */
// canon:bk8xbg — Civicsmith re-runs the search on schedule, without the assistant
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export function pageFor(
  state: StandingState,
  ctx: CallContext,
  ask: Question["ask"],
  after: string | null,
): Page | NoPage {
  const { finding } = state.given;
  const isSearch = "search" in ask;
  const answer = isSearch
    ? searchStanding(finding, ctx, { ask: ask.search, after, limit: HITS_MAX })
    : findStanding(finding, ctx, { ask: ask.findInThis, after, limit: HITS_MAX });
  if (!answer.ok) {
    if (answer.code === "not_for_a_member") throw new TypeError("standing: a look was made for no member");
    return answer.code === "position_malformed" && after !== null ? { lost: true } : { why: answer.code };
  }
  return isSearch
    ? pageOfSearch(answer.value as SearchAnswer, after === null)
    : pageOfFind(answer.value as FoundInThis);
}

// ---- keeping what a page brought ----

/** How a look came to its end. */
type LookEnded = { readonly whole: boolean } | { readonly why: NotLooked };

const byLook = (q: string, look: number) => sql`DELETE FROM ${KNOWN} WHERE question = ${q} AND look = ${look}`;
const forgetGoing = (tx: Transaction, q: string): void =>
  void runIn(tx, sql`DELETE FROM ${GOING} WHERE question = ${q}`);

/** Lets a look under way go, with what it had found, which was told to nobody. */
export function dropLook(tx: Transaction, q: Pick<Question, "id" | "look" | "turn">): void {
  if (q.turn === null) return;
  runIn(tx, byLook(q.id, q.look));
  forgetGoing(tx, q.id);
  runIn(tx, sql`UPDATE ${QUESTION} SET turn = NULL WHERE question = ${q.id}`);
  makeRoom(tx, q.id);
}

/** Has a question, or each, be full no longer where it knows fewer things again than it may. One that left a match out
 *  stays so: what the record held then would be told as having turned up. */
// canon:84jpq6 — Asking a standing question
export function makeRoom(tx: Transaction, question: string | null): void {
  runIn(
    tx,
    sql`UPDATE ${QUESTION} AS q SET filled = NULL WHERE q.filled IS NOT NULL AND q.left_out = 0 AND (${question} IS NULL OR q.question = ${question}) AND (SELECT COUNT(*) FROM ${KNOWN} AS k WHERE k.question = q.question) < ${STANDING_LIMITS.known}`,
  );
}

/** Has every look under way begin again, keeping what it found. */
export function beginAgain(tx: Transaction): void {
  runIn(tx, sql`DELETE FROM ${GOING}`);
  runIn(tx, sql`UPDATE ${QUESTION} SET whole = 1 WHERE turn IS NOT NULL`);
}

/** Takes a question's turn: its next is counted before the first page is asked for. */
function begin(state: StandingState, tx: Transaction, q: Question): Question {
  const today = state.today();
  const [look, next] = [q.look + 1, turnAfter(q.every, q.countedFrom, today)];
  runIn(
    tx,
    sql`UPDATE ${QUESTION} SET look = ${look}, turn = ${today}, next = ${next}, whole = 1, restarts = 0 WHERE question = ${q.id}`,
  );
  return { ...q, look, turn: today, next, whole: true, restarts: 0 };
}

/** Keeps what of a page's things the question did not know, and answers whether there was room for all of them. */
function learn(state: StandingState, tx: Transaction, q: Question, found: readonly NewThing[]): boolean {
  const each = [...new Map(found.map((one) => [String(one.key), one])).values()];
  if (each.length === 0) return true;
  const held = new Set(
    runIn(
      tx,
      sql`SELECT match FROM ${KNOWN} WHERE question = ${q.id} AND match IN (SELECT value FROM json_each(${written(each.map(({ key }) => key))}))`,
    ).map(({ match }) => String(match)),
  );
  const fresh = each.filter(({ key }) => !held.has(key));
  const known = Number(runIn(tx, sql`SELECT COUNT(*) AS n FROM ${KNOWN} WHERE question = ${q.id}`)[0]?.n);
  const last = runIn(tx, sql`SELECT MAX(n) AS n FROM ${KNOWN} WHERE question = ${q.id} AND look = ${q.look}`)[0]?.n;
  const from = last === null || last === undefined ? 0 : Number(last) + 1;
  const taken = q.leftOut ? [] : fresh.slice(0, STANDING_LIMITS.known - known);
  const rows = taken.map(({ key, found: where, thing, undetermined }, i) => {
    // Only what a piece of news names is kept with where it stands: of the rest it is enough to know it again.
    const isNamed = q.based && from + i < STANDING_LIMITS.news;
    return [
      key,
      from + i,
      "id" in thing ? thing.id : thing.document,
      isNamed ? ("lane" in where ? `lane:${where.lane}` : `kind:${where.kind}`) : null,
      isNamed && "place" in thing ? written(thing.place) : null,
      bit(isNamed && undetermined),
    ];
  });
  runIn(
    tx,
    sql`INSERT INTO ${KNOWN} (question, match, look, n, thing, found, place, undetermined) SELECT ${q.id}, json_extract(value, '$[0]'), ${q.look}, json_extract(value, '$[1]'), json_extract(value, '$[2]'), json_extract(value, '$[3]'), json_extract(value, '$[4]'), json_extract(value, '$[5]') FROM json_each(${written(rows)})`,
  );
  const hasRoom = taken.length === fresh.length;
  if (known + taken.length >= STANDING_LIMITS.known)
    runIn(
      tx,
      sql`UPDATE ${QUESTION} SET filled = COALESCE(filled, ${state.now()}), left_out = max(left_out, ${bit(!hasRoom)}) WHERE question = ${q.id}`,
    );
  return hasRoom;
}

/** Makes one piece of news of what a look found, where it found any and is not the first to come to its end. */
// canon:84jpq6 — Asking a standing question
function tell(state: StandingState, tx: Transaction, q: Question): void {
  const [first] = runIn(tx, sql`SELECT 1 FROM ${KNOWN} WHERE question = ${q.id} AND look = ${q.look} LIMIT 1`);
  if (!q.based || first === undefined) return;
  const now = state.now();
  const year = new Date(now).getUTCFullYear();
  const news: StandingNewsId = must(allocateId(tx, STANDING_NEWS_ID, year, null), "an id for news");
  const [reading, why] = !q.reads
    ? (["not_asked", null] as const)
    : q.run === null || state.reader === null
      ? (["no", state.reader === null ? "reader_absent" : (q.unable ?? READING_ENDED)] as const)
      : (["waiting", null] as const);
  runIn(
    tx,
    sql`INSERT INTO ${NEWS} (news, question, look, at, reading, settled, why) VALUES (${news}, ${q.id}, ${q.look}, ${now}, ${reading}, ${reading === "no" ? now : null}, ${why})`,
  );
}

/** Ends a look: the news it made is written first, and that it was made last. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
function finish(state: StandingState, tx: Transaction, q: Question, how: LookEnded): void {
  const now = state.now();
  if ("why" in how) {
    // It is made the next day, and not only at its next turn, which may be a month away.
    const next = daysLater(state.today(), 1);
    dropLook(tx, q);
    runIn(
      tx,
      sql`UPDATE ${QUESTION} SET looked = ${now}, looked_whole = NULL, looked_why = ${how.why}, failing = COALESCE(failing, ${now}), next = min(next, ${next}) WHERE question = ${q.id}`,
    );
    return;
  }
  tell(state, tx, q);
  forgetGoing(tx, q.id);
  runIn(
    tx,
    sql`UPDATE ${QUESTION} SET turn = NULL, based = 1, looked = ${now}, looked_whole = ${bit(how.whole)}, looked_why = NULL, failing = NULL WHERE question = ${q.id}`,
  );
}

/** Keeps one page of a look, and ends the look with its last. */
export function keepPage(
  state: StandingState,
  tx: Transaction,
  asked: Question,
  after: { readonly n: number } | null,
  page: Page | NoPage,
): void {
  const q = asked.turn === null ? begin(state, tx, asked) : asked;
  if ("why" in page) return finish(state, tx, q, page);
  if ("lost" in page) {
    if (q.restarts >= RESTARTS) return finish(state, tx, q, { why: "position_malformed" as string as ForeignCode });
    forgetGoing(tx, q.id);
    runIn(tx, sql`UPDATE ${QUESTION} SET whole = 1, restarts = restarts + 1 WHERE question = ${q.id}`);
    return;
  }
  const hasRoom = learn(state, tx, q, page.found);
  const whole = q.whole && page.whole && hasRoom;
  if (after !== null) runIn(tx, sql`DELETE FROM ${GOING} WHERE question = ${q.id} AND n = ${after.n}`);
  page.next.forEach((position, i) => {
    const n = after === null ? i : after.n;
    runIn(tx, sql`INSERT INTO ${GOING} (question, n, position) VALUES (${q.id}, ${n}, ${position})`);
  });
  const isMore = runIn(tx, sql`SELECT 1 FROM ${GOING} WHERE question = ${q.id} LIMIT 1`).length > 0;
  // With no room left, nothing that is still to come is known or told.
  if (!isMore || !hasRoom) return finish(state, tx, q, { whole });
  runIn(tx, sql`UPDATE ${QUESTION} SET whole = ${bit(whole)} WHERE question = ${q.id}`);
}

// ---- one page after another ----

/** Whether a question has a look to make or to go on with now. Its last day is judged here, just before each step. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
export const isOwedLook = (state: StandingState, q: Question): boolean =>
  !isOver(state, q) && (q.turn !== null || q.next <= state.today());

/** Goes on with a question's look for at most so many pages, and answers how many were asked for. Nothing is awaited
 *  between two of them, so that none is made of a question as it no longer stands. */
export function lookOn(state: StandingState, ctx: CallContext, question: string, most: number): number {
  for (let made = 0; made < most; made++) {
    const q = questionNow(state, question);
    if (q === null || !isOwedLook(state, q) || (made > 0 && q.turn === null)) return made;
    const going =
      q.turn === null
        ? null
        : state.row(sql`SELECT n, position FROM ${GOING} WHERE question = ${question} ORDER BY n LIMIT 1`);
    const page = pageFor(state, ctx, q.ask, going === null ? null : String(going.position));
    state.write((tx) => keepPage(state, tx, q, going === null ? null : { n: Number(going.n) }, page));
  }
  return most;
}
