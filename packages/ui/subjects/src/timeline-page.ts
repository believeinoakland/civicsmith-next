// What the parts of the Timeline share: what it is asked for by its address, what it reads and remembers, and how an
// event is told.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Definition, Instance } from "@civicsmith/substrate-calendar";
import type { Entity, EntityKind, Page } from "@civicsmith/substrate-entities";
import type { DatedFact, Event, Sequence, Timeline } from "@civicsmith/substrate-time";
import { called, day, type ScreenView, said, together, type View } from "@civicsmith/ui-shell";
import type { Looking, Source, Whom } from "./choosing.ts";
import { atTimes, type Bundle, documentName, inLine, type Named, type Names } from "./parts.ts";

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
  readonly says: string;
  readonly relation: string;
  readonly role: string;
  readonly source: Looking<Source>;
  readonly whom: Looking<Whom>;
  /** The days shown, as they were written, and how many items of each lane. */
  readonly from: string;
  readonly until: string;
  readonly most: number;
  readonly tab: string;
  readonly steps: readonly StepDraft[];
};
export const MOST = 50;

/** What was asked because of the timeline: each document it cites, and the order of two events whose dates are close. */
export type LineAsked = { readonly held: HeldDocument } | { readonly order: Sequence };
export type FactAsked = { readonly held: HeldDocument } | { readonly facts: readonly DatedFact[] };
export type FlowAsked = { readonly flow: Definition };
type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
export type Reads = {
  readonly line?: Bundle<Timeline, Readonly<Record<string, LineAsked>>>;
  readonly subjects?: readonly Label[];
  readonly flows?: Bundle<Page<Instance>, Readonly<Record<string, FlowAsked>>>;
  readonly dated?: Bundle<Page<{ readonly document: string }>, Readonly<Record<string, FactAsked>>>;
  readonly matter?: Named<Instance>;
  readonly flow?: Definition;
  /** The dates that the document chosen states. */
  readonly dates?: readonly DatedFact[];
  readonly source?: SearchAnswer;
  readonly whom?: Page<Entity>;
} & { readonly [K in `about-${string}`]?: Named<readonly Event[]> };
export type TimelineView = ScreenView<Reads, Memory>;

/** An event with the names of what it names. */
export type Known = { readonly event: Event; readonly names: Names };
/** Every event read whole, by its id. */
export function knownIn({ readings }: TimelineView): ReadonlyMap<string, Known> {
  const known = new Map<string, Known>();
  for (const [name, reading] of Object.entries(readings)) {
    if (!name.startsWith("about-")) continue;
    const read = atTimes(reading as TimelineView["readings"][`about-${string}`]);
    if (read?.is === "read")
      for (const event of read.value.given) known.set(event.id, { event, names: read.value.names });
  }
  return known;
}

/** An event in plain words, for a list to choose from: what it was, when, and who first took part. */
export function eventSaid({ event, names }: Known): View {
  const first = event.participants[0];
  const who = first === undefined ? null : names.entity(first.entity);
  return inLine(
    said(codeWord("time", event.kind)),
    event.when === null
      ? said("screen.timeline.undated")
      : day(event.when.precision === "edtf" ? event.when.value : event.when.value.slice(0, 10)),
    who === null || typeof who === "string" ? null : called(who.label),
  );
}

/** What a record behind an event rests on, in plain words, for a list to choose from. */
export function restsOn({ by }: Event["attestations"][number], held: (id: string) => HeldDocument | null): View {
  if ("sourceRow" in by) return said({ key: "screen.subject.from-system", values: { system: by.sourceRow.system } });
  if ("testimony" in by)
    return together(
      said({ key: "screen.subject.word-of", values: { member: by.testimony.author } }),
      called(` ${by.testimony.basis.slice(0, 80)}`),
    );
  if (by.passage === null) return said("screen.person.event-by-date");
  const document = held(by.passage.document);
  const place = by.passage.extent.kind === "document" ? null : called(by.passage.extent.ref);
  return inLine(document === null ? said("screen.subject.name-waiting") : documentName(document), place);
}
