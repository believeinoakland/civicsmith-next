// What the plan screen reads and remembers, and what a plan names.

import { askChosen, type Chosen as ChosenRead, type Found, lookForWhom } from "@civicsmith/ui-apart";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  askAsked,
  each,
  look,
  NOTHING_ASKED,
  type Phrase,
  type Reading,
  refreshed,
  type ScreenView,
  taken,
  type View,
} from "@civicsmith/ui-shell";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { isProject, isQuestion, valueIn } from "./parts.ts";
import { pageAt, type Turned } from "./plan-parts.ts";
import type { Ground } from "./removing.ts";
import { type Named, type Things, thingsOf, type With, withThings } from "./things.ts";

export type Plan = Answer<"readActionPlan">["plan"];
export type Matter = Plan["about"][number];
export type Option = Plan["options"][number];
export type OptionDate = Option["dates"][number];
export type Scenario = Plan["scenarios"][number];
export type Phase = Scenario["phases"][number];
export type Starts = NonNullable<Phase["starts"]>;
export type Suggested = Answer<"optionProposals">["proposals"][number];
export type Note = Answer<"planNotes">["items"][number];
type Judged = Answer<"readDetermination">;
export type Listed = Answer<"determinations">;

/** What the plan names by an id, each asked for with the plan. */
type OfPlan = { readonly given: Answer<"readActionPlan">; readonly each: readonly Reading<With<Judged>>[] };
type OfActions = { readonly given: Answer<"readActionPlan">; readonly each: readonly Reading<Answer<"readAction">>[] };
/** Of each office that a plan names, what tells it from another of its name; that of an act comes with the act. */
type NearRead =
  | { readonly of: "office"; readonly is: ChosenRead }
  | { readonly of: "act"; readonly is: { readonly given: Judged; readonly each: readonly Reading<ChosenRead>[] } };
type OfNear = { readonly given: Answer<"readActionPlan">; readonly each: readonly Reading<NearRead>[] };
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
  /** What was proposed for it, and what was asked for and isn't done. */
  readonly suggested?: With<Answer<"optionProposals">>;
  readonly askedWork?: AskedRead;
  /** What members wrote in it, of the kind asked for. */
  readonly notes?: Answer<"planNotes">;
  /** Its last review, with what was done to it since, once a member looks it over. */
  readonly since?: {
    readonly given: Answer<"planNotes">;
    readonly each: readonly Reading<With<Answer<"planHistory">>>[];
  };
  readonly line?: OfLine;
  readonly history?: With<Answer<"planHistory">>;
  readonly standing?: Answer<"whereItStands">;
  /** Of one that names a project or a question. */
  readonly listed?: Answer<"plans">;
  readonly question?: Answer<"readQuestion">;
  /** What a plan may be about, while a member chooses it. */
  readonly questions?: Answer<"questions">;
  /** Those asked in its project, some of which it may not draw on yet. */
  readonly askedThere?: Answer<"questions">;
  readonly determinations?: With<Listed>;
  /** What is looked for as an option is written. */
  readonly subjects?: Found;
  /** What tells whom it would address from another of their name. */
  readonly toApart?: ChosenRead;
  readonly laws?: Answer<"normsIn">;
  readonly passages?: Answer<"search">;
  readonly events?: Answer<"eventsFor">;
  /** What is looked for as a scenario is laid out: who owes something, what they owe, and when it falls due. */
  readonly offices?: Found;
  /** What tells each office that is likely meant, and the one that was chosen, from another of its name. */
  readonly near?: OfNear;
  readonly owesApart?: ChosenRead;
  readonly duties?: Answer<"obligationsOf">;
  readonly times?: Answer<"occurrencesOf">;
};

export type Chosen = { readonly id: string; readonly name: string };
/** A line to look by, and for which choice. */
export type Sought = { readonly for: "whom" | "restores" | "cites" | "owes"; readonly words: string } | null;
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
 *  earlier; `began`, what it stated as the form was opened (`optionStated`); and what is chosen of it so far. */
