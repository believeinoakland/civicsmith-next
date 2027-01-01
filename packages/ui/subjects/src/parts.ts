// What several of these screens share: their addresses; asking for one thing and then for what it names; and how a name,
// a document, a grade, a period and what something rests on are shown.

import { codeWord, findWord, type WordKey } from "@civicsmith/edge-words";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import type { HeldDocument } from "@civicsmith/intake-review";
import type { UnitShown } from "@civicsmith/intake-text";
import type { Grade } from "@civicsmith/kernel-dimension";
import type {
  CitedPassage,
  Entity,
  EntityKind,
  SchemeIdentifier,
  Stale,
  Unchecked,
} from "@civicsmith/substrate-entities";
import type { Line, LineBasis } from "@civicsmith/substrate-organisations";
import type { Event } from "@civicsmith/substrate-time";
import {
  type Ask,
  type Choice,
  called,
  day,
  each,
  field,
  fold,
  form,
  type Given,
  grade,
  identifier,
  itemClass,
  layout,
  look,
  moment,
  type Phrase,
  press,
  type Reading,
  type RemovedFrom,
  removedSaid as removedFrom,
  said,
  screenAddress,
  state,
  taken,
  thing,
  together,
  undetermined,
  type View,
  type ViewPart,
  type withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";

export type IconName = Parameters<typeof withIcon>[0];
/** How finely nothing at all is said: a space between two views. */
export const gapless = called(" ");
export const dot = called(" · ");
/** Several views on one line, with a dot between them; what isn't there leaves none. */
export const inLine = (...given: readonly ViewPart[]): View =>
  together(...given.filter((one) => one !== null).flatMap((one, nth) => (nth === 0 ? [one] : [dot, one])));

// ---- addresses ----

/** The address parts of each screen. */
export const AT = {
  people: ["app", "people", ":subject"],
  person: ["app", "person", ":subject"],
  timeline: ["app", "timeline", ":subject", ":within"],
  dueDate: ["app", "due-date", ":subject", ":within"],
  proceeding: ["app", "proceeding", ":subject"],
  money: ["app", "money", ":subject", ":within"],
  calculation: ["app", "calculation", ":subject"],
  standard: ["app", "standard", ":subject"],
  power: ["app", "power", ":subject"],
} as const satisfies Readonly<Record<string, readonly string[]>>;
const EXPLORE = ["app", "explore", ":subject"];
/** Explore connections, begun from one thing. */
export const exploreFrom = (id: string): string => screenAddress(EXPLORE, { subject: id });
/** The timeline of several things or of one; and, with a flow of steps named, one thing followed through it. */
export const timelineOf = (ids: readonly string[], flow: string | null = null): string =>
  screenAddress(AT.timeline, { subject: ids.join(","), within: flow });
/** How a date is worked out: one an event starts; or, of a duty, one time it falls due. */
export const dueDateOf = (id: string, occurrence: string | null = null): string =>
  screenAddress(AT.dueDate, { subject: id, within: occurrence });
export const proceedingAt = (id: string): string => screenAddress(AT.proceeding, { subject: id });
/** A money trail, one figure, or what the record holds of the money of somebody or something, by the id. */
export const moneyAt = (id: string): string => screenAddress(AT.money, { subject: id });
/** A calculation; what one is to be worked out from, by its id; or, by its key, a table read in or a random sample. */
export const calculationAt = (id: string): string => screenAddress(AT.calculation, { subject: id });
export const tableAt = (key: string): string => calculationAt(`table-${key}`);
export const drawAt = (key: string): string => calculationAt(`draw-${key}`);
export const standardAt = (id: string): string => screenAddress(AT.standard, { subject: id });
/** Whether an address names a project, whose trails or proposed rules the page then lists. */
export const isProject = (id: string): boolean => id.startsWith("PROJ-");
/** What an office may decide, with the acts that used it, by the id it is held under. */
export const powerAt = (id: string): string => screenAddress(AT.power, { subject: id });
/** A document's own page. */
export const screenOfDocument = (id: string): string =>
  screenAddress(["app", "document", ":subject", ":within"], { subject: id });
const FIND_IN = ["app", "find-in", ":subject"];
/** Find in this, in one document: where a date it states is recorded. */
export const findInDocument = (id: string): string => screenAddress(FIND_IN, { subject: id });
/** The screens of other packages these lead to, by address alone. */
export const ELSEWHERE = {
  add: "/app/add",
  members: "/app/members",
  places: "/app/places",
  registers: "/app/registers",
  spotChecks: "/app/help/spot-checks",
  standards: "/app/standard",
  ties: "/app/ties",
} as const;

// ---- what went ----

/** A day written out within a sentence, in the member's language. */
export const writtenOut = (day: string, language: string): string =>
  new Intl.DateTimeFormat(language, { dateStyle: "long", timeZone: "UTC" }).format(Date.parse(day));
/** That something read in a letter was removed, beside what may lack it: a line for each letter, which leads to it. */
// canon:tnxf4b — The removal of cited material is never silent
export const removedSaid = (removed: readonly RemovedFrom[], language: string): View | null =>
  removedFrom(removed, screenOfDocument, language);
/** The same of what a reading answers, once it is read: beside its list and not in it, so that an empty list has it too. */
export const wentIn = <T>(
  reading: Reading<T> | undefined,
  removed: (value: T) => readonly RemovedFrom[],
  language: string,
): View | null => (reading?.is === "read" ? removedSaid(removed(reading.value), language) : null);
/** The same where what went is asked for by itself: that it could not be read is said too, since nothing else says so. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const wentApart = (reading: Reading<readonly RemovedFrom[]> | undefined, language: string): View | null =>
  reading === undefined || reading.is === "waiting"
    ? null
    : state(reading, (removed) => removedSaid(removed, language));

// ---- asking ----

/** One answer, and the reading of each thing asked because of it, by name. */
export type Bundle<T, R> = { readonly given: T; readonly more: Readings<R> };
/** The readings of what may be asked or not, by name: one that was not asked is not there. */
type Readings<R> = { readonly [K in keyof R]: Reading<Exclude<R[K], undefined>> };
/** The reading of something a screen asks only at times, or `undefined` while it doesn't. */
export const atTimes = <T>(reading: Reading<T | undefined> | undefined): Reading<T> | undefined =>
  reading as Reading<T> | undefined;
/** Asks for one thing, and then, by its answer, for several more, each read, refused or waiting by itself. */
export function bundled<T, R extends object>(
  ask: Ask<T>,
  then: (given: T) => { readonly [K in keyof R]: Ask<R[K]> },
): Ask<Bundle<T, R>> {
  const asks = (given: T): readonly Ask<unknown>[] => Object.values(then(given));
  return taken(each(ask, asks), ({ given, each: came }) => ({
    given,
    more: Object.fromEntries(Object.keys(then(given)).map((name, nth) => [name, came[nth]])) as Bundle<T, R>["more"],
  }));
}

/** One of several kinds of answer that a bundle holds, by what it holds. */
export function only<T, U>(reading: Reading<T> | undefined, take: (value: T) => U | null): Reading<U> {
  if (reading === undefined) return { is: "waiting" };
  if (reading.is !== "read") return reading;
  const value = take(reading.value);
  return value === null ? { is: "waiting" } : { is: "read", value };
}

/** Why something named can't be shown yet: it is still being asked for; or it could not be read. */
type Untold = "waiting" | "unread";
/** What the record calls the things an answer names by their ids alone. */
export type Names = {
  /** An entity's name and kind; `null` where the registry has none by that id. */
  readonly entity: (id: string) => { readonly label: string; readonly kind: EntityKind } | Untold | null;
  /** A document, or an event, as it is held; `unseen` where it isn't there for the member to see. */
  readonly document: (id: string) => HeldDocument | Untold | "unseen";
  readonly event: (id: string) => EventHeld | Untold | "unseen";
  /** The published numbers of an entity, where they were asked for. */
  readonly numbers?: (id: string) => readonly string[];
};
export type Named<T> = { readonly given: T; readonly names: Names };
/** The ids an answer names. */
export type Ids = {
  readonly entities?: Iterable<string>;
  readonly documents?: Iterable<string>;
  readonly events?: Iterable<string>;
  /** Entities whose published numbers are told too. */
  readonly numbered?: Iterable<string>;
};
type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
type Came =
  | { readonly of: "labels"; readonly labels: readonly Label[] }
  | { readonly of: "document"; readonly held: HeldDocument }
  | { readonly of: "event"; readonly event: EventHeld }
  | { readonly of: "numbered"; readonly entity: Entity };

/** What tells an event from another, beside its kind and day: the names of what it concerned and of who took part, the
 *  numbers of the first of those, and the larger event it was within. */
type EventTold = {
  readonly labels: Reading<readonly Label[]>;
  readonly numbers: ReadonlyMap<string, readonly string[]>;
  readonly larger: Event | null;
};
/** An event as it is held; with `told`, what tells it from another, where that was asked for with it: `null` for one of
 *  more events than are told so at once. */
export type EventHeld = Event & { readonly told?: EventTold | null };
/** The most events that are told so in one answer, and the most entities of each whose numbers are asked for. */
const [EVENTS_TOLD, NUMBERS_TOLD] = [20, 4];
/** The entities by which an event is told: what it concerned, and who took part. */
export const entitiesOf = ({ concerns, participants }: Pick<Event, "concerns" | "participants">): readonly string[] => [
  ...new Set([
    ...concerns.map(String).filter((id) => id.startsWith("ENT-")),
    ...participants.map(({ entity }) => String(entity)),
  ]),
];
const numbersIn = ({ identifiers }: Entity): readonly string[] => identifiers.map(({ value }) => value);
type OfEvent = { readonly labels: readonly Label[] } | { readonly larger: Event } | { readonly entity: Entity };
/** An event with what tells it from another; `nth` is its place among those asked for at once. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const askEvent = (id: string, nth: number): Ask<EventHeld> =>
  nth >= EVENTS_TOLD
    ? taken(look(OPS.readEvent, { event: id }), (event) => ({ ...event, told: null }))
    : taken(
        each(look(OPS.readEvent, { event: id }), (event): readonly Ask<OfEvent>[] => {
          const ids = entitiesOf(event);
          return [
            ...(ids.length === 0
              ? []
              : [taken(look(OPS.labelsOf, { ids: ids.slice(0, LABELS_MOST) }), (labels) => ({ labels }))]),
            ...(event.within === null
              ? []
              : [taken(look(OPS.readEvent, { event: event.within }), (larger) => ({ larger }))]),
            ...ids
              .slice(0, NUMBERS_TOLD)
              .map((entity) => taken(look(OPS.readEntity, { entity }), (is) => ({ entity: is }))),
          ];
        }),
        ({ given, each: all }) => {
          const read = all.flatMap((one) => (one.is === "read" ? [one.value] : []));
          const [first] = all;
          const labels: Reading<readonly Label[]> =
            first === undefined || entitiesOf(given).length === 0
              ? { is: "read", value: [] }
              : first.is === "read"
                ? { is: "read", value: "labels" in first.value ? first.value.labels : [] }
                : first;
          return {
            ...given,
            told: {
              labels,
              numbers: new Map(
                read.flatMap((one) => ("entity" in one ? [[one.entity.id, numbersIn(one.entity)]] : [])),
              ),
              larger: read.flatMap((one) => ("larger" in one ? [one.larger] : []))[0] ?? null,
            },
          };
        },
      );

/** The most ids one read of names takes (`substrate/entities`' `labels_of`). */
const LABELS_MOST = 500;

/** Asks for something, and for the names of what it names. */
export const named = <T>(ask: Ask<T>, ids: (given: T) => Ids): Ask<Named<T>> =>
  taken(
    namedWith<T, never>(ask, ids, () => []),
    ({ given, names }) => ({ given, names }),
  );
/** The same, with one thing more asked beside the names, which is read, refused or waiting by itself. */
export const namedBeside = <T, U>(
  ask: Ask<T>,
  ids: (given: T) => Ids,
  also: Ask<U> | null,
): Ask<Named<T> & { readonly beside: Reading<U> }> =>
  taken(
    namedWith(ask, ids, () => (also === null ? [] : [also])),
    ({ beside, ...rest }) => ({ ...rest, beside: beside[0] ?? { is: "waiting" } }),
  );
/** The same, with whatever the answer calls for asked beside the names: what came of each, in the order asked. */
export function namedWith<T, U>(
  ask: Ask<T>,
  ids: (given: T) => Ids,
  also: (given: T) => readonly Ask<U>[],
): Ask<Named<T> & { readonly beside: readonly Reading<U>[] }> {
  type Asked = Came | { readonly of: "beside"; readonly beside: U };
  type Wanted = readonly [
    entities: readonly string[],
    documents: readonly string[],
    events: readonly string[],
    numbered: readonly string[],
  ];
  const wanted = (given: T): Wanted => {
    const { entities = [], documents = [], events = [], numbered = [] } = ids(given);
    return [[...new Set(entities)], [...new Set(documents)], [...new Set(events)], [...new Set(numbered)]];
  };
  const pagesOf = (all: readonly string[]): readonly (readonly string[])[] =>
    Array.from({ length: Math.ceil(all.length / LABELS_MOST) }, (_, nth) =>
      all.slice(nth * LABELS_MOST, (nth + 1) * LABELS_MOST),
    );
  return taken(
    each(ask, (given): readonly Ask<Asked>[] => {
      const [entities, documents, events, numbered] = wanted(given);
      return [
        ...pagesOf(entities).map((page) =>
          taken(look(OPS.labelsOf, { ids: page }), (labels): Came => ({ of: "labels", labels })),
        ),
        ...documents.map((document) =>
          taken(look(OPS.heldDocument, { document }), (held): Came => ({ of: "document", held })),
        ),
        ...events.map((id, nth) => taken(askEvent(id, nth), (event): Came => ({ of: "event", event }))),
        ...numbered.map((id) =>
          taken(look(OPS.readEntity, { entity: id }), (entity): Came => ({ of: "numbered", entity })),
        ),
        ...also(given).map((one) => taken(one, (beside): Asked => ({ of: "beside", beside }))),
      ];
    }),
    ({ given, each: came }) => {
      const [entities, documents, events, numbered] = wanted(given);
      const pages = pagesOf(entities).length;
      const labels = new Map<string, Label>();
      for (const one of came.slice(0, pages))
        if (one.is === "read" && one.value.of === "labels")
          for (const label of one.value.labels) labels.set(label.id, label);
      const beside = came
        .slice(pages + documents.length + events.length + numbered.length)
        .map(
          (one): Reading<U> =>
            one.is !== "read"
              ? one
              : one.value.of === "beside"
                ? { is: "read", value: one.value.beside }
                : { is: "waiting" },
        );
      return {
        given,
        beside,
        names: {
          entity: (id) => {
            const found = labels.get(id);
            if (found === undefined) return untold(came[Math.floor(entities.indexOf(id) / LABELS_MOST)]);
            return found.label === null || found.kind === null ? null : { label: found.label, kind: found.kind };
          },
          document: (id) => {
            const one = came[pages + documents.indexOf(id)];
            if (one?.is === "read" && one.value.of === "document") return one.value.held;
            return isRefused(one, "document_unknown") ? "unseen" : untold(one);
          },
          event: (id) => {
            const one = came[pages + documents.length + events.indexOf(id)];
            if (one?.is === "read" && one.value.of === "event") return one.value.event;
            return isRefused(one, "event_unknown") ? "unseen" : untold(one);
          },
          numbers: (id) => {
            const one = came[pages + documents.length + events.length + numbered.indexOf(id)];
            return numbered.includes(id) && one?.is === "read" && one.value.of === "numbered"
              ? numbersIn(one.value.entity)
              : [];
          },
        },
      };
    },
  );
}

/** Whether something asked is still on its way, or could not be read. */
const untold = (reading: Reading<unknown> | undefined): Untold => (reading?.is === "waiting" ? "waiting" : "unread");
/** Whether an op refused for just that: only then is what was asked for not there, and not unread. */
const isRefused = (reading: Reading<unknown> | undefined, code: "document_unknown" | "event_unknown"): boolean =>
  reading?.is === "refused" && reading.refusal.code === code;

/** Asks for each document and each event by its id, to stand beside something else asked, by those ids. */
export function askHeld(ids: Iterable<string>): Readonly<Record<string, Ask<HeldDocument | EventHeld>>> {
  const all = [...new Set(ids)];
  return Object.fromEntries([
    ...all
      .filter((id) => id.startsWith("INFO-"))
      .map((document) => [document, look(OPS.heldDocument, { document })] as const),
    ...all.filter((id) => id.startsWith("EVT-")).map((id, nth) => [id, askEvent(id, nth)] as const),
  ]);
}
/** The names of what was asked so (`askHeld`), and of the entities that `LABELS` asked for, if it stands among them. */
export const namesFrom = (more: Readonly<Record<string, Reading<unknown>>>): Names => ({
  entity: (id) => {
    const labels = more[LABELS];
    if (labels?.is !== "read") return untold(labels);
    const found = (labels.value as readonly Label[]).find((one) => one.id === id);
    return found === undefined || found.label === null || found.kind === null
      ? null
      : { label: found.label, kind: found.kind };
  },
  document: (id) => {
    const one = more[id];
    if (one?.is === "read") return one.value as HeldDocument;
    return isRefused(one, "document_unknown") ? "unseen" : untold(one);
  },
  event: (id) => {
    const one = more[id];
    if (one?.is === "read") return one.value as EventHeld;
    return isRefused(one, "event_unknown") ? "unseen" : untold(one);
  },
});
export const LABELS = "labels";

/** The day it is now where the member is, as the ops that read a day take it. */
export function today(now: () => number): {
  readonly value: string;
  readonly precision: "day";
  readonly zone: string;
} {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" });
  return { value: parts.format(now()), precision: "day", zone };
}

/** A day, a month or a year, as `2022-03-15`, `2022-03` or `2022`. */
export const DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;
/** A date as it was written, as the ops of `substrate/time` take it: a day in the zone of their place, or a month or a
 *  year as the band it is, in the zone given. */
export const dateGiven = (written: string, zone: string): string | object =>
  written.length === 10 ? written : { value: written, precision: "edtf", zone };

/** Asks for the zone in which the team's place counts its days, by a day that is given in none and comes back in it. A
 *  day that is recorded for the whole team is read in that zone, and never in the reader's own. */
// canon:5zvp8j — Every wait says by when; dates are written out, and times carry their zone
export const placeZone = (now: () => number): Ask<string | null> =>
  taken(look(OPS.proposeDeadline, { ask: { basis: "window", date: utcDay(now()) } }), (told) =>
    "due" in told && !("candidates" in told.due) ? told.due.zone : null,
  );
/** The zone as it was read; or what a form says where it can't be told, since the day can't be recorded without it. */
export const zoneIn = (
  reading: Reading<string | null> | undefined,
): { readonly zone: string } | { readonly missing: WordKey } =>
  reading?.is === "read" && reading.value !== null
    ? { zone: reading.value }
    : {
        missing:
          reading === undefined || reading.is === "waiting"
            ? "screen.subject.zone-waiting"
            : "screen.subject.zone-needed",
      };

const DAY = 86_400_000;
export const utcDay = (at: number): string => new Date(at).toISOString().slice(0, 10);
/** The days from yesterday on, `years` ahead: from a day no zone has left behind yet. */
export const daysAhead = (now: () => number, years: number): { readonly from: string; readonly to: string } => ({
  from: utcDay(now() - DAY),
  to: utcDay(now() + years * 365 * DAY),
});

/** The end of this minute, as the ops that read an instant take it: so an ask stays the same for that long, and what was
 *  just done is counted. */
export const thisMinute = (now: () => number): string =>
  new Date((Math.floor(now() / 60_000) + 1) * 60_000).toISOString().replace(".000Z", "Z");

// ---- forms ----

/** Setting a proposal aside, folded: why, where the member wants to say, and the act, which is given what reads that:
 *  `null` where they said nothing. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function settingAside(id: string, doing: (reasonIn: (given: Given) => string | null) => View): View {
  const why = `aside-${id}`;
  return fold(
    why,
    "screen.power.aside",
    form(
      field({
        name: why,
        label: "screen.power.aside-why",
        help: "screen.power.aside-help",
        takes: "line",
        ownWords: true,
      }),
      layout(
        "acts",
        doing(({ typed }) => typed(why).trim() || null),
      ),
    ),
  );
}
/** Opens a form, or closes the one that stands open: one form stands open at a time, and closing it drops what was
 *  written in it. Of a closed one a guide is told which acts stand in it (`acts`). */
export const formButton = <F extends string>(
  open: F | "",
  change: (form: F | "") => void,
  name: F,
  label: Phrase,
  primary = false,
  acts: readonly { readonly name: string }[] = [],
): View =>
  press({
    key: `open-${name}`,
    label: open === name ? "screen.timeline.close-form" : label,
    means: open === name ? "screen.timeline.closes-form" : "screen.timeline.opens-form",
    ...(primary && open !== name && { tone: "primary" }),
    ...(acts.length > 0 && open !== name && { opens: acts }),
    does: () => change(open === name ? "" : name),
  });
/** One of several in a list that opens. */
export const menu = (name: string, label: Phrase, one: readonly Choice[], help?: Phrase): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: { one }, choices: "menu" });
/** The same, where what is chosen changes what is asked beside it. */
export const menuAtOnce = (
  name: string,
  label: Phrase,
  one: readonly Choice[],
  stands: string,
  choose: (value: string) => void,
  help?: Phrase,
): View =>
  field({
    name,
    label,
    ...(help !== undefined && { help }),
    takes: { one },
    choices: "menu",
    atOnce: { stands, choose },
  });
