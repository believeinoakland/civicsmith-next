// What Brief counsel reads and remembers: the packets of what its address names, or one packet with all that it names; what
// a packet can be made of; and the packet a member is putting together, which is kept nowhere until they prepare it.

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
  taken,
} from "@civicsmith/ui-shell";
import type { Action } from "./action-seen.ts";
import { askHeld, askLaws, type Looking } from "./choosing.ts";
import type { creditGiven } from "./credit.ts";
import { pressureAround } from "./hold-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { askOutside } from "./outgoing.ts";
import {
  type Bundle,
  bundled,
  type Labels,
  labelledEach,
  maybe,
  pageAt,
  type Turned,
  valueOf,
  worded,
} from "./parts.ts";
import { isDocument, isEntity, sourcesOf } from "./text-seen.ts";
import { askDeterminedApart, type DeterminedApart } from "./told-apart.ts";

export type Packet = Answer<"readPacket">["packet"];
export type Holds = NonNullable<Packet["holds"]>;
/** Something a determination rests on, or a statement challenged. */
export type Finding = Holds["challenged"][number]["findings"][number];
export type Proposed = Answer<"openTheories">[number];
type Drafted = Packet["why"]["drafted"];

/** What the address names, told by the form of its id: a packet, an action or a project; or nothing, for all that the
 *  reader may see. */
export type Which =
  { readonly is: "packet" | "action" | "project"; readonly id: string } | { readonly is: "all"; readonly id: null };
export const whichOf = (subject: string | null): Which =>
  subject === null
    ? { is: "all", id: null }
    : { is: subject.startsWith("BRIEF-") ? "packet" : subject.startsWith("ACTN-") ? "action" : "project", id: subject };

// ---- what things are called ----

/** What is read of the things a packet names, each under its own id with what kind it is. */
export type Around = {
  readonly labels?: Labels;
  readonly norms?: Answer<"namesOfNorms">;
  readonly [question: `question:${string}`]: Answer<"readQuestion">;
  readonly [determination: `determination:${string}`]: Bundle<
    Answer<"readDetermination">,
    { readonly labels: Labels; readonly [question: `question:${string}`]: Answer<"readQuestion"> }
  >;
  readonly [document: `document:${string}`]: Answer<"heldDocument">;
  readonly [part: `outside:${number}`]: Answer<"calledOutside">;
  readonly [action: `action:${string}`]: Answer<"readAction">;
  readonly [piece: `piece:${string}`]: Answer<"readContent">;
};
export type More = Partial<{ readonly [K in keyof Around]: Reading<Around[K]> }>;
type Asks = { readonly [K in keyof Around]: Ask<Around[K]> };

const questionAsk = (id: string) => ({ [`question:${id}`]: look(OPS.readQuestion, { question: id }) });
/** The team's own question a finding answers; another team's finding is of none. */
export const questionOf = (finding: Finding): string | null =>
  finding.from === "accepted" ? null : String(finding.finding);
const questionsOf = (findings: readonly Finding[]) =>
  Object.assign({}, ...findings.flatMap((one) => questionOf(one) ?? []).map(questionAsk));
const determinationAsk = (id: string) => ({
  [`determination:${id}`]: bundled(look(OPS.readDetermination, { determination: id }), ({ determination }) => ({
    labels: look(OPS.labelsOf, { ids: [String(determination.act.office)] }),
    ...questionsOf(determination.rests),
  })),
});
/** The most ids that `labelsOf` and `namesOfNorms` take at once. */
const IDS = 500;
type Named = {
  readonly determinations?: readonly unknown[];
  readonly questions?: readonly unknown[];
  readonly norms?: readonly unknown[];
  readonly documents?: readonly unknown[];
  readonly actions?: readonly unknown[];
  readonly entities?: readonly string[];
};
const once = (ids: readonly unknown[] = []): readonly string[] => [...new Set(ids.map(String))];
/** Each of these asked for by its name, once. */
function around({ determinations, questions, norms, documents, actions, entities }: Named): Asks {
  const [rules, who] = [once(norms).slice(0, IDS), once(entities).slice(0, IDS)];
  return Object.assign(
    {},
    ...once(determinations).map(determinationAsk),
    ...once(questions).map(questionAsk),
    ...once(documents).map((id) => ({ [`document:${id}`]: look(OPS.heldDocument, { document: id }) })),
    ...once(actions).map((id) => ({ [`action:${id}`]: look(OPS.readAction, { action: id }) })),
    rules.length === 0 ? {} : { norms: look(OPS.namesOfNorms, { ids: rules }) },
    who.length === 0 ? {} : { labels: look(OPS.labelsOf, { ids: who }) },
  );
}
export const pieceKey = ({ document, address }: Holds["norms"][number]["pieces"][number]): `piece:${string}` =>
  `piece:${document}|${address}`;

