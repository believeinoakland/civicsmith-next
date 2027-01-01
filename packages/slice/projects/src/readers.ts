// What a project is about, told to the packages beneath: each by a reader the composition root passes on. Those that
// take a call answer under that call's own sight, of a project the gate lets it read; those that take none are for the
// order of work and for what the system does by itself, and whoever holds one tells it to nobody who may not see the
// project.
import { compareInstants, type Id, type Instant, parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { TeamText } from "@civicsmith/slice-find";
import { questionOf } from "@civicsmith/slice-inquiry";
import { type Selected, selectedNow } from "@civicsmith/slice-project-journal";
import { gate } from "@civicsmith/slice-project-stances";
import { hasPublished } from "@civicsmith/slice-publication";
import { ENTITY_ID, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { factOf, factsConcerning, MONEY_FACT_ID, type MoneyFactId } from "@civicsmith/substrate-money";
import { EVENT_ID, knownBy } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { PROJECT_WORK_ID, WORK_TYPE } from "./declare.ts";
import { bundleOf, lastOn, objectiveIn } from "./documents.ts";
import { type Eyes, eyesOf } from "./eyes.ts";
import { isOpen, lifeNow } from "./life.ts";
import { needsHeld, objectiveHeld } from "./objective.ts";
import { State } from "./state.ts";
import { ASKED_OF, GAP_OF, MEASURED, READING, RESTS } from "./tables.ts";
import { limitOf } from "./values.ts";
import { drawnOn } from "./work.ts";

const PAGE_MAX = 500;

/** The reader's eyes on a project that their own sight holds, or `null`: one that a published case alone opened to them
 *  is opened to what they read there, and not to what the packages beneath work out of it. */
function sightOf(state: State, ctx: CallContext, project: Id<string>): Eyes | null {
  const eyes = eyesOf(state, ctx, project);
  return eyes.ok && eyes.value.gate.reads !== "opened" ? eyes.value : null;
}

// ---- what a project is about ----

const once = <T>(all: readonly T[]): readonly T[] => [...new Set(all)];
/** The questions a project draws on and has not left, of those the reader may see. */
const questionsSeen = (eyes: Eyes): readonly Id<string>[] =>
  drawnOn(eyes.state, eyes.project).filter((question) => eyes.of(question) === "seen");
const entitiesSeen = (eyes: Eyes, all: readonly EntityId[]): readonly EntityId[] =>
  once(all).filter((entity) => eyes.of(entity) === "seen");
const objectiveAbout = ({ state, project }: Eyes): readonly EntityId[] =>
  objectiveHeld(state, project)?.body.about ?? [];
/** The entities that the questions seen are tied to. */
function questionsAbout(eyes: Eyes): readonly EntityId[] {
  return questionsSeen(eyes).flatMap((one) => {
    const question = questionOf(eyes.state.given.inquiries, eyes.ctx, one);
    return question.ok ? question.value.about.flatMap((subject) => ("entity" in subject ? [subject.entity] : [])) : [];
  });
}
/** What the project selected and the reader may see. */
function selected({ state, ctx, project }: Eyes): readonly Selected[] {
  const all: Selected[] = [];
  let after: string | null = null;
  do {
    const page: ReturnType<typeof selectedNow> = selectedNow(state.given.journalJoining, ctx, project, after, 200);
    all.push(...page.selected);
    after = page.next;
  } while (after !== null);
  return all;
}

// ---- for searches, registers and ties ----

// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
export const focusReader: typeof C.focusReader = (projects) => (ctx, project, after, limit) => {
  const eyes = eyesOf(State.of(projects), ctx, project);
  if (!eyes.ok) return null;
  const named = once([
    ...selected(eyes.value).map((one) => ("record" in one ? one.record : one.piece.document)),
    ...questionsSeen(eyes.value),
    ...entitiesSeen(eyes.value, objectiveAbout(eyes.value)),
  ]);
  // A position is the last id given, so that a page goes on though what stood there is gone.
  const left = named.filter((id) => (after === null || id > after) && eyes.value.tells([id])).sort();
  const page = left.slice(0, limitOf(limit, PAGE_MAX));
  return { named: page, next: left.length > page.length ? (page.at(-1) ?? null) : null };
};

// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
export const PROJECTS_TEAM_TEXTS: readonly TeamText[] = Object.freeze([
  {
    type: WORK_TYPE.name,
    fields: [],
    awaitsReview: [],
    read: ({ body }) => {
      const objective = objectiveIn(body);
      if (objective === null) return null;
      const { words, drafted } = objective;
      return {
        title: null,
        parts: [{ part: "objective", text: words, machineWritten: drafted }],
        // Whom or what it is about a colleague may not see, and a search applies no sight to it.
        about: [],
        values: {},
      };
    },
  },
]);

/** Whom the amounts of the condition that stands are asked of by a relation, as `project-gaps` last followed it. */
function askedOf(state: State, project: Id<string>): readonly EntityId[] {
  const act = lastOn(state, project, "condition")?.act ?? null;
  const [row] = state.rows(project, sql`SELECT entities FROM ${ASKED_OF} WHERE project = ${project} AND act = ${act}`);
  return row === undefined ? [] : (JSON.parse(String(row.entities)) as readonly EntityId[]);
}

// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export const concernsReader: typeof C.concernsReader = (projects) => {
  const state = State.of(projects);
  const { money, publication } = state.given;
  return {
    projects: (ctx) => state.given.everyProject().filter((project) => sightOf(state, ctx, project) !== null),
    concerns: (ctx, project) => {
      const eyes = sightOf(state, ctx, project);
      if (eyes === null) return null;
      const chosen = selected(eyes).flatMap((one) => ("record" in one ? [one.record] : []));
      const flows = needsHeld(state, project).flatMap((need) => (need.needs === "flow" ? [need] : []));
      const entities = chosen.filter((id): id is EntityId => parseId(ENTITY_ID, id).ok);
      const paid = entitiesSeen(eyes, [
        ...flows.filter(({ amount, through }) => amount !== null && through === null).map(({ of }) => of),
        ...askedOf(state, project),
      ]);
      const facts = [
        ...chosen.filter((id): id is MoneyFactId => parseId(MONEY_FACT_ID, id).ok),
        ...(paid.length === 0 ? [] : factsConcerning(money, paid)),
      ];
      return {
        entities: entitiesSeen(eyes, [
          ...objectiveAbout(eyes),
          ...flows.map(({ of }) => of),
          ...questionsAbout(eyes),
          ...entities,
        ]),
        moneyFacts: once(facts).filter((fact) => factOf(money, ctx, fact).ok),
        published: hasPublished(publication, project),
      };
    },
  };
};

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const factsReader: typeof C.factsReader = (projects) => (ctx, project) => {
  const state = State.of(projects);
  const eyes = sightOf(state, ctx, project);
  if (eyes === null) return null;
  const about = entitiesSeen(eyes, [...objectiveAbout(eyes), ...questionsAbout(eyes)]);
  const { from, to } = objectiveHeld(state, project)?.body ?? { from: null, to: null };
  const places = about.flatMap((entity) => {
    const held = entityOf(state.given.entities, ctx, entity);
    return held.ok && held.value.kind === "parcel" ? [held.value.label] : [];
  });
  return {
    about: about.map((entity) => ({ entity })),
    days: from === null && to === null ? null : { from, to },
    places: once(places),
  };
};

/** The objective's words and the names of what it is about. */
export const projectPurposeWords: typeof C.projectPurposeWords =
  (projects) =>
  (ctx, { project }) => {
    const state = State.of(projects);
    const eyes = project === null ? null : sightOf(state, ctx, project);
    if (eyes === null) return null;
    const objective = objectiveHeld(state, eyes.project);
    const names = entitiesSeen(eyes, objectiveAbout(eyes)).flatMap((entity) => {
      const held = entityOf(state.given.entities, ctx, entity);
      return held.ok ? [held.value.label] : [];
    });
    const words = objective?.body.statement.words ?? null;
    return [...(words === null ? [] : [words]), ...names];
  };

// canon:7senfn — Authority, for a look
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const objectiveReader: typeof C.objectiveReader = (projects) => (ctx, act) => {
  const state = State.of(projects);
  if (!parseId(PROJECT_WORK_ID, act).ok) return false;
  const project = state.given.everyProject().find((one) => bundleOf(state, one) === act);
  if (project === undefined) return false;
  const entry = gate(state.given.stances, ctx, project);
  // One whom a published case let in isn't told what was looked at for the project's sake, which would tell of sources.
  return entry.ok && entry.value.reads !== "opened" && objectiveHeld(state, project) !== null;
};

// ---- for the order of work, and what the system does by itself ----

// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export const standingReader: typeof C.standingReader = (projects) => (project) => {
  const life = lifeNow(State.of(projects), project);
  if (life === null) return null;
  switch (life.stands) {
    case "open":
    case "closing":
      return "open";
    case "closed":
      return "closed";
    case "abandoned":
    case "deactivated":
      return "deactivated";
  }
};

