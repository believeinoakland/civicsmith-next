// What was done here for the packages above, what a copy put back makes again, and what the exported rows say.
import type { Id } from "@civicsmith/kernel-grammar";
import { changesAfter, readBundle } from "@civicsmith/kernel-record";
import { type OwnerReadings, SAYS_NOTHING, sql } from "@civicsmith/kernel-store";
import { type QuestionPosition, questionsChangedAfter } from "@civicsmith/slice-inquiry";
import { type NewsPosition, newsAfter } from "@civicsmith/slice-operations";
import { PROJECTS_PAGE_MAX, type ProjectPosition, projectChangedAfter } from "@civicsmith/slice-project-stances";
import { type StagePosition, stagesChangedAfter } from "@civicsmith/substrate-calendar";
import { type ResolutionFeedPosition, resolutionsChangedAfter } from "@civicsmith/substrate-entities";
import { type FactPosition, factsChangedAfter } from "@civicsmith/substrate-money";
import { type DerivationPosition, derivationsMade } from "@civicsmith/substrate-ties";
import type * as C from "../contract.ts";
import { PACKAGE_NAME, WORK_TYPE } from "./declare.ts";
import { actInFile, heldAt, type Indexed, indexed, noteAct } from "./documents.ts";
import { type KeptName, keepAt } from "./kept.ts";
import { furthestOf } from "./reached.ts";
import { runIn, State } from "./state.ts";
import { ACT, ASKED_OF, GAP_OF, KEPT, LINKED, MEASURED, NEWS, QUIET, READING, RESTS, TAKEN } from "./tables.ts";
import { accept, limitOf, must } from "./values.ts";
import { noteTaken, stepsSince } from "./work.ts";

type Position = C.ProjectWorkPosition;

/** An act's position is its place in the project's order, which its own file bears: a copy put back goes on past it. */
export const workChangedAfter: typeof C.workChangedAfter = (projects, project, after, limit) => {
  const rows: readonly Indexed[] = State.of(projects)
    .rows(
      project,
      sql`SELECT * FROM ${ACT} WHERE project = ${project} AND n > ${after ?? 0} ORDER BY n LIMIT ${limitOf(limit, PROJECTS_PAGE_MAX)}`,
    )
    .map(indexed);
  const changes = rows.map(({ n, did, by, at }) => ({ position: n as Position, did, by, at }));
  return { changes, next: changes.at(-1)?.position ?? after };
};

type UnderHold = ReturnType<typeof C.projectWorkExpungedUnderHold>["expunged"][number];
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const projectWorkExpungedUnderHold: typeof C.projectWorkExpungedUnderHold = (
  projects,
  project,
  after,
  limit,
) => {
  const state = State.of(projects);
  const expunged = state
    .rows(
      project,
      sql`SELECT * FROM ${ACT} WHERE project = ${project} AND did = 'expunged' AND word <> 'clear' AND n > ${after ?? 0} ORDER BY n LIMIT ${limitOf(limit, PROJECTS_PAGE_MAX)}`,
    )
    .map((row): UnderHold => {
      const { n, by, at, body } = heldAt<"expunged">(state, project, indexed(row));
      return {
        position: n as Position,
        over: project,
        ground: body.ground,
        by,
        at,
        hold: body.hold as UnderHold["hold"],
      };
    });
  return { expunged, next: expunged.at(-1)?.position ?? after };
};

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const PROJECTS_READINGS: OwnerReadings = Object.freeze({
  owner: PACKAGE_NAME,
  tables: Object.freeze({ [MEASURED.name]: SAYS_NOTHING }),
  accounts: () => ({ items: [], texts: [] }),
});

// ---- a copy put back ----

