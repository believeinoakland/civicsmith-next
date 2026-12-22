// Ties' records as a search reads them, under the call's sight: the connections it holds, its themes, and what is
// placed or proposed in one; and which of them cite a passage.
import { canonicalExtent, extentCovers, readExtent } from "@civicsmith/found-passages";
import type {
  CountAsk,
  FindDeclaration,
  FindField,
  FindPart,
  CitedPassage as FoundPassage,
  RecordedAt,
  RecordedAtAnswer,
  RecordedAtAsk,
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
import type { TiesField, TiesPart, TiesRecordType } from "../contract.ts";
import { connectionOf, KINDS, seen, testimony } from "./connections.ts";
import { citesOf } from "./neighbours.ts";
import { accept, must } from "./outcome.ts";
import { countOf, type Held, pageOf, type Records, type Searched } from "./search.ts";
import { type TiesState, text } from "./state.ts";
import { CONNECTION, PLACEMENT, THEME } from "./tables.ts";

/** Ties' record types in its own order, which a position numbers. */
const TYPES: readonly TiesRecordType[] = ["connection", "theme", "theme_placement", "theme_proposal"];

export const RECORD_TYPES: readonly ObjectTypeName[] = TYPES.map((name) =>
  must(parseObjectTypeName(name), `the record type ${name}`),
);

/** The kinds a held connection is of: every one but a link the source made and a placement in a theme. */
const HELD_KINDS: readonly string[] = KINDS.map(({ kind }) => kind).filter(
  (kind) => kind !== "source_link" && !kind.startsWith("theme_"),
);

const FIELDS: readonly (FindField & { readonly name: TiesField })[] = [
  { name: "kind", holds: "closed", values: HELD_KINDS, sortable: true },
  { name: "nature", holds: "closed", values: ["referential", "temporal"], sortable: true },
  { name: "grade", holds: "grade", sortable: true },
  { name: "asserted_by", holds: "closed", values: ["system", "member"], sortable: true },
  { name: "end", holds: "id", sortable: false },
  { name: "through", holds: "id", sortable: true },
  { name: "theme", holds: "id", sortable: true },
  { name: "by", holds: "id", sortable: true },
  { name: "recorded", holds: "date", sortable: true },
];

/** How many rows a look takes from storage at a time. */
const BATCH = 200;
/** A position in ties' own order: a type's place in it, and a record's id. */
const POSITION = /^[0-3]:.+$/;

/** Ties dates nothing in the world, so whether a record holds in some days is never settled. */
const UNDATED: Searched["on"] = () => "undetermined";
const part = (name: TiesPart, value: FindPart["value"]): FindPart => ({ part: name, value });
const cited = (passage: CitedPassage): FoundPassage => ({
  document: passage.document as Id<string>,
  extent: passage.extent as unknown as JsonValue,
});

/** A record's fields as it shows them: one part for each word, a letter, a date. An end is shown as `from` or `to`. */
function shownFields(fields: Readonly<Partial<Record<TiesField, Held>>>): readonly FindPart[] {
  return Object.entries(fields).flatMap(([name, held]) => {
    if (name === "end") return [];
    if ("words" in held) return held.words.map((word) => part(name as TiesField, word));
    return [part(name as TiesField, "letter" in held ? held.letter : (held.date as string))];
  });
}

/** One call's look over ties' records: the call's context, and what it has read once. */
class Look {
  readonly #state: TiesState;
  readonly #ctx: CallContext;
  readonly #seen = new Map<string, boolean>();
  readonly #labels = new Map<string, string | null>();

  constructor(state: TiesState, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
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

  /** The records of every type asked that may match, in ties' order after the position. A type that concerns no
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
      if (type === "connection") yield* this.#connections(from, entities, documents);
      else if (entities !== null) continue;
      else if (type !== "theme") yield* this.#placements(type, from, documents);
      else if (documents === null) yield* this.#themes(from);
    }
  }

  #searched(
    type: TiesRecordType,
    id: string,
    made: {
      readonly fields: Readonly<Partial<Record<TiesField, Held>>>;
      readonly shown: readonly FindPart[];
      readonly texts: readonly string[];
      readonly concerns: readonly string[];
      readonly cites: readonly CitedPassage[];
      readonly grounds: Searched["item"]["grounds"];
      readonly unchecked: boolean;
    },
  ): Searched {
    const order = TYPES.indexOf(type);
    return {
      position: `${order}:${id}`,
      item: {
        record: id as Id<string>,
        type: RECORD_TYPES[order] as ObjectTypeName,
        shown: [...shownFields(made.fields), ...made.shown, ...(made.unchecked ? [part("unchecked", true)] : [])],
        concerns: [...new Set(made.concerns)] as Id<string>[],
        cites: made.cites.map(cited),
        grounds: made.grounds,
        valid: null,
      },
      texts: made.texts,
      fields: made.fields,
      on: UNDATED,
    };
  }

  /** The standing connections the call may see: both ends and every passage each cites. */
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  // canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
  *#connections(after: string | null, entities: string | null, documents: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT *, id AS key FROM ${CONNECTION} WHERE withdrawn_at IS NULL AND id > ${from} AND (${entities} IS NULL OR from_id IN (SELECT value FROM json_each(${entities})) OR to_id IN (SELECT value FROM json_each(${entities})) OR through IN (SELECT value FROM json_each(${entities}))) AND (${documents} IS NULL OR EXISTS (SELECT 1 FROM json_each(cites) c WHERE json_extract(c.value, '$.document') IN (SELECT value FROM json_each(${documents})))) ORDER BY id LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      const connection = connectionOf(this.#state, row);
      if (!seen(this.#state, this.#ctx, connection, this.#seen)) continue;
      const { from, to, through, assertedBy, grade, ends, basis, judgment } = connection;
      const labelled = [...new Set([from, to, ...(through === null ? [] : [through])] as string[])].flatMap((id) => {
        const label = this.#label(id);
        return label === null ? [] : [{ id, label }];
      });
      const labels = labelled.map((one) => one.label);
      yield this.#searched("connection", connection.id, {
        fields: {
          kind: { words: [connection.kind] },
          nature: { words: [connection.nature] },
          grade: { letter: grade.letter },
          asserted_by: { words: [assertedBy.by] },
          end: { words: [from, to] },
          ...(through === null ? {} : { through: { words: [through] } }),
          ...(assertedBy.by === "member" ? { by: { words: [assertedBy.member] } } : {}),
          recorded: { date: connection.at },
        },
        shown: [
          part("from", from),
          part("to", to),
          ...labels.map((label) => part("label", label)),
          ...(basis === null ? [] : [part("basis", basis)]),
          part("inferred", connection.inferred),
          ...(judgment === null ? [] : [part("verdict", judgment.verdict)]),
        ],
        texts: basis === null ? labels : [...labels, basis],
        concerns: labelled.map((one) => one.id),
        cites: connection.cites,
        grounds: { basis: { cites: citesOf(connection) }, grade, ...(ends === null ? {} : { ends }) },
        unchecked: connection.unchecked === true,
      });
    }
  }

  /** The themes, which the whole team sees. */
  // canon:8989en — Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone
  *#themes(after: string | null): Iterable<Searched> {
    const statement = (from: string) =>
      sql`SELECT id AS key, name, test, declarer, made_at FROM ${THEME} WHERE id > ${from} ORDER BY id LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      const [name, test] = [text(row.name), text(row.test)];
      yield this.#searched("theme", text(row.key), {
        fields: { by: { words: [text(row.declarer)] }, recorded: { date: text(row.made_at) } },
        shown: [part("name", name), part("test", test)],
        texts: [name, test],
        concerns: [],
        cites: [],
        grounds: { basis: { cites: [] }, grade: null },
        unchecked: false,
      });
    }
  }

  /** The memberships in themes, graded on their placers' word, or the proposed placements, ungraded, whose document the
   *  call may see. */
  // canon:k29zr9 — Placing material in a theme is an attributed member's act, graded as any connection is
  // canon:zkyqpz — A machine's proposed placement is a hunch until a member confirms it, never membership
  *#placements(
    type: "theme_placement" | "theme_proposal",
    after: string | null,
    documents: string | null,
  ): Iterable<Searched> {
    const member = type === "theme_placement";
    const statement = (from: string) =>
      sql`SELECT * FROM (SELECT *, iif(standing = 'member', theme || ':' || target_key, proposal) AS key FROM ${PLACEMENT} WHERE standing = ${member ? "member" : "hunch"} AND ended IS NULL AND (${documents} IS NULL OR document IN (SELECT value FROM json_each(${documents})))) WHERE key > ${from} ORDER BY key LIMIT ${BATCH}`;
    for (const row of this.#rows(after, statement)) {
      if (!this.#state.sees(this.#ctx, text(row.document), this.#seen)) continue;
      const by = text(member ? row.placed_by : row.proposed_by) as Actor;
      const note = member ? row.note : row.proposal_note;
      const notes = note === null || note === undefined ? [] : [text(note)];
      const grade = member ? testimony(by) : null;
      yield this.#searched(type, text(row.key), {
        fields: {
          theme: { words: [text(row.theme)] },
          ...(grade === null ? {} : { grade: { letter: grade.letter } }),
          by: { words: [by] },
          recorded: { date: text(member ? row.placed_at : row.proposed_at) },
        },
        shown: notes.map((words) => part("note", words)),
        texts: notes,
        concerns: [],
        cites: [JSON.parse(text(row.target)) as CitedPassage],
        grounds: { basis: { cites: [text(row.document) as Id<string>] }, grade },
        unchecked: Number(row.unchecked) === 1,
      });
    }
  }

  /** Every citation of a document that a record of ties makes and the call may see, but a derived connection's, which
   *  nobody recorded: the record, its type, the passage and who recorded it. */
  *citations(document: string): Iterable<Citation> {
    if (!this.#state.sees(this.#ctx, document, this.#seen)) return;
    for (const row of this.#state.rows(
      sql`SELECT * FROM ${CONNECTION} WHERE withdrawn_at IS NULL AND kind <> 'mentioned_together' AND EXISTS (SELECT 1 FROM json_each(cites) c WHERE json_extract(c.value, '$.document') = ${document}) ORDER BY seq`,
    )) {
      const connection = connectionOf(this.#state, row);
      if (!seen(this.#state, this.#ctx, connection, this.#seen)) continue;
      for (const passage of connection.cites)
        if (passage.document === document)
          yield { type: "connection", record: connection.id, passage, by: text(row.recorded_by) };
    }
    for (const row of this.#state.rows(
      sql`SELECT * FROM ${PLACEMENT} WHERE document = ${document} AND ended IS NULL ORDER BY seq`,
    )) {
      const passage = JSON.parse(text(row.target)) as CitedPassage;
      if (row.standing === "member")
        yield {
          type: "theme_placement",
          record: `${text(row.theme)}:${text(row.target_key)}`,
          passage,
          by: text(row.placed_by),
        };
      else yield { type: "theme_proposal", record: text(row.proposal), passage, by: text(row.proposed_by) };
    }
  }
}

type Citation = {
  readonly type: TiesRecordType;
  readonly record: string;
  readonly passage: CitedPassage;
  readonly by: string;
};

/** The records that cite one of the passages asked, or a part of one, each once at a passage. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
function recordedAt(state: TiesState, ctx: CallContext, ask: RecordedAtAsk): Outcome<RecordedAtAnswer, never> {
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
      extent: cited(passage).extent,
      recordedBy: by as Actor,
    });
  }
  return accept({ items, bounded: false });
}

/** What ties declares of itself to a search. Each read marks ties as serving, which closes its slots. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function searchOf(state: TiesState): FindDeclaration {
  const look = (ctx: CallContext) => {
    state.served = true;
    return new Look(state, ctx).records;
  };
  return {
    fields: FIELDS,
    find: (ctx, ask) => pageOf(look(ctx), POSITION, state.zone(), ask),
    count: (ctx, ask) => countOf(look(ctx), state.zone(), ask),
    recordedAt: (ctx, ask) => {
      state.served = true;
      return recordedAt(state, ctx, ask);
    },
  };
}
