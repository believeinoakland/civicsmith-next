// What the parts of the Timeline share: what it is asked for by its address, what it reads and remembers, and how an
// event is told.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { DefinitionRead, Instance } from "@civicsmith/substrate-calendar";
import type { Entity, EntityKind, Page, Removed } from "@civicsmith/substrate-entities";
import type { DatedFact, Event, Sequence, Timeline } from "@civicsmith/substrate-time";
import {
  type Ask,
  called,
  look,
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
import { type Looking, NOWHERE, type Source, type Whom } from "./choosing.ts";
import { OPS } from "./ops.ts";
import {
  atTimes,
  type Bundle,
  dateShown,
  documentSaid,
  inLine,
  type Named,
  type Names,
  named,
  note,
  type Turned,
} from "./parts.ts";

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

/** The forms of the page. One stands open at a time. */
export type FormName = "" | "event" | "who" | "link" | "attest" | "thread" | "skip" | "aside" | "flow";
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
});

/** Events of one thing, and whether there are more than were read. */
export type EventsRead = Named<{
  readonly items: readonly Event[];
  readonly more: boolean;
  /** Where the next page begins, `null` at the last. */
  readonly next: string | null;
}>;
/** The most events read whole for one thing: as many as the op gives. */
const EVENTS = 500;
/** Every event of one thing, read whole, from the position given on, with the names of whom each names. */
export const askEventsOf = (id: string, after: string | null = null): Ask<EventsRead> =>
  named(
    isEvent(id)
      ? taken(look(OPS.readEvent, { event: id }), (event) => ({ items: [event], more: false, next: null }))
      : taken(
          look(OPS.eventsFor, { entity: id, kinds: null, from: null, to: null, after, limit: EVENTS }),
          ({ items, next }) => ({ items, more: next !== null, next }),
        ),
    ({ items }) => ({ entities: items.flatMap(({ participants }) => participants.map(({ entity }) => entity)) }),
  );

/** What was asked because of the timeline: each document it cites, and the order of two events whose dates are close. */
export type LineAsked = { readonly held: HeldDocument } | { readonly order: Sequence };
export type FactAsked =
  | { readonly held: HeldDocument }
  | { readonly facts: readonly DatedFact[] }
  | { readonly removed: readonly RemovedFrom[] };
export type DatedRead = Bundle<Page<{ readonly document: string }> & Removed, Readonly<Record<string, FactAsked>>>;
export type FlowAsked = { readonly flow: DefinitionRead };
type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
export type Reads = {
  readonly line?: Bundle<Timeline, Readonly<Record<string, LineAsked>>>;
  readonly subjects?: readonly Label[];
  readonly flows?: Bundle<Page<Instance>, Readonly<Record<string, FlowAsked>>>;
  readonly matter?: Named<Instance>;
  readonly flow?: DefinitionRead;
  /** The dates that the document chosen states. */
  readonly dates?: readonly DatedFact[];
  readonly datesWent?: readonly RemovedFrom[];
  /** The events on the timeline of an event, each read whole: those that belong to it are of no one thing. */
  readonly placed?: Named<Timeline>;
  /** The event chosen in a form, with the names of the documents that say it happened. */
  readonly behind?: Named<Event>;
  readonly zone?: string | null;
  readonly source?: SearchAnswer;
  readonly whom?: Page<Entity>;
} & { readonly [K in `about-${string}`]?: EventsRead } & { readonly [K in `dated-${string}`]?: DatedRead };
export type TimelineView = ScreenView<Reads, Memory>;

/** An event with the names of what it names; `null` where those weren't asked for. */
export type Known = { readonly event: Event; readonly names: Names | null };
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
/** The events of a timeline, by their ids. */
export const eventsOn = ({ whatTheyDid }: Pick<Timeline, "whatTheyDid">): readonly string[] =>
  whatTheyDid.filter(({ source }) => source === "time").map(({ id }) => id);

/** An event in plain words, for a list to choose from: what it was, when, and who first took part. */
export function eventSaid({ event, names }: Known): View {
  const first = event.participants[0];
  const who = first === undefined || names === null ? null : names.entity(first.entity);
  return inLine(
    said(codeWord("time", event.kind)),
    event.when === null
      ? said("screen.timeline.undated")
      : dateShown(event.when.precision === "edtf" ? event.when.value : event.when.value.slice(0, 10)),
    who === null || typeof who === "string" ? null : called(who.label),
  );
}

/** What became of an event, where that is more than that it stands; it is undetermined where no source the member may see
 *  says it. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export const becameOf = ({ status }: Event): ViewPart =>
  status === null
    ? undetermined(said("screen.timeline.status-untold"))
    : status === "scheduled"
      ? null
      : said(codeWord("time", status));

/** The documents an event's records rest on. */
export const restsOnDocuments = ({ attestations }: Event): readonly string[] =>
  attestations.flatMap(({ by }) => ("datedFact" in by && by.passage !== null ? [by.passage.document] : []));
/** What a record behind an event rests on, in plain words, for a list to choose from. */
export function restsOn({ by }: Event["attestations"][number], names: Names): View {
  if ("sourceRow" in by) return said({ key: "screen.subject.from-system", values: { system: by.sourceRow.system } });
  if ("testimony" in by)
    return together(
      said({ key: "screen.subject.word-of", values: { member: by.testimony.author } }),
      called(` ${by.testimony.basis.slice(0, 80)}`),
    );
  if (by.passage === null) return said("screen.person.event-by-date");
  const { document, extent } = by.passage;
  return inLine(documentSaid(names, document), extent.kind === "document" ? null : called(extent.ref));
}