/** The dates of a span as an op takes them: from the first to the last, each a day, a month or a year, and an end that
 *  isn't stated left open; `null` where one can't be read. */
export function spanGiven(
  from: string,
  to: string,
  zone: string,
): { value: string; precision: string; zone: string } | null {
  if ([from, to].some((one) => one !== "" && !DATE.test(one)) || (from === "" && to === "")) return null;
  return { value: from === to ? from : `${from || ".."}/${to || ".."}`, precision: "edtf", zone };
}

// ---- names ----

const ORGANIZATIONS: readonly EntityKind[] = ["institution", "body", "movement"];
/** What this screen treats a thing as: a person, an organization, an office, or another thing the record follows. */
export const sortOf = (kind: EntityKind): "person" | "organization" | "office" | "other" =>
  kind === "person" || kind === "office" ? kind : ORGANIZATIONS.includes(kind) ? "organization" : "other";

const ICONS: Readonly<Record<EntityKind, IconName>> = {
  person: "subject",
  institution: "group",
  body: "group",
  movement: "group",
  office: "group",
  source: "document",
  ordinance: "standard",
  parcel: "home",
  contract: "document",
  fund: "money",
  proceeding: "case",
};
export const iconOf = (kind: EntityKind): IconName => ICONS[kind];
export const kindWord = (kind: EntityKind): View => said(codeWord("entities", kind));

