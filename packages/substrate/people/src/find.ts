// What people answers to a search: its standing identity claims, then person facts, each in the order recorded and as
// the call's sight allows. The link from a source to a person is never answered or counted, whoever calls.
import type { Validity } from "@civicsmith/found-civil-time";
import { type Holding, instantHeld, keysHeld, validDuring } from "@civicsmith/found-query";
import {
  type FindDeclaration,
  type FindField,
  type FindItem,
  type FindRecord,
  type FindSource,
  findField,
  findParts,
  type RecordedAt,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { ORGANISATIONS_LOOK_MAX } from "@civicsmith/substrate-organisations";
import type { ClaimBasis, IdentityClaim, PersonFact } from "../contract.ts";
import { CLAIM_KINDS, IDENTITY_CLAIM_TYPE, PERSON_FACT_KINDS, PERSON_FACT_TYPE } from "./declare.ts";
import { claimOf, claimSeen } from "./identity.ts";
import { factView } from "./people.ts";
import { text } from "./shapes.ts";
import type { PeopleState, Standing } from "./state.ts";
import { IDENTITY_CLAIM, PERSON_FACTS } from "./tables.ts";

/** How many rows one statement of a look reads. */
const ROWS = 200;

export const PEOPLE_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("claim_kind", "closed", { values: CLAIM_KINDS }),
  findField("fact_kind", "closed", { values: PERSON_FACT_KINDS }),
  findField("from", "id"),
  findField("to", "id"),
  findField("grade", "grade"),
  findField("recorded", "date"),
]);

/** What a claim or a person fact gives a search: its fields beside those both hold, the entities it is of, the passages
 *  it cites and its texts. */
type Read = {
  readonly from: string;
  readonly to: string | null;
  readonly fields: Readonly<Record<string, Holding | null>>;
  readonly passages: readonly CitedPassage[];
  readonly texts: readonly (string | null)[];
  readonly shown: FindItem["shown"];
  readonly grade: NonNullable<FindItem["grounds"]["grade"]>;
  readonly valid: Validity;
};

const claimPassages = (basis: ClaimBasis): readonly CitedPassage[] =>
  "corroborated" in basis
    ? [basis.corroborated.a, basis.corroborated.b]
    : "name" in basis
      ? [basis.name.a, basis.name.b]
      : [];

function claimRead(claim: IdentityClaim): Read {
  const word = "memberWord" in claim.basis ? claim.basis.memberWord : null;
  return {
    from: claim.a,
    to: claim.b,
    fields: { claim_kind: keysHeld(claim.kind) },
    passages: claimPassages(claim.basis),
    texts: [claim.note, word],
    shown: findParts({
      claim_kind: claim.kind,
      from: claim.a,
      to: claim.b,
      note: claim.note,
      member_word: word ?? undefined,
    }),
    grade: claim.grade,
    valid: claim.valid as unknown as Validity,
  };
}

function factRead(fact: PersonFact): Read {
  return {
    from: fact.person,
    to: null,
    fields: { fact_kind: keysHeld(fact.kind) },
    passages: [fact.cites],
    texts: [fact.value],
    shown: findParts({ fact_kind: fact.kind, from: fact.person, value: fact.value }),
    grade: fact.grade,
    valid: fact.valid as unknown as Validity,
  };
}

/** One kind of record: its type, the tables it is held in, and a row of it as the call reads it, or `null` where it is
 *  withdrawn or not one the call may see. */
type Kind = {
  readonly type: ObjectTypeName;
  readonly tables: readonly TableDeclaration[];
  readonly read: (state: PeopleState, ctx: CallContext, row: Row, stands: Standing) => Read | null;
};

/** The two kinds, in the order they are answered. */
// canon:gg6zb4 — Members' ties, the link from a source to a person, and a hidden project's rows stay out of what the assistant may read
// canon:p80hn5 — A fact from a public document follows that document's visibility
const KINDS: readonly Kind[] = [
  {
    type: IDENTITY_CLAIM_TYPE,
    tables: [IDENTITY_CLAIM],
    read: (state, ctx, row, stands) =>
      row.withdrawn_at !== null || !claimSeen(state, ctx, row, stands) ? null : claimRead(claimOf(state, ctx, row)),
  },
  {
    type: PERSON_FACT_TYPE,
    tables: PERSON_FACTS,
    read: (state, ctx, row, stands) => {
      const fact = row.withdrawn_at === null ? factView(state, ctx, row, stands) : null;
      return fact === null ? null : factRead(fact);
    },
  },
];

