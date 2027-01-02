// Ties' records as a search reads them, under the call's sight: the connections it holds, its themes, and what is
// placed or proposed in one; and which of them cite a passage.

import { bearsOn, dateHeld, type Holding, keysHeld, type PagePlace } from "@civicsmith/found-query";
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
import { type Id, type JsonValue, type ObjectTypeName, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql } from "@civicsmith/kernel-store";
import { type CitedPassage, entityOf, type UncheckedBound } from "@civicsmith/substrate-entities";
import type { TiesField, TiesPart, TiesRecordType } from "../contract.ts";
import { connectionOf, KINDS, seenBy, testimony } from "./connections.ts";
import { toldTo } from "./kept.ts";
import { citesOf } from "./neighbours.ts";
import { accept, must } from "./outcome.ts";
import { standingFor, type Tells, telling } from "./placed.ts";
import { boundIn, uncheckedParts } from "./shapes.ts";
import { placedAt, type Standing, type TiesState, text } from "./state.ts";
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

/** What a record holds in a field, as it is shown: a date, `null` where it has none the call may see; a grade's letter,
 *  `null` where undetermined; or the words or ids it holds there. */
type Held = { readonly date: string } | { readonly letter: string | null } | { readonly words: readonly string[] };

const holdingOf = (held: Held | undefined): Holding | null => {
  if (held === undefined) return null;
  if ("date" in held) return dateHeld(held.date);
  return "letter" in held ? { holds: "grade", letter: held.letter } : keysHeld(...held.words);
};

/** How many rows a look takes from storage at a time. */
const BATCH = 200;
/** The most records one look reads. */
// canon:13fwm1 — The tally is bounded and publishes its bound
const LOOK_MAX = 2000;
/** A position in ties' own order: a type's place in it, and a record's id. */
const POSITION = /^[0-3]:.+$/;

/** Ties dates nothing in the world, so whether a record holds in some days is never settled. */
const UNDATED: FindRecord["during"] = () => "undetermined";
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