/** Names an entity by what is known of it, with a card that says what it is. */
export const entityThing = (
  { id, label, kind }: Pick<Entity, "id" | "label" | "kind">,
  card: readonly ViewPart[] = [],
): View => thing({ kind: "entity", id, name: called(label), card: [kindWord(kind), ...card] });
/** What is said in place of a name that isn't known yet. */
export const UNTOLD = {
  waiting: "screen.subject.name-waiting",
  unread: "screen.subject.name-unread",
} as const satisfies Readonly<Record<Untold, WordKey>>;
/** Names an entity that something else names. */
export function entityNamed(names: Names, id: string): View {
  const known = names.entity(id);
  if (typeof known === "string") return said(UNTOLD[known]);
  return known === null ? said("screen.subject.no-name") : entityThing({ id: id as Entity["id"], ...known });
}
/** What something the record names is called, as plain text, where it is known. */
export const labelIn = (names: Names, id: string): string | null => {
  const known = names.entity(id);
  return typeof known === "string" || known === null ? null : known.label;
};
/** The same, with what stands in the name's place where it isn't known, for a list to choose from. */
export function labelSaid(names: Names, id: string): View {
  const known = names.entity(id);
  if (typeof known === "string") return said(UNTOLD[known]);
  return known === null ? said("screen.subject.no-name") : called(known.label);
}