export type Writing = {
  readonly option: string | null;
  readonly began: string;
  readonly nth: number;
  readonly category: Category | "";
  readonly tier: NonNullable<Option["tier"]> | "";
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
/** A phase as it is being laid out: its key, which stays through every layout; `nth`, which tells its fields from another's;
 *  what its start hangs on, `kept` where that is withheld from the reader and so stays; what was chosen of that, `null` for
 *  what wasn't yet; and the duty it may wait for. */
export type Hangs = "other" | "met" | "matter" | "reaches" | "time" | "state";
export type PhaseMade = {
  readonly key: string;
  readonly nth: number;
  readonly on: Starts["on"] | "kept" | "";
  readonly hangs: Readonly<Partial<Record<Hangs, string>>>;
  readonly duty: Chosen | null;
};
/** A scenario as it is being laid out: which, `null` for a new one; since when, by which a duty's times are read; and for
 *  which phase a duty is being chosen, of whom. */
export type Laying = {
  readonly scenario: string | null;
  /** What it stated as the form was opened (`scenarioStated`). */
  readonly began: string;
  readonly nth: number;
  readonly since: string;
  readonly phases: readonly PhaseMade[];
  readonly choosing: number | null;
  readonly owes: Chosen | null;
  readonly sought: Sought;
};
export type Sorted = "category" | "first-date" | "last-date" | "matter" | "disposition";

export type Memory = {
  /** What is being chosen for a plan to be about, and for which form: `new` for a plan, `add` for a matter more, or the
   *  matter that is to become a determination's; `null` while none is open. */
  readonly choosing: { readonly for: string; readonly value: string } | null;
  /** The project a plan begun from a question is for, `none` for none, `""` while nobody chose. */
  readonly project: string;
  /** Words of the plan that are being put in the place of those that stand (`rewording`), by what they are of: what stood as
   *  the form was opened, and `nth`, which tells its field from that of one opened earlier. */
  readonly rewording: Readonly<Record<string, { readonly began: string; readonly nth: number } | null>>;
  readonly writing: Writing | null;
  /** What a date being added to it still lacks, once its button was pressed. */
  readonly dateMissing: Phrase | null;
  /** How many forms were opened. */
  readonly count: number;
  readonly sorted: Sorted;
  /** The one option that a check led to. */
  readonly alone: string | null;
  /** The phase that a check led to, by its key, of the scenario shown. */
  readonly litPhase: string | null;
  readonly listedOn: Turned;
  readonly aheadOnly: boolean;
  readonly lineOn: Turned;
  readonly history: { readonly decisions: boolean; readonly on: Turned } | null;
  readonly standing: boolean;
  /** The scenario that is shown, `null` for the first. */
  readonly scenario: string | null;
  readonly laying: Laying | null;
  /** The run whose suggestions are shown, `null` for the latest. */
  readonly run: string | null;
  readonly askedWork: AskedMemory;
  readonly notes: { readonly is: Note["is"]; readonly on: Turned };
  /** Where what changed since the last review was turned to, once a member looks the plan over. */
  readonly since: Turned | null;
  readonly ground: Ground;
};
export const BEGINS: Memory = {
  choosing: null,
  project: "",
  rewording: {},
  writing: null,
  dateMissing: null,
  count: 0,
  sorted: "category",
  alone: null,
  litPhase: null,
  listedOn: [],
  aheadOnly: true,
  lineOn: [],
  history: null,
  standing: false,
  scenario: null,
  laying: null,
  run: null,
  askedWork: NOTHING_ASKED,
  notes: { is: "comment", on: [] },
  since: null,
  ground: null,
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
export const namedByPlan = ({ plan: { about, options, scenarios } }: Answer<"readActionPlan">): Named => ({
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
  duties: scenarios.flatMap(({ phases }) =>
    phases.flatMap(({ starts }) => (starts?.on === "occurrence" ? [String(starts.obligation)] : [])),
  ),
});
const ofKind = (id: string): "questions" | "norms" | null =>
  isQuestion(id) ? "questions" : id.startsWith("STD-") ? "norms" : null;
/** What the proposals name, each as far as it can be told by name. */
export const namedBySuggested = ({ proposals }: Answer<"optionProposals">): Named => {
  const all = proposals.flatMap(({ states }) => (states === null ? [] : [states]));
  const from = all.flatMap((one) => one.from.map(String));
  return {
    labels: all.flatMap(({ states: { to } }) =>
      to === null
        ? []
        : "office" in to
          ? [String(to.office)]
          : "outlet" in to
            ? [String(to.outlet)]
            : "of" in to
              ? [String(to.of)]
              : [],
    ),
    norms: [
      ...from.filter((id) => ofKind(id) === "norms"),
      ...all.flatMap(({ states: { lobbies } }) => (lobbies?.restores == null ? [] : [String(lobbies.restores)])),
    ],
    questions: from.filter((id) => ofKind(id) === "questions"),
  };
};
type About = { readonly question: unknown } | { readonly determination: unknown; readonly norm: unknown };
/** What the acts of the history name: earlier wordings among them, which may name what the plan names no more. */
export const namedByHistory = ({ items }: Pick<Answer<"planHistory">, "items">): Named => {
  const puts = items.flatMap(({ put }) => (put === null ? [] : [put]));
  const options = puts.flatMap((put) => ("option" in put ? [put.option] : []));
  const abouts = puts.flatMap((put): readonly (About | null)[] => ("was" in put ? [put.was] : []));
  const phases = puts.flatMap((put) => ("phases" in put ? put.phases : []));
  return {
    labels: options.flatMap(({ to }) => subjectsOf(to?.is === "office" ? { ...to, heldBy: null } : to)),
    norms: [
      ...abouts.flatMap((one) => (one !== null && "norm" in one ? [String(one.norm)] : [])),
      ...options.flatMap(({ lobbies }) => (lobbies?.restores == null ? [] : [String(lobbies.restores)])),
    ],
    questions: abouts.flatMap((one) => (one !== null && "question" in one ? [String(one.question)] : [])),
    duties: phases.flatMap(({ starts }) => (starts?.on === "occurrence" ? [String(starts.obligation)] : [])),
  };
};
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

/** What an option or a scenario states, to be compared with what a form began from: where a colleague changed it meanwhile,
 *  the form can't be sent, or it would put its older words in the place of theirs. Who holds an office is no part of it,
 *  since that changes by itself. */
// canon:343836 — A write over a stale base is never silently applied
export const optionStated = (one: Option | undefined): string =>
  one === undefined
    ? ""
    : JSON.stringify([
        ...[one.summary, one.detail, one.category, one.serves, one.tier, one.lobbies, one.takesUp],
        one.to?.is === "office" ? one.to.office : one.to,
        one.dates.map(({ date, says, basis }) => [date, says, basis]),
      ]);
export const scenarioStated = (one: Scenario | undefined): string =>
  one === undefined
    ? ""
    : JSON.stringify([
        one.name,
        one.phases.map(({ key, name, options, starts, answersHostile, checkpoint }) => [
          ...[key, name, options, starts, answersHostile],
          checkpoint === null ? null : [checkpoint.afterDays, checkpoint.condition],
        ]),
      ]);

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

function askPlan(plan: string, memory: Memory) {
  const { aheadOnly, lineOn, history, standing, run, askedWork, notes, since } = memory;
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
    suggested: withThings(refreshed(look(OPS.optionProposals, { plan, run })), namedBySuggested),
    askedWork: askAsked({ kind: "plan", id: plan }, askedWork),
    notes: look(OPS.planNotes, { plan, is: notes.is, after: pageAt(notes.on), limit: PAGE }),
    ...(since !== null && {
      since: each(look(OPS.planNotes, { plan, is: "review", after: null, limit: 1 }), ({ items }) => [
        withThings(
          look(OPS.planHistory, {
            ...{ plan, decisions: false, after: pageAt(since) ?? items[0]?.historyAt ?? null, limit: PAGE },
          }),
          namedByHistory,
        ),
      ]),
    }),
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
      history: withThings(
        look(OPS.planHistory, {
          ...{ plan, decisions: history.decisions, after: pageAt(history.on), limit: PAGE },
        }),
        namedByHistory,
      ),
    }),
    ...(standing && { standing: look(OPS.whereItStands, { plan }) }),
  };
}