function candidate(kind: Kind, at: string, row: Row, read: Read): FindRecord {
  const documents = [...new Set(read.passages.map((one) => one.document as Id<string>))];
  const concerns = (read.to === null
    ? [read.from]
    : [read.from, read.to]) as readonly string[] as readonly Id<string>[];
  const cites = read.passages.map((one) => ({ document: one.document as Id<string>, extent: one.extent as never }));
  return {
    place: { at, id: text(row.id) },
    type: kind.type,
    concerns: () => concerns,
    cites: () => cites,
    texts: () => read.texts.filter((one): one is string => one !== null),
    field: (name) => {
      switch (name) {
        case "from":
          return keysHeld(read.from);
        case "to":
          return keysHeld(read.to);
        case "grade":
          return { holds: "grade", letter: read.grade.letter };
        case "recorded":
          return instantHeld(text(row.made_at));
        default:
          return read.fields[name] ?? null;
      }
    },
    during: (on, zone) => validDuring(read.valid, on, zone),
    item: () => ({
      record: text(row.id) as Id<string>,
      type: kind.type,
      shown: [...read.shown, ...findParts({ recorded: text(row.made_at) })],
      concerns,
      cites,
      grounds: { basis: { cites: documents }, grade: read.grade },
      valid: read.valid,
    }),
  };
}

/** The rows of one kind's tables as one list in the order recorded, a member never told that a kind is held in two. */
function inRecordedOrder(lists: readonly (readonly Row[])[]): readonly Row[] {
  if (lists.length === 1) return lists[0] ?? [];
  const place = (row: Row) => `${text(row.made_at)} ${text(row.id)}`;
  return lists.flat().sort((a, b) => (place(a) < place(b) ? -1 : 1));
}

/** Every record the call may see, kind by kind, each kind's in the order recorded, read a few rows at a time so a look
 *  stops where it is told to. A place names the kind and the instant recorded, never a count of rows, which would tell
 *  how many the call may not see. */
function records(state: PeopleState, ctx: CallContext): FindSource {
  return function* (after) {
    const [first, made] = after === null ? ["0", ""] : [after.at.slice(0, 1), after.at.slice(2)];
    for (const [n, kind] of KINDS.entries()) {
      if (n < Number(first)) continue;
      let [at, id] = n === Number(first) ? [made, after?.id ?? ""] : ["", ""];
      for (;;) {
        const rows = inRecordedOrder(
          kind.tables.map((table) =>
            state.rows(
              sql`SELECT * FROM ${table} WHERE (made_at, id) > (${at}, ${id}) ORDER BY made_at, id LIMIT ${ROWS}`,
            ),
          ),
        ).slice(0, ROWS);
        // A look may pause between two of these and go on later.
        const stands = state.standing();
        for (const row of rows) {
          const read = kind.read(state, ctx, row, stands);
          if (read !== null) yield candidate(kind, `${n} ${text(row.made_at)}`, row, read);
        }
        const last = rows.at(-1);
        if (last === undefined || rows.length < ROWS) break;
        [at, id] = [text(last.made_at), text(last.id)];
      }
    }
  };
}

/** The standing records citing a document the call may see, with who recorded each. */
function* recordedIn(state: PeopleState, ctx: CallContext, document: string): Iterable<RecordedAt> {
  if (!state.sees(ctx, document)) return;
  const stands = state.standing();
  const inDocument = (table: TableDeclaration) =>
    state.rows(sql`SELECT * FROM ${table} WHERE document = ${document} ORDER BY made_at, id`);
  const rows = [
    state.rows(
      sql`SELECT * FROM ${IDENTITY_CLAIM} WHERE EXISTS (SELECT 1 FROM json_each(documents) d WHERE d.value = ${document}) ORDER BY made_at, id`,
    ),
    inRecordedOrder(PERSON_FACTS.map(inDocument)),
  ];
  for (const [n, kind] of KINDS.entries())
    for (const row of rows[n] ?? []) {
      const read = kind.read(state, ctx, row, stands);
      for (const one of read?.passages ?? [])
        if (one.document === document)
          yield {
            record: text(row.id) as Id<string>,
            type: kind.type,
            extent: one.extent as never,
            recordedBy: text(row.author) as RecordedAt["recordedBy"],
          };
    }
}

/** What people declares to a search. A look goes through as many records as one of organisations' does. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export const peopleFind = (state: PeopleState): FindDeclaration => ({
  ...searchOver(
    PEOPLE_FIND_FIELDS,
    () => ({ zone: state.zone(), most: ORGANISATIONS_LOOK_MAX, places: /^[01] \d{4}-/ }),
    (ctx) => records(state.serve(), ctx),
  ),
  recordedAt: (ctx, ask) => ({
    ok: true,
    value: recordedWithin(recordedIn(state.serve(), ctx, ask.document), ask, ORGANISATIONS_LOOK_MAX),
  }),
});
