// The three consumers. Each asks what is owed afresh, project by project, from what is held: where it is to go on in a
// feed is kept for each project (KEPT), and moved in the transaction that wrote what was found there, or after it. So
// each may be stopped at any instant and run twice. They see everything, and what they keep reaches nobody as it is.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type CascadePosition, cascadesSetOff, replayCascade } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { drawingsAllTold, questionsChangedAfter, receiveDrawings, servesNow } from "@civicsmith/slice-inquiry";
import { reevaluationChangedAfter } from "@civicsmith/slice-reevaluation";
import type * as C from "../contract.ts";
import { type StanceHeld, stanceRead, stancesHeld } from "./documents.ts";
import { drawingNow, isUntold, keepTold, untoldOf } from "./drawings.ts";
import { eyesOf } from "./gate.ts";
import { lookAgainAt } from "./look-again.ts";
import { type Asked, ask, askedOf, found } from "./needs-look.ts";
import { Reader } from "./reader.ts";
import { forget, keep, type State } from "./state.ts";
import { accept, must } from "./values.ts";

const BATCH = 50;
/** How many changes one page of a feed holds, and how many pages one firing reads. */
const PAGE = 200;
const PAGES = 20;
/** Work is done at the next firing, so an hour is more than one whole cadence of any of it. */
const CADENCE = 60 * 60 * 1000;

type Name = C.ProjectStancesConsumer;
const phase = (at: number) => must(parsePhase(at), "a phase");
const projectsOf = (state: State): readonly Id<string>[] => state.given.everyProject();

type Waiting = { readonly question: Id<string> | null; readonly since: Instant };
/** Work in the order it is taken: what waited longer than a whole cadence, then what serves an open gap, then an
 *  aspiration, and within each what waited longest. It matters only where there is more than one batch. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function inOrder<T extends Waiting>({ given }: State, work: readonly T[]): readonly T[] {
  if (work.length <= BATCH) return work;
  const now = given.clock.now();
  const rank = ({ question, since }: T): number => {
    if (now - Date.parse(since) > CADENCE) return 0;
    const serves = question === null ? null : servesNow(given.inquiries, question as C.StanceNow["question"]);
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return work
    .map((one) => ({ one, rank: rank(one) }))
    .toSorted((a, b) => a.rank - b.rank || a.one.since.localeCompare(b.one.since))
    .map(({ one }) => one);
}

// ---- feeds, by a place kept for each project ----

type Moved = { readonly question: Id<string>; readonly at: Instant; readonly is: string };
type Feed = {
  readonly name: string;
  readonly read: (
    state: State,
    after: number | null,
    limit: number,
  ) => { readonly moved: readonly Moved[]; readonly next: number | null };
};
const questionsFeed = (name: string): Feed => ({
  name,
  read({ given }, after, limit) {
    const { changes, next } = questionsChangedAfter(given.inquiries, after as never, limit);
    return { moved: changes.map(({ question, at, what }) => ({ question, at, is: what })), next };
  },
});
const reevaluated: Feed = {
  name: "reevaluated",
  read({ given }, after, limit) {
    const { changes, next } = reevaluationChangedAfter(given.reevaluating, after as never, limit);
    return { moved: changes.map(({ question, at, did }) => ({ question, at, is: did })), next };
  },
};
const placeIn = (state: State, project: Id<string>, { name }: Feed): number | null => {
  const kept = state.kept(project, name);
  return kept === null ? null : Number(kept);
};
const hasMore = (state: State, project: Id<string>, feed: Feed): boolean =>
  feed.read(state, placeIn(state, project, feed), 1).moved.length > 0;
/** The next page of a feed for a project that has stances, with the place after it. */
function pageOf(state: State, project: Id<string>, feed: Feed) {
  const { moved, next } = feed.read(state, placeIn(state, project, feed), PAGE);
  return { moved, next, isLast: moved.length < PAGE };
}

// ---- how each drawing stands ----

/** Kept from when a copy was put back until every drawing was told. */
export const TO_TELL_ALL = "drawings to tell";
const EXPUNGED = questionsFeed("versions expunged");
/** Whether a project has a drawing to tell, or may have. */
const owesDrawings = (state: State, project: Id<string>): boolean =>
  state.kept(project, TO_TELL_ALL) !== null ||
  untoldOf(state, project).length > 0 ||
  (stancesHeld(state, project).length > 0 && hasMore(state, project, EXPUNGED));