/** The open projects with a condition, whose gaps `project-gaps` keeps. */
const pursuing = (state: State): readonly Id<string>[] =>
  state.given.everyProject().filter((project) => needsHeld(state, project).length > 0 && isOpen(state, project));

// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const restingReader: typeof C.restingReader = (projects) => (after, limit) => {
  const state = State.of(projects);
  const all = [...pursuing(state)].sort();
  const isRead = (project: Id<string>): boolean =>
    state.rows(project, sql`SELECT at FROM ${READING} WHERE project = ${project}`).length > 0;
  if (!all.every(isRead)) return null;
  const most = limitOf(limit, PAGE_MAX);
  // A position is the project and the document last given, neither of which has a space.
  const [at = "", past = ""] = after?.split(" ") ?? [];
  const sources: { readonly document: Id<string>; readonly project: Id<string> }[] = [];
  for (const project of all.filter((one) => one >= at)) {
    const from = project === at ? past : "";
    const rows = state.rows(
      project,
      sql`SELECT document FROM ${RESTS} WHERE project = ${project} AND document > ${from} ORDER BY document LIMIT ${most + 1 - sources.length}`,
    );
    sources.push(...rows.map(({ document }) => ({ document: String(document) as Id<string>, project })));
    if (sources.length > most) break;
  }
  const page = sources.slice(0, most);
  const last = page.at(-1);
  const next = sources.length > most && last !== undefined ? `${last.project} ${last.document}` : null;
  return { sources: page, next };
};

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const openGapReader: typeof C.openGapReader = (projects) => (over, project) => {
  const state = State.of(projects);
  const isOver = (one: Id<string>): boolean =>
    state.rows(one, sql`SELECT thing FROM ${GAP_OF} WHERE project = ${one} AND thing = ${over}`).length > 0 &&
    isOpen(state, one);
  return project === null ? state.given.everyProject().some(isOver) : isOver(project);
};

