// What Project reads and remembers, who its reader is in it, and what the things its parts name are called.

import type { OwnershipStanding } from "@civicsmith/kernel-authority";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import type { ClosedAs } from "@civicsmith/slice-projects";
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
  taken,
  thing,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Looking, lookedFor } from "./looking.ts";
import { askPersons, type Naming, type Persons } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { askWho, type WhoWith } from "./owners.ts";
import { asked, pageAt, type Turned } from "./parts.ts";

export type Beside<T, U> = { readonly given: T; readonly each: readonly Reading<U>[] };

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
  readonly actions: Answer<"actions">;
  readonly plans: Beside<Answer<"plans">, PlanRead>;
  /** The acts that the project set beside rules, with the names of those rules and of the offices. */
  readonly besideRules: Beside<Answer<"determinations">, OfActs>;
  /** What was worked out for the project. */
  readonly worked: Answer<"calculationsOf">;
  readonly published: Answer<"listCases">;
  readonly selection: Beside<Answer<"selection">, Answer<"heldDocument"> | Answer<"labelsOf">>;
  readonly marks: Answer<"projectMarks">;
  /** The ties that members told the project of, with whom or what each is to. */
  readonly ties: Beside<Answer<"disclosedTies">, Answer<"labelsOf">>;
  readonly team: Answer<"readTeamPage">;
  readonly milestones: Answer<"milestones">;
  readonly steps: Answer<"steps">;
  /** The steps suggested in or for the project that nobody has decided on. */
  readonly stepsProposed: Answer<"openStepProposals">;
  readonly flags: Beside<Answer<"flagsOn">, Answer<"heldDocument">>;
  /** The documents that the project's work names and no watch stands for. */
  readonly unwatched: Beside<Answer<"readProject">, Answer<"heldDocument">>;
  readonly court: Answer<"courtNotice">;
  /** Who takes part, and what is known of each of its owners, by which one who is no longer active is told. */
  readonly who: WhoWith;
  readonly requests: Answer<"joinRequests">;
  readonly history: Answer<"projectHistory">;
  readonly life: Answer<"projectLife">;
  readonly origin: Answer<"projectOrigin">;
  /** The other projects its own page names, such as the one that took its place; and who or what was still missing when
   *  it was closed. */
  readonly related: Beside<Answer<"readProject">, Answer<"projectStanding">>;
  readonly leftNames: Beside<Answer<"readProject">, Answer<"labelsOf">>;
  readonly reports: Beside<Answer<"reports">, Named>;
  readonly accounts: Answer<"accounts">;
  readonly reruns: Answer<"reruns">;
  /** Asked only while they are wanted: whom the words being written may name; what is being looked for; the members a
   *  handle being typed may be of; what the project is left with if somebody leaves, and what the reader
   *  holds in confidence, once somebody is about to; every text kept in it; the draft of
   *  a report; the reader's own notes; their projects; what an invited member may see; and a rerun beside its original. */
  readonly persons?: Persons;
  readonly found?: Answer<"search">;
  readonly handles?: Answer<"membersByHandle">;
  readonly ifGone?: Answer<"ifTheyLeave">;
  readonly confided?: Beside<Answer<"limitedDocuments">, Answer<"heldDocument">>;
  readonly kept?: Answer<"wordsKept">;
  readonly draft?: Beside<Answer<"draftReport">, Named>;
  readonly notes?: Answer<"notes">;
  readonly own?: Answer<"ownProjects">;
  readonly skeleton?: Beside<Answer<"projectSkeleton">, Answer<"heldDocument">>;
  readonly compared?: Answer<"readRerun">;
  /** The steps like one being taken up, once the program says that there are some. */
  readonly stepsAlike?: Answer<"alikeSteps">;
};
export type Named = Answer<"heldDocument"> | Answer<"labelsOf">;
export type Memory = {
  /** Where each list was turned to. */
  readonly evidenceOn: Turned;
  readonly raisedOn: Turned;
  readonly stepsOn: Turned;
  readonly casesOn: Turned;
  readonly actionsOn: Turned;
  readonly besideOn: Turned;
  readonly workedOn: Turned;
  readonly selectedOn: Turned;
  readonly flagsOnPage: Turned;
  readonly milestonesOn: Turned;
  /** The words of a question being asked, and what is being looked for among what the team holds. */
  readonly naming: Naming;
  readonly looking: Looking;
  /** The milestone being changed. */
  readonly changing: string | null;
  /** How the handle of a member being invited, or being given the project, begins. */
  readonly handle: string | null;
  /** The member whose leaving is being weighed, the reader's own among them. */
  readonly leaving: string | null;
  /** What the owners' last act here on who owns it came to. */
  readonly owners: { readonly member: string; readonly standing: OwnershipStanding } | null;
  /** The words beside an act that are being removed, and on what ground those of one form go. */
  readonly removing: string | null;
  readonly ground: { readonly of: string; readonly is: ExpungeGround["ground"] } | null;
  /** Where the list of every text was turned to, once it is asked for. */
  readonly keptOn: Turned | null;
  readonly closingAs: ClosedAs | null;
  /** What didn't come along from the project this one was begun from. */
  readonly brought: Pick<Answer<"startFrom">, "withheld" | "noRoom" | "stayed"> | null;
  /** What a report is being drafted of, a question or the whole project, and the report it corrects. */
  readonly drafting: { readonly question: string | null; readonly corrects: string | null } | null;
  readonly reportsOn: Turned;
  readonly accountsOn: Turned;
  /** The note being shared, blank while none is chosen. */
  readonly sharing: string | null;
  readonly peeking: boolean;
  /** The rerun set beside its original, and where its findings were turned to. */
  readonly comparing: { readonly rerun: string; readonly on: Turned } | null;
  /** The suggested step being taken up that others are like, and the words of it that they are like. */
  readonly alike: { readonly key: string; readonly work: string } | null;
};
export const NOTHING: Memory = {
  evidenceOn: [],
  raisedOn: [],
  stepsOn: [],
  casesOn: [],
  actionsOn: [],
  besideOn: [],
  workedOn: [],
  selectedOn: [],
  flagsOnPage: [],
  milestonesOn: [],
  naming: null,
  looking: null,
  changing: null,
  handle: null,
  leaving: null,
  owners: null,
  removing: null,
  ground: null,
  keptOn: null,
  closingAs: null,
  brought: null,
  drafting: null,
  reportsOn: [],
  accountsOn: [],
  sharing: null,
  peeking: false,
  comparing: null,
  alike: null,
};
export type ProjectView = ScreenView<Reads, Memory>;