type Telling = StanceHeld & Waiting & { readonly project: Id<string>; readonly question: Id<string> };
const drawings = (state: State): ConsumerSpec => ({
  name: "project-drawings" satisfies Name,
  phase: phase(5),
  wake: (now) => (projectsOf(state).some((one) => owesDrawings(state, one)) ? now : null),
  // With no project there is nothing to tell, and a copy put back is still to be told that it was all.
  due: () =>
    projectsOf(state).length === 0 || projectsOf(state).some((one) => owesDrawings(state, one)) ? "every_firing" : null,
  holdsItself: false,
  async run(ctx) {
    const { inquiries } = state.given;
    const owed: Telling[] = [];
    const places = new Map<Id<string>, number>();
    let pages = PAGES;
    let isAll = true;
    for (const project of projectsOf(state)) {
      const waiting = new Map<string, Telling>();
      const wait = (one: StanceHeld, since: Instant): void =>
        void (waiting.has(one.bundle) || waiting.set(one.bundle, { ...one, project, since }));
      for (const one of untoldOf(state, project)) {
        const { last } = stanceRead(state, project, one);
        wait(one, last.at);
      }
      const held = stancesHeld(state, project);
      if (held.length > 0 && pages > 0) {
        pages -= 1;
        const { moved, next, isLast } = pageOf(state, project, EXPUNGED);
        for (const { question, at } of moved.filter(({ is }) => is === "version_expunged"))
          for (const one of held.filter((stance) => stance.question === question)) wait(one, at);
        if (next !== null && moved.length > 0) places.set(project, next);
        isAll &&= isLast;
      } else if (held.length > 0) isAll = false;
      owed.push(...waiting.values());
    }
    const batch = inOrder(state, owed).slice(0, BATCH);
    const changes = batch
      .map((one) => ({ one, change: drawingNow(state, one.project, stanceRead(state, one.project, one)) }))
      .filter(({ one, change }) => isUntold(state, one.bundle, change));
    must(
      receiveDrawings(
        inquiries,
        ctx,
        changes.map(({ change }) => change),
      ),
      "the telling of drawings",
    );
    const left = new Set(owed.filter((one) => !batch.includes(one)).map(({ project }) => project));
    for (const project of new Set([...changes.map(({ one }) => one.project), ...places.keys()])) {
      const place = places.get(project);
      state.transact(ctx, project, (tx) => {
        for (const { one, change } of changes) if (one.project === project) keepTold(tx, one.bundle, change);
        // What was read in the feed and is still to be told has it read again.
        if (place !== undefined && !left.has(project)) keep(tx, project, EXPUNGED.name, place);
        return accept(true);
      });
    }
    const hadAll = projectsOf(state).filter((one) => state.kept(one, TO_TELL_ALL) !== null);
    if (isAll && left.size === 0) {
      must(drawingsAllTold(inquiries, ctx), "that all are told");
      for (const project of hadAll)
        state.transact(ctx, project, (tx) => {
          forget(tx, project, TO_TELL_ALL);
          return accept(true);
        });
    }
    return { endedRows: changes.length > 0 || places.size > 0 || hadAll.length > 0 };
  },
});

// ---- cascades that a team-wide scope set off ----

const TEAM_WIDE = ["head", "corpus", "meaning", "published"] as const;
type TeamWide = (typeof TEAM_WIDE)[number];
const placeOfCascades = (scope: TeamWide): string => `cascades of ${scope}`;
function cascadesFor(state: State, ctx: CallContext, project: Id<string>, scope: TeamWide, limit: number) {
  const kept = state.kept(project, placeOfCascades(scope));
  const after = kept === null ? null : (Number(kept) as CascadePosition);
  return must(cascadesSetOff(state.record(project), ctx, scope, after, limit), "the feed of cascades").cascades;
}
const owesCascades = (state: State): boolean =>
  projectsOf(state).some((project) =>
    TEAM_WIDE.some((scope) => cascadesFor(state, state.given.whole(), project, scope, 1).length > 0),
  );

