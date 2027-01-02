// What Action reads and remembers: the action with everything it names, its letters, its dates, its holds and what is
// proposed for it; and what is asked only while a form that wants it is open.

import type { LawKept } from "@civicsmith/slice-action";
import type { Found as SubjectsFound } from "@civicsmith/ui-apart";
import {
  type Ask,
  type AskedMemory,
  type AskedRead,
  askAsked,
  look,
  NOTHING_ASKED,
  type Reading,
  refreshed,
  type ScreenView,
} from "@civicsmith/ui-shell";
import {
  askHeld,
  askHolder,
  askSubjects,
  type HolderRead,
  type Looking,
  type Named,
  type Passage,
} from "./choosing.ts";
import { askPersons, type Naming, type Persons } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Bundle, bundled, labelledEach, mayAct, maybe, pageAt, type Turned, valueOf } from "./parts.ts";
import { subjectsOf } from "./shown.ts";
import { determinationsOf, type Rest, type Whom } from "./start-seen.ts";
import { askStated, type Carried, type StatedReads } from "./stating.ts";
import {
  type ApartReads,
  askApart,
  askDeterminedApart,
  askSuggestedApart,
  type DeterminedApart,
  type SuggestedApart,
} from "./told-apart.ts";

export type Action = Answer<"readAction">["action"];
export type Entry = Answer<"correspondence">["items"][number];
export type Clock = Answer<"clocks">["items"][number];
export type Proposal = Answer<"openActionProposals">[number];

type Labels = Answer<"labelsOf">;
type Proposed = Bundle<Answer<"openActionProposals">, { readonly labels?: Labels }>;
/** What an action names, each under the thing's own id with what kind it is. */
export type Around = {
  readonly labels?: Labels;
  readonly kinds: Answer<"actionKinds">;
  readonly evidence?: Answer<"whereEvidenceStands">;
  readonly plan?: Answer<"readActionPlan">;
  /** What was proposed for the actions of its project and set aside. */
  readonly aside?: Proposed;
  readonly [action: `action:${string}`]: Answer<"readAction">;
  readonly [question: `question:${string}`]: Answer<"readQuestion">;
  readonly [document: `document:${string}`]: Answer<"heldDocument">;
  readonly [determination: `determination:${string}`]: Bundle<Answer<"readDetermination">, { readonly labels: Labels }>;
  readonly [success: `success:${string}`]: Answer<"readSuccess">;
};
export type Whole = Bundle<Answer<"readAction">, Around>;
export type Letters = Bundle<
  Answer<"correspondence">,
  { readonly labels?: Labels; readonly [document: `document:${string}`]: Answer<"heldDocument"> }
>;
type ForPlans<T> = Bundle<T, { readonly [plan: `plan:${string}`]: Answer<"readActionPlan"> }>;

type Outlined = { readonly given: Answer<"projectActions">; readonly each: readonly Reading<Labels>[] };
export type Invited = Bundle<Answer<"ownProjects">, { readonly [project: string]: Outlined }>;
export type Reads = {
  readonly whole: Whole;
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  readonly zone: Answer<"teamZone">;
  readonly letters: Letters;
  readonly clocks: Answer<"clocks">;
  readonly proposed: Answer<"clocksProposed">;
  readonly proposals: Proposed;
  readonly holds: Answer<"litigationHolds">;
  readonly invited: Invited;
  /** The work that members asked for about it. */
  readonly askedWork: AskedRead;
  /** Asked where there is something to ask it of. */
  readonly subjects?: SubjectsFound;
  /** What tells each of those chosen in an open form from another of their name. */
  readonly [chosen: `apart:${string}`]: ApartReads[`apart:${string}`];
  readonly held?: Answer<"search">;
  readonly office?: Answer<"officesAsHeld">;
  readonly holder?: HolderRead;
  readonly suggested?: { readonly given: Answer<"suggestOffices">; readonly each: readonly Reading<Labels>[] };
  readonly suggestedApart?: SuggestedApart;
  /** What the project has that an action can rest on, while that is being changed. */
  readonly determined?: { readonly given: Answer<"determinations">; readonly each: readonly Reading<Labels>[] };
  readonly determinedApart?: DeterminedApart;
  readonly successes?: Answer<"successRecords">;
  readonly [determination: `stated:${string}`]: StatedReads[`stated:${string}`];
  readonly persons?: Persons;
  readonly events?: Answer<"eventsFor">;
  readonly routes?: Answer<"procedureGuides">;
  readonly history?: Answer<"actionHistory">;
  readonly before?: ForPlans<Answer<"beforeReply">>;
  readonly started?: ForPlans<Answer<"startedByReply">>;
};

