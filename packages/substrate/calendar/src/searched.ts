// Calendar's records as a search reads them, under the call's sight: the recurrences of bodies and the team's
// progressions; and which of them cite a passage.
import { expandRecurrence } from "@civicsmith/found-civil-time";
import { bearsOn, dateHeld, keysHeld, type PagePlace, type Stands } from "@civicsmith/found-query";
import {
  type CountAsk,
  type FindDeclaration,
  type FindField,
  type FindItem,
  type FindPart,
  type FindRecord,
  type CitedPassage as FoundPassage,
  type RecordedAt,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import {
  type Id,
  type Instant,
  type JsonValue,
  type ObjectTypeName,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import { type CitedPassage, entityOf, type UncheckedBound } from "@civicsmith/substrate-entities";
import type {
  CalendarField,
  CalendarPart,
  CalendarRecordType,
  DefinitionBasis,
  Recurrence,
  Stage,
} from "../contract.ts";
import { zoneGoverned } from "./local-facts.ts";
import { accept, must } from "./outcome.ts";
import { recurrenceSeen } from "./recurrences.ts";
import { basisRemoved } from "./removed.ts";
import { boundIn, json, text, uncheckedParts } from "./shapes.ts";
import type { CalendarState } from "./state.ts";
import { DEFINITION, RECURRENCE } from "./tables.ts";

/** Calendar's record types in its own order, which a position numbers. */
const TYPES: readonly CalendarRecordType[] = ["recurrence", "progression"];

export const RECORD_TYPES: readonly ObjectTypeName[] = TYPES.map((name) =>
  must(parseObjectTypeName(name), `the record type ${name}`),
);

const FIELDS: readonly (FindField & { readonly name: CalendarField })[] = [
  { name: "by", holds: "id", sortable: true },
  { name: "recorded", holds: "date", sortable: true },
];

/** How many rows a look takes from storage at a time. */
const BATCH = 200;
/** The most records one look reads. */
// canon:13fwm1 — The tally is bounded and publishes its bound
const LOOK_MAX = 2000;
/** A position in the one order: a type's place in it, and a record's key. */
const POSITION = /^[01]:.+$/;

const UNDATED = (): Stands => "undetermined";
const part = (name: CalendarPart, value: FindPart["value"]): FindPart => ({ part: name, value });
const cited = (passage: CitedPassage): FoundPassage => ({
  document: passage.document as Id<string>,
  extent: passage.extent as unknown as JsonValue,
});
/** A record's citation of a passage, with who recorded it. */
const recorded = (type: CalendarRecordType, record: string, passage: FoundPassage, by: string): RecordedAt => ({
  record: record as Id<string>,
  type: RECORD_TYPES[TYPES.indexOf(type)] as ObjectTypeName,
  extent: passage.extent as unknown as JsonValue,
  recordedBy: by as Actor,
});

/** One call's look over calendar's records: the call's context, and what it has read once. */
class Look {
  readonly #state: CalendarState;
  readonly #ctx: CallContext;
  readonly #labels = new Map<string, string | null>();

  constructor(state: CalendarState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  /** Whether a passage of a row was read in the file that its document has now. */
  #stands(passage: CitedPassage, row: Row): boolean {
    return this.#state.stands(passage, text(row.made_at) as Instant);
  }

  /** The label of an entity, or `null` for an id that names none. */
  #label(id: string): string | null {
    let label = this.#labels.get(id);
    if (label === undefined) {
      const found = entityOf(this.#state.entities, this.#ctx, id);
      label = found.ok ? found.value.label : null;
      this.#labels.set(id, label);
    }
    return label;
  }

  #labelsOf(ids: readonly string[]): readonly string[] {
    return ids.flatMap((id) => this.#label(id) ?? []);
  }

  /** The rows a statement answers batch by batch, each batch after the last row's key. */
  *#rows(after: string | null, statement: (after: string) => Statement): Iterable<Row> {
    let from = after ?? "";
    for (;;) {
      const rows = this.#state.rows(statement(from));
      yield* rows;
      const last = rows[rows.length - 1];
      if (rows.length < BATCH || last === undefined) return;
      from = text(last.key);
    }
  }

  /** The records of every type asked that may match, in calendar's order after the position. A type that concerns no
   *  entity, or rests on no document, is passed over where one is asked for. */
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  // canon:m3nb22 — A count is a disclosure
  *records(ask: CountAsk, after: PagePlace | null): Iterable<FindRecord> {
    // Rows are chosen by links the call may not see, so one that bears on the ask by none it sees is no part of the
    // look.
    for (const record of this.#records(ask, after?.at ?? null)) if (bearsOn(record, ask)) yield record;
  }

  *#records(ask: CountAsk, after: string | null): Iterable<FindRecord> {
    const start = after === null ? 0 : Number(after[0]);
    const key = after === null ? null : after.slice(2);
    const entities = ask.entities === null ? null : JSON.stringify(ask.entities);
    const documents = ask.documents === null ? null : JSON.stringify(ask.documents);
    for (const [order, type] of TYPES.entries()) {
      if (order < start || (ask.types !== null && !ask.types.some((asked) => asked === type))) continue;
      const from = order === start ? key : null;
      if (type === "recurrence") yield* this.#recurrences(from, entities, documents);
      else if (entities === null) yield* this.#progressions(from, documents);
    }
  }

  #searched(
    type: CalendarRecordType,
    id: string,
    key: string,
    made: {
      readonly by: string;
      readonly at: string;
      readonly shown: readonly FindPart[];
      readonly texts: readonly string[];
      readonly concerns: readonly Id<string>[];
      readonly cites: readonly FoundPassage[];
      readonly grade: FindItem["grounds"]["grade"];
      readonly on: (from: string, to: string) => Stands;
    },
  ): FindRecord {
    const order = TYPES.indexOf(type);
    const recordType = RECORD_TYPES[order] as ObjectTypeName;
    const { by, at, concerns, cites } = made;
    // The place holds the type and the id, so records equal in another order are put as this one puts them.
    const place = `${order}:${key}`;
    return {
      place: { at: place, id: place },
      type: recordType,
      concerns: () => concerns,
      cites: () => cites,
      texts: () => made.texts,
      field: (name) => (name === "by" ? keysHeld(by) : name === "recorded" ? dateHeld(at) : null),
      during: (on) => made.on(on.from, on.to),
      item: () => ({
        record: id as Id<string>,
        type: recordType,
        shown: [part("by", by), part("recorded", at), ...made.shown],
        concerns,
        cites,
        grounds: { basis: { cites: cites.map((cite) => cite.document) }, grade: made.grade },
        valid: null,
      }),
    };
  }

  /** The standing recurrences the call may see: from a profile, or observed in a document it sees. */
  *#recurrences(after: string | null, entities: string | null, documents: string | null): Iterable<FindRecord> {
    const statement = (from: string) =>
      sql`SELECT *, id AS key FROM ${RECURRENCE} WHERE withdrawn_at IS NULL AND id > ${from} AND (${entities} IS NULL OR body IN (SELECT value FROM json_each(${entities}))) AND (${documents} IS NULL OR json_extract(origin, '$.observed.document') IN (SELECT value FROM json_each(${documents}))) ORDER BY id LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      const origin = json<Recurrence["from"]>(row.origin);
      if (!recurrenceSeen(this.#state, this.#ctx, { from: origin, at: text(row.made_at) as Instant })) continue;
      const body = this.#labelsOf([text(row.body)]);
      yield this.#searched("recurrence", text(row.id), text(row.id), {
        by: text(row.author),
        at: text(row.made_at),
        shown: [
          ...body.map((label) => part("body", label)),
          part("rule", text(row.rule)),
          part("start", text(row.start)),
          part("zone", text(row.zone)),
          ...uncheckedParts(boundIn(row)),
        ],
        texts: body,
        concerns: [text(row.body) as Id<string>],
        cites: "observed" in origin ? [cited(origin.observed)] : [],
        grade: { scale: "capture", letter: null },
        on: (from, to) => recursIn(row, from, to),
      });
    }
  }

  /** The progressions in their current version, save one whose basis cites a document the call may not see, or cited one
   *  that was expunged. One whose basis was read in a file that its document has no more is found by what is left of it,
   *  to whoever may see that document, and is told of where the progression itself is read. */
  // canon:tnxf4b — The removal of cited material is never silent
  *#progressions(after: string | null, documents: string | null): Iterable<FindRecord> {
    const statement = (from: string) =>
      sql`SELECT d.*, d.progression AS key FROM ${DEFINITION} d WHERE d.version = (SELECT max(o.version) FROM ${DEFINITION} o WHERE o.progression = d.progression) AND d.progression > ${from} AND (${documents} IS NULL OR json_extract(d.basis, '$.cites.document') IN (SELECT value FROM json_each(${documents}))) ORDER BY d.progression LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      const basis = basisPassage(row);
      const isGone =
        "withheld" in json<DefinitionBasis>(row.basis) || (basis.passage !== null && !this.#stands(basis.passage, row));
      // Of a document that is gone it is the same whether a hold keeps the row or not: none is found by it.
      if (isGone && !basisRemoved(this.#state, this.#ctx, row).some(({ went }) => went === "passage")) continue;
      const { passage, unchecked } = isGone ? { passage: null, unchecked: null } : basis;
      if (passage !== null && !this.#state.sees(this.#ctx, passage.document)) continue;
      const names = json<readonly Stage[]>(row.stages).map((stage) => stage.name);
      yield this.#searched("progression", progressionRecord(row), text(row.key), {
        by: text(row.author),
        at: text(row.made_at),
        shown: [
          part("name", text(row.name)),
          ...names.map((name) => part("stage", name)),
          ...uncheckedParts(unchecked),
        ],
        texts: [text(row.name), ...names],
        concerns: [],
        cites: passage === null ? [] : [cited(passage)],
        grade: null,
        on: UNDATED,
      });
    }
  }

  /** Every citation of a document that a record of calendar makes and the call may see: the record, its type, the
   *  passage and who recorded it. */
  *citations(document: string): Iterable<RecordedAt> {
    if (!this.#state.sees(this.#ctx, document)) return;
    for (const row of this.#state.rows(
      sql`SELECT id, origin, author, made_at FROM ${RECURRENCE} WHERE withdrawn_at IS NULL AND json_extract(origin, '$.observed.document') = ${document} ORDER BY seq`,
    )) {
      const origin = json<Recurrence["from"]>(row.origin);
      if ("observed" in origin && this.#stands(origin.observed, row))
        yield recorded("recurrence", text(row.id), cited(origin.observed), text(row.author));
    }
    for (const row of this.#state.rows(
      sql`SELECT d.progression, d.basis, d.author, d.made_at FROM ${DEFINITION} d WHERE d.version = (SELECT max(o.version) FROM ${DEFINITION} o WHERE o.progression = d.progression) AND json_extract(d.basis, '$.cites.document') = ${document} ORDER BY d.progression`,
    )) {
      const { passage } = basisPassage(row);
      if (passage !== null && this.#stands(passage, row))
        yield recorded("progression", progressionRecord({ key: row.progression }), cited(passage), text(row.author));
    }
  }
}

/** A progression's id as a record: its key, set apart from the ids Civicsmith makes, which a member's key could equal. */
const progressionRecord = (row: { readonly key?: unknown }): string => `progression:${text(row.key)}`;

/** The passage a definition's basis cites, or `null` for none or a norm, and the bound it went unchecked at. */
function basisPassage(row: Row): { readonly passage: CitedPassage | null; readonly unchecked: UncheckedBound | null } {
  const basis = json<DefinitionBasis>(row.basis);
  if (!("statement" in basis) || !("document" in basis.cites)) return { passage: null, unchecked: null };
  return { passage: basis.cites, unchecked: basis.unchecked ?? null };
}

/** Whether a recurrence's rule gives an instance in the days, read in its own zone: none before it starts, and
 *  undetermined where the expansion stopped at its bound with none found. */
function recursIn(row: Row, from: string, to: string): Stands {
  const zone = text(row.zone);
  const start = text(row.start);
  const expansion = expandRecurrence({
    rrule: text(row.rule),
    dtstart: { value: start, precision: start.length > 10 ? "minute" : "day", zone },
    zone,
    from: { value: from, precision: "day", zone },
    to: { value: to, precision: "day", zone },
  });
  if ("refused" in expansion || "undetermined" in expansion) return "undetermined";
  return expansion.instances.length > 0 ? true : expansion.truncated && "undetermined";
}

/** What calendar declares of itself to a search. Each read marks calendar as serving, which closes its slots. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function searchOf(state: CalendarState): FindDeclaration {
  return {
    ...searchOver(
      FIELDS,
      () => ({ zone: zoneGoverned(state.serve()) ?? "UTC", most: LOOK_MAX, places: POSITION }),
      (ctx, ask) => (after) => new Look(state, ctx).records(ask, after),
    ),
    recordedAt: (ctx, ask) =>
      accept(recordedWithin(new Look(state.serve(), ctx).citations(ask.document), ask, Number.POSITIVE_INFINITY)),
  };
}
