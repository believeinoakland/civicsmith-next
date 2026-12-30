// Starting contracts: its bundle's checks and what its files name registered with the record, `subcontract_of` with
// `kernel/dimension`, its ops provided, and its handle made; and the slots the composition root fills before the first
// call.
import { type DimensionHold, type RelationshipKindName, registerDimension } from "@civicsmith/kernel-dimension";
import type { Outcome } from "@civicsmith/kernel-grammar";
import {
  type CallContext,
  type DryRunMismatch,
  type OpNameTaken,
  type OpNotOwned,
  type PackageOps,
  provideOp,
} from "@civicsmith/kernel-ops";
import {
  declareMechanicalOperation,
  type RecordHold,
  registerCheck,
  registerFileReferences,
  registerFocusReader,
} from "@civicsmith/kernel-record";
import type { Clock, PackageStore } from "@civicsmith/kernel-store";
import type { Entities, EntityId, JurisdictionReader } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import type {
  ClauseRef,
  ContractMoneyReader,
  Contracts,
  MoneyReaderClosed,
  NotAContract,
  PartyReader,
  PartyReaderClosed,
  Period,
  RecordAbsent,
  RegistrationRefused,
} from "../contract.ts";
import { holdClauseRun, holdTermsRun, recordContractRun, setKindRun, setPeriodRun } from "./acts.ts";
import { recordFormed, recordOnce } from "./checks.ts";
import {
  CONTRACT_TYPE,
  contractsOfKind,
  contractValue,
  debtService,
  holdClause,
  holdTerms,
  joinSubcontract,
  readContract,
  recordContract,
  setKind,
  setPeriod,
  withdrawSubcontract,
} from "./declare.ts";
import { contractFileReferences } from "./file-references.ts";
import { contractsFind } from "./find.ts";
import { accept, refuse } from "./outcome.ts";
import {
  clauseAtRun,
  contractsOfKindRun,
  contractValueRun,
  debtServiceRun,
  periodOfRun,
  readContractRun,
} from "./reads.ts";
import { joinsRemoved } from "./removed.ts";
import { ContractsState } from "./state.ts";
import { HUB_BOUND, joinSubcontractRun, neighboursOf, withdrawSubcontractRun } from "./subcontracts.ts";

/** A handler that marks the call served, which closes the slots, before it runs. */
function served<T>(state: ContractsState, run: (state: ContractsState, ctx: CallContext, given: unknown) => T) {
  return (ctx: CallContext, given: unknown): T => {
    state.serve();
    return run(state, ctx, given);
  };
}

// Every op is provided here, at startup, before the composition root admits a caller. Each handler runs its op's
// parser first, as the door does, so a package's call is held to the same checks as a request from outside.
// canon:p0bxjx — A contract needs no recorded party, and a subcontract is joined to its contract by a relationship from contract to contract
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export function startContracts(
  store: PackageStore,
  ops: PackageOps,
  record: RecordHold,
  dimension: DimensionHold,
  entities: Entities,
  jurisdiction: JurisdictionReader,
  clock: Clock,
): Outcome<
  Contracts,
  RegistrationRefused | OpNotOwned | OpNameTaken | DryRunMismatch,
  { readonly kernel?: string; readonly kernelCode?: string }
