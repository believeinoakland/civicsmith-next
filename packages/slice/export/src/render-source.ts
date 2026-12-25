// What a rendering is made of: the records read through the dimensions that own them, each item's citation, and what is
// withheld because it may be a home.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type AsJson, type Entity, entitiesListed, entityOf, type Page } from "@civicsmith/substrate-entities";
import { factsListed, type MoneyFact } from "@civicsmith/substrate-money";
import { type Line, linesListed } from "@civicsmith/substrate-organisations";
import { type PersonFact, personFactsListed } from "@civicsmith/substrate-people";
import { type Event, eventsListed } from "@civicsmith/substrate-time";
import type { ExportId, ExportStart, RenderingWithheld } from "../contract.ts";
import { must } from "./outcome.ts";

export type Json = { readonly [field: string]: JsonValue };
export type Loose = { readonly [field: string]: JsonValue | null | undefined };

/** An object of the fields the record holds: one it does not is left out, and so is an empty list. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export const held = (fields: Loose): Json =>
  Object.fromEntries(
    Object.entries(fields).filter(
      (field): field is [string, JsonValue] =>
        field[1] !== null && field[1] !== undefined && !(Array.isArray(field[1]) && field[1].length === 0),
    ),
  );

/** The lists a rendering reads, each in the order of its records' ids. */
export type Listed = {
  readonly entities: Entity;
  readonly events: Event;
  readonly lines: Line;
  readonly facts: MoneyFact;
};
export type ListName = keyof Listed;

/** The most records one page of a dimension's listing holds. */
const LISTED_AT_ONCE = 1000;

export class Source {
  readonly export: ExportId;
  readonly withheld: { readonly record: string; readonly what: RenderingWithheld }[] = [];
  /** The records the standard has no place for. */
  readonly unplaced: string[] = [];
  readonly #start: ExportStart;
  readonly #ctx: CallContext;
  readonly #known = new Map<string, Entity | null>();
  readonly #referred = new Set<string>();

  constructor(start: ExportStart, ctx: CallContext, of: ExportId) {
    this.#start = start;
    this.#ctx = ctx;
    this.export = of;
  }

  /** A page of a dimension's listing, or `null` where the dimension knows no such position. */
  page<L extends ListName>(list: L, after: string | null, limit: number): Page<Listed[L]> | null {
    const { entities, time, organisations, money } = this.#start;
    const ctx = this.#ctx;
    const read = {
      entities: () => entitiesListed(entities, ctx, after, limit),
      events: () => eventsListed(time, ctx, after, limit),
      lines: () => linesListed(organisations, ctx, after, limit),
      facts: () => factsListed(money, ctx, after, limit),
    }[list]();
    if (!read.ok && read.code === "position_malformed") return null;
    return must(read as { readonly ok: true; readonly value: Page<Listed[L]> }, `a page of ${list}`);
  }

  /** Every standing line. */
  *lines(): Generator<Line> {
    for (let after: string | null = null; ; ) {
      const page: Page<Line> | null = this.page("lines", after, LISTED_AT_ONCE);
      if (page === null) throw new TypeError("export: a position the lines answered was refused");
      yield* page.items;
      if (page.next === null) return;
      after = page.next;
    }
  }

  /** Every person fact but where the person is found: the listing holds no contact, and a locality is passed over here. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  *personFacts(): Generator<PersonFact> {
    for (let after: string | null = null; ; ) {
      const page: Page<PersonFact> = must(
        personFactsListed(this.#start.people, this.#ctx, after, LISTED_AT_ONCE),
        "a page of person facts",
      );
      for (const fact of page.items)
        if (fact.kind === "name" || fact.kind === "birth" || fact.kind === "death") yield fact;
      if (page.next === null) return;
      after = page.next;
    }
  }

  entity(id: string): Entity | null {
    const known = this.#known.get(id);
    if (known !== undefined) return known;
    const read = entityOf(this.#start.entities, this.#ctx, id);
    const entity = read.ok ? read.value : null;
    this.#known.set(id, entity);
    return entity;
  }

  withhold(record: string, what: RenderingWithheld): void {
    if (!this.withheld.some((one) => one.record === record && one.what === what)) this.withheld.push({ record, what });
  }

  /** The entity a record names, to be rendered beside it; `null` for a parcel, which is withheld, and for an id that is
   *  no entity's. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  refer(record: string, id: string | null): string | null {
    const entity = id === null ? null : this.entity(id);
    if (entity === null) return null;
    if (entity.kind === "parcel") {
      this.withhold(record, "parcel");
      return null;
    }
    this.#referred.add(entity.id);
    return entity.id;
  }

  /** What a record concerns: every id but a parcel's. */
  concerned(record: string, ids: readonly string[]): readonly string[] {
    return ids.filter((id) => this.entity(id) === null || this.refer(record, id) !== null);
  }