/** How much one page of a list holds, how much is missing at most that is named here, and the most one read gives. */
export const PAGE = 20;
export const GAPS = 5;
export const MOST = 200;
/** The most names asked for at once. */
const NAMED = 500;

const isDocument = (id: string): boolean => id.startsWith("INFO-");
export const EVERY_STATE = ["open", "concluded", "deferred", "dismissed", "left"] as const;

/** What is held of each document among some ids. */
const heldEach = (ids: readonly string[]): readonly Ask<Answer<"heldDocument">>[] =>
  [...new Set(ids.filter(isDocument))].map((document) => look(OPS.heldDocument, { document }));

/** What names each of some ids: a document by what is held of it, anything else by its label. */
export const namesOf = (ids: readonly string[]): readonly Ask<Named>[] => {
  const others = [...new Set(ids.filter((id) => !isDocument(id)))];
  return [...(others.length === 0 ? [] : [look(OPS.labelsOf, { ids: others })]), ...heldEach(ids)];
};

/** The project of the page; its address without one opens no project. */
export const projectOf = ({ subject }: Address): string => subject ?? "";

/** A plan, with where it stands and what its matters are about. */
type OfPlan =
  | { readonly of: "standing"; readonly is: Answer<"whereItStands"> }
  | { readonly of: "question"; readonly is: Answer<"readQuestion"> }
  | { readonly of: "rules"; readonly is: Answer<"namesOfNorms"> };
export type PlanRead = Beside<Answer<"readActionPlan">, OfPlan>;
const askPlan = (plan: string): Ask<PlanRead> =>
  each(look(OPS.readActionPlan, { plan }), ({ plan: { about } }): readonly Ask<OfPlan>[] => {
    const rules = about.flatMap(({ about: one }) => ("norm" in one ? [String(one.norm)] : []));
    return [
      taken(look(OPS.whereItStands, { plan }), (is) => ({ of: "standing", is }) as const),
      ...(rules.length === 0
        ? []
        : [taken(look(OPS.namesOfNorms, { ids: rules }), (is) => ({ of: "rules", is }) as const)]),
      ...about.flatMap(({ about: one }) =>
        "question" in one
          ? [
              taken(
                look(OPS.readQuestion, { question: String(one.question) }),
                (is) => ({ of: "question", is }) as const,
              ),
            ]
          : [],
      ),
    ];
  });