/** What a document is called: its name, or the address it is of. */
export const documentName = ({ name, address }: Pick<HeldDocument, "name" | "address">): View =>
  name !== null ? called(name) : address !== null ? identifier(address) : said("screen.subject.document-no-name");
export function documentNamed(names: Names, id: string): View {
  const held = names.document(id);
  return typeof held === "string" ? documentUntold(held) : documentThing(id, held);
}
// A document that isn't held and one that isn't theirs to see answer alike, so no more is said of either.
const documentUntold = (why: Untold | "unseen"): View =>
  said(why === "unseen" ? "screen.subject.document-unseen" : UNTOLD[why]);
export const documentThing = (id: string, held: HeldDocument): View =>
  thing({ kind: "document", id, name: documentName(held), card: [said("screen.subject.document-card")] });
/** The same in plain words, for a list to choose from. */
export function documentSaid(names: Names, id: string): View {
  const held = names.document(id);
  return typeof held === "string" ? documentUntold(held) : documentName(held);
}
/** Whether two places in one document are one, whatever name each is told by: several parts outside a body, as the headers
 *  of two sections, may be told by one name. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const isOnePlace = (one: unknown, other: unknown): boolean =>
  canonicalExtent(one as Extent) === canonicalExtent(other as Extent);
/** A passage as something cites it, with what was found of its place when that was recorded: whether it lies inside its
 *  document could not be told of those listed beside it. */
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export function placed(
  passage: CitedPassage,
  untold: readonly (CitedPassage & NonNullable<Unchecked["unchecked"]>)[],
): CitedPassage & Unchecked {
  const { document, extent } = passage;
  const one = untold.find((other) => other.document === document && isOnePlace(other.extent, extent));
  return one === undefined
    ? passage
    : { ...passage, unchecked: { within: one.within, level: one.level, why: one.why } };
}
/** What the readers call the one table of a file that has no sheets (`found/formats`): no name of the file's own. */
const ONLY_TABLE = "csv";
/** Where in a document a passage is, in words: as the document's reader names the place, but cells of a file with no
 *  sheets by themselves. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function placeSaid(extent: {
  readonly ref: string;
  readonly sheet?: string;
  readonly range?: string;
  readonly cell?: string;
}): View {
  const cells = extent.range ?? extent.cell;
  return extent.sheet === ONLY_TABLE && cells !== undefined
    ? said({ key: "screen.document.cells", values: { cells } })
    : called(extent.ref);
}
/** A passage: its document, and where in it, or that this could not be checked. */
export const passageNamed = (names: Names, { document, extent, ...held }: CitedPassage & Unchecked): View =>
  inLine(
    extent.kind === "document"
      ? documentNamed(names, document)
      : together(documentNamed(names, document), called(", "), placeSaid(extent)),
    ...doubtsOf(held),
  );