/** The project among whose questions and acts a member chooses what a plan is about, `null` where the plan has none. */
export const choosingIn = ({ address, memory }: Pick<PlanView, "address" | "memory">): string | null =>
  isList(address) && address.subject !== null
    ? isProject(address.subject)
      ? address.subject
      : null
    : memory.project === ""
      ? null
      : memory.project;
const askQuestions = (project: { readonly project: string; readonly how: "draws" | "asked_in" } | null) =>
  look(OPS.questions, { states: ["open", "concluded"], about: null, project, after: null, limit: LISTED });
/** What a plan may be about: the questions that its project draws on and those asked in it, since a plan may be opened
 *  while the inquiry is still young, or any where it has no project; and the determinations. */
// canon:k78vkr — The member opens a plan while the inquiry is still young, and sees what it rests on
const askChoosing = (project: string | null, { choosing }: Memory) =>
  choosing === null
    ? {}
    : {
        questions: askQuestions(project === null ? null : { project, how: "draws" }),
        ...(project !== null && { askedThere: askQuestions({ project, how: "asked_in" }) }),
        determinations: withThings(
          look(OPS.determinations, {
            ...{ project, event: null, office: null, norm: null, finding: null, outcome: null, reads: null },
            ...{ superseded: false, after: null, limit: LISTED },
          }),
          namedByListed,
        ),
      };