type Read<P extends number> = (after: P | null) => { readonly count: number; readonly next: P | null };
/** Where a feed ends now, `null` while it has nothing; looked for from a position known to be in it. */
function endOf<P extends number>(read: Read<P>, from: P | null = null): P | null {
  let after = from;
  for (;;) {
    const { count, next } = read(after);
    if (count === 0) return after;
    after = next;
  }
}
/** The project's document, found in the record's feed of its scope, since no table of here travels that names it. */
function documentOf(state: State, project: Id<string>): Id<string> | null {
  const record = state.record(project);
  let after: Parameters<typeof changesAfter>[1] = null;
  for (;;) {
    const { changes, next } = changesAfter(record, after, 500, state.whole());
    const found = changes.find(({ type }) => type === WORK_TYPE.name);
    if (found !== undefined) return found.bundle;
    if (changes.length === 0) return null;
    after = next;
  }
}

function madeAgain(state: State, project: Id<string>): void {
  const { calendar, entities, inquiries, money, operating, stances, ties } = state.given;
  const whole = state.whole();
  const bundle = documentOf(state, project);
  const files =
    bundle === null
      ? []
      : must(readBundle(state.record(project), whole, bundle), "the project's bundle").files.filter(({ path }) =>
          path.startsWith("acts/"),
        );
  const steps = stepsSince(state, null);
  // The three that may be long are walked once, since the next project goes on from where the one before it was put.
  const furthest = furthestOf(state);
  // Nothing from before the copy is told again: each feed is read on from where it ends.
  const reached: Readonly<Partial<Record<KeptName, number | null>>> = {
    steps: steps.next,
    questions: endOf<QuestionPosition>((after) => {
      const { changes, next } = questionsChangedAfter(inquiries, after, 500);
      return { count: changes.length, next };
    }),
    news: endOf<NewsPosition>((after) => {
      const { news, next } = newsAfter(operating, after, 500);
      return { count: news.length, next };
    }),
    stages: endOf<StagePosition>((after) => {
      const { changes, next } = stagesChangedAfter(calendar, after, 500);
      return { count: changes.length, next };
    }),
    amounts: endOf<FactPosition>(
      (after) => {
        const { changes, next } = factsChangedAfter(money, after, 500);
        return { count: changes.length, next };
      },
      furthest.amounts as FactPosition | null,
    ),
    resolutions: endOf<ResolutionFeedPosition>(
      (after) => {
        const { entities: moved, next } = resolutionsChangedAfter(entities, after, 500);
        return { count: moved.length, next };
      },
      furthest.resolutions as ResolutionFeedPosition | null,
    ),
    derivations: endOf<DerivationPosition>(
      (after) => {
        const { derivations, next } = derivationsMade(ties, after, 500);
        return { count: derivations.length, next };
      },
      furthest.derivations as DerivationPosition | null,
    ),
    stances: endOf<ProjectPosition>((after) => {
      const { changes, next } = projectChangedAfter(stances, project, after, 500);
      return { count: changes.length, next };
    }),
  };
  state.transact(whole, project, (tx) => {
    for (const table of [ACT, READING, GAP_OF, RESTS, ASKED_OF, LINKED, TAKEN, QUIET, NEWS, KEPT])
      runIn(tx, sql`DELETE FROM ${table} WHERE project = ${project}`);
    if (bundle !== null)
      for (const { path } of files) noteAct(tx, project, bundle, actInFile(state, project, bundle, path));
    noteTaken(tx, project, steps.changes);
    keepAt(tx, project, "copied", state.instant());
    for (const [name, position] of Object.entries(reached))
      if (position !== null) keepAt(tx, project, name as KeptName, String(position));
    return accept(true);
  });
}
/** One project at a time. The gaps are worked out anew by `project-gaps`, which finds no reading kept. */
export const projectsRebuild: typeof C.projectsRebuild = (projects) => {
  const state = State.of(projects);
  return {
    owner: PACKAGE_NAME,
    tables: [],
    inPart: [ACT.name, TAKEN.name, KEPT.name],
    rebuild: (after) => {
      const [project] = [...state.given.everyProject()].filter((one) => after === null || one > after).sort();
      if (project === undefined) return null;
      madeAgain(state, project);
      return project;
    },
  };
};
