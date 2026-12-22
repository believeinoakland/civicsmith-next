// Time's records as a search reads them, under the call's sight: its events, the relations between them, its dated
// facts, the recurrences of bodies and the team's progressions; and which of them cite a passage.
import { type DateTime, expandRecurrence } from "@civicsmith/found-civil-time";
import { canonicalExtent, extentCovers, readExtent } from "@civicsmith/found-passages";
import {
  type CountAsk,
  type FindDeclaration,
  type FindField,
  type FindPart,
  type CitedPassage as FoundPassage,
  type Grade,
  type RecordedAt,
  type RecordedAtAnswer,
  type RecordedAtAsk,
  weakerGrade,
} from "@civicsmith/kernel-dimension";
import {
  canonicalJson,
  type Id,
  type JsonValue,
  type ObjectTypeName,
  type Outcome,
  parseObjectTypeName,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import { type CitedPassage, entityOf } from "@civicsmith/substrate-entities";
import type { DefinitionBasis, EventId, Recurrence, Stage, TimeField, TimePart, TimeRecordType } from "../contract.ts";
import { DATED_FACT_KINDS, EVENT_KINDS, EVENT_STATUSES, RELATION_KINDS, ROLES } from "./declare.ts";
import { attestationSeen, eventView, seenStanding } from "./events.ts";
import { hopGrade } from "./neighbours.ts";
import { accept, must } from "./outcome.ts";
import { countOf, type Fit, type Held, inDays, pageOf, type Records, type Searched } from "./search.ts";
import { json, text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import {
  ATTESTATION,
  CONCERN,
  DATED_FACT,
  DEFINITION,
  EVENT,
  PARTICIPANT,
  RECURRENCE,
  RELATION,
  STATED,
} from "./tables.ts";

/** Time's record types in its own order, which a position numbers. */
const TYPES: readonly TimeRecordType[] = ["event", "event_relation", "dated_fact", "recurrence", "progression"];

export const RECORD_TYPES: readonly ObjectTypeName[] = TYPES.map((name) =>
  must(parseObjectTypeName(name), `the record type ${name}`),
);

const FIELDS: readonly (FindField & { readonly name: TimeField })[] = [
  {
    name: "kind",
    holds: "closed",
    values: [...new Set<string>([...EVENT_KINDS, ...RELATION_KINDS, ...DATED_FACT_KINDS])],
    sortable: true,
  },
  { name: "status", holds: "closed", values: EVENT_STATUSES, sortable: true },
  { name: "role", holds: "closed", values: ROLES, sortable: false },
  { name: "when", holds: "date", sortable: true },
  { name: "grade", holds: "grade", sortable: true },
  { name: "by", holds: "id", sortable: true },
  { name: "recorded", holds: "date", sortable: true },
];

/** How many rows a look takes from storage at a time. */
const BATCH = 200;
/** A position in time's own order: a type's place in it, and a record's id. */
const POSITION = /^[0-4]:.+$/;

const UNDATED: Searched["on"] = () => "undetermined";
const part = (name: TimePart, value: FindPart["value"]): FindPart => ({ part: name, value });
const uncheckedPart = (row: Row): readonly FindPart[] =>
  Number(row.unchecked ?? 0) === 1 ? [part("unchecked", true)] : [];
const cited = (passage: CitedPassage): FoundPassage => ({
  document: passage.document as Id<string>,
  extent: passage.extent as unknown as JsonValue,
});
const documentsOf = (cites: readonly FoundPassage[]): readonly Id<string>[] => [
  ...new Set(cites.map((cite) => cite.document)),
];

/** A record's fields as a look judges them and as it shows them: one part for each word, a letter, a date's value. */
function shownFields(fields: Readonly<Partial<Record<TimeField, Held>>>): readonly FindPart[] {
  return Object.entries(fields).flatMap(([name, held]) => {
    const field = name as TimeField;
    if ("words" in held) return held.words.map((word) => part(field, word));
    if ("letter" in held) return [part(field, held.letter)];
    return [part(field, held.date === null || typeof held.date === "string" ? held.date : held.date.value)];
  });
}

const dateParts = (when: DateTime | null): readonly FindPart[] =>
  when === null ? [] : [part("precision", when.precision), part("zone", when.zone)];

/** One call's look over time's records: the call's context, and what it has read once. */
class Look {
  readonly #state: TimeState;
  readonly #ctx: CallContext;
  readonly #labels = new Map<string, string | null>();
  readonly #zone: string;

  constructor(state: TimeState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
    this.#zone = state.zone() ?? "UTC";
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

  /** The records of every type asked that may match, in time's order after the position. A type that concerns no
   *  entity, or rests on no document, is passed over where one is asked for. */
  // canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
  readonly records: Records = (ask, after) => this.#records(ask, after);

  *#records(ask: CountAsk, after: string | null): Iterable<Searched> {
    const start = after === null ? 0 : Number(after[0]);
    const key = after === null ? null : after.slice(2);
    const entities = ask.entities === null ? null : JSON.stringify(ask.entities);
    const documents = ask.documents === null ? null : JSON.stringify(ask.documents);
    for (const [order, type] of TYPES.entries()) {
      if (order < start || (ask.types !== null && !ask.types.some((asked) => asked === type))) continue;
      const from = order === start ? key : null;
      if (type === "event") yield* this.#events(from, entities, documents);
      else if (type === "event_relation") yield* this.#relations(from, entities, documents);
      else if (type === "dated_fact" && entities === null) yield* this.#facts(from, documents);
      else if (type === "recurrence") yield* this.#recurrences(from, entities, documents);
      else if (type === "progression" && entities === null) yield* this.#progressions(from, documents);
    }
  }

  #searched(
    type: TimeRecordType,
    id: string,
    made: {
      readonly key?: string;
      readonly fields: Readonly<Partial<Record<TimeField, Held>>>;
      readonly shown: readonly FindPart[];
      readonly texts: readonly string[];
      readonly concerns: readonly string[];
      readonly cites: readonly FoundPassage[];
      readonly grounds: Pick<Searched["item"]["grounds"], "grade" | "ends">;
      readonly on: Searched["on"];
    },
  ): Searched {
    const order = TYPES.indexOf(type);
    return {
      position: `${order}:${made.key ?? id}`,
      item: {
        record: id as Id<string>,
        type: RECORD_TYPES[order] as ObjectTypeName,
        shown: [...shownFields(made.fields), ...made.shown],
        concerns: [...new Set(made.concerns)] as Id<string>[],
        cites: made.cites,
        grounds: { basis: { cites: documentsOf(made.cites) }, ...made.grounds },
        valid: null,
      },
      texts: made.texts,
      fields: made.fields,
      on: made.on,
    };
  }

  /** The standing events the call may see, each as `readEvent` answers it: resting on the attestations the call may
   *  see, and telling of no other, so that who held it and when are the first of those attestations'. */
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  *#events(after: string | null, entities: string | null, documents: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT e.id AS key FROM ${EVENT} e WHERE e.absorbed_into IS NULL AND e.id > ${from} AND (${entities} IS NULL OR EXISTS (SELECT 1 FROM ${STATED} s WHERE s.event = e.id AND s.part = 'place' AND json_extract(s.value, '$.entity') IN (SELECT value FROM json_each(${entities}))) OR EXISTS (SELECT 1 FROM ${PARTICIPANT} p WHERE p.event = e.id AND p.entity IN (SELECT value FROM json_each(${entities}))) OR EXISTS (SELECT 1 FROM ${CONCERN} c WHERE c.event = e.id AND c.target IN (SELECT value FROM json_each(${entities})))) AND (${documents} IS NULL OR EXISTS (SELECT 1 FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = e.id AND (f.document IN (SELECT value FROM json_each(${documents})) OR json_extract(a.passage, '$.document') IN (SELECT value FROM json_each(${documents}))))) ORDER BY e.id LIMIT ${BATCH}`;
    for (const { key } of this.#rows(after, statement)) {
      const event = eventView(this.#state, this.#ctx, text(key) as EventId, true);
      if (typeof event === "string") continue;
      const attestations = this.#attestations(event.id);
      const [first] = attestations;
      if (first === undefined) continue;
      const governing = event.attestations.find((one) => one.governs)?.grade ?? null;
      const { where } = event;
      const place = where !== null && "entity" in where ? [where.entity] : [];
      const participants = event.participants.map((one) => one.entity);
      const named = [...new Set(this.#labelsOf(participants))];
      const concerned = [...new Set(this.#labelsOf([...place, ...event.concerns]))];
      const stated = where !== null && "stated" in where ? [where.stated] : [];
      const bases = attestations.flatMap((one) => (one.basis === null ? [] : [text(one.basis)]));
      yield this.#searched("event", event.id, {
        fields: {
          kind: { words: [event.kind] },
          status: event.status === null ? { letter: null } : { words: [event.status] },
          role: { words: [...new Set(event.participants.map((one) => one.role))] },
          when: { date: event.when as DateTime | null },
          grade: { letter: governing?.letter ?? null },
          by: { words: [text(first.author)] },
          recorded: { date: text(first.made_at) },
        },
        shown: [
          ...dateParts(event.when as DateTime | null),
          ...stated.map((words) => part("place", words)),
          ...named.map((label) => part("participant", label)),
          ...concerned.map((label) => part("concern", label)),
          ...bases.map((basis) => part("basis", basis)),
          ...(event.attestations.some((one) => one.unchecked) ? [part("unchecked", true)] : []),
        ],
        texts: [...stated, ...named, ...concerned, ...bases],
        concerns: [...place, ...participants, ...event.concerns],
        cites: attestations.flatMap((one) => this.#passagesOf(one)),
        grounds: { grade: governing ?? { scale: "capture", letter: null } },
        on: (from, to) => inDays(event.when as DateTime | null, from, to, this.#zone),
      });
    }
  }

  /** An event's attestations the call may see, in the order held, each with its dated fact's document and passage. */
  #attestations(event: string): readonly Row[] {
    return this.#state
      .rows(
        sql`SELECT a.*, f.document AS fact_document, f.passage AS fact_passage FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE a.event = ${event} ORDER BY a.seq`,
      )
      .filter((row) => attestationSeen(this.#state, this.#ctx, row));
  }

  /** The passages an attestation cites: its dated fact's own, and the one stating the happening. */
  #passagesOf(row: Row): readonly FoundPassage[] {
    return [row.fact_passage, row.passage].flatMap((held) =>
      held === null || held === undefined ? [] : [cited(json<CitedPassage>(held))],
    );
  }

  /** The grade of an event's governing attestation as a relation shows it beside an end, undetermined where none the
   *  call may see governs; or `null` where the call may not see the event. */
  #endGrade(event: string): Grade | null {
    const id = seenStanding(this.#state, this.#ctx, event);
    const view = id === null ? null : eventView(this.#state, this.#ctx, id, true);
    if (view === null || typeof view === "string") return null;
    return hopGrade(view.attestations.find((one) => one.governs)?.grade ?? { scale: "capture", letter: null });
  }

  /** The standing relations whose attestation and both events the call may see. */
  // canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
  *#relations(after: string | null, events: string | null, documents: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT r.id AS key, r.kind, r.from_event, r.to_event, r.author AS held_by, r.made_at AS held_at, a.form, a.grade, a.basis, a.passage, a.unchecked, f.document AS fact_document, f.passage AS fact_passage FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.withdrawn_at IS NULL AND r.id > ${from} AND (${events} IS NULL OR r.from_event IN (SELECT value FROM json_each(${events})) OR r.to_event IN (SELECT value FROM json_each(${events}))) AND (${documents} IS NULL OR f.document IN (SELECT value FROM json_each(${documents})) OR json_extract(a.passage, '$.document') IN (SELECT value FROM json_each(${documents}))) ORDER BY r.id LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      if (!attestationSeen(this.#state, this.#ctx, row)) continue;
      const from = this.#endGrade(text(row.from_event));
      const to = this.#endGrade(text(row.to_event));
      if (from === null || to === null) continue;
      const assertion = hopGrade(json<Grade>(row.grade));
      const basis = row.basis === null ? [] : [text(row.basis)];
      yield this.#searched("event_relation", text(row.key), {
        fields: {
          kind: { words: [text(row.kind)] },
          grade: { letter: assertion.letter },
          by: { words: [text(row.held_by)] },
          recorded: { date: text(row.held_at) },
        },
        shown: [
          part("from", text(row.from_event)),
          part("to", text(row.to_event)),
          ...basis.map((words) => part("basis", words)),
          ...uncheckedPart(row),
        ],
        texts: basis,
        concerns: [text(row.from_event), text(row.to_event)],
        cites: this.#passagesOf(row),
        grounds: { grade: assertion, ends: { from, to, weaker: weakerGrade(from, to) } },
        on: UNDATED,
      });
    }
  }

  /** The dated facts of the documents the call may see. */
  *#facts(after: string | null, documents: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT *, id AS key FROM ${DATED_FACT} WHERE id > ${from} AND (${documents} IS NULL OR document IN (SELECT value FROM json_each(${documents}))) ORDER BY id LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      if (!this.#state.sees(this.#ctx, text(row.document))) continue;
      const when = {
        value: text(row.value),
        precision: text(row.precision) as DateTime["precision"],
        zone: text(row.zone),
      };
      const grade = json<Grade>(row.grade);
      yield this.#searched("dated_fact", text(row.id), {
        fields: {
          kind: { words: [text(row.kind)] },
          when: { date: when },
          grade: { letter: grade.letter },
          by: { words: [text(row.author)] },
          recorded: { date: text(row.made_at) },
        },
        shown: [...dateParts(when), ...uncheckedPart(row)],
        texts: [],
        concerns: [],
        cites: [cited(json<CitedPassage>(row.passage))],
        grounds: { grade },
        on: (from, to) => inDays(when, from, to, this.#zone),
      });
    }
  }

  /** The standing recurrences the call may see: from a profile, or observed in a document it sees. */
  *#recurrences(after: string | null, entities: string | null, documents: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT *, id AS key FROM ${RECURRENCE} WHERE withdrawn_at IS NULL AND id > ${from} AND (${entities} IS NULL OR body IN (SELECT value FROM json_each(${entities}))) AND (${documents} IS NULL OR json_extract(origin, '$.observed.document') IN (SELECT value FROM json_each(${documents}))) ORDER BY id LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      const origin = json<Recurrence["from"]>(row.origin);
      if ("observed" in origin && !this.#state.sees(this.#ctx, origin.observed.document)) continue;
      const body = this.#labelsOf([text(row.body)]);
      yield this.#searched("recurrence", text(row.id), {
        fields: { by: { words: [text(row.author)] }, recorded: { date: text(row.made_at) } },
        shown: [
          ...body.map((label) => part("body", label)),
          part("rule", text(row.rule)),
          part("start", text(row.start)),
          part("zone", text(row.zone)),
          ...uncheckedPart(row),
        ],
        texts: body,
        concerns: [text(row.body)],
        cites: "observed" in origin ? [cited(origin.observed)] : [],
        grounds: { grade: { scale: "capture", letter: null } },
        on: (from, to) => recursIn(row, from, to),
      });
    }
  }

  /** The progressions in their current version, save one whose basis cites a document the call may not see. */
  *#progressions(after: string | null, documents: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT d.*, d.progression AS key FROM ${DEFINITION} d WHERE d.version = (SELECT max(o.version) FROM ${DEFINITION} o WHERE o.progression = d.progression) AND d.progression > ${from} AND (${documents} IS NULL OR json_extract(d.basis, '$.cites.document') IN (SELECT value FROM json_each(${documents}))) ORDER BY d.progression LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      const { passage, unchecked } = basisPassage(row);
      if (passage !== null && !this.#state.sees(this.#ctx, passage.document)) continue;
      const names = json<readonly Stage[]>(row.stages).map((stage) => stage.name);
      yield this.#searched("progression", progressionRecord(row), {
        key: text(row.key),
        fields: { by: { words: [text(row.author)] }, recorded: { date: text(row.made_at) } },
        shown: [
          part("name", text(row.name)),
          ...names.map((name) => part("stage", name)),
          ...(unchecked ? [part("unchecked", true)] : []),
        ],
        texts: [text(row.name), ...names],
        concerns: [],
        cites: passage === null ? [] : [cited(passage)],
        grounds: { grade: null },
        on: UNDATED,
      });
    }
  }

  /** Every citation of a document that a record of time makes and the call may see: the record, its type, the passage
   *  and who recorded it. */
  *citations(document: string): Iterable<Citation> {
    const seen = this.#state.sees(this.#ctx, document);
    if (!seen) return;
    for (const row of this.#state.rows(
      sql`SELECT id, passage, author FROM ${DATED_FACT} WHERE document = ${document} ORDER BY id`,
    ))
      yield { type: "dated_fact", record: text(row.id), passage: json(row.passage), by: text(row.author) };
    for (const row of this.#state.rows(
      sql`SELECT a.form, a.passage, a.author, a.event, r.id AS relation, r.from_event, r.to_event, f.document AS fact_document, f.passage AS fact_passage FROM ${ATTESTATION} a LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${RELATION} r ON r.attestation = a.id AND r.withdrawn_at IS NULL WHERE f.document = ${document} OR json_extract(a.passage, '$.document') = ${document} ORDER BY a.seq`,
    )) {
      if (!attestationSeen(this.#state, this.#ctx, row)) continue;
      const passages = this.#passagesOf(row).filter((one) => one.document === document);
      const relates =
        row.relation !== null && [row.from_event, row.to_event].every((end) => this.#endGrade(text(end)) !== null);
      for (const passage of passages) {
        const by = text(row.author);
        if (row.event !== null) yield { type: "event", record: text(row.event), passage, by };
        else if (relates) yield { type: "event_relation", record: text(row.relation), passage, by };
      }
    }
    for (const row of this.#state.rows(
      sql`SELECT id, origin, author FROM ${RECURRENCE} WHERE withdrawn_at IS NULL AND json_extract(origin, '$.observed.document') = ${document} ORDER BY seq`,
    )) {
      const origin = json<Recurrence["from"]>(row.origin);
      if ("observed" in origin)
        yield { type: "recurrence", record: text(row.id), passage: cited(origin.observed), by: text(row.author) };
    }
    for (const row of this.#state.rows(
      sql`SELECT d.progression, d.basis, d.author FROM ${DEFINITION} d WHERE d.version = (SELECT max(o.version) FROM ${DEFINITION} o WHERE o.progression = d.progression) AND json_extract(d.basis, '$.cites.document') = ${document} ORDER BY d.progression`,
    )) {
      const { passage } = basisPassage(row);
      if (passage !== null)
        yield {
          type: "progression",
          record: progressionRecord({ key: row.progression }),
          passage: cited(passage),
          by: text(row.author),
        };
    }
  }
}

