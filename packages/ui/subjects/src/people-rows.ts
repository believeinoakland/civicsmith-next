// The rows of People: whom a page of the directory lists, and of each who they are today and how many documents name
// them.

import { codeWord } from "@civicsmith/edge-words";
import type { HeldPlace } from "@civicsmith/kernel-instance";
import type { ConcernedDocument, Entity, Page, Removed } from "@civicsmith/substrate-entities";
import type { HolderAt, Line, Structure } from "@civicsmith/substrate-organisations";
import type { PersonAt } from "@civicsmith/substrate-people";
import {
  type Ask,
  called,
  link,
  look,
  moment,
  type Reading,
  type RemovedFrom,
  row,
  said,
  strong,
  taken,
  together,
  undetermined,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { askOrigins, type OriginsRead, originSaid } from "./office-origins.ts";
import { OPS } from "./ops.ts";
import {
  basisOf,
  bundled,
  dateOf,
  dateShown,
  documentsOf,
  dot,
  endsOf,
  entityNamed,
  entityThing,
  exploreFrom,
  gapless,
  gradeOf,
  iconOf,
  inLine,
  kindWord,
  type Named,
  type Names,
  named,
  namedBeside,
  only,
  period,
  removedSaid,
  sortOf,
  today,
} from "./parts.ts";

/** Who somebody is on a day: a person by the posts they hold, an office by who holds it, an organization by what it is
 *  part of. */
export type Who =
  | {
      readonly of: "person";
      /** Their posts, whenever held, and those of them that hold on the day. */
      readonly posts: Page<Line> & Removed;
      readonly on: Reading<PersonAt>;
      readonly day: string;
    }
  | { readonly of: "office"; readonly at: HolderAt }
  | { readonly of: "organization"; readonly at: Structure };
/** The lines that say so. */
const linesIn = (who: Who): readonly Line[] => {
  if (who.of === "person") {
    const { on, posts } = who;
    return on.is === "read" ? posts.items.filter(({ id }) => on.value.lines.some((one) => one.id === id)) : [];
  }
  if (who.of === "organization") return who.at.held.filter((line) => isFrom(line, who.at.entity));
  return who.at.holder === null ? [] : [who.at.line];
};
/** The lines of which it can't be told whether they hold. */
const untoldIn = (who: Who): readonly Line[] => {
  if (who.of === "person") return who.on.is === "waiting" ? [] : unsettledOn(who.day, linesIn(who), who.posts.items);
  if (who.of === "organization")
    return who.at.undetermined.map(({ line }) => line).filter((line) => isFrom(line, who.at.entity));
  return "begun" in who.at ? who.at.begun : [];
};
const isFrom = ({ from }: Line, entity: string): boolean => "entity" in from && from.entity === entity;

/** How many of a person's posts are looked through for those with no stated end. */
const POSTS = 50;
/** The posts of a person that may hold on a day and aren't among those that are told to: begun by then, as far as is
 *  known, and with no end stated. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
const unsettledOn = (day: string, told: readonly Line[], posts: readonly Line[]): readonly Line[] =>
  posts.filter(({ id, valid: { valid } }) => {
    const [from, to] = [dateOf(valid.from), dateOf(valid.to)];
    return to === null && (from === null || from.slice(0, day.length) <= day) && !told.some((one) => one.id === id);
  });

/** Asks who somebody is today, where that can be asked of their kind. */
export function askWho({ id, kind }: Pick<Entity, "id" | "kind">, now: () => number): Ask<Named<Who>> | null {
  const at = today(now);
  const lines = (who: Who) => ({
    entities: [...linesIn(who), ...untoldIn(who)].flatMap(endsOf),
    documents: linesIn(who).flatMap(documentsOf),
  });
  switch (sortOf(kind)) {
    case "person":
      return taken(
        namedBeside(
          look(OPS.linesOf, {
            entity: id,
            kinds: ["holds"],
            direction: "from",
            withdrawn: false,
            after: null,
            limit: POSTS,
          }),
          ({ items }) => ({ entities: items.flatMap(endsOf) }),
          look(OPS.personAt, { person: id, at }),
        ),
        ({ given, beside, names }): Named<Who> => ({
          given: { of: "person", posts: given, on: beside, day: at.value },
          names,
        }),
      );
    case "office":
      return named(
        taken(look(OPS.holderAt, { office: id, at }), (it): Who => ({ of: "office", at: it })),
        lines,
      );
    case "organization":
      return named(
        taken(
          look(OPS.structureAt, { entity: id, at, kinds: ["part_of"] }),
          (it): Who => ({
            of: "organization",
            at: it,
          }),
        ),
        lines,
      );
    default:
      return null;
  }
}

/** Since when a line holds, where that is stated. */
function since({ valid }: Line): ViewPart {
  const from = dateOf(valid.valid.from);
  return from === null ? null : together(gapless, said("screen.subject.since"), gapless, dateShown(from));
}
/** Says who somebody is today, what of it can't be told, and nothing where the record has nothing to say of it. `naming`
 *  names whom that is by: in a list to choose from in plain words, where nothing may explain itself. */
// canon:3j471j — People
export function whoSaid(
  { given, names }: Named<Who>,
  naming: (names: Names, id: string) => View = entityNamed,
): ViewPart {
  if (given.of === "office" && given.at.holder === null) {
    if (!("begun" in given.at))
      return together(
        said("screen.subject.who-holds"),
        gapless,
        undetermined(said(codeWord("organisations", given.at.undetermined))),
      );
    // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
    const { begun } = given.at;
    return inLine(
      together(
        said("screen.subject.recorded-holder"),
        gapless,
        ...begun.flatMap((line, nth) => [
          nth === 0 ? null : called(", "),
          "entity" in line.from ? naming(names, line.from.entity) : said("screen.subject.no-name"),
          since(line),
        ]),
      ),
      undetermined(said(begun.length === 1 ? "screen.subject.holder-end-untold" : "screen.subject.holders-end-untold")),
    );
  }
  const cut =
    given.of === "person"
      ? given.posts.next !== null || (given.on.is === "read" && given.on.value.truncated)
      : given.of === "organization" && given.at.truncated;
  const words = linesIn(given).map((line): View => {
    if (given.of === "office")
      return together(
        said("screen.subject.held-by"),
        gapless,
        "entity" in line.from ? naming(names, line.from.entity) : null,
        since(line),
      );
    if (given.of === "organization")
      return together(said(codeWord("organisations", line.kind)), gapless, naming(names, line.to.entity));
    return together(naming(names, line.to.entity), since(line));
  });
  const unsure = untoldIn(given).map((line): View => {
    const other = naming(names, line.to.entity);
    if (given.of === "person") return together(other, called(", "), period(line.valid));
    return together(
      said(codeWord("organisations", line.kind)),
      gapless,
      other,
      called(", "),
      undetermined(said(codeWord("organisations", "line_undetermined"))),
    );
  });
  const all = [
    ...words,
    ...unsure,
    ...(given.of === "person" && (given.on.is === "refused" || given.on.is === "unreached")
      ? [said("screen.subject.posts-unread")]
      : []),
    ...(cut ? [said("screen.subject.who-cut")] : []),
  ];
  return all.length === 0 ? null : inLine(...all);
}
/** What went with a passage of a letter, of what says who somebody is today. */
export const whoWent = ({ given }: Named<Who>): readonly RemovedFrom[] =>
  given.of !== "person"
    ? given.at.removed
    : [...given.posts.removed, ...(given.on.is === "read" ? given.on.value.linesRemoved : [])];
/** How many documents are counted for a row; one named in more is said to be named in as many or more. */
const COUNTED = 100;
export type Row = {
  readonly entity: Entity;
  readonly documents: Reading<Page<ConcernedDocument> & Removed>;
  readonly who: Reading<Named<Who>> | null;
  /** Where the offices of the page came from, for one that is an office. */
  readonly origins: Reading<OriginsRead> | null;
};
/** Entities as rows, with what is asked of each. */
export const rowsFor = (
  ask: Ask<Page<Entity>>,
  now: () => number,
): Ask<{ readonly rows: readonly Row[]; readonly next: string | null }> =>
  taken(
    bundled<Page<Entity>, Record<string, Asked>>(ask, ({ items }) => {
      const offices = items.filter(isOffice).map(({ id }) => id);
      return Object.fromEntries([
        ...(offices.length === 0
          ? []
          : [[ORIGINS, taken(askOrigins(offices), (origins): Asked => ({ origins }))] as const]),
        ...items.flatMap((one): readonly (readonly [string, Ask<Asked>])[] => {
          const who = askWho(one, now);
          return [
            [documentsKey(one), taken(countDocuments(one.id), (documents): Asked => ({ documents }))],
            ...(who === null ? [] : [[whoKey(one), taken(who, (given): Asked => ({ who: given }))] as const]),
          ];
        }),
      ]);
    }),
    ({ given, more }) => ({
      next: given.next,
      rows: given.items.map((entity) => ({
        entity,
        documents: only(more[documentsKey(entity)], (one) => ("documents" in one ? one.documents : null)),
        who: whoKey(entity) in more ? only(more[whoKey(entity)], (one) => ("who" in one ? one.who : null)) : null,
        origins: isOffice(entity) ? only(more[ORIGINS], (one) => ("origins" in one ? one.origins : null)) : null,
      })),
    }),
  );
type Asked =
  | { readonly documents: Page<ConcernedDocument> & Removed }
  | { readonly who: Named<Who> }
  | { readonly origins: OriginsRead };
const ORIGINS = "origins";
const isOffice = ({ kind }: Entity): boolean => sortOf(kind) === "office";
const documentsKey = ({ id }: Entity): string => `documents ${id}`;
const whoKey = ({ id }: Entity): string => `who ${id}`;
/** The documents that name somebody, by a reference resolved to them. */
export const countDocuments = (entity: string): Ask<Page<ConcernedDocument> & Removed> =>
  look(OPS.concerns, { entity, after: null, limit: COUNTED });

/** In how many documents somebody is named, or that it couldn't be read. A name that several people share counts for
 *  nobody until it is matched. */
// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function namedIn(documents: Reading<Page<ConcernedDocument> & Removed>): ViewPart {
  if (documents.is === "waiting") return null;
  if (documents.is !== "read") return said("screen.subject.count-unread");
  const { items, next } = documents.value;
  // A match that a member reported as wrong is counted apart.
  const [count, reported] = [
    items.filter(({ strongest }) => strongest.disputed === null).length,
    items.filter(({ strongest }) => strongest.disputed !== null).length,
  ];
  const standing =
    next !== null
      ? said({ key: "screen.subject.named-in-more", values: { count } })
      : count === 0
        ? said(reported === 0 ? "screen.subject.named-in-none" : "screen.subject.named-in-none-sure")
        : count === 1
          ? said("screen.subject.named-in-one")
          : said({ key: "screen.subject.named-in", values: { count } });
  return reported === 0
    ? standing
    : together(standing, called(", "), said({ key: "screen.subject.named-in-reported", values: { count: reported } }));
}

