// Choosing somebody or something the record already follows, and the passage of a document that says something. Both are
// searched for by words, and one of what is found is chosen; nothing is chosen for the member.

import type { DocumentTold, PassageHit, SearchAnswer } from "@civicsmith/slice-find";
import type { CitedPassage, Entity, EntityKind, Page } from "@civicsmith/substrate-entities";
import type { Norm } from "@civicsmith/substrate-norms";
import {
  type Ask,
  called,
  field,
  foundIn,
  layout,
  linkBeside,
  look,
  moment,
  type Phrase,
  paragraph,
  press,
  type Reading,
  said,
  screenAddress,
  searchBox,
  state,
  strong,
  taken,
  thing,
  together,
  type View,
  type ViewPart,
  withIcon,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  AT,
  bundled,
  documentName,
  entityNamed,
  entityThing,
  gapless,
  inLine,
  kindWord,
  labelSaid,
  type Named,
  type Names,
  note,
  placeSaid,
} from "./parts.ts";
import { askWho, type Who, whoSaid } from "./people-rows.ts";

/** What is looked for in one place of a screen, what was chosen of it, and that it was pressed with nothing typed. */
export type Looking<T> = { readonly words: string; readonly chosen: T | null; readonly empty?: boolean };
export const NOWHERE = { words: "", chosen: null } as const;

/** How many are offered at once: more are found by more words. */
const OFFERED = 10;

/** Draws what is looked for: the line to search by with what it found, or, once one is chosen, that one. */
function choosing<T, A>(given: {
  readonly key: string;
  readonly label: Phrase;
  readonly help: Phrase;
  readonly placeholder: Phrase;
  readonly stands: Looking<T>;
  readonly change: (stands: Looking<T>) => void;
  readonly found: Reading<A> | undefined;
  readonly shown: (chosen: T) => ViewPart;
  readonly offered: (answer: A) => readonly { readonly value: string; readonly words: View; readonly is: T }[];
  /** What is said where none of what was found can be chosen. */
  readonly none: (answer: A) => ViewPart;
  readonly more: (answer: A) => boolean;
}): View {
  const { key, label, help, placeholder, stands, change, found } = given;
  if (stands.chosen !== null)
    return layout(
      "stack",
      strong(said(label)),
      layout("box", given.shown(stands.chosen)),
      layout(
        "acts",
        press({
          key: `${key}-other`,
          label: "screen.subject.choose-other",
          means: "screen.subject.choose-other-means",
          tone: "quiet",
          does: () => change(NOWHERE),
        }),
      ),
    );
  return layout(
    "stack",
    strong(said(label)),
    note(help),
    searchBox(
      { name: `${key}-words`, label: placeholder },
      press({
        key: `${key}-look`,
        label: "screen.subject.look",
        means: "screen.subject.look-means",
        icon: "search",
        tone: "primary",
        does: ({ typed }) => {
          const words = typed(`${key}-words`).trim();
          change({ words, chosen: null, empty: words === "" });
        },
      }),
    ),
    stands.empty === true ? note("screen.find.look-words-needed") : null,
    stands.words === "" || found === undefined
      ? null
      : state(found, (answer) => {
          const offered = given.offered(answer);
          if (offered.length === 0) return given.none(answer);
          return together(
            field({
              name: `${key}-found`,
              label: "screen.subject.choose",
              takes: { one: offered.map(({ value, words }) => ({ value, words })) },
              atOnce: {
                stands: "",
                choose: (value) => {
                  const one = offered.find((other) => other.value === value);
                  if (one !== undefined) change({ ...stands, chosen: one.is });
                },
              },
            }),
            given.more(answer) ? note("screen.subject.choose-more") : null,
          );
        }),
  );
}

// ---- somebody or something the record follows ----

/** `apart` is what tells one from another that has the same name, where one was offered beside it. */
export type Whom = Pick<Entity, "id" | "label" | "kind"> & { readonly apart?: Apart };
/** What the record holds of somebody that tells them from another of their name: their numbers, since when they are
 *  followed, and who they are today, where that can be asked of their kind. */
