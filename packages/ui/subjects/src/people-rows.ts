// The rows of People: whom a page of the directory lists, and of each who they are today and how many documents name
// them.

import { codeWord } from "@civicsmith/edge-words";
import type { ConcernedDocument, Entity, Page } from "@civicsmith/substrate-entities";
import type { HolderAt, Line, PersonAt, Structure } from "@civicsmith/substrate-organisations";
import {
  type Ask,
  day,
  link,
  look,
  type Reading,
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
import { OPS } from "./ops.ts";
import {
  basisOf,
  bundled,
  dateOf,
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
  named,
  sortOf,
  today,
} from "./parts.ts";

/** Who somebody is on a day: a person by the posts they hold, an office by who holds it, an organization by what it is
 *  part of. */
export type Who =
  | { readonly of: "person"; readonly at: PersonAt }
  | { readonly of: "office"; readonly at: HolderAt }
  | { readonly of: "organization"; readonly at: Structure };
/** The lines that say so. */
const linesIn = (who: Who): readonly Line[] => {
  if (who.of === "person") return who.at.lines.filter(({ kind }) => kind === "holds");
  if (who.of === "organization")
    return who.at.held.filter(({ from }) => "entity" in from && from.entity === who.at.entity);
  return who.at.holder === null ? [] : [who.at.line];
};

/** Asks who somebody is today, where that can be asked of their kind. */
export function askWho({ id, kind }: Pick<Entity, "id" | "kind">, now: () => number): Ask<Named<Who>> | null {
  const at = today(now);
  const lines = (who: Who) => ({
    entities: linesIn(who).flatMap(endsOf),
    documents: linesIn(who).flatMap(documentsOf),
  });
  switch (sortOf(kind)) {
    case "person":
      return named(
        taken(look(OPS.personAt, { person: id, at }), (it): Who => ({ of: "person", at: it })),
        lines,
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
  return from === null ? null : together(gapless, said("screen.subject.since"), gapless, day(from));
}
/** Says who somebody is today, and nothing where the record has nothing to say of it. */
// canon:3j471j — People
export function whoSaid({ given, names }: Named<Who>): ViewPart {
  if (given.of === "office" && given.at.holder === null)
    return undetermined(said(codeWord("organisations", given.at.undetermined)));
  const words = linesIn(given).map((line): View => {
    if (given.of === "office")
      return together(
        said("screen.subject.held-by"),
        gapless,
        "entity" in line.from ? entityNamed(names, line.from.entity) : null,
        since(line),
      );
    if (given.of === "organization")
      return together(said(codeWord("organisations", line.kind)), gapless, entityNamed(names, line.to.entity));
    return together(entityNamed(names, line.to.entity), since(line));
  });
  return words.length === 0 ? null : inLine(...words);
}

/** How many documents are counted for a row; one named in more is said to be named in as many or more. */
const COUNTED = 100;
export type Row = {
  readonly entity: Entity;
  readonly documents: Reading<Page<ConcernedDocument>>;
  readonly who: Reading<Named<Who>> | null;
};
/** Entities as rows, with what is asked of each. */
export const rowsFor = (
  ask: Ask<Page<Entity>>,
  now: () => number,
): Ask<{ readonly rows: readonly Row[]; readonly next: string | null }> =>
  taken(
    bundled<Page<Entity>, Record<string, Asked>>(ask, ({ items }) =>
      Object.fromEntries(
        items.flatMap((one): readonly (readonly [string, Ask<Asked>])[] => {
          const who = askWho(one, now);
          return [
            [documentsKey(one), taken(countDocuments(one.id), (documents): Asked => ({ documents }))],
            ...(who === null ? [] : [[whoKey(one), taken(who, (given): Asked => ({ who: given }))] as const]),
          ];
        }),
      ),
    ),
    ({ given, more }) => ({
      next: given.next,
      rows: given.items.map((entity) => ({
        entity,
        documents: only(more[documentsKey(entity)], (one) => ("documents" in one ? one.documents : null)),
        who: whoKey(entity) in more ? only(more[whoKey(entity)], (one) => ("who" in one ? one.who : null)) : null,
      })),
    }),
  );
type Asked = { readonly documents: Page<ConcernedDocument> } | { readonly who: Named<Who> };
const documentsKey = ({ id }: Entity): string => `documents ${id}`;
const whoKey = ({ id }: Entity): string => `who ${id}`;
/** One of two kinds of answer, by what it holds. */
function only<T, U>(reading: Reading<T> | undefined, take: (value: T) => U | null): Reading<U> {
  if (reading === undefined) return { is: "waiting" };
  if (reading.is !== "read") return reading;
  const value = take(reading.value);
  return value === null ? { is: "waiting" } : { is: "read", value };
}
/** The documents that name somebody, by a reference resolved to them. */
export const countDocuments = (entity: string): Ask<Page<ConcernedDocument>> =>
  look(OPS.concerns, { entity, after: null, limit: COUNTED });

/** In how many documents somebody is named, or that it couldn't be read. A name that several people share counts for
 *  nobody until it is matched. */
// canon:n8eedk — The record answers which documents concern an entity and which name it
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function namedIn(documents: Reading<Page<ConcernedDocument>>): ViewPart {
  if (documents.is === "waiting") return null;
  if (documents.is !== "read") return said("screen.subject.count-unread");
  const { items, next } = documents.value;
  if (next !== null) return said({ key: "screen.subject.named-in-more", values: { count: items.length } });
  if (items.length === 0) return said("screen.subject.named-in-none");
  return items.length === 1
    ? said("screen.subject.named-in-one")
    : said({ key: "screen.subject.named-in", values: { count: items.length } });
}

/** One row: who they are, opening their page, and the way to explore from them. */
// canon:3j471j — People
export const personRow = ({ entity, documents, who }: Row): View =>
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
      // An office says what its holder is known by, so that whoever checks the offices sees where each came from.
      who?.is === "read" ? sourceOf(who.value) : null,
      namedIn(documents),
      together(said("screen.people.followed-since"), gapless, day(entity.registered.slice(0, 10))),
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