/** Everything that a packet names; and the words of the rule that is opened, passage by passage. */
function packetAround({ action, holds }: Packet, opened: string | null): Asks {
  if (holds === null) return around({ actions: action === null ? [] : [action] });
  const { matters, challenged, pressure, chronology, exhibits, norms, theories, deadlines, brief } = holds;
  const filledFrom = brief !== null && "blanks" in brief ? brief.blanks.flatMap(sourcesOf) : [];
  const judged = matters.flatMap((one) => ("determination" in one ? [one] : []));
  const pieces = norms.find(({ norm }) => norm === opened)?.pieces ?? [];
  const documents = [
    ...exhibits.map(({ piece }) => String(piece.document)),
    ...norms.flatMap((one) => one.pieces.map(({ document }) => String(document))),
    ...pressure.flatMap((one) =>
      "held" in one && "document" in one.held && one.held.document !== null ? [String(one.held.document)] : [],
    ),
    ...filledFrom.filter(isDocument),
  ];
  const happened = [...chronology.whatTheyDid, ...chronology.whatWeDid];
  return {
    ...around({
      determinations: [
        ...judged.map(({ determination }) => determination),
        ...judged.flatMap(({ standing }) => (standing.is === "superseded" ? [standing.by] : [])),
        ...deadlines.flatMap(({ of }) => of ?? []),
      ],
      questions: [
        ...matters.flatMap((one) => ("question" in one ? [one.question] : [])),
        ...[...challenged.flatMap(({ findings }) => findings), ...judged.flatMap(({ rests }) => rests)].flatMap(
          (one) => questionOf(one) ?? [],
        ),
      ],
      norms: [
        ...norms.map(({ norm }) => norm),
        ...judged.flatMap((one) => one.norms),
        ...theories.flatMap((one) => one.norms),
      ],
      documents,
      actions: [action, ...pressure.map((one) => ("entry" in one ? one.action : null))].filter((id) => id !== null),
      entities: [...happened.flatMap(({ concerns }) => concerns.map(String)), ...filledFrom].filter(isEntity),
    }),
    ...askOutside([...documents, ...happened.flatMap(({ cites }) => cites.map(({ document }) => String(document)))]),
    ...Object.fromEntries(
      pieces.map((one) => [
        pieceKey(one),
        look(OPS.readContent, { document: String(one.document), address: String(one.address) }),
      ]),
    ),
  } as Asks;
}

// ---- the packet being put together ----

/** What a packet is about, as the member picked it. `name` is what it was called where it was picked. */
export type Matter = { readonly is: "determination" | "question"; readonly id: string; readonly name: string };
/** Words that stood in the version before, which a field begins with, and the mark of the draft they began as. */
export type Stood = { readonly words: string; readonly drafted: Drafted };
export const NOTHING: Stood = { words: "", drafted: null };
/** A statement that is challenged: which of the fields here it is; what stood there; and the findings it had. */
export type Statement = { readonly key: number; readonly stood: Stood; readonly findings: readonly Finding[] };
/** A theory: which of the fields; what stood there, or what was proposed; its rules; the proposal it was taken from; and
 *  whether the assistant proposed it. */
export type Theory = {
  readonly key: number;
  readonly says: Stood;
  readonly remedy: Stood;
  readonly norms: readonly { readonly id: string; readonly name: string }[];
  readonly proposal: string | null;
  readonly machine: boolean;
};
export type Draft = {
  /** What tells the fields of one packet begun from those of another, and the next row's own number. */
  readonly serial: number;
  readonly next: number;
  /** The packet whose next version it is, how that read when it was begun, and the action it is for. */
  readonly of: { readonly packet: string; readonly seen: string; readonly action: string | null } | null;
  readonly for: "" | "claim" | "defense";
  readonly about: readonly Matter[];
  readonly statements: readonly Statement[];
  readonly pressure: Holds["pressure"];
  readonly theories: readonly Theory[];
  readonly counsel: { readonly name: string; readonly of: string; readonly contact: string } | null;
  /** Whether it has a briefing: none, the member's own words, or a template's. */
  readonly brief: "" | "none" | "own" | `template:${string}`;
  readonly briefStood: Stood;
  /** Whether something of the version before was left out, since its words were removed for good. */
  readonly left: boolean;
};
export const NEW: Draft = {
  ...{ serial: 0, next: 0, of: null, for: "", about: [], statements: [], pressure: [], theories: [], counsel: null },
  ...{ brief: "", briefStood: NOTHING, left: false },
};

