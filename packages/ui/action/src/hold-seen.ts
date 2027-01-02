// What Litigation hold reads and remembers: what its address names, with the holds on it; the legal threats that nobody
// answered, wherever they came; what was recorded as pressure outside any action; and what each of these names.

import type { HoldOn, LitigationHold, PressureListed } from "@civicsmith/slice-litigation-holds";
import { type Ask, look, type Reading, refreshed, type ScreenView } from "@civicsmith/ui-shell";
import type { Memory as ActionMemory, Holding } from "./action-seen.ts";
import { askHeld, type Looking } from "./choosing.ts";
import { askPersons, type Naming, type Persons } from "./naming.ts";
import { type Answer, OPS } from "./ops.ts";
import { type Bundle, bundled, maybe, pageAt, type Turned, valueOf } from "./parts.ts";

export type Hold = LitigationHold;
export type Pressure = PressureListed;

/** What the address names, told by the form of its id: a hold, one taking out of its locked copies (or a member's own file beside one, or one that every member is told of), an action, a case or a project;
 *  or nothing, for all that the
 *  reader may see. */
export type Which =
  | { readonly is: "hold" | "taking" | "action" | "case" | "project"; readonly id: string }
  | { readonly is: "all"; readonly id: null };
export const whichOf = (subject: string | null): Which =>
  subject === null
    ? { is: "all", id: null }
    : {
        is: subject.startsWith("LHOLD-")
          ? "hold"
          : subject.startsWith("LTAKE-") || subject.startsWith("held-copies.")
            ? "taking"
            : subject.startsWith("ACTN-")
              ? "action"
              : subject.startsWith("CASE-")
                ? "case"
                : "project",
        id: subject,
      };

/** What holds and pressure name, each under the thing's own id with what kind it is. */
export type Around = {
  readonly [action: `action:${string}`]: Answer<"readAction">;
  readonly [document: `document:${string}`]: Answer<"heldDocument">;
};
/** The cases of each project that the reader takes part in, where one is looked for that isn't published. */
type Prepared = Bundle<Answer<"ownProjects">, { readonly [project: string]: Answer<"preparedCases"> }>;
export type Pressures = Bundle<Answer<"pressures">, Around>;
export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  /** The published cases, by which one is called by its title and its project is told. */
  readonly cases: Answer<"listCases">;
  readonly holds: Bundle<Answer<"litigationHolds">, Around>;
  /** Asked where the page isn't of one hold: the legal threats that wait for an answer, and all that is pressure. */
  readonly threats?: Pressures;
  readonly pressure?: Pressures;
  /** Asked where there is something to ask it of. */
  readonly action?: Answer<"readAction">;
  readonly prepared?: Prepared;
  readonly releasing?: Bundle<Answer<"beforeReleasing">, Around>;
  /** What the dispute of one hold is about and who was told of it; and the members who may be. */
  readonly dispute?: Answer<"holdDispute">;
  readonly members?: Answer<"membersByHandle">;
  /** What was done to take one hold's locked copies out for a lawyer; and all of it that is under way and in which the
   *  reader has a part, on the page of every hold and on that of one such taking. */
  readonly takings?: Answer<"takingsOf">;
  readonly underWay?: Answer<"openTakings">;
  /** The reader's own files for a lawyer, which nobody else is told of. */
  readonly ownFiles?: Answer<"myLawyersFiles">;
  /** The files for a lawyer that every member is told of, the reader among them. */
  readonly toldFiles?: Answer<"toldFiles">;
  readonly held?: Answer<"search">;
  readonly persons?: Persons;
};
export type Memory = {
  readonly holdsOn: Turned;
  readonly threatsOn: Turned;
  readonly pressureOn: Turned;
  /** What the hold is for, by where it came, and what it is put on, as the member chose them. */
  readonly from: string;
  readonly on: string;
  /** The hold of which it is shown what releasing it lets go; and the form that is open on something recorded. */
  readonly releasing: string | null;
  /** The hold of which it is shown what its dispute is about, and who was told. */
  readonly telling: string | null;
  /** The hold of which it is shown how its locked copies are taken out for a lawyer; and the passphrase that this browser
   *  drew for one such taking, or for a file of the reader's own, until that was agreed to or made. */
  readonly taking: string | null;
  readonly passphrase: { readonly of: string; readonly words: string } | null;
  /** The taking of which the reason is being removed, and on which ground. */
  readonly reasonGoing: string | null;
  readonly ground: ActionMemory["ground"];
  readonly open: string | null;
  readonly asked: { readonly question: string; readonly of: string } | null;
  readonly recorded: boolean;
  /** How often each form was sent here. Its fields are named by it, so that they begin empty once it was. */
  readonly sent: Readonly<Record<Sent, number>>;
  readonly holding: Holding;
  readonly looking: Looking;
  readonly naming: Naming;
};
/** The forms of the page that stay where they are once they were sent. */
type Sent = "hold" | "more" | "press";
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const formOf = ({ memory }: Pick<HoldView, "memory">, form: Sent): string => `${form}-${memory.sent[form]}`;
export const nowSent = ({ memory: { sent } }: Pick<HoldView, "memory">, form: Sent): Pick<Memory, "sent"> => ({
  sent: { ...sent, [form]: sent[form] + 1 },
});
export const EMPTY: Memory = {
  ...{
    holdsOn: [],
    threatsOn: [],
    pressureOn: [],
    from: "",
    on: "",
    releasing: null,
    telling: null,
    taking: null,
    passphrase: null,
    reasonGoing: null,
    ground: null,
    open: null,
    asked: null,
  },
  sent: { hold: 0, more: 0, press: 0 },
  ...{ recorded: false, holding: { of: "", by: "", document: null }, looking: null, naming: null },
};
export type HoldView = ScreenView<Reads, Memory>;