/** What was read where a passage begins. */
export type Words = { readonly items: readonly UnitShown[] };
export const askWordsOf = ({ document, extent }: CitedPassage): Ask<Words> =>
  taken(
    look(OPS.readText, { document, from: { place: extent as never }, limit: 1 }),
    ({ items }): Words => ({ items }),
  );
/** The words that stand where a passage begins, as they were read, or that they could not be; none of one that is a whole
 *  document. Whether the passage ends with them can be told only where the part of the document that was read is the
 *  passage itself. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function wordsSaid({ extent }: CitedPassage, words: Reading<Words> | undefined): ViewPart {
  if (extent.kind === "document") return null;
  if (words === undefined || words.is === "waiting") return note("screen.shell.loading");
  if (words.is !== "read") return undetermined(said("screen.subject.words-unread"));
  const [unit] = words.value.items;
  if (unit === undefined) return note("screen.subject.words-none");
  const isWhole = isOnePlace(unit.place, extent);
  return together(layout("passage", written(unit.text)), isWhole ? null : note("screen.subject.words-begin"));
}

// ---- what a claim rests on ----

/** A grade as the record earned it, with what it was earned by where the screen can say that, or that it can't be told
 *  yet. */
export function gradeOf(given: Grade, because: ViewPart = null): View {
  if (given.scale === "testimony") return grade({ scale: "testimony", letter: "D", because: called(given.author) });
  return given.letter === null
    ? undetermined(said("screen.subject.grade-untold"))
    : grade({ scale: given.scale, letter: given.letter, because });
}

