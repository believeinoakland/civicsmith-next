// What several of these screens share: their addresses; asking for one thing and then for what it names; and how a name,
// a document, a grade, a period and what something rests on are shown.

import { codeWord, findWord, type WordKey } from "@civicsmith/edge-words";
import type { HeldDocument } from "@civicsmith/intake-capture";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { CitedPassage, Entity, EntityKind } from "@civicsmith/substrate-entities";
import type { Line, LineBasis } from "@civicsmith/substrate-organisations";
import {
  type Ask,
  called,
  day,
  each,
  grade,
  identifier,
  layout,
  look,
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
} as const satisfies Readonly<Record<string, readonly string[]>>;
const EXPLORE = ["app", "explore", ":subject"];
/** Explore connections, begun from one thing. */
export const exploreFrom = (id: string): string => screenAddress(EXPLORE, { subject: id });
/** The screens of other packages these lead to, by address alone. */
export const ELSEWHERE = {
  members: "/app/members",
  add: "/app/add",
  find: "/app/find",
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

/** What the record calls the things an answer names by their ids alone. */
export type Names = {
  /** An entity's name and kind; `null` where the registry has none by that id; what is said while it isn't known. */
  readonly entity: (id: string) => { readonly label: string; readonly kind: EntityKind } | "unread" | null;
  readonly document: (id: string) => HeldDocument | "unread" | "unseen";
};
export type Named<T> = { readonly given: T; readonly names: Names };
/** The ids an answer names. */
export type Ids = { readonly entities?: Iterable<string>; readonly documents?: Iterable<string> };
type Label = { readonly id: string; readonly label: string | null; readonly kind: EntityKind | null };
type Came =
  | { readonly of: "labels"; readonly labels: readonly Label[] }
  | { readonly of: "document"; readonly held: HeldDocument };

/** The most ids one read of names takes (`substrate/entities`' `labels_of`). */
const LABELS_MOST = 500;

/** Asks for something, and for the names of what it names. */
export function named<T>(ask: Ask<T>, ids: (given: T) => Ids): Ask<Named<T>> {
  const wanted = (given: T): readonly [entities: readonly string[], documents: readonly string[]] => {
    const { entities = [], documents = [] } = ids(given);
    return [[...new Set(entities)], [...new Set(documents)]];
  };
  const pagesOf = (all: readonly string[]): readonly (readonly string[])[] =>
    Array.from({ length: Math.ceil(all.length / LABELS_MOST) }, (_, nth) =>
      all.slice(nth * LABELS_MOST, (nth + 1) * LABELS_MOST),
    );
  return taken(
    each(ask, (given): readonly Ask<Came>[] => {
      const [entities, documents] = wanted(given);
      return [
        ...pagesOf(entities).map((page) =>
          taken(look(OPS.labelsOf, { ids: page }), (labels): Came => ({ of: "labels", labels })),
        ),
        ...documents.map((document) =>
          taken(look(OPS.heldDocument, { document }), (held): Came => ({ of: "document", held })),
        ),
      ];
    }),
    ({ given, each: came }) => {
      const [entities, documents] = wanted(given);
      const pages = pagesOf(entities).length;
      const labels = new Map<string, Label>();
      for (const one of came.slice(0, pages))
        if (one.is === "read" && one.value.of === "labels")
          for (const label of one.value.labels) labels.set(label.id, label);
      return {
        given,
        names: {
          entity: (id) => {
            const found = labels.get(id);
            if (found === undefined) return "unread";
            return found.label === null || found.kind === null ? null : { label: found.label, kind: found.kind };
          },
          document: (id) => {
            const one = came[pages + documents.indexOf(id)];
            if (one?.is === "read" && one.value.of === "document") return one.value.held;
            return one?.is === "refused" ? "unseen" : "unread";
          },
        },
      };
    },
  );
}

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
/** Names an entity that something else names. */
export function entityNamed(names: Names, id: string): View {
  const known = names.entity(id);
  if (known === "unread") return said("screen.subject.name-unread");
  return known === null ? said("screen.subject.no-name") : entityThing({ id: id as Entity["id"], ...known });
}
/** What something the record names is called, as plain text, where it is known. */
export const labelIn = (names: Names, id: string): string | null => {
  const known = names.entity(id);
  return known === "unread" || known === null ? null : known.label;
};

/** What a document is called: its name, or the address it is of. */
export const documentName = ({ name, address }: Pick<HeldDocument, "name" | "address">): View =>
  name !== null ? called(name) : address !== null ? identifier(address) : said("screen.subject.document-no-name");
export function documentNamed(names: Names, id: string): View {
  const held = names.document(id);
  if (held === "unread") return said("screen.subject.name-unread");
  // A document that isn't held and one that isn't theirs to see answer alike, so no more is said of either.
  if (held === "unseen") return said("screen.subject.document-unseen");
  return thing({ kind: "document", id, name: documentName(held), card: [said("screen.subject.document-card")] });
}
/** A passage: its document, and where in it. */
export const passageNamed = (names: Names, { document, extent }: CitedPassage): View =>
  extent.kind === "document"
    ? documentNamed(names, document)
    : together(documentNamed(names, document), called(", "), called(extent.ref));

// ---- what a claim rests on ----

/** A grade as the record earned it, or that it can't be told yet. */
export function gradeOf(given: Grade): View {
  if (given.scale === "testimony") return grade({ scale: "testimony", letter: "D", because: called(given.author) });
  return given.letter === null
    ? undetermined(said("screen.subject.grade-untold"))
    : grade({ scale: given.scale, letter: given.letter });
}

/** What a line rests on: a passage, a place's own list, a row of a source's own system, or somebody's word. */
// canon:3pk6ph — A line's grade has two parts: who asserts it, and how each end resolved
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
  return at === null ? null : typeof at === "string" ? at.slice(0, 10) : at.value;
}
/** When something held: from when, and until when. An end that isn't stated is said to be so, and never read as "now". */
// canon:gje7x7 — Undetermined
export function period({ valid }: Valid): View {
  const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
  if (from === null && to === null) return undetermined(said("screen.subject.no-dates"));
  if (from !== null && to !== null) return together(day(from), called(" – "), day(to));
  return from !== null
    ? together(said("screen.subject.from"), gapless, day(from), called(", "), said("screen.subject.no-end"))
    : together(said("screen.subject.until"), gapless, day(to as string), called(", "), said("screen.subject.no-start"));
}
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