const PAGE = 200;
/** The most members that one page of them holds. */
const MEMBERS = 100;
/** The most published cases that one page of them holds (`PUBLIC_PAGE_MOST` of `slice/public-read`). */
const CASES = 100;
const documentsOf = (held: { readonly document: unknown } | { readonly account: unknown }): readonly string[] =>
  "document" in held && held.document !== null ? [String(held.document)] : [];
/** The actions and documents that these name, each asked for once. */
const around = (named: {
  readonly actions: readonly unknown[];
  readonly documents: readonly string[];
}): { readonly [K in keyof Around]: Ask<Around[K]> } =>
  Object.fromEntries([
    ...named.actions.map((id) => [`action:${id}`, look(OPS.readAction, { action: String(id) })]),
    ...named.documents.map((id) => [`document:${id}`, look(OPS.heldDocument, { document: id })]),
  ]);
type Came = Pressure["came"];
const actionsIn = (came: Came | null): readonly unknown[] => (came !== null && "entry" in came ? [came.action] : []);
const heldIn = (came: Came | null): readonly string[] =>
  came !== null && "pressure" in came ? documentsOf(came.held) : [];

export const holdsAround = (holds: readonly Hold[]) =>
  around({
    actions: holds.flatMap(({ on, from }) => [...("action" in on ? [on.action] : []), ...actionsIn(from)]),
    documents: holds.flatMap(({ from, noticesSent }) => [
      ...heldIn(from),
      ...noticesSent.flatMap(({ held }) => documentsOf(held)),
    ]),
  });
/** The actions and documents that some pressure names. */
export const pressureAround = ({ items }: Answer<"pressures">) =>
  around({
    actions: items.flatMap(({ came }) => actionsIn(came)),
    documents: items.flatMap(({ came }) => heldIn(came)),
  });

