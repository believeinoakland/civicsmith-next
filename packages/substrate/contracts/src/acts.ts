// The acts on a contract's own record: recording it with its kind, correcting the kind, holding each version of its
// terms and each clause, and setting its period. Each runs in one transaction on contracts' handle, which the record's
// write joins, so the index and the bundle land together or not at all.

import { instrumentKey, parsePortionPath } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { sql, transact } from "@civicsmith/kernel-store";
import { type CitedPassage, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  CitationRefused,
  ClauseHeld,
  ClauseNotInText,
  ClauseRef,
  ClauseUnknown,
  ContractInstrument,
  ContractRecord,
  DocumentNotInUse,
  HeldPassage,
  InstrumentHeld,
  InstrumentKeyUnresolved,
  KindUnknown,
  NotAContract,
  Period,
  PeriodBound,
  PeriodInverted,
  RecordAbsent,
  RecordHeld,
  TextMalformed,
  VersionNumber,
  VersionStale,
  VersionUnknown,
} from "../contract.ts";
import {
  createRecord,
  dateVersion,
  earned,
  type HeldVersion,
  heldRecord,
  heldVersion,
  type Indexed,
  indexed,
  recordOf,
  reviseRecord,
  versionCount,
} from "./bundle.ts";
import { citePassage, documentsInUse } from "./citations.ts";
import {
  isKind,
  PRODUCED_BY,
  parseClause,
  parseKind,
  parsePeriod,
  parseRecordContract,
  parseTerms,
} from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { documentId, heldWithin, passage, passages, requirements, unpublishedAtSource } from "./passages.ts";
import { boundOf, type GivenBound, periodInverted, periodOf, UNSTATED } from "./period.ts";
import { seen } from "./sight.ts";
import type { ContractsState } from "./state.ts";
import { runIn, text } from "./state.ts";
import { REASON_MAX } from "./subcontracts.ts";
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

/** The passages as they are held, or the first refusal of one. Asked before the act's transaction, which cannot wait,
 *  and answered at its place among the act's refusals. */
async function citeAll(
  state: ContractsState,
  ctx: CallContext,
  given: readonly CitedPassage[],
): Promise<Outcome<readonly HeldPassage[], CitationRefused, OffendingItems>> {
  const held: HeldPassage[] = [];
  for (const one of given) {
    const cited = await citePassage(state.record, ctx, one);
    if (!cited.ok) return cited;
    held.push(cited.value);
  }
  return accept(held);
}

const attribution = (ctx: CallContext) => ({ producedBy: PRODUCED_BY, actor: ctx.caller });

/** Records the contract's own record with its kind, no terms and its period not stated. No party is asked for. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
export async function recordContractRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<ContractRecord, ArgumentsMalformed | NotAContract | RecordHeld | KindUnknown | TextMalformed> {
  const args = parseRecordContract(given);
  if (!args.ok) return args;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  const kind = args.value.kind;
  if (!isKind(kind)) return refuse("kind_unknown");
  const reason = args.value.reason.trim();
  if (reason.length === 0 || reason.length > REASON_MAX) return refuse("text_malformed");
  return transact(state.store, attribution(ctx), (tx) => {
    if (indexed(state, contract, tx) !== null) return refuse("record_held");
    createRecord(state, tx, ctx, { contract, kind, instrument: null, period: UNSTATED }, reason);
    return accept({ contract, kind, terms: null, period: UNSTATED, grade: earned([]) });
  });
}

/** Corrects the record's kind, answering the record as the call may see it. */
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
    return accept(seen(state, ctx, recordOf(state, ctx, contract, { ...index, kind })));
  });
}

/** The version of the terms an act held, in its instrument. */
type Held = { readonly instrument: ContractInstrument; readonly version: VersionNumber };
type HoldTermsCode =
  | ArgumentsMalformed
  | NotAContract
  | RecordAbsent
  | CitationRefused
  | InstrumentKeyUnresolved
  | InstrumentHeld
  | VersionUnknown
  | VersionStale;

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
): Answer<Held, HoldTermsCode> {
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
  const cited = await citeAll(state, ctx, held);
  return transact<Held, HoldTermsCode>(state.store, attribution(ctx), (tx) => {
    const index = indexed(state, contract, tx);
    if (index === null) return refuse("record_absent");
    const latest = versionCount(state, contract, tx);
    if (follows !== null && follows > latest) return refuse("version_unknown");
    if ((follows ?? 0) !== latest) return refuse("version_stale");
    // The first text is not an amendment; every later one is.
    if ((latest === 0) !== (amendedBy === null)) return refuse("arguments_malformed");
    if (!cited.ok) return cited;
    const rests = [...cited.value.map((one) => one.document), ...(amendedBy === null ? [] : [amendedBy])];
    const used = documentsInUse(state.record, ctx, rests);
    if (!used.ok) return used;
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
      { version, text: cited.value, amendedBy, clauses: [] },
    ]);
    dateVersion(tx, contract, version, made, ctx);
    return accept({ instrument, version });
  });
}

