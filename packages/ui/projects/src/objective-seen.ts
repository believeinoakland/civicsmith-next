// What Objective reads and remembers.

import { askChosen, type Chosen } from "@civicsmith/ui-apart";
import {
  type Address,
  type Ask,
  each,
  look,
  type Reading,
  refreshed,
  type ScreenView,
  said,
  type View,
} from "@civicsmith/ui-shell";
import { type Looking, lookedFor } from "./looking.ts";
import { askPersons, type Naming, type Persons } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, pageAt, type Turned } from "./parts.ts";
import {
  type Beside,
  EVERY_STATE,
  MOST,
  type Named,
  namesOf,
  type Memory as OfProject,
  PAGE,
  projectOf,
} from "./project-seen.ts";

type Labels = Answer<"labelsOf">;

export type Reads = {
  readonly standing: Answer<"projectStanding">;
  readonly work: Answer<"readProject">;
  readonly drawn: Answer<"stances">;
  readonly gaps: Beside<Answer<"gapsOf">, Labels>;
  /** Whom and what the objective, its condition and a change being written name. */
  readonly named: Beside<Answer<"readProject">, Labels>;
  /** What tells each of those the objective is about, or is to be, from another of the name. */
  readonly apart?: Beside<Answer<"readProject">, Chosen>;
  /** The same of each that the aspiration opened names, as whoever revises it ticks them. */
  readonly aimed?: Beside<Answer<"aspirations">, Chosen>;
  /** The flows that its condition asks for, by which their stages are named. */
  readonly flows: Beside<Answer<"readProject">, Answer<"readProgression">>;
  readonly aspirations: Beside<Answer<"aspirations">, Labels>;
  readonly contacts: Answer<"contacts">;
  readonly goals: Answer<"goals">;
  /** What was noticed and waits to be decided on, which is answered to those who work in the project. */
  readonly noticed: Beside<Answer<"noticedFindings">, Labels>;
  readonly court: Answer<"courtNotice">;
  /** Asked only while they are wanted: what was decided of what was noticed; the objectives before; what a
   *  need counted; the flow a need is being written on; what pursuing an aspiration left; every text on an aspiration or
   *  a goal; whom the words being written may name; and what is being looked for. */
  readonly decided?: Beside<Answer<"noticedFindings">, Labels>;
  readonly history?: Answer<"objectiveHistory">;
  readonly instances?: Beside<Answer<"instancesOf">, Labels>;
  readonly flow?: Answer<"readProgression">;
  readonly pursuit?: Answer<"pursuit">;
  readonly words?: Answer<"aspirationWords">;
  readonly persons?: Persons;
  readonly found?: Answer<"search">;
  /** The reader's own projects, by which they take part in one whose aspiration meets another's; and what a proposal
   *  was worked out from. */
  readonly own?: Answer<"ownProjects">;
  readonly resting?: Beside<Answer<"projectStanding">, Named>;
};
export type Memory = {
  readonly naming: Naming;
  readonly looking: Looking;
  /** What the objective is to be about, once the member changes it. */
  readonly about: readonly string[] | null;
  /** The flow a need is being written on. */
  readonly flow: string | null;
  /** The need whose instances are shown, and where they were turned to. */
  readonly counted: { readonly need: string; readonly on: Turned } | null;
  readonly gapsOn: Turned;
  readonly historyOn: Turned | null;
  readonly noticedOn: Turned;
  readonly decidedOn: Turned | null;
  /** The aspiration or the goal that is opened, and where what pursuing it left, or every text on it, was turned to. */
  readonly open: string | null;
  readonly pursuitOn: Turned;
  readonly wordsOn: Turned | null;
  readonly goalsOn: Turned;
  /** The proposal whose basis is shown, and what that is. */
  readonly resting: { readonly finding: string; readonly ids: readonly string[] } | null;
  /** The act whose words are being removed, and on what ground. */
  readonly removing: string | null;
  readonly ground: OfProject["ground"];
};
export const NOTHING: Memory = {
  naming: null,
  looking: null,
  about: null,
  flow: null,
  counted: null,
  gapsOn: [],
  historyOn: null,
  noticedOn: [],
  decidedOn: null,
  open: null,
  pursuitOn: [],
  wordsOn: null,
  goalsOn: [],
  resting: null,
  removing: null,
  ground: null,
};
export type ObjectiveView = ScreenView<Reads, Memory>;

const labels = (ids: readonly string[]): readonly Ask<Labels>[] =>
  ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];

/** Which of the two something opened here is. */
export const isGoal = (id: string): boolean => id.startsWith("GOAL-");

const noticedIn = (project: string, states: Parameters<typeof asksNoticed>[1], after: string | null) =>
  each(asksNoticed(project, states, after), ({ items }) =>
    labels(items.flatMap(({ instances }) => instances.flatMap(({ subject }) => subject ?? []))),
  );
const asksNoticed = (
  project: string,
  states: readonly ("open" | "adopted" | "asked" | "deferred" | "set_aside")[],
  after: string | null,
) => look(OPS.noticedFindings, { project, states, after, limit: PAGE });