type Apart = Pick<Entity, "identifiers" | "registered"> & { readonly who: Reading<Named<Who>> | null };
/** What was found by a name; and, by their ids, who those are that share a name with another of them. */
export type Found = Page<Entity> & { readonly who?: Readonly<Record<string, Reading<Named<Who>>>> };

const folded = (name: string): string => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
/** Those found that share a name with another found, by what they are called or by another name of theirs. */
// canon:b2hfhj — There is one entity per person across every role and every source
function alikeIn(items: readonly Entity[]): readonly Entity[] {
  const names = new Map(items.map(({ id, label, aliases }) => [id, new Set([label, ...aliases].map(folded))]));
  return items.filter((one) =>
    items.some(
      (other) => other.id !== one.id && [...(names.get(one.id) ?? [])].some((name) => names.get(other.id)?.has(name)),
    ),
  );
}
export const lookForWhom = (words: string, kinds: readonly EntityKind[] | null, now: () => number): Ask<Found> =>
  taken(
    bundled<Page<Entity>, Readonly<Record<string, Named<Who>>>>(
      look(OPS.subjectsNamed, { words, kinds, after: null, limit: OFFERED }),
      ({ items }) =>
        Object.fromEntries(
          alikeIn(items).flatMap((one): readonly (readonly [string, Ask<Named<Who>>])[] => {
            const who = askWho(one, now);
            return who === null ? [] : [[one.id, who]];
          }),
        ),
    ),
    ({ given, more }): Found => ({ ...given, who: more }),
  );
/** What tells each of those apart that share a name with another of what was found. */
export const apartIn = ({ items, who = {} }: Found): ReadonlyMap<string, Apart> =>
  new Map(
    alikeIn(items).map(({ id, identifiers, registered }) => [id, { identifiers, registered, who: who[id] ?? null }]),
  );
/** That, in words: only what is recorded of each, and never which of them is meant. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const apartSaid = (
  { identifiers, registered, who }: Apart,
  naming: (names: Names, id: string) => View = labelSaid,
): View =>
  inLine(
    who === null
      ? null
      : who.is === "read"
        ? whoSaid(who.value, naming)
        : said(who.is === "waiting" ? "screen.subject.who-waiting" : "screen.subject.who-unread"),
    identifiers.length === 0 ? null : called(identifiers.map(({ value }) => value).join(", ")),
    together(said("screen.subject.added-on"), gapless, moment(registered)),
  );

/** What is asked of somebody who is named by themselves, to tell them from another of their name: the record of them, and
 *  who they are today. */
export type ApartAsked = { readonly entity: Entity } | { readonly who: Named<Who> };
export const askApart = (id: string, now: () => number): readonly Ask<ApartAsked>[] => {
  const who = askWho({ id: id as Entity["id"], kind: "person" }, now);
  return [
    taken(look(OPS.readEntity, { entity: id }), (entity): ApartAsked => ({ entity })),
    ...(who === null ? [] : [taken(who, (it): ApartAsked => ({ who: it }))]),
  ];
};
/** The same in words, by what came of each of the two asks; nothing while the record of them is on its way. */
// canon:b2hfhj — There is one entity per person across every role and every source
export function apartOf([entity, who]: readonly (Reading<ApartAsked> | undefined)[]): ViewPart {
  if (entity === undefined || entity.is === "waiting") return null;
  if (entity.is !== "read" || !("entity" in entity.value)) return said("screen.subject.who-unread");
  const { identifiers, registered } = entity.value.entity;
  return apartSaid({ identifiers, registered, who: who === undefined ? null : whoIn(who) }, entityNamed);
}
const whoIn = (asked: Reading<ApartAsked>): Reading<Named<Who>> | null =>
  asked.is !== "read" ? asked : "who" in asked.value ? { is: "read", value: asked.value.who } : null;

