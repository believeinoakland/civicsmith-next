// What a rendering of people gathers for the entities of one part from the rest of the record: their names, births and
// deaths, and the organisations their offices and bodies belong to.
import type { Entity, EntityKind } from "@civicsmith/substrate-entities";
import type { Line } from "@civicsmith/substrate-organisations";
import type { PersonFact } from "@civicsmith/substrate-people";
import type { Json, Loose, Source } from "./render-source.ts";
import { lineCitation, passageOf } from "./render-source.ts";

export const ORGANISATIONS: ReadonlySet<EntityKind> = new Set(["institution", "body", "movement"]);
const PEOPLE: ReadonlySet<EntityKind> = new Set([...ORGANISATIONS, "person", "office"]);

/** Whether an entity is of a rendering's people: a person, an organisation or an office. */
export const isOfPeople = (entity: Entity): boolean => PEOPLE.has(entity.kind);

/** Whether a line only says which organisation an office or a body belongs to, which its own item states. */
export const isOfStructure = (line: Line): boolean => line.kind === "post_in" || line.kind === "part_of";

export type Gathered = {
  readonly facts: ReadonlyMap<string, readonly PersonFact[]>;
  readonly within: ReadonlyMap<string, readonly Line[]>;
};

const add = <T>(map: Map<string, T[]>, key: string, item: T): void => {
  const held = map.get(key);
  if (held === undefined) map.set(key, [item]);
  else held.push(item);
};

/** Gathers, for the entities given, every fact of each person and every line placing each office or body. The record
 *  lists both by their own ids alone, so each list is read through once for a part that needs it. */
export function gather(source: Source, entities: readonly Entity[]): Gathered {
  const facts = new Map<string, PersonFact[]>();
  const within = new Map<string, Line[]>();
  const people = new Set<string>(entities.filter((one) => one.kind === "person").map((one) => one.id));
  const placed = new Set<string>(entities.filter((one) => one.kind !== "person").map((one) => one.id));
  if (people.size > 0)
    for (const fact of source.personFacts()) if (people.has(fact.person)) add(facts, fact.person, fact);
  if (placed.size > 0)
    for (const line of source.lines())
      if (isOfStructure(line) && "entity" in line.from && placed.has(line.from.entity))
        add(within, line.from.entity, line);
  return { facts, within };
}

/** The one value all of a list state, or `null` where they state none or differ. */
export function agreed(values: readonly (string | null)[]): string | null {
  const [first, ...others] = new Set(values);
  return first === undefined || others.length > 0 ? null : first;
}

/** What each fact gathered of an entity rests on, by its own record. */
export const gatheredCitation = (facts: readonly PersonFact[], lines: readonly Line[]): readonly Json[] => [
  ...facts.map((fact): Json => ({ record: fact.id, passage: passageOf(fact.cites) })),
  ...lines.flatMap((line) => lineCitation(line).map((one): Json => ({ record: line.id, ...one }))),
];

/** A line's title, in its document's words; one holding a digit is withheld, since it may be a street address or a phone
 *  number. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
export function titleOf(source: Source, line: Line): string | null {
  if (line.title === null || !/\p{Nd}/u.test(line.title)) return line.title;
  source.withhold(line.id, "title_in_words");
  return null;
}

/** A line as an item states it beside its standard's fields. */
export const lineTold = (source: Source, line: Line): Loose => ({
  kind: line.kind,
  role: line.role,
  capacity: line.capacity,
  title: titleOf(source, line),
  valid: line.valid.valid,
});