export function asks(
  { subject }: HoldView["address"],
  memory: Memory,
  _me: unknown,
  _beside: unknown,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const which = whichOf(subject);
  const { is, id } = which;
  // A case is held under its project, which its id doesn't tell, and a hold is found among all: these are looked through.
  const on = is === "action" ? { action: id } : is === "project" ? { project: id } : null;
  const releasing = is === "hold" ? id : memory.releasing;
  const telling = is === "hold" ? id : memory.telling;
  const taking = is === "hold" ? id : memory.taking;
  const held = askHeld(memory.looking, "document", ["documents"]);
  const pressed = (holdUnsaid: boolean, turned: Turned): Ask<Pressures> =>
    bundled<Answer<"pressures">, Around>(
      refreshed(
        look(OPS.pressures, {
          ...{ project: !holdUnsaid && is === "project" ? id : null, action: null, holdUnsaid },
          ...{ after: pageAt(turned), limit: PAGE },
        }),
      ),
      pressureAround,
    );
  return {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    cases: look(OPS.listCases, { project: null, after: null, limit: CASES }),
    holds: bundled(
      refreshed(look(OPS.litigationHolds, { on, released: true, after: pageAt(memory.holdsOn), limit: PAGE })),
      ({ items }) => holdsAround(items.filter((one) => isHere(which, one))),
    ),
    ...(is !== "hold" &&
      is !== "taking" && { threats: pressed(true, memory.threatsOn), pressure: pressed(false, memory.pressureOn) }),
    ...(is === "action" && { action: look(OPS.readAction, { action: id }) }),
    ...(is === "case" && {
      prepared: bundled(look(OPS.ownProjects, {}), (all) =>
        Object.fromEntries(
          all
            .filter(({ position }) => position === "owner" || position === "joined")
            .map(({ project }) => [
              String(project),
              look(OPS.preparedCases, { project: String(project), after: null, limit: PAGE }),
            ]),
        ),
      ),
    }),
    ...(releasing !== null && {
      releasing: bundled(look(OPS.beforeReleasing, { hold: releasing }), ({ hold }) => holdsAround([hold])),
    }),
    ...(telling !== null && { dispute: refreshed(look(OPS.holdDispute, { hold: telling })) }),
    ...(taking !== null && { takings: refreshed(look(OPS.takingsOf, { hold: taking })) }),
    ...((is === "all" || is === "taking") && {
      underWay: refreshed(look(OPS.openTakings, {})),
      ownFiles: refreshed(look(OPS.myLawyersFiles, {})),
      toldFiles: refreshed(look(OPS.toldFiles, {})),
    }),
    members: look(OPS.membersByHandle, { beginning: null, after: null, limit: MEMBERS }),
    ...(held !== null && { held }),
    ...askPersons(memory.naming, now),
  };
}

/** Whether a hold is one of those the page is about. The program chose them already for an action or a project. One on
 *  a project reaches its cases, so of a case each such is one until its project is known (`project`). */
export const isHere = ({ is, id }: Which, { hold, on }: Hold, project: string | null = null): boolean =>
  is === "hold"
    ? String(hold) === id
    : is !== "case" ||
      ("case" in on ? String(on.case) === id : "project" in on && (project === null || String(on.project) === project));

/** The project of the case that the page is about: of one published, else of one prepared; `null` while it isn't known. */
export function projectOfCase({ address, readings }: Pick<HoldView, "address" | "readings">): string | null {
  const published = valueOf(readings.cases)?.cases.find((one) => String(one.case) === address.subject);
  if (published !== undefined) return String(published.project);
  const prepared = Object.entries(valueOf(maybe(readings.prepared))?.more ?? {}).find(([, cases]) =>
    valueOf(cases)?.items.some((one) => String(one.as.case) === address.subject),
  );
  return prepared?.[0] ?? null;
}
/** The project of what the page is about, `null` for none or none known. */
export function projectHere(view: Pick<HoldView, "address" | "readings">): string | null {
  const { is, id } = whichOf(view.address.subject);
  if (is === "project") return id;
  if (is === "case") return projectOfCase(view);
  const project = is === "action" ? (valueOf(maybe(view.readings.action))?.action.project ?? null) : null;
  return project === null ? null : String(project);
}

/** Whether what the address names is nothing that the reader sees, by the holds asked of it: then nothing is held here. */
export const isNowhere = ({ readings: { holds } }: Pick<HoldView, "readings">): boolean =>
  holds.is === "refused" && ABSENT.includes(holds.refusal.code);
const ABSENT: readonly string[] = ["action_unknown", "case_unknown", "project_absent"];

/** What a hold is put on, or came to be put on, by its kind and id. */
export const placeOf = (on: HoldOn): { readonly is: "action" | "case" | "project"; readonly id: string } =>
  "action" in on
    ? { is: "action", id: String(on.action) }
    : "case" in on
      ? { is: "case", id: String(on.case) }
      : { is: "project", id: String(on.project) };

/** What the things that a list names were read as. */
export type More = Partial<{ readonly [K in keyof Around]: Reading<Around[K]> }>;
export const moreOf = (reading: Reading<Bundle<unknown, Around> | undefined> | undefined): More =>
  valueOf(reading)?.more ?? {};