/** How something is held: which form it is for; whether by a document or by the member's own account; and the document. */
export type Holding = {
  readonly of: string;
  readonly by: "" | "document" | "account";
  readonly document: Named | null;
};
export type Ground = {
  readonly of: string;
  readonly is: "unlawful_to_hold" | "confidential" | "court_order" | "lawful_demand";
} | null;
/** The parts of an action that are changed here, each by a form of its own. */
export const PARTS = [
  "name",
  "asks",
  "to",
  "rests",
  "states",
  "contact",
  "copied",
  "partners",
  "press",
  "stake",
] as const;
export type Part = (typeof PARTS)[number];

export type Memory = {
  readonly lettersOn: Turned;
  /** Which form is open: of an entry, a date or a part, by its name and the thing's id. */
  readonly open: string | null;
  readonly recording: "" | "received" | "none" | "sent";
  readonly recorded: string | null;
  readonly holding: Holding;
  readonly saidBy: "" | "addressee" | "other" | "undetermined";
  readonly other: Named | null;
  readonly came: "" | "to_us" | "found_elsewhere";
  /** Whether a reply asks a fee, once the member has said. */
  readonly fee: "" | "no" | "yes";
  /** The part that is being changed; how it stood as its form began; and how many of these forms were begun, which tells
   *  the fields of one from those of another. */
  readonly part: Part | "";
  readonly began: string;
  readonly forms: number;
  readonly offices: readonly Named[];
  readonly partners: readonly (Named & { readonly role: string })[];
  readonly settled: string;
  readonly moving: string;
  readonly naming: Naming;
  readonly asked: { readonly question: string; readonly of: string } | null;
  readonly eventsOf: string | null;
  readonly routes: string | null;
  readonly historyOn: Turned | null;
  readonly file: { readonly text: string; readonly undated: number } | null;
  readonly ground: Ground;
  readonly removing: string | null;
  /** What choosing whom it speaks to, what it rests on and a day's basis keep. */
  readonly whom: Whom | "";
  readonly to: Named | null;
  readonly about: Named | null;
  readonly looking: Looking;
  readonly texts: Readonly<Record<string, string>>;
  readonly rests: readonly Rest[];
  /** The project whose determinations and success records are offered to rest on. */
  readonly restsIn: string | null;
  readonly basis: string;
  readonly cites: Passage | null;
  /** The statements of Civicsmith's that it is to carry, while that is being changed. */
  readonly states: readonly Carried[];
  readonly askedWork: AskedMemory;
};
export const EMPTY: Memory = {
  ...{ lettersOn: [], open: null, recording: "", recorded: null, saidBy: "", other: null, came: "", fee: "" },
  ...{ holding: { of: "", by: "", document: null }, part: "", offices: [], partners: [] },
  ...{ began: "", forms: 0, settled: "", moving: "" },
  ...{ naming: null, asked: null, eventsOf: null, routes: null, historyOn: null, file: null, ground: null },
  ...{ removing: null, whom: "", to: null, about: null, looking: null, texts: {}, rests: [], basis: "", cites: null },
  ...{ states: [], restsIn: null, askedWork: NOTHING_ASKED },
};
export type ActionView = ScreenView<Reads, Memory>;
/** A screen that has the action with all it names, and one that has a page of its letters. */
export type Seen = { readonly readings: Pick<ActionView["readings"], "whole"> };
/** The same, where what it shows is said in the member's own language too. */
export type Told = Seen & Pick<ActionView, "liking">;
export type Lettered = {
  readonly memory: Pick<Memory, "lettersOn">;
  readonly readings: Pick<ActionView["readings"], "letters">;
};

/** What was set aside, once that is read with its action. */
export const asideOf = ({ readings }: Seen): Reading<Proposed> | undefined =>
  maybe(valueOf(readings.whole)?.more.aside);

/** Whether the reader may act on this action, as far as can be told. */
export const mayHere = (
  { me, readings }: { readonly me: ActionView["me"]; readonly readings: Pick<ActionView["readings"], "own"> },
  { project }: Pick<Action, "project">,
): boolean => mayAct(me, readings.own, project === null ? null : String(project));
/** Whether the reader may ask to be reminded of its dates: whoever takes part, whatever else they may do. */
// canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
export const mayBeReminded = ({ me, readings }: ActionView, { project }: Pick<Action, "project">): boolean =>
  me?.active === true &&
  (project === null ||
    (readings.own.is === "read" &&
      readings.own.value.some((one) => String(one.project) === String(project) && one.position !== "invited")));