type HoldClauseCode =
  ArgumentsMalformed | NotAContract | RecordAbsent | CitationRefused | VersionUnknown | ClauseNotInText | ClauseHeld;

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
): Answer<ClauseRef, HoldClauseCode> {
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
  const cited = await citeAll(state, ctx, [at, ...requires.map((one) => one.quoted)]);
  if (!cited.ok) return cited;
  const quoted = cited.value;
  return transact<ClauseRef, HoldClauseCode>(state.store, attribution(ctx), (tx) => {
    const index = indexed(state, contract, tx);
    if (index === null) return refuse("record_absent");
    const number = args.value.version;
    if (index.instrument === null || number < 1 || number > versionCount(state, contract, tx))
      return refuse("version_unknown");
    const version = heldVersion(state, ctx, index.bundle, number);
    if (!quoted.every((one) => heldWithin(one, version.text))) return refuse("clause_not_in_text");
    if (version.clauses.some((clause) => clause.path === path)) return refuse("clause_held");
    const rests = quoted.map((one) => one.document);
    const used = documentsInUse(state.record, ctx, rests);
    if (!used.ok) return used;
    const [held = at, ...required] = quoted;
    const clause = { path, passage: held, requires: required.map((one) => ({ quoted: one })), by: ctx.caller };
    const revised: HeldVersion = { ...version, clauses: [...version.clauses, clause] };
    reviseRecord(state, tx, ctx, index.bundle, heldRecord(state, ctx, index.bundle), [revised]);
    return accept({ instrument: index.instrument, version: version.version, path });
  });
}

/** The bound given, its clause resolved in the contract's own instrument; refused where no clause is held at that
 *  version and path, or the call may not see its passage, which `clauseAt` answers alike, and where the clause's
 *  document is out of use, since the act rests a date on it. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function clauseBound(
  state: ContractsState,
  ctx: CallContext,
  index: Indexed,
  count: number,
  bound: GivenBound,
): Outcome<PeriodBound, ClauseUnknown | DocumentNotInUse, OffendingItems> {
  if (!bound.stated) return accept(bound);
  const { version, path } = bound.cites;
  if (index.instrument === null || version > count) return refuse("clause_unknown");
  const clause = heldVersion(state, ctx, index.bundle, version).clauses.find((one) => one.path === path);
  if (clause === undefined) return refuse("clause_unknown");
  const used = documentsInUse(state.record, ctx, [clause.passage.document]);
  if (!used.ok) return used.code === "document_not_in_use" ? { ...used, code: used.code } : refuse("clause_unknown");
  const cites: ClauseRef = { instrument: index.instrument, version: version as VersionNumber, path };
  return accept({ stated: true, value: bound.value, cites });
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
): Answer<
  Period,
  ArgumentsMalformed | NotAContract | RecordAbsent | ClauseUnknown | DocumentNotInUse | PeriodInverted
> {
  const args = parsePeriod(given);
  if (!args.ok) return args;
  const bounds = [boundOf(args.value.start), boundOf(args.value.end), boundOf(args.value.longestExtension)];
  if (bounds.some((bound) => bound === undefined)) return refuse("arguments_malformed");
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  return transact<Period, RecordAbsent | ClauseUnknown | DocumentNotInUse | PeriodInverted>(
    state.store,
    attribution(ctx),
    (tx) => {
      const index = indexed(state, contract, tx);
      if (index === null) return refuse("record_absent");
      const count = versionCount(state, contract, tx);
      const cited: PeriodBound[] = [];
      for (const bound of bounds) {
        const read = clauseBound(state, ctx, index, count, bound as GivenBound);
        if (!read.ok) return read;
        cited.push(read.value);
      }
      const [start, end, longestExtension] = cited as [PeriodBound, PeriodBound, PeriodBound];
      if (periodInverted(start, end, longestExtension)) return refuse("period_inverted");
      const period = periodOf(start, end, longestExtension);
      reviseRecord(state, tx, ctx, index.bundle, { ...heldRecord(state, ctx, index.bundle), period }, []);
      return accept(period);
    },
  );
}