// canon:cqpe2q — A cascade flags every direct dependent
// canon:7yx7ha — The change feed is the only thing that crosses scopes on its own initiative
const cascades = (state: State): ConsumerSpec => ({
  name: "project-cascades" satisfies Name,
  phase: phase(6),
  wake: (now) => (owesCascades(state) ? now : null),
  due: () => (owesCascades(state) ? "every_firing" : null),
  holdsItself: false,
  async run(ctx) {
    // Within one project and scope they come in the order set off, which sorting by the instant keeps.
    const owed = projectsOf(state).flatMap((project) =>
      TEAM_WIDE.flatMap((scope) =>
        cascadesFor(state, ctx, project, scope, BATCH).map((one) => ({ project, one, question: null, since: one.at })),
      ),
    );
    const batch = owed.toSorted((a, b) => a.since.localeCompare(b.since)).slice(0, BATCH);
    for (const { project, one } of batch)
      state.transact(ctx, project, (tx) => {
        const { flagged } = must(replayCascade(state.record(project), tx, ctx, one), "the replay of a cascade");
        for (const held of stancesHeld(state, project))
          if (flagged.includes(held.bundle)) ask(tx, project, held, one.at);
        keep(tx, project, placeOfCascades(one.scope), one.position);
        return accept(true);
      });
    return { endedRows: batch.length > 0 };
  },
});

// ---- what is to be looked at again ----

/** What of a question's own can be a cause here. What moves beneath it comes by the feed of `slice/reevaluation`. */
const MOVES: ReadonlySet<string> = new Set(["state", "version", "version_expunged", "finding_moved", "reevaluated"]);
const MOVED = [questionsFeed("questions moved"), reevaluated];
const owesLooks = (state: State): boolean =>
  projectsOf(state).some(
    (project) =>
      stancesHeld(state, project).length > 0 &&
      (askedOf(state, project).length > 0 || MOVED.some((feed) => hasMore(state, project, feed))),
  );

/** Whether anything stands on a stance for anybody, or can't be told. By the scheduler's own eyes a cause may have
 *  another name than a member's act settled, so one that was settled may be found again: then the place is only kept. */
// canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
async function standsOn(state: State, ctx: CallContext, one: Asked): Promise<boolean> {
  const reader = new Reader(state, must(eyesOf(state, ctx, one.project), "a reading by the scheduler"));
  const stance = stanceRead(state, one.project, one);
  const { told } = reader.question(one.question);
  if (stance.state === "left" || told === null) return false;
  const { causes, unread } = await lookAgainAt(reader, stance, told);
  return causes.length > 0 || unread.length > 0;
}

const stancesMoved = (state: State): ConsumerSpec => ({
  name: "project-stances-moved" satisfies Name,
  // After `slice/reevaluation`'s own, whose feed it reads.
  phase: phase(9),
  wake: (now) => (owesLooks(state) ? now : null),
  due: () => (owesLooks(state) ? "every_firing" : null),
  holdsItself: false,
  async run(ctx) {
    let pages = PAGES;
    let isRead = false;
    for (const project of projectsOf(state)) {
      const held = stancesHeld(state, project);
      if (held.length === 0) continue;
      for (const feed of MOVED) {
        for (let isLast = false; !isLast && pages > 0; pages -= 1) {
          const page = pageOf(state, project, feed);
          isLast = page.isLast;
          const { next } = page;
          if (next === null || page.moved.length === 0) break;
          state.transact(ctx, project, (tx) => {
            for (const { question, at, is } of page.moved)
              if (MOVES.has(is)) for (const one of held) if (one.question === question) ask(tx, project, one, at);
            keep(tx, project, feed.name, next);
            return accept(true);
          });
          isRead = true;
        }
      }
    }
    const asked = projectsOf(state).flatMap((project) => askedOf(state, project));
    const batch = inOrder(state, asked).slice(0, BATCH);
    for (const one of batch) {
      const stands = await standsOn(state, ctx, one);
      state.transact(ctx, one.project, (tx) => {
        found(tx, one, stands);
        return accept(true);
      });
    }
    return { endedRows: isRead || batch.length > 0 };
  },
});

export const consumersOf = (state: State): readonly ConsumerSpec[] => [
  drawings(state),
  cascades(state),
  stancesMoved(state),
];