// canon:8fbmdz — A statement's subject is a registry entry, never free text
export const chooseWhom = (given: {
  readonly key: string;
  readonly label: Phrase;
  readonly help: Phrase;
  readonly stands: Looking<Whom>;
  readonly change: (stands: Looking<Whom>) => void;
  readonly found: Reading<Found> | undefined;
  /** The kinds that were looked for, `null` for all. */
  readonly kinds: readonly EntityKind[] | null;
  /** The one the screen is about, which is never offered as the other end of something. */
  readonly but: string | null;
}): View =>
  choosing<Whom, Found>({
    ...given,
    placeholder: "screen.subject.whom-words",
    // It stands as it was when they were chosen: nothing more comes of what was still being read then.
    shown: ({ apart, ...chosen }) =>
      inLine(
        entityThing(chosen),
        apart === undefined
          ? null
          : apartSaid(apart.who?.is === "waiting" ? { ...apart, who: null } : apart, entityNamed),
      ),
    offered: (found) => {
      const alike = apartIn(found);
      return found.items
        .filter(({ id }) => id !== given.but)
        .map((one) => {
          const apart = alike.get(one.id);
          return {
            value: one.id,
            is: apart === undefined ? one : { ...one, apart },
            words: inLine(called(one.label), kindWord(one.kind), apart === undefined ? null : apartSaid(apart)),
          };
        });
    },
    // Somebody not found is added under People, so it is said where they may be held all the same.
    // canon:b2hfhj — There is one entity per person across every role and every source
    none: ({ items, next }) =>
      together(
        items.length > 0
          ? note("screen.subject.whom-only-this")
          : note(given.kinds === null ? "screen.subject.whom-none" : "screen.subject.whom-none-of-kind"),
        next === null ? null : note("screen.subject.choose-more"),
        layout("links", linkBeside(screenAddress(AT.people), said("screen.subject.whom-people"))),
      ),
    more: ({ next }) => next !== null,
  });

/** Where an organization that may or may not be part of government is chosen in a form: the way to its page, which says
 *  what was recorded of that, beside this one, where what was filled in waits. Nothing is guessed of it here. */
// canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
export const lookAtSector = (chosen: Whom | null): ViewPart =>
  chosen === null || (chosen.kind !== "institution" && chosen.kind !== "movement")
    ? null
    : layout(
        "links",
        linkBeside(
          screenAddress(AT.person, { subject: chosen.id }),
          withIcon("group", said("screen.person.sector-look")),
        ),
      );

// ---- the passage that says something ----

/** A passage chosen, with what it is called and says. */
export type Source = {
  readonly passage: CitedPassage;
  readonly document: Pick<DocumentTold, "name" | "address">;
  readonly excerpt: PassageHit["excerpt"] | null;
};

/** Looks for a passage: in the whole record; or in the documents named alone, and then for places in them, since whoever
 *  names a part of a document is never offered all of it for that part. */
export const lookForSource = (words: string, documents: readonly string[] | null = null): Ask<SearchAnswer> =>
  look(OPS.search, {
    ask: {
      query: words,
      within: documents === null ? { in: "whole", from: null } : { in: "documents", documents },
      only: null,
      lanes: documents === null ? ["passages", "documents"] : ["passages"],
      on: null,
      join: null,
    },
    after: null,
    limit: OFFERED,
  });

export const sourceShown = ({ passage, document, excerpt }: Source): View =>
  together(
    excerpt === null ? null : layout("passage", foundIn(excerpt.text, excerpt.matches)),
    inLine(
      documentName(document),
      passage.extent.kind === "document" ? said("screen.subject.whole-document") : placeSaid(passage.extent),
    ),
  );

