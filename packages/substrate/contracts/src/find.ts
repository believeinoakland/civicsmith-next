// What contracts answers to a search: each contract's own record, by its entity, to a call that sees all it rests on.
import { bounds, type DateTime, type Validity } from "@civicsmith/found-civil-time";
import { type Holding, instantHeld, keysHeld, numberHeld, validDuring } from "@civicsmith/found-query";
import {
  type FindDeclaration,
  type FindField,
  type FindRecord,
  type FindSource,
  findField,
  findParts,
  type RecordedAt,
  recordedWithin,
  searchOver,
} from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, EntityId } from "@civicsmith/substrate-entities";
import type { ContractRecord, HeldPassage, PeriodBound, TermsVersion } from "../contract.ts";
import { contractOf } from "./acts.ts";
import { clausesHeld, indexed, recordOf } from "./bundle.ts";
import { CONTRACT_KINDS, CONTRACT_TYPE } from "./declare.ts";
import { isObject } from "./passages.ts";
import { seen } from "./sight.ts";
import { type ContractsState, text } from "./state.ts";
import { joinMade } from "./subcontracts.ts";
import { CONTRACT, SUBCONTRACT } from "./tables.ts";

export const CONTRACTS_LOOK_MAX = 500 as const;

/** How many contracts one statement of a look reads. */
const ROWS = 100;

export const CONTRACTS_FIND_FIELDS: readonly FindField[] = Object.freeze([
  findField("kind", "closed", { values: CONTRACT_KINDS }),
  findField("instrument", "id"),
  findField("versions", "number"),
  findField("terms_held", "date"),
  findField("start", "date"),
  findField("end", "date"),
  findField("longest_extension", "date"),
  findField("grade", "grade"),
]);

/** The zone the jurisdiction holds, in which the days a search asks are read, or `null` where it holds none. */
function zoneOf(state: ContractsState): string | null {
  const zone = state.jurisdiction().view.time_zone as unknown;
  return isObject(zone) && typeof zone.value === "string" ? zone.value : null;
}

/** Every passage a version of the terms cites: its text's, and each clause's and requirement's. */
const passagesOf = (version: TermsVersion): readonly HeldPassage[] => [
  ...version.text,
  ...version.clauses.flatMap((clause) => [clause.passage, ...clause.requires.map((one) => one.quoted)]),
];

/** Every passage a version rests on: those it cites, and the document that amended the text, which is named with no part
 *  of it and so is cited whole. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
const restsOn = (version: TermsVersion): readonly CitedPassage[] => [...passagesOf(version), ...amending(version)];
const amending = ({ amendedBy }: TermsVersion): readonly CitedPassage[] =>
  amendedBy === null || amendedBy === "withheld"
    ? []
    : [{ document: amendedBy, extent: { kind: "document", ref: "the whole document" } }];

/** The record of a contract as the call reads it, where the call may see every document it rests on: those of the passages
 *  and the amending document of every version of its terms, among which are the clauses its period cites. What was read
 *  in a file that its document has no more is left out, and the record is found by the rest: that something went is told
 *  where the record itself is read. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
// canon:p80hn5 — A fact from a public document follows that document's visibility
function seenWhole(state: ContractsState, ctx: CallContext, contract: string): ContractRecord | null {
  const entity = contractOf(state, ctx, contract);
  const index = entity === null ? null : indexed(state, entity);
  if (entity === null || index === null) return null;
  const record = recordOf(state, ctx, entity, index);
  const documents = (record.terms?.versions ?? []).flatMap(restsOn).map((one) => one.document);
  return [...new Set(documents)].every((document) => state.sees(ctx, document)) ? seen(state, ctx, record) : null;
}

/** A bound of the period as a search asks of it: the instants its value covers, or undetermined where it is not
 *  stated, which says neither that there is no bound nor when it falls. */
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
// canon:8ghvb1 — Undetermined is a first-class answer
function boundHolding(bound: PeriodBound): Holding {
  const span = bound.stated === true ? bounds(bound.value as DateTime) : null;
  if (span === null || "refused" in span) return { holds: "undetermined" };
  const at = (instant: string | null) => (instant === null ? null : Date.parse(instant));
  return { holds: "date", from: at(span.earliest), to: at(span.latest) };
}

