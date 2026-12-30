// What the plan screen reads and remembers, and what a plan names.

import {
  type Ask,
  each,
  look,
  type Phrase,
  type Reading,
  refreshed,
  type ScreenView,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { isProject, isQuestion, valueIn } from "./parts.ts";
import { pageAt, type Turned } from "./plan-parts.ts";
import { type Named, type Things, thingsOf, type With, withThings } from "./things.ts";

export type Plan = Answer<"readActionPlan">["plan"];
export type Matter = Plan["about"][number];
export type Option = Plan["options"][number];
export type OptionDate = Option["dates"][number];
type Judged = Answer<"readDetermination">;
export type Listed = Answer<"determinations">;

/** What the plan names by an id, each asked for with the plan. */
type OfPlan = { readonly given: Answer<"readActionPlan">; readonly each: readonly Reading<With<Judged>>[] };
type OfActions = { readonly given: Answer<"readActionPlan">; readonly each: readonly Reading<Answer<"readAction">>[] };
type OfLine = {
  readonly given: Answer<"planTimeline">;
  readonly each: readonly Reading<Answer<"correspondence"> | Answer<"clocks">>[];
};
export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  readonly zone: Answer<"teamZone">;
  /** Of an address that names a plan. */
  readonly plan?: With<Answer<"readActionPlan">>;
  /** The determinations that its matters name. */
  readonly acts?: OfPlan;
  /** The actions that its options started. */
  readonly started?: OfActions;
  readonly legal?: Answer<"legalBeside">;
  readonly line?: OfLine;
  readonly history?: Answer<"planHistory">;
  readonly standing?: Answer<"whereItStands">;
  /** Of one that names a project or a question. */
  readonly listed?: Answer<"plans">;
  readonly question?: Answer<"readQuestion">;
  /** What a plan may be about, while a member chooses it. */
  readonly questions?: Answer<"questions">;
  readonly determinations?: With<Listed>;
  /** What is looked for as an option is written. */
  readonly subjects?: Answer<"subjectsNamed">;
  readonly laws?: Answer<"normsIn">;
  readonly passages?: Answer<"search">;
  readonly events?: Answer<"eventsFor">;
};

export type Chosen = { readonly id: string; readonly name: string };
/** A line to look by, and for which choice. */
export type Sought = { readonly for: "whom" | "restores" | "cites"; readonly words: string } | null;
export type Category = Option["category"];
export type Offer = NonNullable<Option["takesUp"]>;
export type Whom = NonNullable<Taken<"writeOption">["states"]["to"]>["is"];
type Search = Extract<Answer<"search">["lanes"][number], { readonly of: "passages"; readonly searched: true }>;
export type Place = NonNullable<Search["hits"][number]["place"]>;
export type Cited = Chosen & { readonly place: Place };
/** A date as it is being written: its key where it stood already, `null` for a new one; the words it began with; and what
 *  it is due by, `null` where that stays as it was. */
export type DateMade = {
  readonly nth: number;
  readonly key: string | null;
  readonly says: string;
  readonly basis: unknown;
  readonly shown: View | null;
};
/** An option as it is being written: which, `null` for a new one; `nth`, which tells its fields from those of one written
 *  earlier; and what is chosen of it so far. */
export type Writing = {
  readonly option: string | null;
  readonly nth: number;
  readonly category: Category | "";
  readonly serves: readonly string[];
  readonly takesUp: Offer | null;
  readonly whom: Whom | "nobody" | "";
  readonly to: Chosen | null;
  readonly dates: readonly DateMade[];
  readonly dateFrom: string;
  readonly cites: Cited | null;
  /** `null` while the member hasn't said. */
  readonly lobbies: boolean | null;
  readonly restores: Chosen | null;
  readonly sought: Sought;
};
export type Sorted = "category" | "first-date" | "last-date" | "matter" | "disposition";