type Citation = {
  readonly type: TimeRecordType;
  readonly record: string;
  readonly passage: FoundPassage;
  readonly by: string;
};

/** A progression's id as a record: its key, set apart from the ids time makes, which a member's key could equal. */
const progressionRecord = (row: { readonly key?: unknown }): string => `progression:${text(row.key)}`;

/** The passage a definition's basis cites, or `null` for none or a norm, and whether it went unchecked. */
function basisPassage(row: Row): { readonly passage: CitedPassage | null; readonly unchecked: boolean } {
  const basis = json<DefinitionBasis>(row.basis);
  if (!("statement" in basis) || !("document" in basis.cites)) return { passage: null, unchecked: false };
  return { passage: basis.cites, unchecked: basis.unchecked === true };
}

/** Whether a recurrence's rule gives an instance in the days, read in its own zone: none before it starts, and
 *  undetermined where the expansion stopped at its bound with none found. */
function recursIn(row: Row, from: string, to: string): Fit {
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
  if (expansion.instances.length > 0) return "yes";
  return expansion.truncated ? "undetermined" : "no";
}

/** The records that cite one of the passages asked, or a part of one, each once at a passage. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
function recordedAt(state: TimeState, ctx: CallContext, ask: RecordedAtAsk): Outcome<RecordedAtAnswer, never> {
  const items: RecordedAt[] = [];
  const held = new Set<string>();
  for (const { type, record, passage, by } of new Look(state, ctx).citations(ask.document)) {
    const read = readExtent(passage.extent);
    if (!read.ok || !ask.extents.some((extent) => extentCovers(extent, read.extent))) continue;
    const at = canonicalJson([record, canonicalExtent(read.extent)]);
    if (held.has(at)) continue;
    if (items.length === ask.limit) return accept({ items, bounded: true });
    held.add(at);
    items.push({
      record: record as Id<string>,
      type: RECORD_TYPES[TYPES.indexOf(type)] as ObjectTypeName,
      extent: passage.extent,
      recordedBy: by as Actor,
    });
  }
  return accept({ items, bounded: false });
}

/** What time declares of itself to a search. Each read marks time as serving, which closes its slots. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function searchOf(state: TimeState): FindDeclaration {
  const zone = () => state.serve().zone() ?? "UTC";
  return {
    fields: FIELDS,
    find: (ctx, ask) => pageOf(new Look(state, ctx).records, POSITION, zone(), ask),
    count: (ctx, ask) => countOf(new Look(state, ctx).records, zone(), ask),
    recordedAt: (ctx, ask) => recordedAt(state.serve(), ctx, ask),
  };
}