/** A record's citation of a passage, with who recorded it. */
const recorded = (type: TiesRecordType, record: string, passage: CitedPassage, by: string): RecordedAt => ({
  record: record as Id<string>,
  type: RECORD_TYPES[TYPES.indexOf(type)] as ObjectTypeName,
  extent: passage.extent as unknown as JsonValue,
  recordedBy: by as Actor,
});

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
      readonly grounds: FindItem["grounds"];
      readonly unchecked: UncheckedBound | null;
    },
  ): FindRecord {
    const order = TYPES.indexOf(type);
    const recordType = RECORD_TYPES[order] as ObjectTypeName;
    const concerns = [...new Set(made.concerns)] as Id<string>[];
    const cites = made.cites.map(cited);
    // The place holds the type and the id, so records equal in another order are put as this one puts them.
    const at = `${order}:${id}`;
    return {
      place: { at, id: at },
      type: recordType,
      concerns: () => concerns,
      cites: () => cites,
      texts: () => made.texts,
      field: (name) => holdingOf((made.fields as Readonly<Record<string, Held | undefined>>)[name]),
      during: UNDATED,
      item: () => ({
        record: id as Id<string>,
        type: recordType,
        shown: [...shownFields(made.fields), ...made.shown, ...uncheckedParts(made.unchecked)],
        concerns,
        cites,
        grounds: made.grounds,
        valid: null,
      }),
    };
  }

  /** The standing connections the call may see, both ends and every passage each cites, as it is told them. */
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  // canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
  // canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
  *#connections(after: string | null, entities: string | null, documents: string | null): Iterable<FindRecord> {
    const statement = (from: string) =>
      sql`SELECT *, id AS key FROM ${CONNECTION} WHERE withdrawn_at IS NULL AND id > ${from} AND (${entities} IS NULL OR from_id IN (SELECT value FROM json_each(${entities})) OR to_id IN (SELECT value FROM json_each(${entities})) OR through IN (SELECT value FROM json_each(${entities}))) AND (${documents} IS NULL OR EXISTS (SELECT 1 FROM json_each(cites) c WHERE json_extract(c.value, '$.document') IN (SELECT value FROM json_each(${documents})))) ORDER BY id LIMIT ${BATCH}`;
    const told = toldTo(this.#state, this.#ctx);
    const isSeen = seenBy(this.#state, this.#ctx, this.#seen);
    for (const row of this.#rows(after, statement)) {
      const connection = isSeen(row) ? told(connectionOf(this.#state, this.#ctx, row)) : null;
      if (connection === null) continue;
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
          ...(connection.stale === undefined ? [] : [part("stale", connection.stale)]),
        ],
        texts: basis === null ? labels : [...labels, basis],
        concerns: labelled.map((one) => one.id),
        cites: connection.cites,
        grounds: { basis: { cites: citesOf(connection) }, grade, ...(ends === null ? {} : { ends }) },
        unchecked: connection.unchecked ?? null,
      });
    }
  }

  /** The themes, which the whole team sees. */
  // canon:8989en — Every reading of a theme shows the declarer's handle; member id and cover reach administrators alone
  *#themes(after: string | null): Iterable<FindRecord> {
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
        unchecked: null,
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
  ): Iterable<FindRecord> {
    const member = type === "theme_placement";
    // One placed at the same target in a file that gave way has the same key: the later comes first, so that a batch
    // that ends between the two passes over the one that no longer stands.
    const statement = (from: string) =>
      sql`SELECT * FROM (SELECT *, iif(standing = 'member', theme || ':' || target_key, proposal) AS key FROM ${PLACEMENT} WHERE standing = ${member ? "member" : "hunch"} AND ended IS NULL AND (${documents} IS NULL OR document IN (SELECT value FROM json_each(${documents})))) WHERE key > ${from} ORDER BY key, seq DESC LIMIT ${BATCH}`;
    const stands = this.#state.standing();
    const tells = telling(this.#state, this.#ctx);
    for (const row of this.#rows(after, statement)) {
      if (!this.#state.sees(this.#ctx, text(row.document), this.#seen)) continue;
      if (!stands(text(row.document), placedAt(row))) continue;
      if (!member && !this.#isStanding(row, stands, tells)) continue;
      const by = text(member ? row.placed_by : row.proposed_by) as Actor;
      const note = member ? row.note : tells(row)?.proposal_note;
      const notes = note === null || note === undefined || note === "" ? [] : [text(note)];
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
        unchecked: boundIn(row),
      });
    }
  }

  /** Whether a hunch is the placement that stands for the call at its target. */
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  #isStanding(hunch: Row, stands: Standing, tells: Tells): boolean {
    const rows = this.#state
      .rows(
        sql`SELECT * FROM ${PLACEMENT} WHERE theme = ${text(hunch.theme)} AND target_key = ${text(hunch.target_key)} AND ended IS NULL ORDER BY seq`,
      )
      .filter((row) => stands(text(row.document), placedAt(row)));
    return standingFor(tells, rows)[0]?.seq === hunch.seq;
  }

  /** Every citation of a document that a record of ties makes and the call may see, but a derived connection's, which
   *  nobody recorded: the record, its type, the passage and who recorded it. */
  *citations(document: string): Iterable<RecordedAt> {
    if (!this.#state.sees(this.#ctx, document, this.#seen)) return;
    const isSeen = seenBy(this.#state, this.#ctx, this.#seen);
    const stands = this.#state.standing();
    for (const row of this.#state.rows(
      sql`SELECT * FROM ${CONNECTION} WHERE withdrawn_at IS NULL AND kind <> 'mentioned_together' AND EXISTS (SELECT 1 FROM json_each(cites) c WHERE json_extract(c.value, '$.document') = ${document}) ORDER BY seq`,
    )) {
      if (!isSeen(row)) continue;
      const connection = connectionOf(this.#state, this.#ctx, row);
      for (const passage of connection.cites)
        if (passage.document === document) yield recorded("connection", connection.id, passage, text(row.recorded_by));
    }
    const placed = this.#state
      .rows(sql`SELECT * FROM ${PLACEMENT} WHERE document = ${document} AND ended IS NULL ORDER BY seq`)
      .filter((row) => stands(document, placedAt(row)));
    for (const row of standingFor(telling(this.#state, this.#ctx), placed)) {
      const passage = JSON.parse(text(row.target)) as CitedPassage;
      if (row.standing === "member")
        yield recorded("theme_placement", `${text(row.theme)}:${text(row.target_key)}`, passage, text(row.placed_by));
      else yield recorded("theme_proposal", text(row.proposal), passage, text(row.proposed_by));
    }
  }
}

/** What ties declares of itself to a search. Each read marks ties as serving, which closes its slots. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function searchOf(state: TiesState): FindDeclaration {
  const look = (ctx: CallContext): Look => {
    state.served = true;
    return new Look(state, ctx);
  };
  return {
    ...searchOver(
      FIELDS,
      () => ({ zone: state.zone(), most: LOOK_MAX, places: POSITION }),
      (ctx, ask) => (after) => look(ctx).records(ask, after),
    ),
    recordedAt: (ctx, ask) => accept(recordedWithin(look(ctx).citations(ask.document), ask, Number.POSITIVE_INFINITY)),
  };
}
