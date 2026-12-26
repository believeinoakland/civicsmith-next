// What Project reads and remembers, who its reader is in it, and what the things its parts name are called.

import {
  type Address,
  type Ask,
  each,
  link,
  look,
  type Reading,
  refreshed,
  type ScreenView,
  said,
  thing,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Looking, lookedFor } from "./looking.ts";
import { type Answer, OPS } from "./ops.ts";
import { pageAt, type Turned } from "./parts.ts";

type Beside<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };

export type Reads = {
  readonly standing: Answer<"projectStanding">;
  readonly work: Answer<"readProject">;
  readonly gaps: Beside<Answer<"gapsOf">, Answer<"labelsOf">>;
  readonly bar: Answer<"projectBar">;
  readonly lens: Answer<"readLens">;
  readonly aspirations: Answer<"aspirations">;
  readonly evidence: Answer<"whereEvidenceStands">;
  /** Every question the project ever drew on, by which the others' words are known. */
  readonly drawn: Answer<"stances">;
  readonly raised: Answer<"questions">;
  readonly askedHere: Answer<"questions">;
  readonly cases: Beside<Answer<"caseReadiness">, Answer<"docketOwes">>;
  readonly drafts: Answer<"drafts">;
  readonly published: Answer<"listCases">;
  readonly selection: Beside<Answer<"selection">, Answer<"heldDocument"> | Answer<"labelsOf">>;
  readonly marks: Answer<"projectMarks">;
  readonly team: Answer<"readTeamPage">;
  readonly milestones: Answer<"milestones">;
  readonly steps: Answer<"steps">;
  readonly flags: Beside<Answer<"flagsOn">, Answer<"heldDocument">>;
  /** The documents that the project's work names and no watch stands for. */
  readonly unwatched: Beside<Answer<"readProject">, Answer<"heldDocument">>;
  readonly court: Answer<"courtNotice">;
  /** Whom the words of a question being asked may name, and what is being looked for: asked only then. */
  readonly persons?: Answer<"personsNamed">;
  readonly found?: Answer<"search">;
};
export type Memory = {
  /** Where each list was turned to. */
  readonly evidenceOn: Turned;
  readonly raisedOn: Turned;
  readonly casesOn: Turned;
  readonly selectedOn: Turned;
  readonly flagsOnPage: Turned;
  readonly milestonesOn: Turned;
  /** The words of a question being asked, and what is being looked for among what the team holds. */
  readonly naming: string | null;
  readonly looking: Looking;
  /** The milestone being changed. */
  readonly changing: string | null;
};
export const NOTHING: Memory = {
  evidenceOn: [],
  raisedOn: [],
  casesOn: [],
  selectedOn: [],
  flagsOnPage: [],
  milestonesOn: [],
  naming: null,
  looking: null,
  changing: null,
};
export type ProjectView = ScreenView<Reads, Memory>;

/** How much one page of a list holds, how much is missing at most that is named here, and the most one read gives. */
const PAGE = 20;
export const GAPS = 5;
const MOST = 200;

const isDocument = (id: string): boolean => id.startsWith("INFO-");
const EVERY_STATE = ["open", "concluded", "deferred", "dismissed", "left"] as const;

/** What is held of each document among some ids. */
const heldEach = (ids: readonly string[]): readonly Ask<Answer<"heldDocument">>[] =>
  [...new Set(ids.filter(isDocument))].map((document) => look(OPS.heldDocument, { document }));

/** The project of the page; its address without one opens no project. */
export const projectOf = ({ subject }: Address): string => subject ?? "";

