// `project-moves`: for each project, what moved since it was last looked at on steps, on questions, in the stages of
// flows, in the project, on watched sources, and in the amounts, resolutions and derived connections that its
// condition is read by (`reached.ts`). It keeps which steps were taken there, whether the work is quiet, the news of watched sources still to
// be told, and that the project's gaps must be read again. It reads with sight of everything, and nothing of it reaches
// a member: whatever they are told is worked out under their own sight.
import { documentsAt } from "@civicsmith/intake-capture";
import { compareInstants, type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type QuestionPosition, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { type NewsPosition, newsAfter, type SourceNews, watchReader } from "@civicsmith/slice-operations";
import { type ProjectPosition, projectChangedAfter } from "@civicsmith/slice-project-stances";
import type { StepPosition } from "@civicsmith/slice-steps";
import { type StageChanged, type StagePosition, stagesChangedAfter } from "@civicsmith/substrate-calendar";
import { clearSpent, flagOf } from "./flags.ts";
import { followed } from "./flows.ts";
import { isFlow } from "./instances.ts";
import { type DueProject, forget, inOrderOfWork, type KeptName, keepAt, keptAt, once, positionOf } from "./kept.ts";
import { needsHeld } from "./objective.ts";
import { type TeamFeed, teamFeeds } from "./reached.ts";
import { runIn, type State } from "./state.ts";
import { NEWS, QUIET, READING } from "./tables.ts";
import { accept, must } from "./values.ts";
import { watchHeld } from "./watching.ts";
import { drawnOn, isQuietAll, noteTaken, stepsSince } from "./work.ts";

const PROJECTS_AT_ONCE = 50;
/** What the consumer waits before its work is late: nothing it reads comes by the day. */
const HOUR = 60 * 60_000;
const DAY = 24 * HOUR;

type Feed<P extends number, T> = (
  after: P | null,
  limit: number,
) => { readonly changes: readonly T[]; readonly next: P | null };
/** What a feed has since a position, to its end. */
function since<P extends number, T>(feed: Feed<P, T>, after: P | null) {
  const changes: T[] = [];
  let next = after;
  for (;;) {
    const page = feed(next, 500);
    if (page.changes.length === 0) return { changes, next };
    changes.push(...page.changes);
    next = page.next;
  }
}

const questionsFeed =
  (state: State): Feed<QuestionPosition, { readonly question: Id<string> }> =>
  (after, limit) =>
    questionsChangedAfter(state.given.inquiries, after, limit);
const newsFeed =
  (state: State): Feed<NewsPosition, SourceNews> =>
  (after, limit) => {
    const { news, next } = newsAfter(state.given.operating, after, limit);
    return { changes: news, next };
  };
const stagesFeed =
  (state: State): Feed<StagePosition, StageChanged> =>
  (after, limit) =>
    stagesChangedAfter(state.given.calendar, after, limit);
const stancesFeed =
  (state: State, project: Id<string>): Feed<ProjectPosition, unknown> =>
  (after, limit) =>
    projectChangedAfter(state.given.stances, project, after, limit);

/** The projects in which something moved since this last looked, each since when it waits: since it was last looked at.
 */
// canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
function moved(state: State, now: Instant) {
  const at = <P extends number>(project: Id<string>, name: KeptName) => positionOf<P>(keptAt(state, project, name));
  const steps = once((after: StepPosition | null) => stepsSince(state, after).changes.length > 0);
  const questions = once((after: QuestionPosition | null) => questionsFeed(state)(after, 1).changes.length > 0);
  const news = once((after: NewsPosition | null) => newsFeed(state)(after, 1).changes.length > 0);
  const stages = once((after: StagePosition | null) => stagesFeed(state)(after, 1).changes.length > 0);
  const team = teamFeeds(state).map((feed) => ({ ...feed, hasMore: once(feed.hasMore) }));
  return state.given.everyProject().flatMap((project) => {
    const isMoved =
      steps(at(project, "steps")) ||
      questions(at(project, "questions")) ||
      news(at(project, "news")) ||
      stages(at(project, "stages")) ||
      stancesFeed(state, project)(at(project, "stances"), 1).changes.length > 0 ||
      team.some(({ name, hasMore, isFollowedBy }) => hasMore(keptAt(state, project, name)) && isFollowedBy(project));
    return isMoved ? [{ project, since: (keptAt(state, project, "moves_at") ?? now) as Instant }] : [];
  });
}

/** The projects whose work bears a flag, each since when it is to be read again: at once for one never read, and once a
 *  day, since a purge may leave nothing under it that anybody could look at. */
const flagged = (state: State, now: Instant): readonly DueProject[] =>
  state.given.everyProject().flatMap((project) => {
    if (flagOf(state, project) === null) return [];
    const read = keptAt(state, project, "flag_at");
    return [{ project, since: read === null ? now : instantAt(Date.parse(read) + DAY, "millisecond") }];
  });

/** The news that is of a source the project's work was last fitted to: what a look at that address found while the work
 *  was watched. */
// canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
function newsOf(state: State, project: Id<string>, news: readonly SourceNews[]): readonly SourceNews[] {
  const watched = watchHeld(state, project);
  if (watched === null) return [];
  const { capturing, operating } = state.given;
  const sources = new Set(watched.sources.map(({ document }) => document));
  const { standing } = watchReader(operating);
  return news.filter((one) => {
    if (one.project !== project || one.at < watched.at) return false;
    const address = standing(one.act)?.address;
    return address !== undefined && documentsAt(capturing, address).some((document) => sources.has(document));
  });
}

/** Whether a need of the project's condition reads what was done to stages: its flow, declared anew, or an instance of it
 *  that follows the entity the need names or one that stands in the relation to it now, as a reading asks for them. */
async function readsStages(state: State, project: Id<string>, changes: readonly StageChanged[]): Promise<boolean> {
  for (const need of needsHeld(state, project)) {
    if (!isFlow(need)) continue;
    const ofFlow = changes.filter(({ progression }) => progression === need.progression);
    if (ofFlow.length === 0) continue;
    if (ofFlow.some(({ did }) => did === "declared")) return true;
    const entities = new Set<Id<string>>(await followed(state, state.whole(), need));
    if (ofFlow.some(({ entity }) => entity !== null && entities.has(entity))) return true;
  }
  return false;
}

/** One page of a feed of the team's, for these projects together: it goes on from where the one furthest behind stands,
 *  so that one page a firing serves them all. */
function pageFor(state: State, feed: TeamFeed, projects: readonly Id<string>[]) {
  const following = new Set(projects.filter(feed.isFollowedBy));
  const at = [...following].map((project) => keptAt(state, project, feed.name));
  const least = at.reduce((a, b) => (a === null || b === null ? null : Number(a) <= Number(b) ? a : b), at[0] ?? null);
  const page = following.size === 0 ? null : feed.page(least);
  const hasMore = once(feed.hasMore);
  /** Where the page takes a project, whether it touches its condition, and whether more is left for it to read. One that
   *  stands past the page takes nothing of it. */
  return async (project: Id<string>) => {
    const from = keptAt(state, project, feed.name);
    if (page === null || !following.has(project)) return { reached: null, isTouched: false, isLeft: false };
    const { next, touches } = page;
    if (next === null || (from !== null && Number(from) >= next))
      return { reached: null, isTouched: false, isLeft: hasMore(from) };
    return { reached: next, isTouched: await touches(project), isLeft: hasMore(String(next)) };
  };
}

/** Keeps whether the work is quiet, where something moved in it. */
function noteQuiet(tx: Transaction, project: Id<string>, isQuiet: boolean, now: Instant): void {
  if (isQuiet) runIn(tx, sql`INSERT OR IGNORE INTO ${QUIET} (project, since) VALUES (${project}, ${now})`);
  else runIn(tx, sql`DELETE FROM ${QUIET} WHERE project = ${project}`);
}

type Paged = Awaited<ReturnType<ReturnType<typeof pageFor>>>;
export function movesConsumer(state: State): ConsumerSpec {
  const isDue = (now: Instant): Instant | null =>
    moved(state, now).length > 0
      ? now
      : flagged(state, now).reduce<Instant | null>(
          (a, { since: at }) => (a === null || compareInstants(at, a) < 0 ? at : a),
          null,
        );
  return {
    name: "project-moves",
    phase: must(parsePhase(7), "a phase"),
    wake: isDue,
    due: isDue,
    holdsItself: false,
    run: async (ctx) => {
      const now = state.instant();
      const readSteps = once((after: StepPosition | null) => stepsSince(state, after));
      const readQuestions = once((after: QuestionPosition | null) => since(questionsFeed(state), after));
      const readNews = once((after: NewsPosition | null) => since(newsFeed(state), after));
      const readStages = once((after: StagePosition | null) => since(stagesFeed(state), after));
      const due = inOrderOfWork(state, moved(state, now), now, HOUR, PROJECTS_AT_ONCE);
      const team = teamFeeds(state).map((feed) => ({ name: feed.name, of: pageFor(state, feed, due) }));
      for (const project of due) {
        const at = <P extends number>(name: KeptName) => positionOf<P>(keptAt(state, project, name));
        const steps = readSteps(at("steps"));
        const questions = readQuestions(at("questions"));
        const news = readNews(at("news"));
        const stages = readStages(at("stages"));
        const stances = since(stancesFeed(state, project), at<ProjectPosition>("stances"));
        const drawn = new Set<Id<string>>(drawnOn(state, project));
        const isTouched =
          stances.changes.length > 0 ||
          steps.changes.some(
            (one) => one.project === project || one.questions.some((question) => drawn.has(question)),
          ) ||
          questions.changes.some(({ question }) => drawn.has(question));
        const isQuiet = isTouched && (await isQuietAll(state, project));
        const isStaged = await readsStages(state, project, stages.changes);
        const paged: { readonly name: KeptName; readonly read: Paged }[] = [];
        for (const { name, of } of team) paged.push({ name, read: await of(project) });
        const isLeft = paged.some(({ read }) => read.isLeft);
        const isMet = paged.some(({ read }) => read.isTouched) || keptAt(state, project, "awaiting") !== null;
        const told = newsOf(state, project, news.changes);
        state.transact(ctx, project, (tx) => {
          noteTaken(tx, project, steps.changes);
          if (isTouched) noteQuiet(tx, project, isQuiet, now);
          for (const { position, act, document, news: what, at: found } of told)
            runIn(
              tx,
              sql`INSERT OR IGNORE INTO ${NEWS} (project, n, watch, document, news, at) VALUES (${project}, ${position}, ${act}, ${document}, ${what}, ${found})`,
            );
          const [read] = state.rows(project, sql`SELECT names FROM ${READING} WHERE project = ${project}`);
          const names = new Set(read === undefined ? [] : (JSON.parse(String(read.names)) as readonly Id<string>[]));
          // A project is read again once for all that a long feed tells, when it has come to its end.
          if (isMet && isLeft) keepAt(tx, project, "awaiting", now);
          else forget(tx, project, "awaiting");
          const isReached = isMet && !isLeft;
          if (
            isStaged ||
            isReached ||
            stances.changes.length > 0 ||
            questions.changes.some(({ question }) => names.has(question))
          )
            runIn(tx, sql`UPDATE ${READING} SET moved = moved + 1 WHERE project = ${project}`);
          // canon:rmtktn — The consequences of a change are written before the record of the change
          const reached = {
            ...{ steps: steps.next, questions: questions.next, news: news.next },
            ...{ stages: stages.next, stances: stances.next },
            ...Object.fromEntries(paged.map(({ name, read }) => [name, read.reached])),
          };
          for (const [name, position] of Object.entries(reached))
            if (position !== null) keepAt(tx, project, name as KeptName, String(position));
          keepAt(tx, project, "moves_at", now);
          return accept(true);
        });
      }
      const spent = flagged(state, now).filter(({ since: at }) => compareInstants(at, now) <= 0);
      const read = inOrderOfWork(state, spent, now, DAY, PROJECTS_AT_ONCE);
      for (const project of read)
        state.transact(ctx, project, (tx) => {
          clearSpent(state, tx, project);
          keepAt(tx, project, "flag_at", now);
          return accept(true);
        });
      return { endedRows: due.length > 0 || read.length > 0 };
    },
  };
}
