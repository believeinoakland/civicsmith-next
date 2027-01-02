// What the parts of the Timeline share: what it is asked for by its address, what it reads and remembers, and how an
// event is told.

import { codeWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { DefinitionRead, Instance, ProgressionNamed } from "@civicsmith/substrate-calendar";
import type { EntityKind, Page, Removed } from "@civicsmith/substrate-entities";
import type { DatedFact, Event, EventPutRight, RelationRead, Sequence, Timeline } from "@civicsmith/substrate-time";
import type { Chosen } from "@civicsmith/ui-apart";
import {
  type Ask,
  called,
  look,
  type Phrase,
  type Reading,
  type RemovedFrom,
  type ScreenView,
  said,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { type Found, type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import type { Stated } from "./edition-says.ts";
import { OPS } from "./ops.ts";
import {
  after,
  atTimes,
  type Bundle,
  dateShown,
  daysOf,
  documentSaid,
  type EventHeld,
  entitiesOf,
  gapless,
  inLine,
  menu,
  type Named,
  type Names,
  named,
  note,
  pager,
  placeSaid,
  type Turned,
  thisMinute,
  UNTOLD,
} from "./parts.ts";
import type { WithTold } from "./timeline-named.ts";

/** Asks what an event set off of each duty. */
export const askGoes = (event: string, now: () => number) => look(OPS.startedByEvent, { event, asOf: thisMinute(now) });

/** What the address names: the things a timeline is read over, with the flow one of them is followed through; or a flow
 *  of steps by itself. */
export type Shown = { readonly things: readonly string[]; readonly flow: string | null };
const THING = /^(ENT|EVT)-/;
export const isEvent = (id: string): boolean => id.startsWith("EVT-");
export function shownBy(subject: string | null, within: string | null): Shown {
  const named = (subject ?? "").split(",").filter((one) => one !== "");
  const things = named.filter((one) => THING.test(one));
  return things.length === 0 ? { things, flow: named[0] ?? null } : { things, flow: within };
}

/** The one event that the address names and nothing else, by the id it is named by there; `null` for any other timeline.
 *  What was recorded of an event is put right on its own page alone, so that no act stands beside the wrong one of many. */
export const aloneIn = ({ things, flow }: Shown): string | null => {
  const [only, ...others] = things;
  return only !== undefined && others.length === 0 && flow === null && isEvent(only) ? only : null;
};

/** The forms of the page. One stands open at a time. */
export type FormName =
  | ""
  | "event"
  | "who"
  | "link"
  | "attest"
  | "became"
  | "withdraw"
  | "instead"
  | "no-part"
  | "thread"
  | "skip"
  | "aside"
  | "flow";
/** A step as it is being written. What is typed of it stands in its fields. */
export type StepDraft = {
  readonly key: string;
  readonly name: string;
  readonly after: readonly string[];
  readonly amount: number | null;
  readonly due: string;
  readonly required: string;
  readonly holds: string;
};
export type Memory = {
  readonly form: FormName;
  /** How many times a form was sent, so that its fields begin blank for the next. */
  readonly made: number;
  /** The event a form is about, and what says so: a document, or the member's own word. */
  readonly event: string;
  /** The two events whose order a form is to settle: only they are there to choose from. */
  readonly pair: readonly string[];
  readonly says: string;
  readonly relation: string;
  readonly role: string;
  readonly source: Looking<Source>;
  readonly whom: Looking<Whom>;
  /** The kinds that one is looked for among, to be followed through a flow of steps; `null` for any. */
  readonly kinds: readonly EntityKind[] | null;
  /** What else the timeline is to show, looked for by itself: nobody chosen there takes part in an event. */
  readonly another: Looking<Whom>;
  /** Whose part in an event is being put right, by the part's own id; and whether not everything that rests on the last
   *  one put right could be marked. */
  readonly participant: string;
  readonly unmarked: boolean;
  /** The days shown, as they were written, and how many items of each lane. */
  readonly from: string;
  readonly until: string;
  readonly most: number;
  /** The pages turned to of the flows it is followed through. */
  readonly turnedFlows: Turned;
  readonly tab: string;
  readonly steps: readonly StepDraft[];
  /** How many steps were begun, those taken away again among them, so that no new one takes the key of another. */
  readonly begun: number;
};
/** How many items of each lane are read at first, and the most the op gives. */
export const MOST = 50;
export const LINE_MOST = 500;

/** What the page remembers once something was recorded: nothing chosen or written for the next. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export const recorded = ({ made }: Memory): Partial<Memory> => ({
  made: made + 1,
  event: "",
  pair: [],
  says: "",
  relation: "",
  role: "",
  source: NOWHERE,
  whom: NOWHERE,
  participant: "",
  unmarked: false,
});

/** Whether the days to be shown are written the wrong way round: then no timeline is asked for. */
export const isTurnedRound = ({ from, until }: Memory): boolean => from !== "" && until !== "" && from > until;

/** Events of one thing, and whether there are more than were read. */
export type EventsRead = Named<{
  readonly items: readonly Event[];
  readonly more: boolean;
  /** Where the next page begins, `null` at the last. */
  readonly next: string | null;
}>;
/** The most events read whole for one thing: as many as the op gives. */
const EVENTS = 500;
/** The most things whose numbers are asked for, each by a call of its own. */
const NUMBERED = 20;
/** What two events of one kind and day concerned that the other didn't: by its number too, since two contracts may have
 *  one name. */
const parting = (items: readonly Event[]): readonly string[] => {
  const alike = new Map<string, Event[]>();
  for (const one of items) {
    const key = `${one.kind} ${one.when?.value.slice(0, 10)}`;
    alike.set(key, [...(alike.get(key) ?? []), one]);
  }
  const all = [...alike.values()].flatMap((some) =>
    some.flatMap(({ concerns }) => concerns.filter((id) => some.some((other) => !other.concerns.includes(id)))),
  );
  return [...new Set(all.map(String))].filter((id) => id.startsWith("ENT-")).slice(0, NUMBERED);
};
/** Every event of one thing, read whole, from the position given on, with the names of whom each names. */
export const askEventsOf = (id: string, after: string | null = null): Ask<EventsRead> =>
  named(
    isEvent(id)
      ? taken(look(OPS.readEvent, { event: id }), (event) => ({ items: [event], more: false, next: null }))
      : taken(
          look(OPS.eventsFor, { entity: id, kinds: null, from: null, to: null, after, limit: EVENTS }),
          ({ items, next }) => ({ items, more: next !== null, next }),
        ),
    ({ items }) => ({ entities: items.flatMap(entitiesOf), numbered: parting(items) }),
  );

/** The most events there are to choose from at once: as many as are told apart by what they concerned (`named` of
 *  `parts.ts`). */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const HAPPENED = 20;
/** What somebody took part in, or that concerned them, the earliest first: a page to choose one from. An event with no day
 *  is among them only where no day bounds the list. */
export const askHappened = (
  entity: string,
  within: { readonly kinds: readonly string[] | null; readonly from: string | null; readonly to: string | null },
  turned: Turned,
): Ask<Named<Page<Event>>> =>
  named(look(OPS.eventsFor, { entity, ...within, after: after(turned), limit: HAPPENED }), ({ items }) => ({
    entities: items.flatMap(entitiesOf),
    numbered: items.flatMap(({ concerns }) =>
      concerns
        .map(String)
        .filter((id) => id.startsWith("ENT-"))
        .slice(0, 1),
    ),
  }));

/** What was asked because of the timeline: each document it cites, and the order of two events whose dates are close. */
export type LineAsked = { readonly held: HeldDocument } | { readonly order: Sequence };
export type FactAsked =
  | { readonly held: HeldDocument }
  | { readonly facts: readonly DatedFact[] }
  | { readonly removed: readonly RemovedFrom[] };
export type DatedRead = Bundle<Page<{ readonly document: string }> & Removed, Readonly<Record<string, FactAsked>>>;
export type FlowAsked = { readonly flow: DefinitionRead };
export type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
/** What is read of the links of the events on a line; none are asked for where the line has no event. */
export type LinksAsked = { readonly links?: Named<readonly RelationRead[]> };
export type LinksRead = Bundle<Timeline, LinksAsked>;
export type Reads = {
  readonly line?: Bundle<Timeline, Readonly<Record<string, LineAsked>>>;
  readonly subjects?: readonly Label[];
  /** What tells those of them apart that share a name, by their ids, while an event of some of them is recorded. */
  readonly among?: Readonly<Record<string, Reading<Chosen>>>;
  readonly links?: LinksRead;
  /** The one event that the address names and nothing else, with the names of what it rests on, and what is
   *  told of those it names. */
  readonly own?: WithTold<Event>;
  /** What members put right of that event, or withdrew of it, with the names of whom it names. */
  readonly right?: WithTold<EventPutRight>;
  /** What it set off of each duty, asked for before it is withdrawn. */
  readonly goes?: ReturnType<typeof askGoes> extends Ask<infer T> ? T : never;
  /** What published editions state of an act that it is, asked for before it is withdrawn. */
  readonly stated?: Stated;
  /** The progressions declared, whatever kind each follows. */
  readonly progressions?: Page<ProgressionNamed>;
  readonly flows?: Bundle<Page<Instance>, Readonly<Record<string, FlowAsked>>>;
  readonly matter?: Named<Instance>;
  readonly flow?: DefinitionRead;
  /** The dates that the document chosen states. */
  readonly dates?: readonly DatedFact[];
  readonly datesWent?: readonly RemovedFrom[];
  /** The events on the timeline of an event, each read whole: those that belong to it are of no one thing. */
  readonly placed?: Named<Timeline>;
  /** The event chosen in a form, with the names of the documents that say it happened and their words. */
  readonly behind?: WithTold<Event>;
  /** What is recorded already from the document chosen in the form that records an event. */
  readonly near?: Named<SearchAnswer>;
  readonly zone?: string | null;
  readonly source?: SearchAnswer;
  readonly whom?: Found;
  readonly another?: Found;
} & { readonly [K in `about-${string}`]?: EventsRead } & { readonly [K in `dated-${string}`]?: DatedRead };
export type TimelineView = ScreenView<Reads, Memory>;

/** An event with the names of what it names; `null` where those weren't asked for. */
export type Known = { readonly event: EventHeld; readonly names: Names | null };
/** Every event read whole, by its id; and of one that wasn't, whether it still may be. */
export type KnownEvents = {
  readonly all: ReadonlyMap<string, Known>;
  readonly untold: "waiting" | "unread";
  /** What a form says of the events it can't offer. */
  readonly notes: readonly ViewPart[];
};
export function knownFrom(readings: object): KnownEvents {
  const all = new Map<string, Known>();
  const states = new Set<Reading<unknown>["is"]>();
  let isCut = false;
  const { placed } = readings as Pick<TimelineView["readings"], "placed">;
  for (const [name, reading] of Object.entries(readings)) {
    if (!name.startsWith("about-")) continue;
    const read = reading as Reading<EventsRead>;
    states.add(read.is);
    if (read.is !== "read") continue;
    isCut ||= read.value.given.more;
    for (const event of read.value.given.items) all.set(event.id, { event, names: read.value.names });
  }
  const line = atTimes(placed);
  if (line !== undefined) states.add(line.is);
  if (line?.is === "read")
    for (const id of eventsOn(line.value.given)) {
      const event = line.value.names.event(id);
      if (typeof event === "string") states.add(event === "waiting" ? "waiting" : "refused");
      else if (!all.has(id)) all.set(id, { event, names: null });
    }
  const isWaiting = states.has("waiting");
  return {
    all,
    untold: isWaiting ? "waiting" : "unread",
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    notes: [
      isWaiting ? note("screen.timeline.events-waiting") : null,
      states.has("refused") || states.has("unreached") ? note("screen.timeline.events-unread") : null,
      isCut ? note("screen.timeline.events-cut") : null,
    ],
  };
}
export const knownIn = ({ readings }: TimelineView): KnownEvents => knownFrom(readings);
/** An event by an id that the address names: one that was joined into another is read by its old id too, and has the id of
 *  the one that stands. */
export function knownAt(view: TimelineView, id: string): Known | undefined {
  const about = isEvent(id) ? atTimes(view.readings[`about-${id}`]) : undefined;
  const [event] = about?.is === "read" ? about.value.given.items : [];
  return about?.is === "read" && event !== undefined ? { event, names: about.value.names } : knownIn(view).all.get(id);
}
/** The events of a timeline, by their ids. */
export const eventsOn = ({ whatTheyDid }: Pick<Timeline, "whatTheyDid">): readonly string[] =>
  whatTheyDid.filter(({ source }) => source === "time").map(({ id }) => id);

/** The most things, and the most parties, that an event is told by in a line. */
const TOLD_BY = 3;
const PARTY: readonly string[] = ["party", "recipient"];
const whenSaid = ({ when }: Event): View =>
  when === null
    ? said("screen.timeline.undated")
    : dateShown(when.precision === "edtf" ? when.value : when.value.slice(0, 10));
/** An event in plain words: what it was, when, what it concerned, each with its numbers, the other parties, or else who
 *  first took part, and the larger event. That it concerned nothing known is said; a name still being read is passed over,
 *  and one that can't be read is said to be so. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export function eventSaid({ event, names }: Known): View {
  const { told } = event;
  const labels = told?.labels;
  const entity = (id: string): ReturnType<Names["entity"]> => {
    if (labels === undefined) return names?.entity(id) ?? null;
    if (labels.is !== "read") return labels.is === "waiting" ? "waiting" : "unread";
    const found = labels.value.find((one) => one.id === id);
    return found?.label && found.kind ? { label: found.label, kind: found.kind } : null;
  };
  const numbers = (id: string): readonly string[] => told?.numbers.get(id) ?? names?.numbers?.(id) ?? [];
  const isToldBare = told === null || (told === undefined && names === null);
  const one = (id: string): readonly View[] => {
    if (isEvent(id)) return [said("screen.explore.an-event")];
    const known = entity(id);
    if (known === "waiting") return [];
    if (known === "unread" || known === null) return [said(known === null ? "screen.subject.no-name" : UNTOLD.unread)];
    const rest = numbers(id).filter((number) => !known.label.includes(number));
    return [called(rest.length === 0 ? known.label : `${known.label} (${rest.join(", ")})`)];
  };
  const beside = (words: WordKey, ids: readonly string[]): ViewPart => {
    const all = isToldBare ? [] : [...new Set(ids)].flatMap(one);
    if (all.length === 0) return null;
    const more = all.length - TOLD_BY;
    const shown = [
      ...all.slice(0, TOLD_BY),
      ...(more > 0 ? [said({ key: "screen.matter.and-more", values: { count: more } })] : []),
    ];
    return together(said(words), gapless, ...shown.flatMap((each, nth) => (nth === 0 ? [each] : [called(", "), each])));
  };
  // The office itself is mostly among them: what else it concerned tells more, and comes first.
  const isOffice = (id: string): boolean => {
    const known = isToldBare ? null : entity(id);
    return known !== null && typeof known !== "string" && ["office", "body"].includes(known.kind);
  };
  const concerned = event.concerns.map(String);
  const parties = event.participants.filter(({ role }) => PARTY.includes(role)).map((each) => String(each.entity));
  const [first] = event.participants;
  const who = parties.length > 0 || first === undefined || isToldBare ? null : entity(first.entity);
  return inLine(
    said(codeWord("time", event.kind)),
    whenSaid(event),
    concerned.length === 0 && event.kind !== "meeting"
      ? said("screen.matter.concerned-untold")
      : beside("screen.matter.concerning", [
          ...concerned.filter((id) => !isOffice(id)),
          ...concerned.filter((id) => isOffice(id)),
        ]),
    beside("screen.matter.with-party", parties),
    who === null || typeof who === "string" ? null : called(who.label),
    told?.larger == null
      ? null
      : together(
          said("screen.matter.within-event"),
          gapless,
          said(codeWord("time", told.larger.kind)),
          gapless,
          whenSaid(told.larger),
        ),
  );
}

/** What became of an event, where that is more than that it stands, and that it is still to come where its first day is
 *  later than the one given; it is undetermined where no source the member may see says it. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export function becameOf({ status, when, putOff }: Pick<Event, "status" | "when" | "putOff">, today: string): ViewPart {
  if (status === null) return undetermined(said("screen.timeline.status-untold"));
  const became = status === "scheduled" ? null : said(codeWord("time", status));
  const [first = ""] = when === null ? [] : (daysOf(when.value) ?? []);
  const isToCome = !putOff && status !== "canceled" && status !== "postponed" && first > today;
  if (!isToCome) return became;
  return became === null ? said("screen.timeline.to-come") : inLine(became, said("screen.timeline.to-come"));
}

const FELL_THROUGH: readonly unknown[] = ["canceled", "postponed", "rescheduled"];
/** Choosing one event of a page of them. One that was put off or canceled says so. */
export const chooseHappened = ({
  name,
  label,
  help,
  events: {
    given: { items, next },
    names,
  },
  turned,
  turn,
}: {
  /** The field's name, with the page in it: an event out of sight is never the one chosen. */
  readonly name: string;
  readonly label: Phrase;
  readonly help: Phrase;
  readonly events: Named<Page<Event>>;
  readonly turned: Turned;
  readonly turn: (turned: Turned) => void;
}): View =>
  together(
    menu(
      name,
      label,
      items.map((event) => ({
        value: event.id,
        words: inLine(
          eventSaid({ event, names }),
          FELL_THROUGH.includes(event.status) ? said(codeWord("time", event.status as "canceled")) : null,
        ),
      })),
      help,
    ),
    pager("done", turned, next, turn),
  );

/** What a record behind an event or a link rests on. */
type Resting = Pick<RelationRead["attestation"], "by">;
/** The documents that records behind an event or a link rest on. */
export const restsOnDocuments = ({ attestations }: { readonly attestations: readonly Resting[] }): readonly string[] =>
  attestations.flatMap(({ by }) => ("passage" in by && by.passage !== null ? [by.passage.document] : []));
/** What a record behind an event or a link rests on, in plain words, for a list to choose from. */
export function restsOn({ by }: Resting, names: Names): View {
  if ("sourceRow" in by) return said({ key: "screen.subject.from-system", values: { system: by.sourceRow.system } });
  if ("testimony" in by)
    return together(
      said({ key: "screen.subject.word-of", values: { member: by.testimony.author } }),
      called(` ${by.testimony.basis.slice(0, 80)}`),
    );
  if (by.passage === null) return said("screen.person.event-by-date");
  const { document, extent } = by.passage;
  return inLine(documentSaid(names, document), extent.kind === "document" ? null : placeSaid(extent));
}
