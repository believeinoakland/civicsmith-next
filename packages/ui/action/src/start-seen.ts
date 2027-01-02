// What Start an action reads and remembers, and what the action states so far, as it would be started.

import type { Found as SubjectsFound } from "@civicsmith/ui-apart";
import { type Ask, type Given, look, type Reading, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import {
  askHeld,
  askHolder,
  askSubjects,
  type HolderRead,
  type Looking,
  type Named,
  type Passage,
} from "./choosing.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { type Bundle, bundled, labelledEach, worded } from "./parts.ts";
import { subjectsOf } from "./shown.ts";
import { askStated, type Carried, type StatedReads } from "./stating.ts";
import {
  type ApartReads,
  askApart,
  askDeterminedApart,
  askSuggestedApart,
  type DeterminedApart,
  type SuggestedApart,
} from "./told-apart.ts";

export type States = Taken<"createAction">;
export type Whom = States["to"]["is"];
/** Something an action rests on or carries further: what it is, what it is called here, and what the link does. */
export type Rest = Named & {
  readonly kind: "question" | "document" | "determination" | "success";
  readonly as: "rests_on" | "advances" | null;
};
type Suggested = { readonly given: Answer<"suggestOffices">; readonly each: readonly Reading<Answer<"labelsOf">>[] };
type Standings = {
  readonly given: Answer<"determinations">;
  readonly each: readonly Reading<Answer<"labelsOf">>[];
};
export type Judged = Bundle<
  Answer<"beforeStarting">,
  {
    readonly open?: Answer<"actions">;
    readonly [document: `document:${string}`]: Answer<"heldDocument">;
  }
>;
type Started = { readonly given: Answer<"readAction">; readonly each: readonly Reading<Answer<"labelsOf">>[] };

export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly kinds: Answer<"actionKinds">;
  readonly court: Answer<"courtNotice">;
  readonly zone: Answer<"teamZone">;
  /** Asked where there is something to ask it of. */
  readonly subjects?: SubjectsFound;
  readonly suggested?: Suggested;
  readonly suggestedApart?: SuggestedApart;
  /** What tells each of those chosen from another of their name. */
  readonly [chosen: `apart:${string}`]: ApartReads[`apart:${string}`];
  readonly office?: Answer<"officesAsHeld">;
  readonly holder?: HolderRead;
  readonly held?: Answer<"search">;
  readonly evidence?: Answer<"whereEvidenceStands">;
  readonly determined?: Standings;
  readonly determinedApart?: DeterminedApart;
  readonly successes?: Answer<"successRecords">;
  readonly earlier?: Answer<"actions">;
  readonly judged?: Judged;
  /** Each determination it rests on, with what Civicsmith states of its rules. */
  readonly [determination: `stated:${string}`]: StatedReads[`stated:${string}`];
  /** Once it is started. */
  readonly started?: Started;
  readonly proposed?: Answer<"clocksProposed">;
  readonly clocks?: Answer<"clocks">;
};
export type Memory = {
  readonly project: string | null;
  readonly kind: string;
  readonly whom: Whom | "";
  readonly to: Named | null;
  readonly about: Named | null;
  readonly looking: Looking;
  /** What was typed in each field of words, as the typing paused, for what is asked before starting. */
  readonly texts: Readonly<Record<string, string>>;
  readonly rests: readonly Rest[];
  /** The statements of Civicsmith's that it carries. */
  readonly states: readonly Carried[];
  readonly owed: string;
  readonly follows: string;
  /** The day a rule is counted from, as the member tries it, and what that is the day of. */
  readonly from: {
    readonly starts: string;
    readonly at: { readonly value: string; readonly precision: "day"; readonly zone: string };
  } | null;
  readonly started: string | null;
  readonly basis: string;
  readonly cites: Passage | null;
};
export const EMPTY: Memory = {
  project: null,
  kind: "",
  whom: "",
  to: null,
  about: null,
  looking: null,
  texts: {},
  rests: [],
  states: [],
  owed: "",
  follows: "",
  from: null,
  started: null,
  basis: "",
  cites: null,
};
export type StartView = ScreenView<Reads, Memory>;