export function asks(address: Address, memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const project = projectOf(address);
  const found = lookedFor(memory.looking);
  const page = (turned: Turned) => ({ project, after: pageAt(turned), limit: PAGE });
  const askedIn = (states: readonly ("surfaced" | "open")[], turned: Turned, limit: number) =>
    look(OPS.questions, {
      states,
      about: null,
      project: { project, how: "asked_in" },
      after: pageAt(turned),
      limit,
    });
  return {
    standing: refreshed(look(OPS.projectStanding, { project })),
    work: refreshed(look(OPS.readProject, { project })),
    gaps: each(look(OPS.gapsOf, { project, after: null, limit: GAPS }), ({ gaps }) => {
      const ids = gaps.items.flatMap((gap) => ("of" in gap ? [String(gap.of)] : []));
      return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
    }),
    bar: look(OPS.projectBar, { project, after: null, limit: MOST }),
    lens: look(OPS.readLens, { project, after: null, limit: 1 }),
    aspirations: look(OPS.aspirations, { project, members: false, retired: false, after: null, limit: MOST }),
    evidence: refreshed(look(OPS.whereEvidenceStands, page(memory.evidenceOn))),
    drawn: look(OPS.stances, { project, states: EVERY_STATE, after: null, limit: MOST }),
    raised: askedIn(["surfaced"], memory.raisedOn, PAGE),
    askedHere: askedIn(["open"], [], MOST),
    cases: each(look(OPS.caseReadiness, page(memory.casesOn)), ({ cases }) =>
      cases.items.flatMap((one) =>
        one.case === null ? [] : [look(OPS.docketOwes, { case: one.case, after: null, limit: PAGE })],
      ),
    ),
    drafts: look(OPS.drafts, { project, after: null, limit: MOST }),
    published: look(OPS.listCases, { project, after: null, limit: PAGE }),
    selection: each(
      look(OPS.selection, page(memory.selectedOn)),
      ({ items }): readonly Ask<Answer<"heldDocument"> | Answer<"labelsOf">>[] => {
        const ids = [
          ...new Set(
            items.map(({ selected }) => String("piece" in selected ? selected.piece.document : selected.record)),
          ),
        ];
        const others = ids.filter((id) => !isDocument(id));
        return [
          ...(others.length === 0 ? [] : [look(OPS.labelsOf, { ids: others })]),
          ...ids.filter(isDocument).map((document) => look(OPS.heldDocument, { document })),
        ];
      },
    ),
    marks: look(OPS.projectMarks, { project }),
    team: look(OPS.readTeamPage, {}),
    milestones: refreshed(look(OPS.milestones, page(memory.milestonesOn))),
    steps: look(OPS.steps, { which: { of: "project", project }, states: null, after: null, limit: MOST }),
    flags: each(refreshed(look(OPS.flagsOn, page(memory.flagsOnPage))), ({ items }) =>
      heldEach(items.flatMap(({ moved }) => moved.map(({ source }) => String(source)))),
    ),
    unwatched: each(refreshed(look(OPS.readProject, { project })), ({ watched }) =>
      heldEach((watched?.sources ?? []).flatMap((one) => ("why" in one ? [String(one.document)] : []))),
    ),
    court: look(OPS.courtNotice, {}),
    ...(memory.naming !== null && { persons: look(OPS.personsNamed, { text: memory.naming, subjects: [] }) }),
    ...(found !== null && { found }),
  };
}

/** What is asked only while the member writes a question, or looks for something. */
export const personsIn = ({ readings }: ProjectView) =>
  (readings.persons ?? { is: "waiting" }) as Reading<Answer<"personsNamed">>;
export const foundIn = ({ readings }: ProjectView) =>
  (readings.found ?? { is: "waiting" }) as Reading<Answer<"search">>;

// ---- who the reader is in it ----

const positionOf = ({ readings: { standing } }: ProjectView) =>
  standing.is === "read" ? standing.value.position : null;
/** Whether the reader works in the project, by which what has no act of its own to ask is offered. Whether an act on the
 *  project is offered is judged by the program, and nothing here says it again. */
// canon:a1sssq — An invited member sees the skeleton; a joined one works
export const isIn = (view: ProjectView): boolean => ["joined", "owner"].includes(positionOf(view) ?? "");
export const isOwner = (view: ProjectView): boolean => positionOf(view) === "owner";

// ---- what is named here ----

/** The address of something opened from this project, whose path then leads back to it. */
export const from = (screen: string, project: string, thing?: string): string =>
  ["/app", screen, ...(thing === undefined ? [] : [thing]), project]
    .map((one, at) => (at === 0 ? one : encodeURIComponent(one)))
    .join("/");
export const openIt = (address: string): View => link(address, said("screen.intake.open-it"));

export const questionNamed = (id: string, words: string | null): View => {
  const name = words === null ? said("screen.project.stage-by-question") : written(words);
  return thing({ kind: "question", id, name, card: [name, said("screen.project.question-card")] });
};
/** A question by its words, where the project draws on it or ever did. */
export function questionKnown({ readings: { drawn, evidence } }: ProjectView, id: string): View {
  const all = [
    ...(drawn.is === "read" ? drawn.value.items : []),
    ...(evidence.is === "read" ? evidence.value.items : []),
  ];
  return questionNamed(id, all.find(({ question }) => question === id)?.words ?? null);
}

/** A case by its title: the draft's as it is written now, the newest edition's where it is published. */
export function caseTitle(
  { readings: { drafts, published } }: ProjectView,
  one: { readonly draft: string | null; readonly case: string | null },
): string | null {
  const signed = published.is === "read" ? published.value.cases.find((each) => each.case === one.case) : undefined;
  const written = drafts.is === "read" ? drafts.value.items.find(({ draft }) => draft === one.draft) : undefined;
  return signed?.title ?? written?.title ?? null;
}
/** The public page of a published case (`ui/published` states it). */
export const publicCase = (id: string): string => `/public/cases/${encodeURIComponent(id)}`;