/** What a search found that can be cited: each passage, and each document as a whole. */
function sourcesIn({ lanes, documents }: SearchAnswer): readonly Source[] {
  const told = new Map(documents.map((one) => [one.document as string, one]));
  return lanes.flatMap((lane): readonly Source[] => {
    if (!lane.searched) return [];
    const from = (id: string, extent: CitedPassage["extent"], excerpt: Source["excerpt"]): readonly Source[] => {
      const document = told.get(id);
      return document === undefined
        ? []
        : [{ passage: { document: document.document, extent } as CitedPassage, document, excerpt }];
    };
    if (lane.of === "passages") return lane.hits.flatMap((hit) => from(hit.document, hit.place, hit.excerpt));
    if (lane.of === "documents")
      return lane.hits.flatMap((hit) => from(hit.document, { kind: "document", ref: "document" }, null));
    return [];
  });
}

/** Whether a search left something out that more words would bring. */
const cut = ({ lanes, unread }: SearchAnswer): boolean =>
  unread || lanes.some((lane) => !lane.searched || lane.next !== null || lane.looked !== "whole");

export const chooseSource = (given: {
  readonly key: string;
  readonly label: Phrase;
  readonly help?: Phrase;
  readonly stands: Looking<Source>;
  readonly change: (stands: Looking<Source>) => void;
  readonly found: Reading<SearchAnswer> | undefined;
}): View =>
  choosing<Source, SearchAnswer>({
    ...given,
    help: given.help ?? "screen.subject.source-help",
    placeholder: "screen.subject.source-words",
    shown: ({ passage, document, excerpt }) =>
      together(
        paragraph(
          thing({
            kind: "document",
            id: passage.document,
            name: documentName(document),
            card: [said("screen.subject.document-card")],
          }),
          passage.extent.kind === "document" ? null : together(called(", "), placeSaid(passage.extent)),
        ),
        excerpt === null ? null : layout("passage", foundIn(excerpt.text, excerpt.matches)),
      ),
    offered: (answer) =>
      sourcesIn(answer).map((is) => ({ value: JSON.stringify(is.passage), is, words: sourceShown(is) })),
    // canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
    none: (answer) => note(cut(answer) ? "screen.subject.source-none-cut" : "screen.subject.source-none"),
    more: cut,
  });

// ---- a law, a standard, a policy or a decision ----

/** A rule chosen; `keepsText` is whether it holds a text kept inside the team. */
export type Law = Pick<Norm, "id" | "citation" | "kind"> & { readonly keepsText: boolean };
export const lookForLaw = (words: string): Ask<Page<Norm>> =>
  look(OPS.normsIn, { kind: null, instrument: null, path: null, citation: words, at: null, after: null, limit: LAWS });
const LAWS = 50;
/** Whether a rule holds a text kept inside the team: that of a standard to be read in a reading room or paid for. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
const keepsText = ({ kind, held, detail }: Norm): boolean =>
  kind === "standard" &&
  held.state === "text" &&
  typeof detail === "object" &&
  detail !== null &&
  "access" in detail &&
  (detail.access === "reading_room" || detail.access === "paywalled");
/** Choosing a rule the record holds, by its citation. */
export const chooseLaw = (given: {
  readonly key: string;
  readonly label: Phrase;
  readonly help: Phrase;
  readonly stands: Looking<Law>;
  readonly change: (stands: Looking<Law>) => void;
  readonly found: Reading<Page<Norm>> | undefined;
  /** The kinds that can stand there, `null` for all; and the one the screen is about, which never can. */
  readonly kinds: readonly Norm["kind"][] | null;
  readonly but: string | null;
}): View =>
  choosing<Law, Page<Norm>>({
    ...given,
    placeholder: "screen.standard.law-words",
    shown: ({ citation }) => called(citation),
    offered: ({ items }) =>
      items
        .filter(({ id, kind }) => id !== given.but && (given.kinds === null || given.kinds.includes(kind)))
        .map((is) => ({
          value: is.id,
          is: { id: is.id, citation: is.citation, kind: is.kind, keepsText: keepsText(is) },
          words: called(is.citation),
        })),
    none: ({ next }) => note(next === null ? "screen.standard.law-none" : "screen.standard.law-none-cut"),
    more: ({ next }) => next !== null,
  });