export type Memory = {
  /** What is being chosen for a plan to be about, and for which form: `new` for a plan, `add` for a matter more, or the
   *  matter that is to become a determination's; `null` while none is open. */
  readonly choosing: { readonly for: string; readonly value: string } | null;
  /** The project a plan begun from a question is for, `none` for none, `""` while nobody chose. */
  readonly project: string;
  readonly writing: Writing | null;
  /** What a date being added to it still lacks, once its button was pressed. */
  readonly dateMissing: Phrase | null;
  /** How many forms were opened. */
  readonly count: number;
  readonly sorted: Sorted;
  /** The one option that a check led to. */
  readonly alone: string | null;
  readonly listedOn: Turned;
  readonly aheadOnly: boolean;
  readonly lineOn: Turned;
  readonly history: { readonly decisions: boolean; readonly on: Turned } | null;
  readonly standing: boolean;
};
export const BEGINS: Memory = {
  choosing: null,
  project: "",
  writing: null,
  dateMissing: null,
  count: 0,
  sorted: "category",
  alone: null,
  listedOn: [],
  aheadOnly: true,
  lineOn: [],
  history: null,
  standing: false,
};
export type PlanView = ScreenView<Reads, Memory>;

/** Whether the address names a project or a question, and not a plan. */
export const isList = ({ subject }: PlanView["address"]): boolean =>
  subject !== null && (isProject(subject) || isQuestion(subject));

// ---- what a plan names ----

const subjectsOf = (to: Option["to"]): readonly string[] =>
  to === null
    ? []
    : to.is === "office"
      ? [to.office, ...(to.heldBy === null ? [] : [to.heldBy])].map(String)
      : to.is === "press"
        ? [String(to.outlet)]
        : to.is === "organization" || to.is === "civic_team"
          ? [String(to.of)]
          : [];
/** Every determination that a plan's matters name: the one a matter is, the one that took its place, and those made since
 *  on the question of a suspected one. */
export const determinationsIn = ({ about }: Pick<Plan, "about">): readonly string[] => [
  ...new Set(
    about.flatMap(({ about: one }) =>
      "question" in one
        ? one.determinedSince.map(String)
        : [String(one.determination), ...(one.standing.is === "superseded" ? [String(one.standing.by)] : [])],
    ),
  ),
];
export const namedByPlan = ({ plan: { about, options } }: Answer<"readActionPlan">): Named => ({
  labels: options.flatMap(({ to }) => subjectsOf(to)),
  norms: [
    ...about.flatMap(({ about: one }) => ("norm" in one ? [String(one.norm)] : [])),
    ...options.flatMap(({ lobbies }) =>
      lobbies === null || lobbies.restores === null ? [] : [String(lobbies.restores)],
    ),
  ],
  questions: about.flatMap(({ about: one }) =>
    "question" in one ? [String(one.question)] : one.was === null ? [] : [String(one.was)],
  ),
});
const namedByAct = ({ determination: { act, norms } }: Judged): Named => ({
  labels: [String(act.office)],
  events: act.event === null ? [] : [String(act.event)],
  norms: norms.map(({ norm }) => String(norm)),
});
export const namedByListed = ({ items }: Listed): Named => ({
  labels: items.map(({ act }) => String(act.office)),
  events: items.flatMap(({ act }) => (act.event === null ? [] : [String(act.event)])),
  norms: items.flatMap(({ norms }) => norms.map(({ norm }) => String(norm))),
});

/** A plan as it was read, with what it names. */
export type Known = { readonly plan: Plan; readonly things: Things };
export const knownIn = (read: NonNullable<Reads["plan"]>): Known => ({
  plan: read.given.plan,
  things: thingsOf(read, namedByPlan),
});
/** A determination that a matter names, with what it names itself. */
export function actIn(
  { readings }: PlanView,
  id: string,
): { readonly judged: Judged["determination"]; readonly things: Things } | null {
  const acts = valueIn(readings.acts);
  if (acts === null) return null;
  const read = valueIn(acts.each[determinationsIn(acts.given.plan).indexOf(id)]);
  return read === null ? null : { judged: read.given.determination, things: thingsOf(read, namedByAct) };
}
const actionsIn = ({ options }: Pick<Plan, "options">): readonly string[] =>
  options.flatMap(({ action }) => (action === null ? [] : [String(action)]));
/** An action that an option started, as it is read. */
export function actionIn({ readings }: PlanView, id: string): Reading<Answer<"readAction">> {
  const started = readings.started;
  if (started === undefined) return { is: "waiting" };
  if (started.is !== "read") return started;
  const read = started.value;
  return (read === undefined ? undefined : read.each[actionsIn(read.given.plan).indexOf(id)]) ?? { is: "waiting" };
}

// ---- what is asked ----