type Measured = NonNullable<Awaited<ReturnType<ReturnType<typeof C.measurements>>>>[number];
/** The name the root registers this package's measurements under. */
const SOURCE = "projects";
// canon:z0917b — Pursuit record
export const measurements: typeof C.measurements =
  (projects) =>
  async (ctx, { projects: asked, before, limit }) => {
    const state = State.of(projects);
    const told: Measured[] = [];
    for (const project of once(asked)) {
      const eyes = eyesOf(state, ctx, project);
      if (!eyes.ok) continue;
      const rows = state.rows(
        project,
        sql`SELECT bundle, at, read_from FROM ${MEASURED} WHERE project = ${project} ORDER BY n`,
      );
      // canon:m3nb22 — A count is a disclosure
      // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
      const isSeen = rows.map(({ at, read_from }) => {
        const from = JSON.parse(String(read_from)) as readonly Id<string>[] | null;
        // An event joined into one that the reader sees was none that they knew when this was read.
        const isKnown = (id: Id<string>): boolean =>
          !parseId(EVENT_ID, id).ok || knownBy(state.given.time, ctx, id, String(at) as Instant).length > 0;
        return from !== null && from.every((id) => ["seen", "gone"].includes(eyes.value.of(id)) && isKnown(id));
      });
      rows.forEach(({ bundle, at: measured }, i) => {
        const at = String(measured) as Measured["at"];
        if (!isSeen[i] || (i > 0 && !isSeen[i - 1])) return;
        if (before !== null && compareInstants(at, before) >= 0) return;
        told.push({ what: "measured", at, by: null, project, of: String(bundle) as Id<string>, source: SOURCE });
      });
    }
    told.sort((a, b) => compareInstants(b.at, a.at));
    const last = told[limitOf(limit, PAGE_MAX) - 1];
    return last === undefined ? told : told.filter(({ at }) => compareInstants(at, last.at) >= 0);
  };