/** What is said beside a day that a member read in a document: that the words cited don't give it, or that this can't be
 *  told. Nothing where they give it, or where the day is read in none. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const dayDoubt = (inText: boolean | null | undefined): ViewPart =>
  inText === false
    ? said("screen.subject.day-not-found")
    : inText === null
      ? undetermined(said("screen.subject.day-untold"))
      : null;

/** What is said beside something a document gave: that a later reading of it no longer gives this; that it can't be told
 *  whether the passage lies inside the document; and of a day, whether the words cited give it. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const doubtsOf = ({
  stale,
  unchecked,
  inText,
}: Stale & Unchecked & { readonly inText?: boolean | null }): readonly ViewPart[] => [
  stale === undefined ? null : said("screen.subject.stale"),
  unchecked === undefined ? null : undetermined(said("screen.subject.unchecked")),
  dayDoubt(inText),
];

/** What rests on a day of time's: its grade, and whether the words cited for it give that day. */
type OfDay = { readonly grade: Grade; readonly inText?: boolean | null };
const isUngraded = ({ grade: { scale, letter } }: OfDay): boolean => scale !== "testimony" && letter === null;

/** The grade of what rests on a day that a document states (`gradeOf`): undetermined, it says why, as far as what is known of
 *  that day tells it. */
// canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
// canon:8ghvb1 — Undetermined is a first-class answer
export function gradeByDay(of: OfDay): View {
  if (isUngraded(of) && of.inText === false) return undetermined(said("screen.subject.grade-day-not-found"));
  if (isUngraded(of) && of.inText === null) return undetermined(said("screen.subject.day-untold"));
  return gradeOf(of.grade);
}
/** What is said beside that grade (`doubtsOf`), and not of the day a second time where the grade says it. */
export const doubtsByDay = (of: OfDay & Stale & Unchecked): readonly ViewPart[] =>
  doubtsOf(isUngraded(of) ? { ...of, inText: true } : of);

/** The spaces identifiers are of, each in words. */
const SPACES: Readonly<Record<SchemeIdentifier["space"], WordKey>> = {
  enactment: "screen.subject.space-enactment",
  project: "screen.subject.space-project",
  fund: "screen.subject.space-fund",
  parcel: "screen.subject.space-parcel",
  account: "screen.subject.space-account",
  object: "screen.subject.space-object",
  vendor: "screen.subject.space-vendor",
  contract: "screen.subject.space-contract",
  proceeding: "screen.subject.space-proceeding",
  person: "screen.subject.space-person",
  body: "screen.subject.space-body",
  office: "screen.subject.space-office",
  institution: "screen.subject.space-institution",
};
export const ALL_SPACES = Object.keys(SPACES) as readonly SchemeIdentifier["space"][];
export const spaceWord = (space: SchemeIdentifier["space"]): View => said(SPACES[space]);

/** What a line rests on: a passage, a place's own list, a row of a source's own system, or somebody's word. */
// canon:3pk6ph — A line's grade: who asserts it, and how each end resolved
export function basisOf(names: Names, basis: LineBasis): View {
  if ("passage" in basis) return passageNamed(names, basis.passage);
  if ("rule" in basis) return said("screen.subject.from-places");
  if ("sourceRow" in basis)
    return said({ key: "screen.subject.from-system", values: { system: basis.sourceRow.system } });
  return together(
    said({ key: "screen.subject.word-of", values: { member: basis.testimony.author } }),
    gapless,
    written(basis.testimony.statement),
  );
}
/** The documents a line names, for their names. */
export const documentsOf = ({ basis }: Pick<Line, "basis">): readonly string[] =>
  "passage" in basis ? [basis.passage.document] : [];