/** How many of a list are asked for at once. */
const PAGE = 20;
export const LISTED = 50;
/** The actions that a page of the line of time names. */
export const actionsOn = ({ items }: Pick<Answer<"planTimeline">, "items">): readonly string[] => [
  ...new Set(items.flatMap(({ is }) => ("action" in is ? [String(is.action)] : []))),
];

function askPlan(plan: string, { aheadOnly, lineOn, history, standing }: Memory) {
  const read = look(OPS.readActionPlan, { plan });
  return {
    plan: withThings(refreshed(read), namedByPlan),
    acts: each(read, (given) =>
      determinationsIn(given.plan).map((determination) =>
        withThings(look(OPS.readDetermination, { determination }), namedByAct),
      ),
    ),
    started: each(read, (given) => actionsIn(given.plan).map((action) => look(OPS.readAction, { action }))),
    legal: look(OPS.legalBeside, { plan }),
    line: each(
      look(OPS.planTimeline, { plan, ahead: aheadOnly, after: pageAt(lineOn), limit: PAGE }),
      (given): readonly Ask<Answer<"correspondence"> | Answer<"clocks">>[] =>
        actionsOn(given).flatMap((action) => [
          look(OPS.correspondence, { action, after: null, limit: LISTED }),
          look(OPS.clocks, {
            ...{ project: null, action, owedBy: null, stands: null, after: null, limit: LISTED },
          }),
        ]),
    ),
    ...(history !== null && {
      history: look(OPS.planHistory, {
        ...{ plan, decisions: history.decisions, after: pageAt(history.on), limit: PAGE },
      }),
    }),
    ...(standing && { standing: look(OPS.whereItStands, { plan }) }),
  };
}

/** What a plan may be about: the questions that its project draws on, or any where it has none, and the determinations. */
const askChoosing = (project: string | null, { choosing }: Memory) =>
  choosing === null
    ? {}
    : {
        questions: look(OPS.questions, {
          ...{ states: ["open", "concluded"] as const, about: null, after: null, limit: LISTED },
          project: project === null ? null : { project, how: "draws" as const },
        }),
        determinations: withThings(
          look(OPS.determinations, {
            ...{ project, event: null, office: null, norm: null, finding: null, outcome: null, reads: null },
            ...{ superseded: false, after: null, limit: LISTED },
          }),
          namedByListed,
        ),
      };

/** What is looked for as an option is written, each only while its choice is open. */
function askWriting(writing: Writing | null) {
  if (writing === null) return {};
  const { sought, dateFrom, whom, to } = writing;
  const words = sought?.words ?? "";
  return {
    ...(dateFrom === "dependency" &&
      whom === "office" &&
      to !== null && {
        events: look(OPS.eventsFor, {
          ...{ entity: to.id, kinds: null, from: null, to: null, after: null, limit: LISTED },
        }),
      }),
    ...(words !== "" &&
      sought?.for === "whom" && {
        subjects: look(OPS.subjectsNamed, { words, kinds: null, after: null, limit: LISTED }),
      }),
    ...(words !== "" &&
      sought?.for === "restores" && {
        laws: look(OPS.normsIn, {
          ...{ kind: null, instrument: null, path: null, citation: words, at: null, after: null, limit: LISTED },
        }),
      }),
    ...(words !== "" &&
      sought?.for === "cites" && {
        passages: look(OPS.search, {
          ask: {
            query: words,
            within: { in: "whole", from: null },
            ...{ only: null, lanes: ["passages"], on: null, join: null },
          },
          after: null,
          limit: LISTED,
        }),
      }),
  };
}

export const asks = (address: PlanView["address"], memory: Memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
  const id = address.subject;
  const about = id === null ? null : isProject(id) ? { project: id, about: null } : { project: null, about: id };
  return {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    zone: look(OPS.teamZone, {}),
    ...(id !== null &&
      about !== null &&
      isList(address) && {
        listed: refreshed(look(OPS.plans, { ...about, state: null, after: pageAt(memory.listedOn), limit: PAGE })),
        ...(isQuestion(id) ? { question: look(OPS.readQuestion, { question: id }) } : askChoosing(id, memory)),
      }),
    ...(id !== null && !isList(address) && askPlan(id, memory)),
    ...(id !== null && !isList(address) && askChoosing(memory.project === "" ? null : memory.project, memory)),
    ...askWriting(memory.writing),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};