/** One row: who they are, opening their page, and the way to explore from them. */
// canon:3j471j — People
export const personRow = (
  { entity, documents, who, origins }: Row,
  places: Reading<readonly HeldPlace[]> | undefined,
  language: string,
): View =>
  row({
    key: entity.id,
    mark: withIcon(iconOf(entity.kind)),
    words: [
      strong(entityThing(entity)),
      ...(sortOf(entity.kind) === "person" ? [] : [quietly(kindWord(entity.kind))]),
      who?.is === "read" ? quietly(whoSaid(who.value)) : null,
      who?.is === "refused" || who?.is === "unreached" ? quietly(said("screen.subject.who-unread")) : null,
    ],
    end: link(exploreFrom(entity.id), said("screen.explore.title"), { as: "button" }),
    beneath: [
      isOffice(entity) ? originSaid(origins ?? undefined, entity.id, places) : null,
      // What its holder is known by stands beside it, for whoever checks the offices.
      who?.is === "read" ? sourceOf(who.value) : null,
      namedIn(documents),
      removedSaid(
        [
          ...(who?.is === "read" ? whoWent(who.value) : []),
          ...(documents.is === "read" ? documents.value.removed : []),
        ],
        language,
      ),
      together(said("screen.people.followed-since"), gapless, moment(entity.registered)),
    ],
  });
/** What says who holds an office today. */
// canon:4wkwsy — Open “The officials you deal with”: check the offices and who holds them, then confirm the list
const sourceOf = ({ given, names }: Named<Who>): ViewPart =>
  given.of !== "office" || given.at.holder === null
    ? null
    : together(basisOf(names, given.at.line.basis), gapless, gradeOf(given.at.line.assertion));
/** What stands after a name, a dot before it. */
const quietly = (words: ViewPart): ViewPart => (words === null ? null : together(dot, words));
