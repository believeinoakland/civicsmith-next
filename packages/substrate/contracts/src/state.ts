// Contracts' state, which its handle is: the store handle, the record hold, entities' handle, the jurisdiction reader, the clock,
// the name `kernel/dimension` gave `subcontract_of`, and the two slots the composition root fills at startup. It holds
// nothing read from storage, so nothing outlives a request; the slots close at the first call it serves.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { passageStands } from "@civicsmith/kernel-passages";
import {
  heldAndVisible,
  type MechanicalOperation,
  originalsOf,
  type RecordHold,
  readBundle,
  type VersionKey,
} from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
} from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId, Entities, JurisdictionReader } from "@civicsmith/substrate-entities";
import type { ContractMoneyReader, PartyReader } from "../contract.ts";

export class ContractsState {
  readonly store: PackageStore;
  readonly record: RecordHold;
  readonly entities: Entities;
  readonly #jurisdiction: JurisdictionReader;
  readonly #clock: Clock;
  subcontractOf: RelationshipKindName | null = null;
  /** The operation by which a bundle is written without what an expunged document said, once registered. */
  operation: MechanicalOperation | null = null;
  partyReader: PartyReader | null = null;
  moneyReader: ContractMoneyReader | null = null;
  #served = false;

  constructor(
    store: PackageStore,
    record: RecordHold,
    entities: Entities,
    jurisdiction: JurisdictionReader,
    clock: Clock,
  ) {
    this.store = store;
    this.record = record;
    this.entities = entities;
    this.#jurisdiction = jurisdiction;
    this.#clock = clock;
  }

  static of(value: unknown): ContractsState {
    if (!(value instanceof ContractsState)) throw new TypeError("contracts: the handle was not made by startContracts");
    return value;
  }

  /** Marks that a call has been served, which closes the slots. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  serve(): void {
    this.#served = true;
  }

  get served(): boolean {
    return this.#served;
  }

  get clock(): Clock {
    return this.#clock;
  }

  /** The year, in UTC, of the clock's present: the year a new bundle's id carries. Ids are hints; nothing reads the
   *  year back out of one. */
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  year(): number {
    return new Date(this.#clock.now()).getUTCFullYear();
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** When something read now of documents is held as made: the present, or just after the present file of one took its
   *  place where the clock hasn't moved since, so that it is never taken for read in the one before. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  readAt(...documents: readonly string[]): Instant {
    const since = documents.flatMap((one) => originalsOf(this.record, one as Id<string>).gone.at(-1)?.at ?? []);
    return instantAt(Math.max(this.#clock.now(), ...since.map((at) => Date.parse(at) + 1)), "millisecond");
  }

  /** The jurisdiction the active profiles read as, read afresh at each call. */
  jurisdiction(): ReturnType<JurisdictionReader> {
    return this.#jurisdiction();
  }

  /** Whether the record holds the document as a bundle and the call's sight may see it. */
  // canon:chgaaz — No world fact references a hypothesis, and a check at the store refuses one in a leg, a total, a check or an absence level
  sees(ctx: CallContext, document: DocumentId): boolean {
    const held = heldAndVisible(this.record, ctx, document as Id<string>);
    return held.ok && held.value.held === "bundle";
  }

  /** Whether the call may see a passage kept at that instant: it sees its document, and the passage was read in the
   *  file that document has now. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  seesPassage(ctx: CallContext, passage: CitedPassage, at: Instant): boolean {
    return this.sees(ctx, passage.document) && this.stands(passage, at);
  }

  /** Whether a passage kept at that instant was read in the file its document has now, whoever may see it. */
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  stands(passage: CitedPassage, at: Instant): boolean {
    return passageStands(this.record, passage as Parameters<typeof passageStands>[1], at);
  }

  /** The live version of a document, or `null` where the call may not see it. Compared, and never kept. */
  versionOf(ctx: CallContext, document: Id<string>): VersionKey | null {
    const read = readBundle(this.record, ctx, document);
    return read.ok ? read.value.version : null;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`contracts: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

export const text = (value: unknown): string => String(value);