/** What names the rules and the offices of some acts. */
type OfActs =
  | { readonly of: "rules"; readonly is: Answer<"namesOfNorms"> }
  | { readonly of: "offices"; readonly is: Answer<"labelsOf"> };
function askActs({ items }: Answer<"determinations">): readonly Ask<OfActs>[] {
  if (items.length === 0) return [];
  const rules = [...new Set(items.flatMap(({ norms }) => norms.map(({ norm }) => String(norm))))].slice(0, NAMED);
  const offices = [...new Set(items.map(({ act }) => String(act.office)))];
  return [
    ...(rules.length === 0
      ? []
      : [taken(look(OPS.namesOfNorms, { ids: rules }), (is) => ({ of: "rules", is }) as const)]),
    taken(look(OPS.labelsOf, { ids: offices }), (is) => ({ of: "offices", is }) as const),
  ];
}
/** How many of its plans a project names; their own page has them all. */
const PLANS = 5;
export function asks(
  address: Address,
  memory: Memory,
  _me: unknown,
  _beside: unknown,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const project = projectOf(address);
  const found = lookedFor(memory.looking, now);
  const page = (turned: Turned) => ({ project, after: pageAt(turned), limit: PAGE });
  const askedIn = (states: readonly ("surfaced" | "open" | "concluded")[], turned: Turned, limit: number) =>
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
    askedHere: askedIn(["open", "concluded"], [], MOST),
    cases: each(look(OPS.caseReadiness, page(memory.casesOn)), ({ cases }) =>
      cases.items.flatMap((one) =>
        one.case === null ? [] : [look(OPS.docketOwes, { case: one.case, after: null, limit: PAGE })],
      ),
    ),
    drafts: look(OPS.drafts, { project, after: null, limit: MOST }),
    actions: refreshed(
      look(OPS.actions, {
        ...{ project: project as never, kind: null, state: null, to: null, restsOn: null, move: null },
        ...{ basisMoved: false, after: pageAt(memory.actionsOn), limit: PAGE },
      }),
    ),
    plans: each(
      refreshed(look(OPS.plans, { project, about: null, state: null, after: null, limit: PLANS })),
      ({ items }) => items.map(({ plan }) => askPlan(String(plan))),
    ),
    besideRules: each(
      refreshed(
        look(OPS.determinations, {
          ...{ project, event: null, office: null, norm: null, finding: null, outcome: null, reads: null },
          ...{ superseded: false, after: pageAt(memory.besideOn), limit: PAGE },
        }),
      ),
      askActs,
    ),
    worked: look(OPS.calculationsOf, { focus: project, input: null, after: pageAt(memory.workedOn), limit: PAGE }),
    published: look(OPS.listCases, { project, after: null, limit: PAGE }),
    selection: each(look(OPS.selection, page(memory.selectedOn)), ({ items }) =>
      namesOf(items.map(({ selected }) => String("piece" in selected ? selected.piece.document : selected.record))),
    ),
    marks: look(OPS.projectMarks, { project }),
    ties: each(refreshed(look(OPS.disclosedTies, { project })), (all) =>
      all.length === 0
        ? []
        : [look(OPS.labelsOf, { ids: [...new Set(all.map(({ entity }) => String(entity)))].slice(0, NAMED) })],
    ),
    team: look(OPS.readTeamPage, {}),
    milestones: refreshed(look(OPS.milestones, page(memory.milestonesOn))),
    steps: look(OPS.steps, { which: { of: "project", project }, states: null, after: null, limit: MOST }),
    stepsProposed: look(OPS.openStepProposals, {
      ...{ question: null, request: null, about: [project] },
      ...{ after: pageAt(memory.stepsOn), limit: PAGE },
    }),
    flags: each(refreshed(look(OPS.flagsOn, page(memory.flagsOnPage))), ({ items }) =>
      heldEach(items.flatMap(({ moved }) => moved.map(({ source }) => String(source)))),
    ),
    unwatched: each(refreshed(look(OPS.readProject, { project })), ({ watched }) =>
      heldEach((watched?.sources ?? []).flatMap((one) => ("why" in one ? [String(one.document)] : []))),
    ),
    court: look(OPS.courtNotice, {}),
    who: askWho(project),
    requests: refreshed(look(OPS.joinRequests, { project })),
    history: look(OPS.projectHistory, { project }),
    life: look(OPS.projectLife, { project, after: null, limit: MOST }),
    origin: look(OPS.projectOrigin, { project }),
    related: each(look(OPS.readProject, { project }), ({ begunFrom, stage: { life } }) =>
      [begunFrom, life.is === "closed" ? life.supersededBy : null].flatMap((one) =>
        one === null ? [] : [look(OPS.projectStanding, { project: one })],
      ),
    ),
    leftNames: each(look(OPS.readProject, { project }), ({ stage: { life } }) => {
      const gaps = life.is === "closed" ? (life.left?.gaps ?? []) : [];
      const ids = gaps.slice(0, GAPS).flatMap((gap) => ("of" in gap ? [String(gap.of)] : []));
      return ids.length === 0 ? [] : [look(OPS.labelsOf, { ids: [...new Set(ids)] })];
    }),
    reports: each(
      look(OPS.reports, { project, question: null, after: pageAt(memory.reportsOn), limit: PAGE }),
      ({ items }) => namesOf(items.flatMap(({ rests }) => rests.map(({ record }) => String(record)))),
    ),
    accounts: look(OPS.accounts, { project, kinds: null, after: pageAt(memory.accountsOn), limit: PAGE }),
    reruns: look(OPS.reruns, { project, of: null, after: null, limit: PAGE }),
    ...askPersons(memory.naming, now),
    ...(found !== null && { found }),
    ...(memory.handle !== null && {
      handles: look(OPS.membersByHandle, { beginning: memory.handle || null, after: null, limit: PAGE }),
    }),
    ...(memory.leaving !== null && {
      ifGone: look(OPS.ifTheyLeave, { project, member: memory.leaving }),
      confided: each(
        look(OPS.limitedDocuments, { document: null, mine: true, after: null, limit: PAGE }),
        ({ items }) => heldEach(items.map(({ document }) => String(document))),
      ),
    }),
    ...(memory.keptOn !== null && { kept: look(OPS.wordsKept, page(memory.keptOn)) }),
    ...(memory.drafting !== null && {
      draft: each(
        look(OPS.draftReport, { project, question: memory.drafting.question, after: null, limit: MOST }),
        ({ lines }) => namesOf(lines.items.map(({ about }) => String(about)).slice(0, MOST)),
      ),
    }),
    ...(memory.sharing !== null && { notes: look(OPS.notes, { after: null, limit: MOST }) }),
    ...(memory.closingAs === "superseded" && { own: look(OPS.ownProjects, {}) }),
    ...(memory.peeking && {
      skeleton: each(look(OPS.projectSkeleton, { project, after: null, limit: PAGE }), ({ items }) =>
        heldEach(items.flatMap((one) => ("document" in one ? [String(one.document)] : []))),
      ),
    }),
    ...(memory.alike !== null && { stepsAlike: look(OPS.alikeSteps, { work: memory.alike.work }) }),
    ...(memory.comparing !== null && {
      compared: look(OPS.readRerun, {
        rerun: memory.comparing.rerun,
        after: pageAt(memory.comparing.on),
        limit: PAGE,
      }),
    }),
  };
}