  /** The entities records named, in the order of their ids. */
  referred(): readonly Entity[] {
    return [...this.#referred]
      .sort()
      .map((id) => this.entity(id))
      .filter((entity) => entity !== null);
  }
}

// ---- citations ----

type Passage = { readonly document: string; readonly extent: JsonValue; readonly why?: string | undefined };

/** A passage as a citation states it, marked where the record could not tell whether it lies inside its document. */
export const passageOf = ({ document, extent, why }: Passage): Json =>
  held({ document, extent, unchecked: why ?? null });

/** What an item says of the record it comes from: its id, what it rests on, and what the standard has no field for. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
export const from = (record: string, citation: readonly Json[], more: Loose = {}): Json => ({
  civicsmith: { record, citation, ...held(more) },
});

/** An entity rests on its own entry in the registry, and its identifiers on the passages they were read from. */
export const entityCitation = (entity: Entity): readonly Json[] => [
  { registry: entity.id },
  ...entity.identifiers.flatMap(({ basis, unchecked }) =>
    basis === null ? [] : [{ passage: passageOf({ ...basis, why: unchecked?.why }) }],
  ),
];

export const identifiersOf = (entity: Entity): readonly Json[] =>
  entity.identifiers.map(({ space, value }) => ({ scheme: space, identifier: value }));

/** A testimony is cited by the id it is held under, never by the member or their words. */
const testimony = (id: string): Json => ({ testimony: id });

export const eventCitation = (event: Event): readonly Json[] =>
  event.attestations.map(({ id, by, unchecked }): Json => {
    if ("datedFact" in by)
      return held({
        attestation: id,
        datedFact: by.datedFact,
        passage: by.passage === null ? null : passageOf({ ...by.passage, why: unchecked?.why }),
      });
    return "sourceRow" in by
      ? { attestation: id, sourceRow: { system: by.sourceRow.system, key: by.sourceRow.key } }
      : testimony(id);
  });

export function lineCitation({ id, basis }: Line): readonly Json[] {
  if ("passage" in basis) return [{ passage: passageOf(basis.passage) }];
  if ("rule" in basis) return [{ rule: { profile: basis.rule.profile, entry: basis.rule.entry } }];
  if ("testimony" in basis) return [testimony(id)];
  const { system, key, identifier } = basis.sourceRow;
  return [{ sourceRow: { system, key, identifier } }];
}

export function factCitation({ source }: MoneyFact): readonly Json[] {
  if ("passage" in source) return [{ passage: passageOf(source.passage) }];
  if ("fact" in source) return [{ fact: source.fact }];
  const { table, row, binding } = source.tableRow;
  return [{ tableRow: { table, row, binding } }];
}

// ---- dates ----

/** A day, a month or a year, as a standard's date takes it. */
const DATE = /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/;
const dateOf = (value: string | undefined): string | null => (value !== undefined && DATE.test(value) ? value : null);

/** The dates a held date-time states: one, or the ends of a span. One the standards' dates cannot say (an approximate
 *  or open one) is in none of them, and stands as it is held beside the item. */
export function datesOf(when: { readonly value: string; readonly precision: string } | null): {
  readonly on: string | null;
  readonly from: string | null;
  readonly to: string | null;
} {
  if (when === null) return { on: null, from: null, to: null };
  if (when.precision !== "edtf") return { on: dateOf(when.value.slice(0, 10)), from: null, to: null };
  const [start, end, ...more] = when.value.split("/");
  if (end === undefined || more.length > 0) return { on: dateOf(when.value), from: null, to: null };
  return { on: null, from: dateOf(start), to: dateOf(end) };
}

/** The dates a validity's bounds state, a missing one being not stated. */
export function validOf({ valid }: Line["valid"]): { readonly from: string | null; readonly to: string | null } {
  const bound = (given: AsJson<typeof valid.from>): string | null => {
    const value = typeof given === "string" ? given : given?.value;
    return typeof value === "string" ? dateOf(value.slice(0, 10)) : null;
  };
  return { from: bound(valid.from), to: bound(valid.to) };
}

// ---- a format ----

/** How a format is made: the lists it reads, one after another; which of their records are of its subject; and its body,
 *  from the records of one part, with how many items it holds. */
export type Format = {
  readonly lists: readonly ListName[];
  readonly takes: (record: Listed[ListName], list: ListName) => boolean;
  readonly body: (
    source: Source,
    records: { readonly [L in ListName]: readonly Listed[L][] },
    at: { readonly now: Instant; readonly team: string | null; readonly part: number },
  ) => { readonly items: number; readonly body: Json };
};
