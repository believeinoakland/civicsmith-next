// What turned up, as its member may see it now: the pieces of news of their questions, the last first, each with those
// of its things that they still see.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type FindKind, type Lane, type MatchKey, type PositionMalformed, stillSeen } from "@civicsmith/slice-find";
import type { NewsRead, NewThing, StandingNews, StandingNewsId, StandingPage, StandingUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type Ended, endOf, isGone, ownQuestion, type Question, questionNow } from "./question.ts";
import { heldIn, namedRows } from "./reading.ts";
import type { StandingState } from "./state.ts";
import { KNOWN, NEWS, QUESTION } from "./tables.ts";
import {
  at,
  DAY,
  inBatches,
  isSet,
  JUDGED_MAX,
  limitOf,
  PAGE_MAX,
  type Place,
  placed,
  placeOf,
  READING_ENDED,
  STANDING_LIMITS,
} from "./values.ts";

/** How the reading of a piece of news stands. One the reader had not taken as its question ended is read no more; one
 *  that was with it then waits for its answer, until the claim it was handed over by runs out. */
// canon:fpjnm3 — The member chooses how often to check and an end date (an end date is required)
function readOf(state: StandingState, row: Row, ended: Ended | null): NewsRead {
  const ms = Number(row.at);
  switch (row.reading) {
    case "not_asked":
      return { read: "not_asked" };
    case "yes":
      return { read: "yes", at: at(Number(row.settled)), run: String(row.run) as never };
    case "no":
      return { read: "no", why: String(row.why) as never };
    default:
      return ended !== null && !isSet(row.handed) && Number(row.claimed) <= state.now()
        ? { read: "no", why: READING_ENDED }
        : { read: "waiting", since: at(ms) };
  }
}

/** When a piece of news is told, and whether as read by the assistant; `null` while it waits to be. A list waits a day
 *  for its reading at most, and is never told again as read. */
// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
// canon:ctk11w — The answer reaches your queue once
export function toldOf(
  state: StandingState,
  row: Row,
  ended: Ended | null,
): { readonly ms: number; readonly read: boolean } | null {
  const [ms, read] = [Number(row.at), readOf(state, row, ended)];
  const latest = ms + DAY;
  if (read.read === "not_asked") return { ms, read: false };
  if (read.read === "waiting") return state.now() >= latest ? { ms: latest, read: false } : null;
  const settled = row.settled === null ? Math.max(ended?.ms ?? ms, Number(row.claimed)) : Number(row.settled);
  return settled >= latest ? { ms: latest, read: false } : { ms: settled, read: read.read === "yes" };
}

export type Seen = { readonly things: readonly NewThing[]; readonly more: boolean };

const thingOf = (row: Row): NewThing => {
  const [of, name] = String(row.found).split(/:(.*)/s);
  return {
    key: String(row.match) as MatchKey,
    found: of === "lane" ? { lane: name as Lane } : { kind: name as FindKind },
    thing: heldIn(row),
    undetermined: isSet(row.undetermined),
  };
};

/** The things of a piece of news that the call sees now, and whether it sees any that are not named; `null` where it
 *  sees none at all. */
// canon:w62e6h — Sight is never stale: removing a participant takes effect on their next call
// canon:m3nb22 — A count is a disclosure
function seenOf(
  state: StandingState,
  ctx: CallContext,
  question: string,
  look: number,
): (Seen & { readonly judged: number }) | null {
  const { finding } = state.given;
  const things = namedRows(state, question, look).map(thingOf);
  const seen = stillSeen(
    finding,
    ctx,
    things.map(({ thing }) => thing),
  );
  const unnamed = state.rows(
    sql`SELECT DISTINCT thing FROM ${KNOWN} WHERE question = ${question} AND look = ${look} AND found IS NULL`,
  );
  let judged = things.length;
  let more = false;
  // The document is what is judged of a passage, wherever in it that stands.
  for (const some of inBatches(unnamed, STANDING_LIMITS.news)) {
    judged += some.length;
    more = stillSeen(
      finding,
      ctx,
      some.map(({ thing }) => ({ id: String(thing) as never })),
    ).includes(true);
    if (more) break;
  }
  const left = things.filter((_, i) => seen[i] === true);
  return left.length === 0 && !more ? null : { things: left, more, judged };
}

/** One piece of news a call may see something of, with its question. */
export type NewsSeen = {
  readonly row: Row;
  readonly q: Question;
  readonly ended: Ended | null;
  readonly seen: Seen;
};

/** The caller's news after a place, the last first, that `takes` takes and of which the caller sees something: at most
 *  so many, and fewer where many things had to be judged for them, but none only where there is none; with the place
 *  to go on from. */
export function newsAfter(
  state: StandingState,
  ctx: CallContext,
  question: string | null,
  from: Place,
  limit: number,
  takes: (row: Row, ended: Ended | null) => boolean,
): { readonly page: readonly NewsSeen[]; readonly next: string | null } {
  const page: NewsSeen[] = [];
  const questions = new Map<string, Question | null>();
  const ofRow = (row: Row): Question | null => {
    const id = String(row.question);
    const held = questions.get(id);
    if (held !== undefined) return held;
    const q = questionNow(state, id);
    const own = q === null || isGone(state, q) ? null : q;
    questions.set(id, own);
    return own;
  };
  let judged = 0;
  let last: Place | null = null;
  for (const row of state.rows(
    sql`SELECT w.* FROM ${NEWS} AS w JOIN ${QUESTION} AS q ON q.question = w.question WHERE q.member = ${ctx.caller} AND (${question} IS NULL OR w.question = ${question}) AND (w.at < ${from.ms} OR (w.at = ${from.ms} AND w.news < ${from.id})) ORDER BY w.at DESC, w.news DESC`,
  )) {
    const q = ofRow(row);
    if (q === null) continue;
    const ended = endOf(state, q);
    if (!takes(row, ended)) continue;
    if (page.length > 0 && judged >= JUDGED_MAX) return { page, next: last === null ? null : placed(last) };
    const seen = seenOf(state, ctx, q.id, Number(row.look));
    judged += seen?.judged ?? 0;
    if (seen === null) continue;
    if (page.length === limit) return { page, next: last === null ? null : placed(last) };
    page.push({ row, q, ended, seen });
    last = { ms: Number(row.at), id: String(row.news) };
  }
  return { page, next: null };
}

// canon:1y40v2 — Without the assistant: "Find and count", the team's own templates, and standing questions that still run
export function standingNews(
  state: StandingState,
  ctx: CallContext,
  asked: { readonly question: string | null; readonly after: string | null; readonly limit: number },
): Outcome<StandingPage<StandingNews>, StandingUnknown | PositionMalformed> {
  if (asked.question !== null && ownQuestion(state, ctx, asked.question) === null) return refuse("standing_unknown");
  const from = placeOf(asked.after);
  if (!from.ok) return from;
  const limit = limitOf(asked.limit, PAGE_MAX);
  const { page, next } = newsAfter(state, ctx, asked.question, from.value, limit, () => true);
  const items = page.map(
    ({ row, q, ended, seen }): StandingNews => ({
      news: String(row.news) as StandingNewsId,
      question: q.id,
      at: at(Number(row.at)),
      things: seen.things,
      more: seen.more,
      read: readOf(state, row, ended),
    }),
  );
  return accept({ items, next });
}