/** The entities at a line's two ends. */
export const endsOf = ({ from, to }: Pick<Line, "from" | "to">): readonly string[] =>
  "entity" in from ? [from.entity, to.entity] : [to.entity];

type Valid = Line["valid"];
type Bound = Valid["valid"]["from"];
/** A bound's date as it is held, and `null` where none is known: none is stated, or the event that sets it has none. */
export function dateOf(bound: Bound): string | null {
  if (bound === null || typeof bound === "string") return bound;
  if (typeof bound.value === "string") return bound.value;
  const at = bound.at ?? null;
  return at === null ? null : typeof at === "string" ? at : at.value;
}

/** One end of a date as a source gives it: the day, month or year, and how sure the source is of it. */
type Edge = { readonly on: string; readonly doubt: string };
/** What a date written as `found/civil-time` holds a band says: its two ends, each `null` where the band is open there
 *  and `unknown` where it ends on a day that isn't known; or `null` for a form that isn't read here. */
type Band = { readonly from: Edge | "unknown" | null; readonly to: Edge | "unknown" | null; readonly one: boolean };
const EDGE = /^(\d{4})(?:-(\d{2}|XX))?(?:-(\d{2}|XX))?([?~%])?$/;
function edgeOf(text: string): Edge | null {
  const [, year, month, date, doubt = ""] = EDGE.exec(text) ?? [];
  if (year === undefined || (month !== undefined && Number(month) > 12)) return null;
  return {
    on: [year, month, date]
      .slice(0, month === "XX" ? 1 : date === "XX" ? 2 : 3)
      .filter(Boolean)
      .join("-"),
    doubt,
  };
}
function bandOf(value: string): Band | null {
  const [from, to, ...rest] = value.split("/");
  if (from === undefined || rest.length > 0) return null;
  if (to === undefined) {
    const [, digits, doubt = ""] = /^(\d{2}XX|\d{3}X)([?~%])?$/.exec(value) ?? [];
    if (digits !== undefined)
      return {
        from: { on: digits.replaceAll("X", "0"), doubt },
        to: { on: digits.replaceAll("X", "9"), doubt },
        one: false,
      };
    const edge = edgeOf(value);
    return edge === null ? null : { from: edge, to: edge, one: true };
  }
  const end = (text: string): Edge | "unknown" | null | undefined =>
    text === ".." ? null : text === "" ? "unknown" : (edgeOf(text) ?? undefined);
  const [first, last] = [end(from), end(to)];
  return first === undefined || last === undefined ? null : { from: first, to: last, one: false };
}
/** The first and the last day a date may be, to set beside another's as text; open or unknown ends reach past any day.
 *  `null` where the date is of a form that isn't read here. */
export function daysOf(value: string): readonly [first: string, last: string] | null {
  const band = bandOf(INSTANT_OR_TIME.test(value) ? value.slice(0, 10) : value);
  if (band === null) return null;
  const { from, to } = band;
  return [
    from === null || from === "unknown" ? "" : `${from.on}${"-01-01".slice(from.on.length - 4)}`,
    to === null || to === "unknown" ? "9999" : `${to.on}${"-12-31".slice(to.on.length - 4)}`,
  ];
}
/** The first and the last whole day of a span, `null` for an end left open; or `null` where they aren't known as days: a
 *  time of a day, a day that is only about then or perhaps, one of several, or an end that isn't known. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function wholeDaysOf(value: string): { readonly start: string | null; readonly end: string | null } | null {
  const band = /[TX]/.test(value) ? null : bandOf(value);
  if (band === null || band.from === "unknown" || band.to === "unknown") return null;
  const { from, to } = band;
  if ([from, to].some((edge) => edge !== null && edge.doubt !== "")) return null;
  const [year = "", month = "12", date] = to?.on.split("-") ?? [];
  // The day before the first of the month that follows is the last of it.
  const last = date ?? String(new Date(Date.UTC(Number(year), Number(month), 0)).getUTCDate());
  return {
    start: from === null ? null : `${from.on}${"-01-01".slice(from.on.length - 4)}`,
    end: to === null ? null : `${year}-${month}-${last}`,
  };
}
const INSTANT_OR_TIME = /^\d{4}-\d{2}-\d{2}T/;

const DOUBTS: Readonly<Record<string, WordKey>> = {
  "~": "screen.subject.date-about",
  "?": "screen.subject.date-perhaps",
  "%": "screen.subject.date-perhaps-about",
};
const edgeSaid = ({ on, doubt }: Edge): View =>
  DOUBTS[doubt] === undefined ? day(on) : together(said(DOUBTS[doubt]), gapless, day(on));
const INSTANT = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
/** Shows a date, written out: an instant by its time in the team's zone, since the day it fell on turns on that; and one
 *  that is only about then, one of several, or open at an end, as that. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export function dateShown(date: string): View {
  if (INSTANT.test(date)) return moment(date);
  const band = bandOf(date);
  if (band === null) return day(date);
  const { from, to, one } = band;
  if (one && from !== null && from !== "unknown") return edgeSaid(from);
  if (from === null || from === "unknown")
    return to === null || to === "unknown"
      ? called(date)
      : together(
          edgeSaid(to),
          gapless,
          said(from === null ? "screen.subject.date-or-earlier" : "screen.subject.date-start-unknown"),
        );
  if (to === null || to === "unknown")
    return together(
      edgeSaid(from),
      gapless,
      said(to === null ? "screen.subject.date-or-later" : "screen.subject.date-end-unknown"),
    );
  return together(edgeSaid(from), called(" – "), edgeSaid(to));
}
/** When something held: from when, and until when. An end that isn't stated is said to be so, and never read as "now". */
// canon:gje7x7 — Undetermined
export function period({ valid }: Valid): View {
  const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
  if (from === null && to === null)
    return together(
      said("screen.subject.when-held"),
      gapless,
      undetermined(said(byEvent(valid.from) || byEvent(valid.to) ? "screen.subject.event-undated" : NO_DATES)),
    );
  return periodSaid({ valid });
}
/** The same in plain words, for a list to choose from, where nothing explains itself. */
export function periodSaid({ valid }: Valid): View {
  const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
  const start = byEvent(valid.from) ? "screen.subject.start-by-event" : "screen.subject.no-start";
  const end = byEvent(valid.to) ? "screen.subject.end-by-event" : "screen.subject.no-end";
  if (from === null && to === null) return together(said(start), called(", "), said(end));
  if (from !== null && to !== null) return together(dateShown(from), called(" – "), dateShown(to));
  return from !== null
    ? together(said("screen.subject.from"), gapless, dateShown(from), called(", "), said(end))
    : together(said("screen.subject.until"), gapless, dateShown(to as string), called(", "), said(start));
}
/** Two bounds within a sentence: from the one until the other; `null` for one that isn't stated, which is said. */
export const fromUntil = (from: View | null, to: View | null): View => {
  const start = from === null ? null : together(said("screen.subject.from"), gapless, from);
  const end = to === null ? null : together(said("screen.subject.until"), gapless, to);
  const [noStart, noEnd] = [said("screen.subject.no-start"), said("screen.subject.no-end")];
  if (start === null) return together(end ?? noStart, called(", "), end === null ? noEnd : noStart);
  return end === null ? together(start, called(", "), noEnd) : together(start, gapless, end);
};
const NO_DATES = "screen.subject.no-dates";
/** Whether an event is stated to set a bound: where that event has no day, the bound is stated and its day isn't known. */
const byEvent = (bound: Bound): boolean =>
  bound !== null && typeof bound !== "string" && (bound.event ?? null) !== null;
