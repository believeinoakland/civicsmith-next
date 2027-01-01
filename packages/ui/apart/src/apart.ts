// What tells one from another of the same name: their numbers, since when they are followed, and who they are today. Only
// what is recorded of each is said, and never which of them is meant.

import type { Entity, EntityKind } from "@civicsmith/substrate-entities";
import {
  type Ask,
  type Choice,
  called,
  each,
  look,
  moment,
  type Reading,
  said,
  taken,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import type { Apart, ApartAsked, Chosen, Found, NameHeld, PersonsNamed, WhoNames, WhoTold } from "../contract.ts";
import { entityNamed, gapless, inLine, kindWord, labelSaid } from "./names.ts";
import { OPS } from "./ops.ts";
import { askWho, whoSaid } from "./who.ts";

/** How many are offered at once: more are found by more words. */
const OFFERED = 10;
/** The most looked through for another of one name, as many as one page of names holds. */
const LOOKED_THROUGH = 200;

const folded = (name: string): string => name.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
const namesOf = ({ label, aliases }: NameHeld): ReadonlySet<string> => new Set([label, ...aliases].map(folded));
// canon:b2hfhj — There is one entity per person across every role and every source
export function alikeIn<T extends NameHeld>(items: readonly T[]): readonly T[] {
  const all = items.map((is) => ({ is, names: namesOf(is) }));
  return all
    .filter((one) =>
      all.some((other) => other.is.id !== one.is.id && [...one.names].some((name) => other.names.has(name))),
    )
    .map(({ is }) => is);
}

export const lookForWhom = (
  words: string,
  kinds: readonly EntityKind[] | null,
  now: () => number,
  most: number = OFFERED,
): Ask<Found> => {
  const asked = (items: readonly Entity[]) =>
    alikeIn(items).flatMap((one) => {
      const who = askWho(one, now);
      return who === null ? [] : [{ id: one.id, who }];
    });
  return taken(
    each(look(OPS.subjectsNamed, { words, kinds, after: null, limit: most }), ({ items }) =>
      asked(items).map(({ who }) => who),
    ),
    ({ given, each: came }): Found => ({
      ...given,
      who: Object.fromEntries(
        asked(given.items).map(({ id }, nth) => [id, came[nth] ?? ({ is: "waiting" } as const)] as const),
      ),
    }),
  );
};
export const apartIn = ({ items, who = {} }: Pick<Found, "items" | "who">): ReadonlyMap<string, Apart> =>
  new Map(
    alikeIn(items).map(({ id, identifiers, registered }) => [id, { identifiers, registered, who: who[id] ?? null }]),
  );
// canon:96be7r — A possible match is explained field by field, never with a probability
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const apartSaid = (
  { identifiers, registered, who }: Apart,
  naming: (names: WhoNames, id: string) => View = labelSaid,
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

export const askApart = (id: string, now: () => number): readonly Ask<ApartAsked>[] => {
  const who = askWho({ id: id as Entity["id"], kind: "person" }, now);
  return [
    taken(look(OPS.readEntity, { entity: id }), (entity): ApartAsked => ({ entity })),
    ...(who === null ? [] : [taken(who, (it): ApartAsked => ({ who: it }))]),
  ];
};
// canon:b2hfhj — There is one entity per person across every role and every source
export function apartOf([entity, who]: readonly (Reading<ApartAsked> | undefined)[]): ViewPart {
  if (entity === undefined || entity.is === "waiting") return null;
  if (entity.is !== "read" || !("entity" in entity.value)) return said("screen.subject.who-unread");
  const { identifiers, registered } = entity.value.entity;
  return apartSaid({ identifiers, registered, who: who === undefined ? null : whoIn(who) }, entityNamed);
}
const whoIn = (asked: Reading<ApartAsked>): Reading<WhoTold> | null =>
  asked.is !== "read" ? asked : "who" in asked.value ? { is: "read", value: asked.value.who } : null;

// ---- those already chosen ----

// canon:b2hfhj — There is one entity per person across every role and every source
export const askChosen = (id: string, now: () => number): Ask<Chosen> =>
  taken(
    each(look(OPS.readEntity, { entity: id }), (entity) => [
      taken(
        each(
          look(OPS.subjectsNamed, { words: entity.label, kinds: null, after: null, limit: LOOKED_THROUGH }),
          ({ items, next }) => {
            const who = mayShare(entity, items, next) ? askWho(entity, now) : null;
            return who === null ? [] : [who];
          },
        ),
        ({ given: { items, next }, each: [who] }) => ({ shared: mayShare(entity, items, next), who: who ?? null }),
      ),
    ]),
    ({ given, each: [others] }): Chosen => ({ entity: given, others: others ?? { is: "waiting" } }),
  );
/** Whether somebody else has the name of this one, or may have it where more hold its words than were looked through. */
const mayShare = (entity: Entity, found: readonly Entity[], next: string | null): boolean =>
  next !== null || alikeIn([entity, ...found.filter(({ id }) => id !== entity.id)]).some(({ id }) => id === entity.id);

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function chosenApart(
  chosen: Reading<Chosen> | undefined,
  naming: (names: WhoNames, id: string) => View = entityNamed,
): View | null {
  if (chosen === undefined || chosen.is === "waiting") return null;
  if (chosen.is !== "read") return said("screen.apart.others-unread");
  const {
    entity: { kind, identifiers, registered },
    others,
  } = chosen.value;
  if (others.is === "waiting") return null;
  if (others.is !== "read")
    return inLine(
      said("screen.apart.others-unread"),
      kindWord(kind),
      apartSaid({ identifiers, registered, who: null }, naming),
    );
  return others.value.shared
    ? inLine(kindWord(kind), apartSaid({ identifiers, registered, who: others.value.who }, naming))
    : null;
}

// ---- those whom some words may name ----

export const askPersons = <T extends PersonsNamed>(
  ask: Ask<T>,
  now: () => number,
): Ask<{ readonly given: T; readonly each: readonly Reading<Chosen>[] }> =>
  each(ask, ({ persons }) => persons.map(({ person }) => askChosen(person, now)));

/** Whether it is still on its way whether another has the name of somebody chosen. */
const isOnItsWay = (chosen: Reading<Chosen> | undefined): boolean =>
  chosen?.is === "waiting" || (chosen?.is === "read" && chosen.value.others.is === "waiting");

// canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export const personsToTick = ({
  given: { persons, truncated },
  each: chosen,
}: {
  readonly given: PersonsNamed;
  readonly each: readonly (Reading<Chosen> | undefined)[];
}): { readonly choices: readonly Choice[]; readonly more: View | null } => ({
  choices: persons.map(({ person, label }, nth) => ({
    value: person,
    words: inLine(
      label === null ? said("screen.subject.no-name") : called(label),
      isOnItsWay(chosen[nth]) ? said("screen.subject.who-waiting") : chosenApart(chosen[nth], labelSaid),
    ),
  })),
  more: truncated === true ? said("screen.apart.more-named") : null,
});