/** The key of something an action rests on, among what was asked with it. */
export const keyOf = (
  on:
    | Exclude<Action["rests"][number]["on"], { readonly determination: unknown }>
    | Pick<Extract<Action["rests"][number]["on"], { readonly determination: unknown }>, "determination">,
): `${"question" | "document" | "determination" | "success"}:${string}` =>
  "question" in on
    ? `question:${on.question}`
    : "document" in on
      ? `document:${on.document}`
      : "determination" in on
        ? `determination:${on.determination}`
        : `success:${on.success}`;

const PAGE = 200;
export const PROPOSALS_ASKED = 200;
const labelled = (ids: readonly string[]) => {
  const all = [...new Set(ids)];
  return all.length === 0 ? {} : { labels: look(OPS.labelsOf, { ids: all }) };
};
/** What is proposed, or with `aside` was set aside, with what a records request among it would seek of whom. */
const askProposed = (
  action: string,
  which: { readonly aside?: true; readonly about?: readonly string[] | null },
): Ask<Proposed> =>
  bundled(
    look(OPS.openActionProposals, { request: null, after: null, limit: PROPOSALS_ASKED, ...which }),
    (all): { labels?: Ask<Labels> } =>
      labelled(
        all.flatMap(({ proposal }) =>
          proposal.action === action && proposal.propose === "seeks" ? proposal.seeks.map(({ of }) => of) : [],
        ),
      ),
  );
const documentAsk = (id: string) => ({ [`document:${id}`]: look(OPS.heldDocument, { document: id }) });

/** Everything an action names, so that each is called what the record calls it. */
export function around({ action }: Answer<"readAction">): { readonly [K in keyof Around]: Ask<Around[K]> } {
  const { to, copied, partners, seeks, rests, states, thanksFor, from, follows, followedBy, project } = action;
  // A statement, or what it thanks for, may be of a determination that it doesn't rest on itself.
  const stated = [...states, ...(thanksFor !== null && "norms" in thanksFor ? thanksFor.norms : [])];
  const people = [...subjectsOf(to), ...copied, ...partners.map(({ of }) => of), ...seeks.map(({ of }) => of)];
  const others = [...(follows === null ? [] : [follows.action]), ...followedBy];
  const all: Record<string, Ask<unknown>> = {
    kinds: look(OPS.actionKinds, { office: to.is === "office" ? String(to.office) : null }),
    ...labelled(people.map(String)),
    ...(from !== null && { plan: look(OPS.readActionPlan, { plan: String(from.plan) }) }),
    ...(project !== null && {
      evidence: look(OPS.whereEvidenceStands, { project: String(project), after: null, limit: PAGE }),
    }),
    ...Object.fromEntries(others.map((id) => [`action:${id}`, look(OPS.readAction, { action: String(id) })])),
    ...Object.fromEntries(
      [...rests, ...stated.map(({ determination }) => ({ on: { determination } }))].map(({ on }) => [
        keyOf(on),
        "question" in on
          ? look(OPS.readQuestion, { question: String(on.question) })
          : "document" in on
            ? look(OPS.heldDocument, { document: String(on.document) })
            : "success" in on
              ? look(OPS.readSuccess, { success: String(on.success) })
              : bundled(look(OPS.readDetermination, { determination: String(on.determination) }), (told) => ({
                  labels: look(OPS.labelsOf, { ids: [String(told.determination.act.office)] }),
                })),
      ]),
    ),
  };
  return all as { readonly [K in keyof Around]: Ask<Around[K]> };
}
export const lettersAround = ({ items }: Answer<"correspondence">) => {
  const documents = items.flatMap(({ held, receipt }) =>
    [held, receipt?.held].flatMap((one) =>
      one != null && "document" in one && one.document !== null ? [String(one.document)] : [],
    ),
  );
  const others = items.flatMap(({ saidBy }) =>
    saidBy !== null && typeof saidBy === "object" && "other" in saidBy && saidBy.other !== null
      ? [String(saidBy.other)]
      : [],
  );
  return Object.assign({}, labelled(others), ...documents.map(documentAsk));
};
/** Whom an action in the short form speaks to, by the registry's id, or `null` where it is nobody of the registry. */
export const outlinedTo = (to: Answer<"projectActions">["items"][number]["to"]): string | null =>
  "office" in to ? String(to.office) : "of" in to ? String(to.of) : null;
const plansNamed = (ids: readonly unknown[]) =>
  Object.fromEntries(ids.map((id) => [`plan:${id}`, look(OPS.readActionPlan, { plan: String(id) })]));

/** The short form of the actions of each project that the reader is invited to and has not joined, with what those they
 *  speak to are called. */
