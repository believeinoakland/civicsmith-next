// The reads of a contract's record: the record with whether any party is recorded, a page of records by kind, a clause
// by its reference, and the money read over a contract through the slot `substrate/money` fills. Every passage is read
// with the call's sight: a part of the text, a clause or a requirement in a document the call may not see is left out,
// and an amending document it may not see and a period bound citing a clause whose passage it may not see are withheld.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type {
  ArgumentsMalformed,
  Clause,
  ClauseRef,
  ClauseUnknown,
  ContractMoney,
  ContractRead,
  ContractRecord,
  DebtServiceRow,
  KindUnknown,
  MoneyUnread,
  NotAContract,
  NotADebtInstrument,
  PartiesRecorded,
  Period,
  RecordAbsent,
} from "../contract.ts";
import { contractOf } from "./acts.ts";
import { clauseOf, heldVersion, indexed, recordOf, versionCount } from "./bundle.ts";
import { isKind, parseContract, parseOfKind } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject } from "./passages.ts";
import { periodSeen } from "./period.ts";
import { type ContractsState, text } from "./state.ts";
import { CONTRACT } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most records one page of `contractsOfKind` holds. */
const PAGE_MAX = 500;

/** The record with what the call may not see left out: a version's text passages and clauses in documents it may not
 *  see, and a clause's requirements so too; and the document that amended a version, and each period bound citing a
 *  clause, withheld where it may not see the document or the clause. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
function seen(state: ContractsState, ctx: CallContext, record: ContractRecord): ContractRecord {
  const sees = (document: string) => state.sees(ctx, document as Id<string>);
  const versions = (record.terms?.versions ?? []).map((version) => ({
    ...version,
    text: version.text.filter((one) => sees(one.document)),
    amendedBy: version.amendedBy === null || sees(version.amendedBy) ? version.amendedBy : ("withheld" as const),
    clauses: version.clauses.flatMap((clause): Clause[] =>
      sees(clause.passage.document)
        ? [{ ...clause, requires: clause.requires.filter((one) => sees(one.quoted.document)) }]
        : [],
    ),
  }));
  // A bound cites a clause of the contract's own terms; it is seen where that clause is.
  const clauseSeen = (ref: ClauseRef) =>
    versions.some((one) => one.version === ref.version && one.clauses.some((clause) => clause.path === ref.path));
  const period = periodSeen(record.period, clauseSeen);
  return record.terms === null ? { ...record, period } : { ...record, terms: { ...record.terms, versions }, period };
}

/** Whether any party of the contract is recorded, through the registered reader: unread while none is registered or
 *  it refuses, never none recorded. */
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
function partiesOf(state: ContractsState, ctx: CallContext, contract: EntityId): PartiesRecorded {
  const reader = state.partyReader;
  if (reader === null) return { parties: "unread", refused: null };
  const read = reader(ctx, contract);
  if (!read.ok) return { parties: "unread", refused: read.code };
  return read.value ? { parties: "recorded" } : { parties: "none_recorded" };
}

/** The contract's record, with whether any party is recorded. */
export async function readContractRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<ContractRead, ArgumentsMalformed | NotAContract | RecordAbsent> {
  const args = parseContract(given);
  if (!args.ok) return args;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  const index = indexed(state, contract);
  if (index === null) return refuse("record_absent");
  return accept({
    ...seen(state, ctx, recordOf(state, ctx, contract, index)),
    parties: partiesOf(state, ctx, contract),
  });
}

/** The contract's period as `readContract` answers it, read synchronously: each bound citing a clause the call may
 *  not see withheld. */
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
export function periodOfRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Outcome<Period, NotAContract | RecordAbsent> {
  const contract = contractOf(state, ctx, given);
  if (contract === null) return refuse("not_a_contract");
  const index = indexed(state, contract);
  if (index === null) return refuse("record_absent");
  return accept(seen(state, ctx, recordOf(state, ctx, contract, index)).period);
}

/** A page of records of a kind (or of every kind), in the order of their contracts' ids, after the contract named. */
export async function contractsOfKindRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly items: readonly ContractRecord[]; readonly next: string | null },
  ArgumentsMalformed | KindUnknown