/** The project it is started in: the address's, else the one chosen here, else none. */
export const projectOf = ({ address, memory }: Pick<StartView, "address" | "memory">): string | null =>
  address.subject ?? memory.project;
/** The caller's standing in it, `null` where they take no part, and `undefined` while that isn't known. */
export function standingIn(view: Pick<StartView, "address" | "memory" | "readings">) {
  const project = projectOf(view);
  const { own } = view.readings;
  return own.is !== "read" ? undefined : (own.value.find((one) => String(one.project) === project) ?? null);
}

/** Whether a kind is a records request, which has steps of its own: of the product's two that seek evidence and of a
 *  profile's kinds that do, only the request for comment is none. */
export const isRecords = ({
  kind,
  evidenceSeeking,
}: Pick<Answer<"actionKinds">["kinds"][number], "kind" | "evidenceSeeking">) =>
  evidenceSeeking && String(kind) !== "request_for_comment";

/** The most characters of each text (`ACTION_TEXT_MAX` of `slice/action`). */
export const MOST = {
  name: 500,
  asks: 2_000,
  why: 500,
  described: 500,
  role: 200,
  holder: 200,
  reason: 2_000,
} as const;

type Text = (name: string) => string;
/** Whom the fields name, or `null` while something of it is lacking. */
export const whomOf = ({ whom, to }: Pick<Memory, "whom" | "to">, text: Text): States["to"] | null => {
  switch (whom) {
    case "":
      return null;
    case "office":
      return to === null ? null : { is: whom, office: to.id };
    case "press":
      return to === null || text("role") === ""
        ? null
        : { is: whom, role: text("role"), outlet: to.id, name: text("holder") || null };
    case "organization":
    case "civic_team":
      return to === null || text("role") === "" ? null : { is: whom, role: text("role"), of: to.id };
    case "audience":
      return text("described") === "" ? null : { is: whom, described: worded(text("described")) };
    case "undetermined":
      return text("why") === "" ? null : { is: whom, why: worded(text("why")) };
  }
};
const onOf = ({ kind, id }: Rest): States["rests"][number]["on"] =>
  kind === "question"
    ? { question: id }
    : kind === "document"
      ? { document: id }
      : kind === "determination"
        ? { determination: id }
        : { success: id };
/** The determinations it rests on. */
export const determinationsOf = ({ rests }: Pick<Memory, "rests">): readonly string[] =>
  rests.filter(({ kind }) => kind === "determination").map(({ id }) => id);
/** The statements it carries, of what it still rests on. */
const carriedOf = (memory: Pick<Memory, "rests" | "states">): readonly Carried[] =>
  memory.states.filter(({ determination }) => determinationsOf(memory).includes(determination));
/** What the action states so far, or `null` while something is lacking without which nothing can be asked of it. `given`
 *  is what stands in the fields as an act is pressed; without it, what stood there as the typing last paused. */
export function statesOf(
  view: Pick<StartView, "address" | "memory">,
  given?: Given,
  /** Whom it speaks to where that is known otherwise than by this screen's fields, as from an option of a plan. */
  whom: States["to"] | null = null,
): States | null {
  const { memory } = view;
  const text: Text = (name) => (given === undefined ? (memory.texts[name] ?? "") : given.typed(name)).trim();
  const to = whom ?? whomOf(memory, text);
  if (memory.kind === "" || to === null || text("name") === "") return null;
  return {
    project: projectOf(view),
    kind: memory.kind,
    name: worded(text("name")),
    asks: text("asks") === "" ? null : worded(text("asks")),
    to,
    rests: memory.rests.flatMap((rest) => (rest.as === null ? [] : [{ on: onOf(rest), as: rest.as }])),
    states: carriedOf(memory),
    replyOwed: memory.owed === "yes" ? true : memory.owed === "no" ? false : null,
    follows: memory.follows === "" ? null : { action: memory.follows, entry: null },
    forStep: null,
  };
}

