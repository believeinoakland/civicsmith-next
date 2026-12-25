// The state of patterns, which its handle is: the store handle, the holds, handles and readers it is given, and the
// clock. It holds nothing read from storage, so nothing outlives a request.
import type { PositionReader } from "@civicsmith/kernel-authority";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, type RecordHold } from "@civicsmith/kernel-record";
import {
  type Clock,
  type PackageStore,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { ContributeReader } from "@civicsmith/substrate-money";
import type { Obligations } from "@civicsmith/substrate-obligations";
import { eventOf, type Time } from "@civicsmith/substrate-time";
import type { PatternsStart } from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";

export class PatternsState {
  readonly #store: PackageStore;
  readonly #record: RecordHold;
  readonly #time: Time;
  readonly obligations: Obligations;
  readonly contribute: ContributeReader;
  readonly #position: PositionReader;
  readonly #clock: Clock;

  constructor(given: PatternsStart) {
    this.#store = given.store;
    this.#record = given.record;
    this.#time = given.time;
    this.obligations = given.obligations;
    this.contribute = given.contribute;
    this.#position = given.position;
    this.#clock = given.clock;
  }

  static of(value: unknown): PatternsState {
    if (!(value instanceof PatternsState)) throw new TypeError("patterns: the handle was not made by startPatterns");
    return value;
  }

  /** Whether the call may see an id that a result rests on: an event through time, anything else through the record. */
  sees(ctx: CallContext, id: string): boolean {
    return id.startsWith("EVT-")
      ? eventOf(this.#time, ctx, id).ok
      : heldAndVisible(this.#record, ctx, id as Id<string>).ok;
  }

  /** Whether the call's caller has joined a project, whatever their sight of it: custody sees projects never joined. */
  // canon:tzr9r5 — A joined participant who holds contribute switches a detector, pattern or interest check off or on for a project
  joined(ctx: CallContext, project: string): boolean {
    const position = this.#position(ctx, project as Id<string>);
    return position === "joined" || position === "owner";
  }

  /** The present, to the millisecond. */
  now(): Instant {
    return instantAt(this.#clock.now(), "millisecond");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.#store, statement));
  }

  /** Runs the work, which refuses nothing, as one transaction in this package's scope, attributed to the caller. */
  write(ctx: CallContext, work: (tx: Transaction) => void): void {
    const done = transact(this.#store, { producedBy: PRODUCED_BY, actor: ctx.caller }, (tx): Outcome<null, never> => {
      work(tx);
      return { ok: true, value: null };
    });
    if (!done.ok) throw new TypeError("patterns: a transaction was refused");
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`patterns: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own session. */
// canon:vf1wqe — The machine looks, finds, proposes and prepares; a member declares, adopts, determines, files and sends
export const isMember = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null;

/** Whether the call's sight takes in a project; whether its caller has joined it is `joined`'s to say. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);