export const askInvited = (): Ask<Invited> =>
  bundled(look(OPS.ownProjects, {}), (all) =>
    Object.fromEntries(
      all
        .filter(({ position }) => position === "invited")
        .map(({ project }) => [
          String(project),
          labelledEach(look(OPS.projectActions, { project: String(project), after: null, limit: PAGE }), ({ items }) =>
            items.flatMap(({ to }) => outlinedTo(to) ?? []),
          ),
        ]),
    ),
  );

/** The lines by which something is looked for here, and what each finds. */
const SUBJECTS = ["whom", "said-by", "copied", "partner"] as const;
const HELD = [
  ["rests", ["question_reading", "documents"]],
  ["document", ["documents"]],
  ["cites", ["passages"]],
] as const;

export function asks(
  { subject }: ActionView["address"],
  memory: Memory,
  _me: unknown,
  _beside: string | null,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const action = subject ?? "";
  const { looking, whom, to, about, routes, historyOn, eventsOf, recording, recorded } = memory;
  const subjects = SUBJECTS.map((name) => askSubjects(looking, name, now)).find((one) => one !== null);
  const held = HELD.map(([name, lanes]) => askHeld(looking, name, lanes)).find((one) => one !== null);
  const office = whom === "office" ? to : null;
  const { part, offices, partners, other } = memory;
  const several = part === "copied" ? offices : part === "partners" ? partners : [];
  return {
    whole: bundled(refreshed(look(OPS.readAction, { action })), (read) => ({
      ...around(read),
      aside: askProposed(action, {
        aside: true,
        about: read.action.project === null ? null : [String(read.action.project)],
      }),
    })),
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    zone: look(OPS.teamZone, {}),
    letters: bundled(
      refreshed(look(OPS.correspondence, { action, after: pageAt(memory.lettersOn), limit: PAGE })),
      lettersAround,
    ),
    clocks: refreshed(
      look(OPS.clocks, { project: null, action, owedBy: null, stands: null, after: null, limit: PAGE }),
    ),
    proposed: look(OPS.clocksProposed, { action }),
    proposals: askProposed(action, {}),
    holds: look(OPS.litigationHolds, { on: { action }, released: false, after: null, limit: PAGE }),
    invited: askInvited(),
    askedWork: askAsked({ kind: "action", id: action }, memory.askedWork),
    ...(subjects != null && { subjects }),
    ...(held != null && { held }),
    ...(about !== null && {
      suggested: labelledEach(look(OPS.suggestOffices, { about: about.id }), ({ offices }) =>
        offices.map((one) => String(one.office)),
      ),
      suggestedApart: askSuggestedApart(about.id, now),
    }),
    ...askApart([to, about, other, ...several], now),
    ...(office !== null && {
      office: look(OPS.officesAsHeld, { offices: [office.id] }),
      holder: askHolder(office.id, now),
    }),
    ...(memory.restsIn !== null && {
      determined: labelledEach(
        look(OPS.determinations, {
          ...{ project: memory.restsIn, event: null, office: null, norm: null, finding: null, outcome: null },
          ...{ superseded: false, after: null, limit: PAGE },
        }),
        ({ items }) => items.map(({ act }) => String(act.office)),
      ),
      determinedApart: askDeterminedApart(memory.restsIn, now),
      successes: look(OPS.successRecords, { project: memory.restsIn, about: null, after: null, limit: PAGE }),
    }),
    ...askStated(determinationsOf(memory)),
    ...askPersons(memory.naming, now),
    ...(eventsOf !== null && {
      events: look(OPS.eventsFor, {
        ...{ entity: eventsOf, kinds: null, from: null, to: null, after: null, limit: PAGE },
      }),
    }),
    ...(routes !== null && {
      routes: look(OPS.procedureGuides, { action: routes, own: true, after: null, limit: PAGE }),
    }),
    ...(historyOn !== null && {
      history: look(OPS.actionHistory, { action, after: pageAt(historyOn), limit: 50 }),
    }),
    ...(recording === "received" && {
      before: bundled(look(OPS.beforeReply, { action }), ({ plans }) => plansNamed(plans)),
    }),
    ...(recorded !== null && {
      started: bundled(look(OPS.startedByReply, { entry: recorded }), ({ plans }) =>
        plansNamed(plans.map(({ plan }) => plan)),
      ),
    }),
  };
}

/** The laws an action goes under, each by its key, as an act takes those that stay as they are. */
export const lawsKept = ({ laws }: Pick<Action, "laws">): readonly LawKept[] =>
  laws.map(({ law }) => ({ law: String(law) }));