> {
  const state = new ContractsState(store, record, entities, jurisdiction, clock);
  for (const check of [recordFormed, recordOnce(state)]) {
    const registered = registerCheck(record, check);
    if (!registered.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: registered.code });
  }
  // The one field it may change is the one that every write refreshes: it takes words out of files, and no more.
  // canon:ja743p — A mechanical write changes only its operation's declared fields
  const operation = declareMechanicalOperation(record, "take_expunged", ["last_updated"]);
  if (!operation.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: operation.code });
  state.operation = operation.value;
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const files = registerFileReferences(record, CONTRACT_TYPE, contractFileReferences(state));
  if (!files.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: files.code });
  // A contract is about no project; one kept to projects' sight would be of those, and still once it is released.
  // canon:zvg7vw — Any member who can see an action, entry, case or project may place a litigation hold on it with a reason, and release it the same way
  const focus = registerFocusReader(record, CONTRACT_TYPE, (_contract, restrictedTo) => accept(restrictedTo ?? []));
  if (!focus.ok) return refuse("registration_refused", { kernel: "kernel/record", kernelCode: focus.code });
  const registered = registerDimension(dimension, {
    recordTypes: [CONTRACT_TYPE],
    relationshipKinds: [{ name: "subcontract_of", graded: true, hubBound: HUB_BOUND, class: "evidenced" }],
    neighbours: (ctx, ask) => {
      if (state.subcontractOf === null) throw new TypeError("contracts: subcontract_of was not registered");
      return neighboursOf(state, state.subcontractOf, ctx, ask);
    },
    removed: (ctx, { node }) => joinsRemoved(state, ctx, node as string as EntityId),
    find: contractsFind(state),
  });
  if (!registered.ok)
    return refuse("registration_refused", { kernel: "kernel/dimension", kernelCode: registered.code });
  const [subcontractOf] = registered.value;
  if (subcontractOf === undefined) throw new TypeError("contracts: the registry named no kind");
  state.subcontractOf = subcontractOf;
  const provisions: readonly Outcome<true, OpNotOwned | OpNameTaken | DryRunMismatch | "standing_check_mismatch">[] = [
    provideOp(ops, recordContract, served(state, recordContractRun), null, null),
    provideOp(ops, setKind, served(state, setKindRun), null, null),
    provideOp(ops, holdTerms, served(state, holdTermsRun), null, null),
    provideOp(ops, holdClause, served(state, holdClauseRun), null, null),
    provideOp(ops, setPeriod, served(state, setPeriodRun), null, null),
    provideOp(ops, joinSubcontract, served(state, joinSubcontractRun), null, null),
    provideOp(ops, withdrawSubcontract, served(state, withdrawSubcontractRun), null, null),
    provideOp(ops, readContract, served(state, readContractRun), null, null),
    provideOp(ops, contractsOfKind, served(state, contractsOfKindRun), null, null),
    provideOp(ops, contractValue, served(state, contractValueRun), null, null),
    provideOp(ops, debtService, served(state, debtServiceRun), null, null),
  ];
  for (const provided of provisions) {
    if (provided.ok) continue;
    // No op names a target, so none is given a standing check, and none can mismatch on one.
    if (provided.code === "standing_check_mismatch")
      throw new TypeError("contracts: an op's provision does not match its declaration (standing_check_mismatch)");
    return refuse(provided.code);
  }
  const held: object = state;
  return accept(held as Contracts);
}

/** The name `kernel/dimension` gave `subcontract_of`. */
export function subcontractKind(contracts: Contracts): RelationshipKindName {
  const name = ContractsState.of(contracts).subcontractOf;
  if (name === null) throw new TypeError("contracts: subcontract_of was not registered");
  return name;
}

/** The clause held at the reference, with its contract. */
export function clauseAt(contracts: Contracts, ctx: CallContext, ref: ClauseRef): ReturnType<typeof C.clauseAt> {
  return clauseAtRun(ContractsState.of(contracts), ctx, ref);
}

/** The contract's period, as the call may see it. */
export function periodOf(
  contracts: Contracts,
  ctx: CallContext,
  contract: unknown,
): Outcome<Period, NotAContract | RecordAbsent> {
  return periodOfRun(ContractsState.of(contracts), ctx, contract);
}

/** Registers the party reader, while none is and no call has been served. */
export function registerPartyReader(contracts: Contracts, reader: PartyReader): Outcome<true, PartyReaderClosed> {
  const state = ContractsState.of(contracts);
  if (state.partyReader !== null || state.served) return refuse("party_reader_closed");
  state.partyReader = reader;
  return accept(true);
}

/** Registers the money reader, while none is and no call has been served. */
export function registerMoneyReader(
  contracts: Contracts,
  reader: ContractMoneyReader,
): Outcome<true, MoneyReaderClosed> {
  const state = ContractsState.of(contracts);
  if (state.moneyReader !== null || state.served) return refuse("money_reader_closed");
  state.moneyReader = reader;
  return accept(true);
}