> {
  const args = parseOfKind(given);
  if (!args.ok) return args;
  const { kind, after, limit } = args.value;
  if (limit < 1 || limit > PAGE_MAX) return refuse("arguments_malformed");
  if (kind !== null && !isKind(kind)) return refuse("kind_unknown");
  const from = after ?? "";
  const rows =
    kind === null
      ? state.rows(
          sql`SELECT entity, bundle, kind, instrument FROM ${CONTRACT} WHERE entity > ${from} ORDER BY entity LIMIT ${limit + 1}`,
        )
      : state.rows(
          sql`SELECT entity, bundle, kind, instrument FROM ${CONTRACT} WHERE kind = ${kind} AND entity > ${from} ORDER BY entity LIMIT ${limit + 1}`,
        );
  const page = rows.slice(0, limit);
  const items = page.map((row) => {
    const contract = text(row.entity) as EntityId;
    const index = indexed(state, contract);
    if (index === null) throw new TypeError("contracts: a listed contract has no index row");
    return seen(state, ctx, recordOf(state, ctx, contract, index));
  });
  return accept({ items, next: rows.length > limit ? (items.at(-1)?.contract ?? null) : null });
}

/** The index row of the instrument a reference names: by its key, or, for the instrument whose key reads unpublished
 *  at source, by the contract it names; `undefined` where none is held or the reference is not of either form. */
// canon:dfzs9q — A contract whose body publishes no number is held from its captured text
function instrumentRow(state: ContractsState, instrument: unknown) {
  if (typeof instrument === "string")
    return state.rows(sql`SELECT entity, bundle FROM ${CONTRACT} WHERE instrument = ${instrument}`)[0];
  if (!isObject(instrument) || instrument.key !== "unpublished_at_source" || typeof instrument.contract !== "string")
    return undefined;
  return state.rows(
    sql`SELECT entity, bundle FROM ${CONTRACT} WHERE entity = ${instrument.contract} AND unpublished = 1`,
  )[0];
}

/** The clause held at the reference, with its contract, where the call may see its passage. */
// canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
// canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
export function clauseAtRun(
  state: ContractsState,
  ctx: CallContext,
  ref: ClauseRef,
): Outcome<{ readonly contract: EntityId; readonly clause: Clause }, ClauseUnknown> {
  state.serve();
  const row = instrumentRow(state, ref.instrument);
  if (row === undefined) return refuse("clause_unknown");
  const contract = text(row.entity) as EntityId;
  const number = Number(ref.version);
  if (!Number.isSafeInteger(number) || number < 1 || number > versionCount(state, contract))
    return refuse("clause_unknown");
  const version = heldVersion(state, ctx, text(row.bundle) as Id<string>, number);
  const clause = version.clauses.find((one) => one.path === ref.path);
  if (clause === undefined || !state.sees(ctx, clause.passage.document)) return refuse("clause_unknown");
  return accept({
    contract,
    clause: { ...clauseOf(clause), requires: clause.requires.filter((one) => state.sees(ctx, one.quoted.document)) },
  });
}

/** The contract named, with its record's kind, or the refusal a money read meets first. */
function moneyTarget(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
):
  | { readonly ok: true; readonly contract: EntityId; readonly debt: boolean }
  | { readonly ok: false; readonly code: ArgumentsMalformed | NotAContract | RecordAbsent } {
  const args = parseContract(given);
  if (!args.ok) return args;
  const contract = contractOf(state, ctx, args.value.contract);
  if (contract === null) return refuse("not_a_contract");
  const index = indexed(state, contract);
  if (index === null) return refuse("record_absent");
  return { ok: true, contract, debt: index.kind === "debt_instrument" };
}

/** What was committed and what was paid on the contract, read over money facts through the registered reader at the
 *  moment asked; nothing is stored. */
// canon:1wwb06 — Each fact about a contract lives in its owner's home
// canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
export async function contractValueRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<ContractMoney, ArgumentsMalformed | NotAContract | RecordAbsent | MoneyUnread | ForeignCode> {
  const target = moneyTarget(state, ctx, given);
  if (!target.ok) return target;
  if (state.moneyReader === null) return refuse("money_unread");
  return state.moneyReader.money(ctx, target.contract);
}

/** A debt instrument's debt-service schedule, read over its money facts of kind debt through the registered reader. */
// canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
export async function debtServiceRun(
  state: ContractsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  readonly DebtServiceRow[],
  ArgumentsMalformed | NotAContract | RecordAbsent | NotADebtInstrument | MoneyUnread | ForeignCode
> {
  const target = moneyTarget(state, ctx, given);
  if (!target.ok) return target;
  if (!target.debt) return refuse("not_a_debt_instrument");
  if (state.moneyReader === null) return refuse("money_unread");
  return state.moneyReader.debtService(ctx, target.contract);
}