/** Puts what has dates in order, the latest first, and what has none last. */
export const latestFirst = <T extends { readonly valid: Valid }>(all: readonly T[]): readonly T[] =>
  all.toSorted((one, other) =>
    (dateOf(other.valid.valid.from) ?? "").localeCompare(dateOf(one.valid.valid.from) ?? ""),
  );

/** The word of a vocabulary for a code that comes as plain text, or `null` where it has none. */
export const wordFor = (vocabulary: string, code: string): WordKey | null =>
  findWord(`${vocabulary}.${code}`)?.key ?? null;

// ---- pages of a list ----

/** What a list read a page at a time remembers: the positions its pages began after, the page now shown last. */
export type Turned = readonly string[];
export const after = (turned: Turned): string | null => turned.at(-1) ?? null;
/** The way to the page before and the next, and nothing where one page is all there is. */
export function pager(key: string, turned: Turned, next: string | null, turn: (turned: Turned) => void): ViewPart {
  if (turned.length === 0 && next === null) return null;
  return layout(
    "acts",
    turned.length === 0
      ? null
      : press({
          label: "screen.subject.page-before",
          means: "screen.subject.page-means",
          key: `${key}-before`,
          tone: "quiet",
          does: () => turn(turned.slice(0, -1)),
        }),
    next === null
      ? null
      : press({
          label: "screen.subject.page-next",
          means: "screen.subject.page-means",
          key: `${key}-next`,
          tone: "quiet",
          does: () => turn([...turned, next]),
        }),
  );
}

/** A value as text, the same whatever the order of its parts. */
export const inOrder = (value: unknown): string =>
  JSON.stringify(value, (_, one) =>
    typeof one === "object" && one !== null && !Array.isArray(one)
      ? Object.fromEntries(Object.entries(one).sort(([a], [b]) => a.localeCompare(b)))
      : one,
  );

/** A quiet sentence. */
export const note = (word: Phrase): View => layout("note", said(word));

// ---- what is overdue ----

/** What is said beside anything overdue: that it was noticed, and that this asks a question and finds nobody at fault. */
// canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
export const noticed = (): View => layout("note", itemClass("noticed"), gapless, said("screen.subject.overdue-asks"));

// ---- figures ----

/** A figure as an answer carries it: one, or the two ends of a range. */
type FigureHeld = {
  readonly value?: string;
  readonly low?: string;
  readonly high?: string;
  readonly sign?: string;
  readonly unit?: string;
  readonly currency?: string;
  readonly asRead?: string;
};
/** Digits with their thousands apart. They stay text, since a figure is exact and a number of the browser's isn't. */
const grouped = (digits: string): string => {
  const [whole = "", part] = digits.split(".");
  const apart = whole.replace(/\B(?=(\d{3})+$)/g, ",");
  return part === undefined ? apart : `${apart}.${part}`;
};
/** A figure in full, with its sign, its currency or its unit: never rounded here. */
export function figureText(held: FigureHeld): string {
  const { value, low = "", high = "", sign, unit, currency } = held;
  const digits =
    value === undefined ? `${grouped(low)} – ${grouped(high)}` : `${sign === "-" ? "−" : ""}${grouped(value)}`;
  return `${digits}${unit === "percent" ? "%" : unit === undefined ? "" : ` ${unit}`}${currency === undefined ? "" : ` ${currency}`}`;
}