/** What is looked for as an option is written, each only while its choice is open. */
function askWriting(writing: Writing | null, now: () => number) {
  if (writing === null) return {};
  const { sought, dateFrom, whom, to } = writing;
  const words = sought?.words ?? "";
  return {
    ...(to !== null && { toApart: askChosen(to.id, now) }),
    ...(dateFrom === "dependency" &&
      whom === "office" &&
      to !== null && {
        events: look(OPS.eventsFor, {
          ...{ entity: to.id, kinds: null, from: null, to: null, after: null, limit: LISTED },
        }),
      }),
    ...(words !== "" &&
      sought?.for === "whom" && {
        subjects: lookForWhom(words, null, now, LISTED),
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

/** The offices that a plan's options address, each once. */
export const officesTo = ({ options }: Pick<Plan, "options">): readonly string[] => [
  ...new Set(options.flatMap(({ to }) => (to?.is === "office" ? [String(to.office)] : []))),
];
/** What tells each office that a plan names from another of its name: those its options address, and those whose acts it is
 *  about. */
const askNear = (plan: string, now: () => number): Ask<OfNear> =>
  each(look(OPS.readActionPlan, { plan }), (given): readonly Ask<NearRead>[] => [
    ...officesTo(given.plan).map((office) => taken(askChosen(office, now), (is): NearRead => ({ of: "office", is }))),
    ...determinationsIn(given.plan).map((determination) =>
      taken(
        each(look(OPS.readDetermination, { determination }), (judged) => [
          askChosen(String(judged.determination.act.office), now),
        ]),
        (is): NearRead => ({ of: "act", is }),
      ),
    ),
  ]);
/** The same of one of them, as it was read. */
export function nearApart({ readings }: PlanView, office: string): Reading<ChosenRead> | undefined {
  if (readings.near === undefined || readings.near.is !== "read") return readings.near as Reading<never> | undefined;
  const near = readings.near.value;
  if (near === undefined) return undefined;
  const nth = officesTo(near.given.plan).indexOf(office);
  const own = nth < 0 ? undefined : near.each[nth];
  if (own !== undefined)
    return own.is !== "read" ? own : own.value.of === "office" ? { is: "read", value: own.value.is } : undefined;
  for (const one of near.each)
    if (one.is === "read" && one.value.of === "act" && String(one.value.is.given.determination.act.office) === office)
      return one.value.is.each[0];
  return undefined;
}

/** What is looked for as a scenario is laid out: who owes something, their duties, and the times one falls due. What an
 *  office only may do is no duty: nobody meets it or misses it. The times begun already are among them, since a phase may
 *  wait for an answer that is owed now: the days asked for are those on which something set the time running, up to a year
 *  ahead. */
function askLaying(laying: Laying | null, plan: string | null, now: () => number) {
  if (laying === null) return {};
  const { sought, owes, phases, choosing, since } = laying;
  const words = sought?.words ?? "";
  const duty = phases.find(({ nth }) => nth === choosing)?.duty ?? null;
  const today = since.slice(0, 10);
  const inAYear = `${Number(today.slice(0, 4)) + 1}${today.slice(4).replace("-02-29", "-02-28")}`;
  return {
    ...(words !== "" && { offices: lookForWhom(words, null, now, LISTED) }),
    ...(plan !== null && choosing !== null && duty === null && owes === null && { near: askNear(plan, now) }),
    ...(owes !== null && {
      owesApart: askChosen(owes.id, now),
      duties: look(OPS.obligationsOf, {
        ...{ entity: owes.id, as: "obligor", modalities: ["duty", "prohibition"], at: today, withdrawn: false },
        ...{ after: null, limit: LISTED },
      }),
    }),
    ...(duty !== null && {
      times: look(OPS.occurrencesOf, { obligation: duty.id, asOf: since, from: null, to: inAYear }),
    }),
  };
}

export const asks = (
  address: PlanView["address"],
  memory: Memory,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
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
        ...(isQuestion(id)
          ? { question: look(OPS.readQuestion, { question: id }) }
          : askChoosing(choosingIn({ address, memory }), memory)),
      }),
    // Where the address names none, the program is asked for that all the same and says that there is no such one.
    ...(id === null && { plan: withThings(look(OPS.readActionPlan, { plan: "" }), namedByPlan) }),
    ...(id !== null && !isList(address) && askPlan(id, memory)),
    ...(id !== null && !isList(address) && askChoosing(choosingIn({ address, memory }), memory)),
    ...askWriting(memory.writing, now),
    ...askLaying(memory.laying, id === null || isList(address) ? null : id, now),
  } as { readonly [K in keyof Reads]: Ask<Reads[K]> };
};
