// The rows of People: whom a page of the directory lists, and of each who they are today and how many documents name
// them.

import type { HeldPlace } from "@civicsmith/kernel-instance";
import type { ConcernedDocument, Entity, Page, Removed } from "@civicsmith/substrate-entities";
import { askWho, type WhoTold, whoSaid, whoWent } from "@civicsmith/ui-apart";
import {
  type Ask,
  called,
  link,
  look,
  moment,
  type Reading,
  row,
  said,
  strong,
  taken,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { askOrigins, type OriginsRead, originSaid } from "./office-origins.ts";
import { OPS } from "./ops.ts";
import {
  basisOf,
  bundled,
  dot,
  entityThing,
  exploreFrom,
  gapless,
  gradeOf,
  iconOf,
  kindWord,
  only,
  removedSaid,
  sortOf,
} from "./parts.ts";

/** How many documents are counted for a row; one named in more is said to be named in as many or more. */
const COUNTED = 100;
export type Row = {
  readonly entity: Entity;
  readonly documents: Reading<Page<ConcernedDocument> & Removed>;
  readonly who: Reading<WhoTold> | null;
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
  | { readonly who: WhoTold }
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
const sourceOf = ({ given, names }: WhoTold): ViewPart =>
  given.of !== "office" || given.at.holder === null
    ? null
    : together(basisOf(names, given.at.line.basis), gapless, gradeOf(given.at.line.assertion));
/** What stands after a name, a dot before it. */
const quietly = (words: ViewPart): ViewPart => (words === null ? null : together(dot, words));