/** What tells a field of this packet from the same of another. */
export const fieldIn = ({ serial }: Draft, name: string): string => `packet-${serial}-${name}`;
/** Words as the act takes them: those a draft of the assistant's left there keep its mark, which says once they were
 *  changed. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const wordedOn = (typed: string, { words, drafted }: Stood): Stood =>
  drafted === null
    ? worded(typed)
    : { words: typed.trim(), drafted: typed.trim() === words.trim() ? drafted : { ...drafted, edited: true } };

// ---- what a packet can be made of ----

/** What the packet is for, by its project and the action it is for. */
export type Place = { readonly project: string | null; readonly action: Action | null };
type ListedPart<T> = { readonly given: T; readonly each: readonly Reading<Labels>[] };
type Pressing = Bundle<Answer<"pressures">, Pick<Around, `action:${string}` | `document:${string}`>>;
/** What the project, or the team, has that a packet can hold. */
export type Ground = Bundle<
  Place,
  {
    readonly determined: ListedPart<Answer<"determinations">>;
    readonly determinedApart?: DeterminedApart;
    readonly evidence?: Answer<"whereEvidenceStands">;
    readonly pressure?: Pressing;
    readonly templates: Answer<"templates">;
    readonly kinds: Answer<"actionKinds">;
    /** The work that members asked for in its project, or, of a packet of none, about the first thing it is about. */
    readonly askedWork?: AskedRead;
  }
>;
export type Reads = {
  readonly own: Answer<"ownProjects">;
  readonly court: Answer<"courtNotice">;
  readonly cases: Answer<"listCases">;
  /** The packets of an action or a project, or all of them; and, on a packet's page, that one. */
  readonly listed?: Answer<"packets">;
  readonly one?: Bundle<Answer<"readPacket">, Around>;
  readonly action?: Answer<"readAction">;
  /** Asked while a packet is put together: what it can hold; what it is about, by name; and the theories proposed. */
  readonly ground?: Ground;
  readonly about?: Bundle<Answer<"ownProjects">, Around>;
  readonly theories?: Bundle<Answer<"openTheories">, Around>;
  readonly held?: Answer<"search">;
  readonly laws?: Answer<"normsIn">;
  readonly file?: Answer<"exportPacket">;
};
type Credit = NonNullable<ReturnType<typeof creditGiven>>;
export type Memory = {
  readonly listedOn: Turned;
  /** The version that is read, `null` for the latest. */
  readonly version: number | null;
  readonly draft: Draft | null;
  /** How many packets were begun here, by which the fields of each are told from those of the others. */
  readonly begun: number;
  readonly looking: Looking;
  /** The rule whose words are shown. */
  readonly opened: string | null;
  /** The version a file was asked of, and how it names the member. */
  readonly saving: { readonly version: number; readonly credit: Credit } | null;
  readonly creditLacks: boolean;
  readonly askedWork: AskedMemory;
};
export const EMPTY: Memory = {
  ...{
    listedOn: [],
    version: null,
    draft: null,
    begun: 0,
    looking: null,
    opened: null,
    saving: null,
    creditLacks: false,
    askedWork: NOTHING_ASKED,
  },
};
export type CounselView = ScreenView<Reads, Memory>;

/** The packet being put together: on a packet's own page none until the member begins its next version. */
export const draftOf = ({ address, memory }: Pick<CounselView, "address" | "memory">): Draft | null =>
  memory.draft ?? (whichOf(address.subject).is === "packet" ? null : NEW);

export const PAGE = 200;
/** The most published cases that one page of them holds (`PUBLIC_PAGE_MOST` of `slice/public-read`). */
const CASES = 100;
export const LAWS = "law";