/** The most of those it is about that are told apart from another of the name at once. */
const KNOWN = 20;

export function asks(
  address: Address,
  memory: Memory,
  _me: unknown,
  _beside: unknown,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const project = projectOf(address);
  const found = lookedFor(memory.looking, now);
  const work = look(OPS.readProject, { project });
  const aspirations = look(OPS.aspirations, { project, members: false, retired: true, after: null, limit: MOST });
  const needs = ({ condition }: Answer<"readProject">) =>
    (condition?.needs ?? []).flatMap((need) => (need.needs === "flow" ? [need] : []));
  return {
    standing: refreshed(look(OPS.projectStanding, { project })),
    work: refreshed(work),
    drawn: look(OPS.stances, { project, states: EVERY_STATE, after: null, limit: MOST }),
    gaps: each(look(OPS.gapsOf, { project, after: pageAt(memory.gapsOn), limit: PAGE }), ({ gaps }) =>
      labels(gaps.items.flatMap((gap) => ("of" in gap ? [String(gap.of)] : []))),
    ),
    named: each(work, (given) =>
      labels([
        ...(given.objective?.scope.about ?? []),
        ...needs(given).map(({ of }) => String(of)),
        ...(memory.about ?? []),
      ]),
    ),
    apart: each(work, ({ objective }) =>
      (memory.about ?? objective?.scope.about ?? []).slice(0, KNOWN).map((id) => askChosen(String(id), now)),
    ),
    flows: each(work, (given) =>
      [...new Set(needs(given).map(({ progression }) => String(progression)))].map((key) =>
        look(OPS.readProgression, { key, version: null }),
      ),
    ),
    aspirations: each(aspirations, ({ items }) =>
      labels(items.flatMap(({ entities }) => entities.map(String)).slice(0, 500)),
    ),
    ...(memory.open !== null &&
      !isGoal(memory.open) && {
        aimed: each(aspirations, ({ items }) =>
          (items.find(({ aspiration }) => aspiration === memory.open)?.entities ?? [])
            .slice(0, KNOWN)
            .map((id) => askChosen(String(id), now)),
        ),
      }),
    contacts: look(OPS.contacts, { aspiration: null, after: null, limit: MOST }),
    // Which of them this objective serves is told by each goal alone, so as many are read as one read gives.
    goals: look(OPS.goals, { under: null, state: null, after: pageAt(memory.goalsOn), limit: MOST }),
    court: look(OPS.courtNotice, {}),
    noticed: noticedIn(project, ["open"], pageAt(memory.noticedOn)),
    ...(memory.decidedOn !== null && {
      decided: noticedIn(project, ["adopted", "asked", "deferred", "set_aside"], pageAt(memory.decidedOn)),
    }),
    ...(memory.historyOn !== null && {
      history: look(OPS.objectiveHistory, { project, after: pageAt(memory.historyOn), limit: PAGE }),
    }),
    ...(memory.counted !== null && {
      instances: each(
        look(OPS.instancesOf, {
          project,
          need: memory.counted.need,
          state: null,
          after: pageAt(memory.counted.on),
          limit: PAGE,
        }),
        ({ items }) => labels(items.map(({ of }) => String(of))),
      ),
    }),
    ...(memory.flow !== null && { flow: look(OPS.readProgression, { key: memory.flow, version: null }) }),
    ...(memory.open !== null &&
      !isGoal(memory.open) && {
        pursuit: look(OPS.pursuit, { aspiration: memory.open, after: pageAt(memory.pursuitOn), limit: PAGE }),
      }),
    ...(memory.open !== null &&
      memory.wordsOn !== null && {
        words: look(OPS.aspirationWords, { of: memory.open, after: pageAt(memory.wordsOn), limit: PAGE }),
      }),
    ...askPersons(memory.naming, now),
    ...(found !== null && { found }),
    ...(memory.open !== null && !isGoal(memory.open) && { own: look(OPS.ownProjects, {}) }),
    ...(memory.resting !== null && {
      resting: each(look(OPS.projectStanding, { project }), () => namesOf(memory.resting?.ids ?? [])),
    }),
  };
}

export const foundIn = ({ readings }: ObjectiveView): Reading<Answer<"search">> => asked(readings.found);

/** The labels that came beside an answer, none while they are waited for. */
export const labelsIn = (read: Reading<Beside<unknown, Labels>> | undefined): Labels =>
  read?.is === "read" ? read.value.each.flatMap((one) => (one.is === "read" ? one.value : [])) : [];

/** A flow of steps by its name, or by its key while that isn't read. */
export const flowNamed = ({ readings: { flows } }: ObjectiveView, key: string) =>
  (flows.is === "read" ? flows.value.each : []).flatMap((one) =>
    one.is === "read" && one.value.key === key ? [one.value] : [],
  )[0] ?? null;

/** Said where what isn't there may be withheld. */
export const someWithheld = (is: boolean): View | null => (is ? said("screen.projects.some-withheld") : null);
