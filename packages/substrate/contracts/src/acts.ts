// The acts on a contract's own record: recording it with its kind, correcting the kind, holding each version of its
// terms and each clause, and setting its period. Each runs in one transaction on contracts' handle, which the record's
// write joins, so the index and the bundle land together or not at all.

import { instrumentKey, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, transact } from "@civicsmith/kernel-store";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  ClauseHeld,
  ClauseNotInText,
  ClauseRef,
  ClauseUnknown,
  ContractInstrument,
  ContractRecord,
  InstrumentHeld,
  InstrumentKeyUnresolved,
  KindUnknown,
  NotAContract,
  PassageUnknown,
  Period,
  PeriodBound,
  PeriodInverted,
  RecordAbsent,
  RecordHeld,
  VersionNumber,
  VersionStale,
  VersionUnknown,
} from "../contract.ts";
import {
  createRecord,
  dateVersion,
  type HeldVersion,
  heldRecord,
  heldVersion,
  type Indexed,
  indexed,
  recordOf,
  reviseRecord,
  versionCount,
} from "./bundle.ts";
import { isKind, PRODUCED_BY, parseClause, parseKind, parsePeriod, parseTerms } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { documentId, heldWithin, passage, passages, requirements, unpublishedAtSource } from "./passages.ts";
import { boundOf, type GivenBound, periodInverted, periodOf, UNSTATED } from "./period.ts";
import type { ContractsState } from "./state.ts";
import { runIn, text } from "./state.ts";
import { CONTRACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most passages one version's text, or one clause's requirements, holds. */
const PASSAGES_MAX = 500;

/** The contract entity named from outside, or `null` where the registry holds no entity of that id or it is not of
 *  kind `contract`. */
// canon:ftqxt0 — A contract is registered as an entity, with aliases and scheme identifiers
export function contractOf(state: ContractsState, ctx: CallContext, value: unknown): EntityId | null {
  const entity = entityOf(state.entities, ctx, value);
  return entity.ok && entity.value.kind === "contract" ? entity.value.id : null;
}

const attribution = (ctx: CallContext) => ({ producedBy: PRODUCED_BY, actor: ctx.caller });

/** Records the contract's own record with its kind, no terms and its period not stated. No party is asked for. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export async function recordContractRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<ContractRecord, ArgumentsMalformed | NotAContract | RecordHeld | KindUnknown> {
  const args = parseKind(given);
  if (!args.ok) return args;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  const kind = args.value.kind;
  if (!isKind(kind)) return refuse("kind_unknown");
  return transact(state.store, attribution(ctx), (tx) => {
    if (indexed(state, contract, tx) !== null) return refuse("record_held");
    createRecord(state, tx, ctx, { contract, kind, instrument: null, period: UNSTATED });
    return accept({ contract, kind, terms: null, period: UNSTATED });
  });
}

/** Corrects the record's kind. */
export async function setKindRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<ContractRecord, ArgumentsMalformed | NotAContract | RecordAbsent | KindUnknown> {
  const args = parseKind(given);
  if (!args.ok) return args;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  const kind = args.value.kind;
  if (!isKind(kind)) return refuse("kind_unknown");
  return transact(state.store, attribution(ctx), (tx) => {
    const index = indexed(state, contract, tx);
    if (index === null) return refuse("record_absent");
    reviseRecord(state, tx, ctx, index.bundle, { ...heldRecord(state, ctx, index.bundle), kind }, []);
    return accept(recordOf(state, ctx, contract, { ...index, kind }));
  });
}

/** Holds the next version of the contract's terms. The first composes the instrument's key from the citation and the
 *  profiles, or, where the citation names a body's contracts source the profiles mark as publishing no numbers and
 *  states none, holds the text under the instrument whose key reads unpublished at source, named by the contract; a
 *  later one follows the latest version, amended by a document the call may see. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:76z2ny — An amendment to a contract's text is a new version of its instrument
// canon:r3z84g — A contract's text is captured content, and its passages may be cited as legs
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
export async function holdTermsRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly instrument: ContractInstrument; readonly version: VersionNumber },
  | ArgumentsMalformed
  | NotAContract
  | RecordAbsent
  | PassageUnknown
  | InstrumentKeyUnresolved
  | InstrumentHeld
  | VersionUnknown
  | VersionStale
> {
  const args = parseTerms(given);
  if (!args.ok) return args;
  const { citation, follows } = args.value;
  const held = passages(args.value.text);
  if (held === null || held.length === 0 || held.length > PASSAGES_MAX) return refuse("arguments_malformed");
  const amendedBy = args.value.amendedBy === null ? null : documentId(args.value.amendedBy);
  if (args.value.amendedBy !== null && amendedBy === null) return refuse("arguments_malformed");
  if (follows !== null && follows < 1) return refuse("arguments_malformed");
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  return transact(state.store, attribution(ctx), (tx) => {
    const index = indexed(state, contract, tx);
    if (index === null) return refuse("record_absent");
    const latest = versionCount(state, contract, tx);
    if (follows !== null && follows > latest) return refuse("version_unknown");
    if ((follows ?? 0) !== latest) return refuse("version_stale");
    // The first text is not an amendment; every later one is.
    if ((latest === 0) !== (amendedBy === null)) return refuse("arguments_malformed");
    for (const one of held) if (!state.sees(ctx, one.document)) return refuse("passage_unknown");
    if (amendedBy !== null && !state.sees(ctx, amendedBy)) return refuse("passage_unknown");
    let instrument = index.instrument;
    if (instrument === null) {
      const jurisdiction = state.jurisdiction();
      const composed = instrumentKey(jurisdiction, citation);
      if (composed.ok) {
        const [taken] = runIn(tx, sql`SELECT entity FROM ${CONTRACT} WHERE instrument = ${composed.key}`);
        if (taken !== undefined && text(taken.entity) !== contract) return refuse("instrument_held");
        instrument = composed.key;
      } else if (unpublishedAtSource(jurisdiction, composed)) {
        // No number names it, so the contract does: no other contract's terms can hold this instrument.
        instrument = { key: "unpublished_at_source", contract };
      } else return refuse("instrument_key_unresolved");
    }
    const version = (latest + 1) as VersionNumber;
    const made = reviseRecord(state, tx, ctx, index.bundle, { ...heldRecord(state, ctx, index.bundle), instrument }, [
      { version, text: held, amendedBy, clauses: [] },
    ]);
    dateVersion(tx, contract, version, made, ctx);
    return accept({ instrument, version });
  });
}

/** Holds a clause in a held version: its path, its passage and its requirements, each a passage of that version's
 *  text in a document the call may see. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:awrcsv — A contract's clause is shaped like a norm's provision, and is never a norm
// canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export async function holdClauseRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  ClauseRef,
  ArgumentsMalformed | NotAContract | RecordAbsent | PassageUnknown | VersionUnknown | ClauseNotInText | ClauseHeld
> {
  const args = parseClause(given);
  if (!args.ok) return args;
  const parsed = parsePortionPath(args.value.path);
  const path = parsed.ok ? parsed.path : null;
  const at = passage(args.value.passage);
  const requires = requirements(args.value.requires);
  if (path === null || at === null || requires === null || requires.length > PASSAGES_MAX)
    return refuse("arguments_malformed");
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  // Sight first: a caller who may not see a passage learns nothing of the clauses held beside it.
  const quoted = [at, ...requires.map((one) => one.quoted)];
  if (!quoted.every((one) => state.sees(ctx, one.document))) return refuse("passage_unknown");
  return transact(state.store, attribution(ctx), (tx) => {
    const index = indexed(state, contract, tx);
    if (index === null) return refuse("record_absent");
    const number = args.value.version;
    if (index.instrument === null || number < 1 || number > versionCount(state, contract, tx))
      return refuse("version_unknown");
    const version = heldVersion(state, ctx, index.bundle, number);
    if (!quoted.every((one) => heldWithin(one, version.text))) return refuse("clause_not_in_text");
    if (version.clauses.some((clause) => clause.path === path)) return refuse("clause_held");
    const revised: HeldVersion = { ...version, clauses: [...version.clauses, { path, passage: at, requires }] };
    reviseRecord(state, tx, ctx, index.bundle, heldRecord(state, ctx, index.bundle), [revised]);
    return accept({ instrument: index.instrument, version: version.version, path });
  });
}

/** The bound given, its clause resolved in the contract's own instrument; `null` where no clause is held at that
 *  version and path, or the call may not see its passage, which `clauseAt` answers alike. */
function clauseBound(
  state: ContractsState,
  ctx: CallContext,
  index: Indexed,
  count: number,
  bound: GivenBound,
): PeriodBound | null {
  if (!bound.stated) return bound;
  const { version, path } = bound.cites;
  if (index.instrument === null || version > count) return null;
  const clause = heldVersion(state, ctx, index.bundle, version).clauses.find((one) => one.path === path);
  if (clause === undefined || !state.sees(ctx, clause.passage.document)) return null;
  return {
    stated: true,
    value: bound.value,
    cites: { instrument: index.instrument, version: version as VersionNumber, path },
  };
}

/** Sets the period: each bound stated with the clause of the contract's held terms that states it, or not stated; the
 *  validity form is made from the bounds in the same write. */
// canon:dwgb6w — A contract's period is its start, its end and its longest extension, each citing its clause
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:ajd3xa — Validity has one form everywhere, so "as of a date" is one read across dimensions
export async function setPeriodRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<Period, ArgumentsMalformed | NotAContract | RecordAbsent | ClauseUnknown | PeriodInverted> {
  const args = parsePeriod(given);
  if (!args.ok) return args;
  const bounds = [boundOf(args.value.start), boundOf(args.value.end), boundOf(args.value.longestExtension)];
  if (bounds.some((bound) => bound === undefined)) return refuse("arguments_malformed");
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  return transact(state.store, attribution(ctx), (tx) => {
    const index = indexed(state, contract, tx);
    if (index === null) return refuse("record_absent");
    const count = versionCount(state, contract, tx);
    const cited = bounds.map((bound) => clauseBound(state, ctx, index, count, bound as GivenBound));
    const [start, end, longestExtension] = cited;
    if (start == null || end == null || longestExtension == null) return refuse("clause_unknown");
    if (periodInverted(start, end, longestExtension)) return refuse("period_inverted");
    const period = periodOf(start, end, longestExtension);
    reviseRecord(state, tx, ctx, index.bundle, { ...heldRecord(state, ctx, index.bundle), period }, []);
    return accept(period);
  });
}