const placeOf = ({ is, id }: Which): Ask<Place> => {
  if (is === "action")
    return taken(look(OPS.readAction, { action: id }), ({ action }) => ({
      project: action.project === null ? null : String(action.project),
      action,
    }));
  if (is === "packet")
    return taken(look(OPS.readPacket, { packet: id, version: null }), ({ packet }) => ({
      project: packet.project === null ? null : String(packet.project),
      action: null,
    }));
  return taken(look(OPS.ownProjects, {}), () => ({ project: id, action: null }));
};
/** The next version of a packet for an action is made of what that action's first is. */
const groundOf = (
  which: Which,
  { of, for: is, about }: Draft,
  askedWork: AskedMemory,
  now: () => number,
): Ask<Ground> =>
  bundled(
    placeOf(of === null || of.action === null ? which : { is: "action", id: of.action }),
    ({ project, action }) => ({
      determined: labelledEach(
        look(OPS.determinations, {
          ...{ project, event: null, office: null, norm: null, finding: null, outcome: null },
          ...{ superseded: false, after: null, limit: PAGE },
        }),
        ({ items }) => items.map(({ act }) => String(act.office)),
      ),
      determinedApart: askDeterminedApart(project, now),
      ...(project !== null && { evidence: look(OPS.whereEvidenceStands, { project, after: null, limit: PAGE }) }),
      ...(is === "defense" && {
        pressure: bundled(
          look(OPS.pressures, {
            ...{ project, action: project === null && action !== null ? String(action.action) : null },
            ...{ holdUnsaid: false, after: null, limit: PAGE },
          }),
          pressureAround,
        ),
      }),
      templates: look(OPS.templates, {
        ...{ kind: action === null ? null : String(action.kind), retired: false, after: null, limit: PAGE },
      }),
      kinds: look(OPS.actionKinds, { office: null }),
      ...(project !== null
        ? { askedWork: askAsked({ kind: "project", id: project }, askedWork) }
        : about[0] !== undefined && { askedWork: askAsked({ kind: about[0].is, id: about[0].id }, askedWork) }),
    }),
  ) as Ask<Ground>;

const mattersOf = (about: readonly ({ readonly determination: unknown } | { readonly question: unknown })[]) => ({
  determinations: about.flatMap((one) => ("determination" in one ? [one.determination] : [])),
  questions: about.flatMap((one) => ("question" in one ? [one.question] : [])),
});

export function asks(
  address: CounselView["address"],
  memory: Memory,
  now: () => number,
): { readonly [K in keyof Reads]: Ask<Reads[K]> } {
  const which = whichOf(address.subject);
  const { is, id } = which;
  const { looking, version, opened, saving } = memory;
  const draft = draftOf({ address, memory });
  const held = askHeld(looking, "matter", ["question_reading"]);
  const laws = askLaws(looking, LAWS);
  return {
    own: look(OPS.ownProjects, {}),
    court: look(OPS.courtNotice, {}),
    cases: look(OPS.listCases, { project: null, after: null, limit: CASES }),
    ...(is === "packet"
      ? {
          one: bundled(refreshed(look(OPS.readPacket, { packet: id, version })), ({ packet }) =>
            packetAround(packet, opened),
          ),
        }
      : {
          listed: refreshed(
            look(OPS.packets, {
              ...{ action: is === "action" ? id : null, project: is === "project" ? id : null },
              ...{ after: pageAt(memory.listedOn), limit: PAGE },
            }),
          ),
        }),
    ...(is === "action" && { action: refreshed(look(OPS.readAction, { action: id })) }),
    ...(draft !== null && {
      ground: groundOf(which, draft, memory.askedWork, now),
      about: bundled(look(OPS.ownProjects, {}), () =>
        around({
          determinations: draft.about.flatMap((one) => (one.is === "determination" ? [one.id] : [])),
          questions: draft.about.flatMap((one) => (one.is === "question" ? [one.id] : [])),
        }),
      ),
      theories: bundled(refreshed(look(OPS.openTheories, { request: null, after: null, limit: PAGE })), (all) =>
        around({
          ...mattersOf(all.flatMap(({ proposal }) => proposal.about)),
          norms: all.flatMap(({ proposal }) => proposal.norms),
        }),
      ),
    }),
    ...(held !== null && { held }),
    ...(laws !== null && { laws }),
    ...(saving !== null &&
      is === "packet" && {
        file: look(OPS.exportPacket, { packet: id, ...saving, told: "what_leaves_cannot_be_revoked" as const }),
      }),
  };
}

/** What was read of the things that a reading names. */
export const moreOf = (reading: Reading<Bundle<unknown, Around> | undefined> | undefined): More =>
  valueOf(reading)?.more ?? {};
/** The packet at hand, with how many versions it has. */
export const packetOf = ({ readings }: Pick<CounselView, "readings">): Answer<"readPacket"> | null =>
  valueOf(maybe(readings.one))?.given ?? null;
/** The project of what the page is about, `null` for none; `undefined` while it isn't known. */
export function projectHere({
  address,
  readings,
}: Pick<CounselView, "address" | "readings">): string | null | undefined {
  const { is, id } = whichOf(address.subject);
  if (is === "all" || is === "project") return id;
  const project =
    is === "action" ? valueOf(maybe(readings.action))?.action.project : packetOf({ readings })?.packet.project;
  return project == null ? project : String(project);
}
