// What Start an action reads and remembers, and what the action states so far, as it would be started.

import { each, type Given, look, type Reading, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import { askHeld, askSubjects, type Looking, type Named, type Passage } from "./choosing.ts";
import { type Answer, OPS, type Taken } from "./ops.ts";
import { labelledEach, worded } from "./parts.ts";
import { subjectsOf } from "./shown.ts";

export type States = Taken<"createAction">;
export type Whom = States["to"]["is"];
/** Something an action rests on or carries further: what it is, what it is called here, and what the link does. */
export type Rest = Named & {
  readonly kind: "question" | "document" | "determination" | "success";
  readonly as: "rests_on" | "advances" | null;
};
type Suggested = { readonly given: Answer<"suggestOffices">; readonly each: readonly Reading<Answer<"labelsOf">>[] };
type Holds = { readonly given: Answer<"holderAt">; readonly each: readonly Reading<Answer<"labelsOf">>[] };
type Standings = {
  readonly given: Answer<"determinations">;
  readonly each: readonly Reading<Answer<"labelsOf">>[];
};
type Judged = { readonly given: Answer<"beforeStarting">; readonly each: readonly Reading<Answer<"actions">>[] };
type Started = { readonly given: Answer<"readAction">; readonly each: readonly Reading<Answer<"labelsOf">>[] };

export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly kinds: Answer<"actionKinds">;
  readonly court: Answer<"courtNotice">;
  readonly zone: Answer<"teamZone">;
  /** Asked where there is something to ask it of. */
  readonly subjects?: Answer<"subjectsNamed">;
  readonly suggested?: Suggested;
  readonly office?: Answer<"officesAsHeld">;
  readonly holder?: Holds;
  readonly held?: Answer<"search">;
  readonly evidence?: Answer<"whereEvidenceStands">;
  readonly determined?: Standings;
  readonly successes?: Answer<"successRecords">;
  readonly earlier?: Answer<"actions">;
  readonly judged?: Judged;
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
  readonly claims: boolean;
  readonly ground: string;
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
  claims: false,
  ground: "",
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
/** The ground on which it claims a breach that no determination finds, `null` where it is not given whole. */
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
function groundOf({ claims, ground }: Memory, text: Text): States["override"] {
  if (!claims || text("ground-reason") === "") return null;
  const reason = worded(text("ground-reason"));
  if (ground === "legal_deadline" && text("cites") !== "" && text("ground-day") !== "")
    return { ground: { ground, cites: worded(text("cites")), day: text("ground-day") }, reason };
  if (ground === "irreversible_act" && text("what") !== "" && text("when") !== "")
    return { ground: { ground, what: worded(text("what")), when: worded(text("when")) }, reason };
  return null;
}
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
    claimsBreach: memory.claims,
    override: groundOf(memory, text),
    replyOwed: memory.owed === "yes" ? true : memory.owed === "no" ? false : null,
    follows: memory.follows === "" ? null : { action: memory.follows, entry: null },
    forStep: null,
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
) {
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
  const subjects = askSubjects(memory.looking, "whom");
  const held = askHeld(memory.looking, "rests", ["team", "documents"]);
  const office = memory.whom === "office" ? memory.to : null;
  const speaksTo = office?.id ?? (whom?.is === "office" ? whom.office : null);
  return {
    ...always,
    ...(subjects !== null && { subjects }),
    ...(memory.about !== null && {
      suggested: labelledEach(look(OPS.suggestOffices, { about: memory.about.id }), ({ offices }) =>
        offices.map((one) => String(one.office)),
      ),
    }),
    ...(office !== null && {
      office: look(OPS.officesAsHeld, { offices: [office.id] }),
      holder: labelledEach(
        look(OPS.holderAt, { office: office.id, at: new Date(now()).toISOString().slice(0, 10) }),
        (told) => (told.holder === null ? [] : [String(told.holder)]),
      ),
    }),
    ...(held !== null && { held }),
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
      successes: look(OPS.successRecords, { project, about: null, after: null, limit: PAGE }),
    }),
    ...(states !== null && {
      judged: each(look(OPS.beforeStarting, { states, countedFrom: memory.from }), ({ openWithOffice }) =>
        openWithOffice.length === 0 || speaksTo === null
          ? []
          : [
              look(OPS.actions, {
                ...{ project: null, kind: null, state: null, move: null, to: speaksTo, restsOn: null },
                ...{ basisMoved: false, after: null, limit: PAGE },
              }),
            ],
      ),
    }),
  };
}
