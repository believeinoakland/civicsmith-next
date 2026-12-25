// What several of these screens share: their addresses; asking for one thing and then for what it names; and how a name,
// a document, a grade, a period and what something rests on are shown.

import { codeWord, findWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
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
  called,
  day,
  each,
  grade,
  identifier,
  layout,
  look,
  moment,
  type Phrase,
  press,
  type Reading,
  said,
  screenAddress,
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
  registers: "/app/registers",
} as const;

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

/** Why something named can't be shown yet: it is still being asked for; or it could not be read. */
type Untold = "waiting" | "unread";
/** What the record calls the things an answer names by their ids alone. */
export type Names = {
  /** An entity's name and kind; `null` where the registry has none by that id. */
  readonly entity: (id: string) => { readonly label: string; readonly kind: EntityKind } | Untold | null;
  /** A document, or an event, as it is held; `unseen` where it isn't there for the member to see. */
  readonly document: (id: string) => HeldDocument | Untold | "unseen";
  readonly event: (id: string) => Event | Untold | "unseen";
};
export type Named<T> = { readonly given: T; readonly names: Names };
/** The ids an answer names. */
export type Ids = {
  readonly entities?: Iterable<string>;
  readonly documents?: Iterable<string>;
  readonly events?: Iterable<string>;
};
type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
type Came =
  | { readonly of: "labels"; readonly labels: readonly Label[] }
  | { readonly of: "document"; readonly held: HeldDocument }
  | { readonly of: "event"; readonly event: Event };

/** The most ids one read of names takes (`substrate/entities`' `labels_of`). */
const LABELS_MOST = 500;

/** Asks for something, and for the names of what it names. */
export const named = <T>(ask: Ask<T>, ids: (given: T) => Ids): Ask<Named<T>> =>
  taken(namedBeside<T, never>(ask, ids, null), ({ given, names }) => ({ given, names }));
/** The same, with one thing more asked beside the names, which is read, refused or waiting by itself. */
export function namedBeside<T, U>(
  ask: Ask<T>,
  ids: (given: T) => Ids,
  also: Ask<U> | null,
): Ask<Named<T> & { readonly beside: Reading<U> }> {
  type Asked = Came | { readonly of: "beside"; readonly beside: U };
  type Wanted = readonly [entities: readonly string[], documents: readonly string[], events: readonly string[]];
  const wanted = (given: T): Wanted => {
    const { entities = [], documents = [], events = [] } = ids(given);
    return [[...new Set(entities)], [...new Set(documents)], [...new Set(events)]];
  };
  const pagesOf = (all: readonly string[]): readonly (readonly string[])[] =>
    Array.from({ length: Math.ceil(all.length / LABELS_MOST) }, (_, nth) =>
      all.slice(nth * LABELS_MOST, (nth + 1) * LABELS_MOST),
    );
  return taken(
    each(ask, (given): readonly Ask<Asked>[] => {
      const [entities, documents, events] = wanted(given);
      return [
        ...pagesOf(entities).map((page) =>
          taken(look(OPS.labelsOf, { ids: page }), (labels): Came => ({ of: "labels", labels })),
        ),
        ...documents.map((document) =>
          taken(look(OPS.heldDocument, { document }), (held): Came => ({ of: "document", held })),
        ),
        ...events.map((id) => taken(look(OPS.readEvent, { event: id }), (event): Came => ({ of: "event", event }))),
        ...(also === null ? [] : [taken(also, (beside): Asked => ({ of: "beside", beside }))]),
      ];
    }),
    ({ given, each: came }) => {
      const [entities, documents, events] = wanted(given);
      const pages = pagesOf(entities).length;
      const labels = new Map<string, Label>();
      for (const one of came.slice(0, pages))
        if (one.is === "read" && one.value.of === "labels")
          for (const label of one.value.labels) labels.set(label.id, label);
      const last = came.at(-1);
      const beside: Reading<U> =
        last === undefined
          ? { is: "waiting" }
          : last.is !== "read"
            ? last
            : last.value.of === "beside"
              ? { is: "read", value: last.value.beside }
              : { is: "waiting" };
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
 *  year as the band it is. */
export const dateGiven = (written: string, now: () => number): string | object =>
  written.length === 10 ? written : { value: written, precision: "edtf", zone: today(now).zone };

/** The end of this minute, as the ops that read an instant take it: so an ask stays the same for that long, and what was
 *  just done is counted. */
export const thisMinute = (now: () => number): string =>
  new Date((Math.floor(now() / 60_000) + 1) * 60_000).toISOString().replace(".000Z", "Z");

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
const documentThing = (id: string, held: HeldDocument): View =>
  thing({ kind: "document", id, name: documentName(held), card: [said("screen.subject.document-card")] });
/** The same in plain words, for a list to choose from. */
export function documentSaid(names: Names, id: string): View {
  const held = names.document(id);
  return typeof held === "string" ? documentUntold(held) : documentName(held);
}
/** A passage: its document, and where in it, or that this could not be checked. */
export const passageNamed = (names: Names, { document, extent, ...held }: CitedPassage & Unchecked): View =>
  inLine(
    extent.kind === "document"
      ? documentNamed(names, document)
      : together(documentNamed(names, document), called(", "), called(extent.ref)),
    ...doubtsOf(held),
  );

// ---- what a claim rests on ----

/** A grade as the record earned it, or that it can't be told yet. */
export function gradeOf(given: Grade): View {
  if (given.scale === "testimony") return grade({ scale: "testimony", letter: "D", because: called(given.author) });
  return given.letter === null
    ? undetermined(said("screen.subject.grade-untold"))
    : grade({ scale: given.scale, letter: given.letter });
}

/** What is said beside something a document gave: that a later reading of it no longer gives this; and that it can't be
 *  told whether the passage lies inside the document. */
// canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export const doubtsOf = ({ stale, unchecked }: Stale & Unchecked): readonly ViewPart[] => [
  stale === undefined ? null : said("screen.subject.stale"),
  unchecked === undefined ? null : undetermined(said("screen.subject.unchecked")),
];

/** The spaces identifiers are of, each in words. */
const SPACES: Readonly<Record<SchemeIdentifier["space"], WordKey>> = {
  enactment: "screen.subject.space-enactment",
  project: "screen.subject.space-project",
  fund: "screen.subject.space-fund",
  parcel: "screen.subject.space-parcel",
  account: "screen.subject.space-account",
  object: "screen.subject.space-object",
  vendor: "screen.subject.space-vendor",
  proceeding: "screen.subject.space-proceeding",
  person: "screen.subject.space-person",
  body: "screen.subject.space-body",
  office: "screen.subject.space-office",
  institution: "screen.subject.space-institution",
};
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
/** Shows a bound's date: an instant by its time in the team's zone, since the day it fell on turns on that. */
const INSTANT = /^\d{4}-\d{2}-\d{2}T[\d:.]+Z$/;
export const dateShown = (date: string): View => (INSTANT.test(date) ? moment(date) : day(date));
/** When something held: from when, and until when. An end that isn't stated is said to be so, and never read as "now". */
// canon:gje7x7 — Undetermined
export function period({ valid }: Valid): View {
  const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
  if (from === null && to === null)
    return undetermined(said(byEvent(valid.from) || byEvent(valid.to) ? "screen.subject.event-undated" : NO_DATES));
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

/** A quiet sentence. */
export const note = (word: Phrase): View => layout("note", said(word));