function candidate(record: ContractRecord): FindRecord {
  const { contract, kind, terms, period } = record;
  const versions = terms?.versions ?? [];
  const latest = versions.at(-1);
  const instrument = typeof terms?.instrument === "string" ? terms.instrument : null;
  const cited = new Map(versions.flatMap(restsOn).map((one) => [JSON.stringify(one.extent) + one.document, one]));
  const stated = (bound: PeriodBound) => (bound.stated === true ? bound.value.value : null);
  const cites = [...cited.values()].map((one) => ({ document: one.document, extent: one.extent as never }));
  const valid: Validity = { valid: (period.term as unknown as Validity).valid };
  return {
    place: { at: "", id: contract },
    type: CONTRACT_TYPE,
    concerns: () => [contract],
    cites: () => cites,
    texts: () => (instrument === null ? [] : [instrument]),
    field: (name) => {
      switch (name) {
        case "kind":
          return keysHeld(kind);
        case "instrument":
          return keysHeld(instrument);
        case "versions":
          return numberHeld(versions.length);
        case "terms_held":
          return latest === undefined ? null : instantHeld(latest.at);
        case "start":
          return boundHolding(period.start);
        case "end":
          return boundHolding(period.end);
        case "longest_extension":
          return boundHolding(period.longestExtension);
        case "grade":
          return { holds: "grade", letter: record.grade.letter };
        default:
          return null;
      }
    },
    during: (on, zone) => validDuring(valid, on, zone),
    item: () => ({
      record: contract,
      type: CONTRACT_TYPE,
      shown: findParts({
        kind,
        instrument: instrument ?? undefined,
        unpublished_at_source: terms !== null && instrument === null ? true : undefined,
        versions: versions.length,
        terms_held: latest?.at,
        start: stated(period.start),
        end: stated(period.end),
        longest_extension: stated(period.longestExtension),
      }),
      concerns: [contract],
      cites,
      grounds: {
        basis: { cites: [...new Set(cites.map((one) => one.document))] },
        grade: record.grade,
      },
      valid,
    }),
  };
}

/** The contracts whose records the call sees whole, in the order of their entities' ids. */
function* recordsSeen(state: ContractsState, ctx: CallContext, after: string): Iterable<ContractRecord> {
  for (let id = after; ; ) {
    const rows = state.rows(sql`SELECT entity FROM ${CONTRACT} WHERE entity > ${id} ORDER BY entity LIMIT ${ROWS}`);
    for (const row of rows) {
      const record = seenWhole(state, ctx, text(row.entity));
      if (record !== null) yield record;
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < ROWS) return;
    id = text(last.entity);
  }
}

const contracts = (state: ContractsState, ctx: CallContext): FindSource =>
  function* (after) {
    for (const record of recordsSeen(state, ctx, after?.id ?? "")) yield candidate(record);
  };

/** What is recorded at a document's passages: the text of each version and the whole of the document amending it, by who
 *  held the version; each clause and its requirements, by who held the clause; and each standing join of a subcontract,
 *  by who joined it, as the subcontract's, where the call sees that contract's record whole. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
function* recordedIn(state: ContractsState, ctx: CallContext, document: string): Iterable<RecordedAt> {
  if (!state.sees(ctx, document as Id<string>)) return;
  const at = (contract: EntityId, passage: CitedPassage, by: string): RecordedAt[] =>
    passage.document === document
      ? [{ record: contract, type: CONTRACT_TYPE, extent: passage.extent as never, recordedBy: by as never }]
      : [];
  for (const record of recordsSeen(state, ctx, "")) {
    const bundle = indexed(state, record.contract)?.bundle;
    for (const version of record.terms?.versions ?? []) {
      for (const one of [...version.text, ...amending(version)]) yield* at(record.contract, one, version.by);
      const held = bundle === undefined ? [] : clausesHeld(state, ctx, bundle, Number(version.version));
      for (const { clause, by } of held)
        for (const one of [clause.passage, ...clause.requires.map((required) => required.quoted)])
          if (state.stands(clause.passage, version.at) && state.stands(one, version.at))
            yield* at(record.contract, one, by);
    }
  }
  const joins: readonly Row[] = state.rows(
    sql`SELECT subcontract, cites, author, made_at FROM ${SUBCONTRACT} WHERE withdrawn_by IS NULL ORDER BY seq`,
  );
  for (const row of joins) {
    const cites = JSON.parse(text(row.cites)) as CitedPassage;
    if (!state.stands(cites, joinMade(row))) continue;
    const [joined] = at(text(row.subcontract) as EntityId, cites, text(row.author));
    if (joined !== undefined && seenWhole(state, ctx, joined.record) !== null) yield joined;
  }
}

/** What contracts declares to a search. */
// canon:v2aghh — A dimension answers a search by a typed read under its own sight, and find keeps no copy of its rows
export function contractsFind(state: ContractsState): FindDeclaration {
  const served = (): ContractsState => {
    state.serve();
    return state;
  };
  return {
    ...searchOver(
      CONTRACTS_FIND_FIELDS,
      () => ({ zone: zoneOf(state), most: CONTRACTS_LOOK_MAX, places: /^$/ }),
      (ctx) => contracts(served(), ctx),
    ),
    recordedAt: (ctx, ask) => ({
      ok: true,
      value: recordedWithin(recordedIn(served(), ctx, ask.document), ask, CONTRACTS_LOOK_MAX),
    }),
  };
}