export type Refused = Answer<"beforeStarting">["refusedFor"][number];
/** Which of Civicsmith's statements it is that can't go on the action, with why and the documents in its way, as a refusal
 *  names them; `null` for a refusal of anything else. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export function statementOf({ code, items = [], facts = [] }: Refused) {
  const [determination, norm, ...documents] = items.map(String);
  if ((code !== "no_statement" && code !== "statement_unknown") || determination === undefined || norm === undefined)
    return null;
  const fact = (name: string) => facts.find((one) => one.name === name);
  const portion = fact("portion")?.value ?? null;
  return {
    is: { determination, norm, portion: portion === null ? null : String(portion) } satisfies Carried,
    why: fact("reason")?.code ?? null,
    documents,
  };
}

const PAGE = 200;

export function asks(
  address: StartView["address"],
  memory: Memory,
  _me: unknown,
  _beside: string | null,
  now: () => number,
  /** Whom it speaks to where that is known otherwise, as `statesOf` takes it. */
  whom: States["to"] | null = null,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const always = {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    zone: look(OPS.teamZone, {}),
    kinds: look(OPS.actionKinds, {
      office: memory.whom === "office" ? (memory.to?.id ?? null) : whom?.is === "office" ? whom.office : null,
    }),
  };
  const { started } = memory;
  const passages = askHeld(memory.looking, "cites", ["passages"]);
  if (started !== null)
    return {
      ...always,
      started: labelledEach(refreshed(look(OPS.readAction, { action: started })), ({ action }) =>
        subjectsOf(action.to),
      ),
      proposed: look(OPS.clocksProposed, { action: started }),
      clocks: look(OPS.clocks, {
        ...{ project: null, action: started, owedBy: null, stands: null, after: null, limit: PAGE },
      }),
      ...(passages !== null && { held: passages }),
    };
  const project = address.subject ?? memory.project;
  const states = statesOf({ address, memory }, undefined, whom);
  const subjects = askSubjects(memory.looking, "whom", now);
  const held = askHeld(memory.looking, "rests", ["question_reading", "documents"]);
  const office = memory.whom === "office" ? memory.to : null;
  const speaksTo = office?.id ?? (whom?.is === "office" ? whom.office : null);
  return {
    ...always,
    ...(subjects !== null && { subjects }),
    ...(memory.about !== null && {
      suggested: labelledEach(look(OPS.suggestOffices, { about: memory.about.id }), ({ offices }) =>
        offices.map((one) => String(one.office)),
      ),
      suggestedApart: askSuggestedApart(memory.about.id, now),
    }),
    ...askApart([memory.to, memory.about], now),
    ...(office !== null && {
      office: look(OPS.officesAsHeld, { offices: [office.id] }),
      holder: askHolder(office.id, now),
    }),
    ...(held !== null && { held }),
    ...askStated(determinationsOf(memory)),
    earlier: look(OPS.actions, {
      ...{ project, kind: null, state: null, move: null, to: null, restsOn: null, basisMoved: false },
      ...{ after: null, limit: PAGE },
    }),
    ...(project !== null && {
      evidence: look(OPS.whereEvidenceStands, { project, after: null, limit: PAGE }),
      determined: labelledEach(
        look(OPS.determinations, {
          ...{ project, event: null, office: null, norm: null, finding: null, outcome: null },
          ...{ superseded: false, after: null, limit: PAGE },
        }),
        ({ items }) => items.map(({ act }) => String(act.office)),
      ),
      determinedApart: askDeterminedApart(project, now),
      successes: look(OPS.successRecords, { project, about: null, after: null, limit: PAGE }),
    }),
    ...(states !== null && {
      judged: bundled(
        look(OPS.beforeStarting, { states, countedFrom: memory.from }),
        ({ openWithOffice, refusedFor }) => ({
          ...(openWithOffice.length > 0 &&
            speaksTo !== null && {
              open: look(OPS.actions, {
                ...{ project: null, kind: null, state: null, move: null, to: speaksTo, restsOn: null },
                ...{ basisMoved: false, after: null, limit: PAGE },
              }),
            }),
          ...Object.fromEntries(
            refusedFor
              .flatMap((one) => statementOf(one)?.documents ?? [])
              .map((document) => [`document:${document}`, look(OPS.heldDocument, { document })]),
          ),
        }),
      ),
    }),
  };
}