export const foundIn = ({ readings }: ProjectView): Reading<Answer<"search">> => asked(readings.found);

// ---- who the reader is in it ----

/** Any screen of one project: where its reader stands in it, and the questions it draws on. */
type OfProject<Name extends keyof Reads> = { readonly readings: { readonly [K in Name]: Reading<Reads[K]> } };

export const positionOf = ({ readings: { standing } }: OfProject<"standing">) =>
  standing.is === "read" ? standing.value.position : null;
/** Whether the reader works in the project, by which what has no act of its own to ask is offered. Whether an act on the
 *  project is offered is judged by the program, and nothing here says it again. */
// canon:a1sssq — An invited member sees the skeleton; a joined one works
export const isIn = (view: OfProject<"standing">): boolean => ["joined", "owner"].includes(positionOf(view) ?? "");
export const isOwner = (view: OfProject<"standing">): boolean => positionOf(view) === "owner";

/** Whether the project's own work isn't the reader's to read, since they take no part in it, or see no such project. */
const NOT_THEIRS = ["not_a_participant", "not_joined", "project_absent"];
export const isClosedTo = (read: Reading<unknown>): read is Extract<Reading<unknown>, { is: "refused" }> =>
  read.is === "refused" && NOT_THEIRS.includes(read.refusal.code);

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
export function questionKnown(
  {
    readings: { drawn, evidence },
  }: OfProject<"drawn"> & { readonly readings: { readonly evidence?: Reading<Reads["evidence"]> } },
  id: string,
): View {
  const all = [
    ...(drawn.is === "read" ? drawn.value.items : []),
    ...(evidence?.is === "read" ? evidence.value.items : []),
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
