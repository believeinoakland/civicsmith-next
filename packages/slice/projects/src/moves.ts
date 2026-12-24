// What moved under a project's work since it was last asked: read from the feeds of the packages below, a position kept
// for each project, and noted for the consumers and the items. Nothing noted here is told to anybody as it is.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type QuestionPosition, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { newsAfter } from "@civicsmith/slice-operations";
import { stepsChangedAfter } from "@civicsmith/slice-steps";
import type * as C from "../contract.ts";
import { FEED_A_FIRING } from "./limits.ts";
import { ITSELF } from "./names.ts";
import { runIn, type Shelf } from "./state.ts";
import { AT, CHANGED, HELD, MOVED, NEWS } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** What each kind of position kept is named. */
export const FEEDS = {
  questions: "read_questions",
  understood: "read_understood",
  steps: "read_steps",
  news: "read_news",
  own: "read_own",
} as const;

/** The questions the project holds anything on. */
const held = (shelf: Shelf): ReadonlySet<string> =>
  new Set(
    shelf
      .rows(sql`SELECT question FROM ${HELD} WHERE project = ${shelf.project} AND kind = 'stance'`)
      .map(({ question }) => String(question)),
  );

/** Notes that a project's stance on a question is to be weighed anew. */
export const LOOK = "look_due ";
export const RETELL = "tell_again ";
export const markLook = (shelf: Shelf, tx: Transaction, question: string): void => shelf.setAt(tx, LOOK + question, 1);
/** The questions noted under a name, in order. */
export const marked = (shelf: Shelf, name: string): readonly string[] =>
  shelf
    .rows(
      sql`SELECT name FROM ${AT} WHERE project = ${shelf.project} AND substr(name, 1, ${name.length}) = ${name} ORDER BY name`,
    )
    .map((row) => String(row.name).slice(name.length));

type Page<T> = { readonly items: readonly T[]; readonly next: number | null };
/** Reads one feed for a project a page at a time, writing what comes of each page with the position read to. */
// canon:rmtktn — The consequences of a change are written before the record of the change
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
export function follow<T>(
  shelf: Shelf,
  name: string,
  page: (after: number | null) => Page<T>,
  take: (tx: Transaction, items: readonly T[]) => void,
  most: number,
): boolean {
  let took = false;
  for (let n = 0; n < most; n += 1) {
    const after = shelf.atNumber(name);
    const { items, next } = page(after);
    if (items.length === 0 || next === null || next === after) return took;
    shelf.write(ITSELF, (tx) => {
      take(tx, items);
      shelf.setAt(tx, name, next);
    });
    took = true;
  }
  return took;
}
/** Whether a feed holds anything a project has not read. */
export const isBehind = <T>(shelf: Shelf, name: string, page: (after: number | null) => Page<T>): boolean =>
  page(shelf.atNumber(name)).items.length > 0;

export const questionsPage =
  ({ state }: Shelf, limit: number) =>
  (after: number | null) => {
    const { changes, next } = questionsChangedAfter(state.given.inquiries, after as QuestionPosition | null, limit);
    return { items: changes, next };
  };

const PAGES = 50;
/** Takes in what changed on questions, so that one move of a question's own is told from the next. It is read by the
 *  consumer, and by an act that closes what stands to be looked at, so that it closes what the member could see. */
export function takeMoves(shelf: Shelf, pages: number = PAGES): boolean {
  const mine = held(shelf);
  return follow(
    shelf,
    FEEDS.questions,
    questionsPage(shelf, FEED_A_FIRING),
    (tx, changes) => {
      for (const { question, what } of changes) {
        if (!mine.has(question)) continue;
        markLook(shelf, tx, question);
        shelf.setAt(tx, GAPS_DUE, 1);
        if (what === "version_expunged") shelf.setAt(tx, RETELL + question, 1);
        if (what === "state" || what === "version" || what === "version_expunged")
          runIn(
            tx,
            sql`INSERT INTO ${MOVED} (project, question, times) VALUES (${shelf.project}, ${question}, 1) ON CONFLICT (project, question) DO UPDATE SET times = times + 1`,
          );
      }
    },
    pages,
  );
}
/** Notes that a project's gaps are to be worked out again. */
export const GAPS_DUE = "gaps_due";
/** Notes that whether the work is quiet is to be looked at again. */
export const QUIET_DUE = "quiet_due";

/** When a step of the project's, or of a question it draws on, last ended or was set aside. */
export const STEP_ENDED = "step_ended";

export const stepsPage =
  ({ state }: Shelf, limit: number) =>
  (after: number | null) => {
    const { changes, next } = stepsChangedAfter(state.given.steps, after as never, limit);
    return { items: changes, next };
  };
export function takeSteps(shelf: Shelf, pages: number): boolean {
  const mine = held(shelf);
  return follow(
    shelf,
    FEEDS.steps,
    stepsPage(shelf, FEED_A_FIRING),
    (tx, changes) => {
      const ours = changes.filter(
        ({ project, questions }) => project === shelf.project || questions.some((one) => mine.has(one)),
      );
      if (ours.length === 0) return;
      shelf.setAt(tx, QUIET_DUE, 1);
      const ended = ours.findLast(({ state }) => state === "ended" || state === "set_aside");
      if (ended !== undefined) shelf.setAt(tx, STEP_ENDED, ended.at);
    },
    pages,
  );
}

export const newsPage =
  ({ state }: Shelf, limit: number) =>
  (after: number | null) => {
    const { news, next } = newsAfter(state.given.operating, after as never, limit);
    return { items: news, next };
  };
/** Keeps what was found new at a source the project's work is watched for, while it is. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
export function takeNews(shelf: Shelf, watched: ReadonlySet<string>, pages: number): boolean {
  return follow(
    shelf,
    FEEDS.news,
    newsPage(shelf, FEED_A_FIRING),
    (tx, news) => {
      for (const one of news)
        if (one.project === shelf.project && watched.has(one.act))
          runIn(
            tx,
            sql`INSERT INTO ${NEWS} (project, position, act, address, news, document, at) VALUES (${shelf.project}, ${one.position}, ${one.act}, ${one.address}, ${one.news}, ${one.document}, ${one.at}) ON CONFLICT (project, position) DO NOTHING`,
          );
    },
    pages,
  );
}

/** What the project itself did since a position, in order. */
export type Own = {
  readonly position: number;
  readonly did: C.ProjectChanged["did"];
  readonly question: string | null;
  readonly act: string | null;
  readonly by: string;
  readonly at: Instant;
};
export function ownAfter(shelf: Shelf, after: number | null, limit: number): Page<Own> {
  const rows = shelf.rows(
    sql`SELECT * FROM ${CHANGED} WHERE project = ${shelf.project} AND position > ${after ?? 0} ORDER BY position LIMIT ${limit}`,
  );
  const items = rows.map((row) => ({
    position: Number(row.position),
    did: String(row.did) as Own["did"],
    question: textOrNull(row.question),
    act: textOrNull(row.act),
    by: String(row.by_actor),
    at: String(row.at) as Instant,
  }));
  return { items, next: items.at(-1)?.position ?? after };
}
/** Takes in what the project's own members did, which moves its gaps, its quiet and its stances. */
export const takeOwn = (shelf: Shelf, pages: number): boolean =>
  follow(
    shelf,
    FEEDS.own,
    (after) => ownAfter(shelf, after, FEED_A_FIRING),
    (tx, changes) => {
      shelf.setAt(tx, GAPS_DUE, 1);
      shelf.setAt(tx, QUIET_DUE, 1);
      for (const { question } of changes) if (question !== null) markLook(shelf, tx, question);
    },
    pages,
  );
