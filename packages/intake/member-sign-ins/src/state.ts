// This package's state, which its handle is: what it was given at startup. It holds nothing read from storage, so nothing
// outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { MemberSignIns, MemberSignInsStart } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";

/** What this package writes on no one's behalf is written as its own. */
const ITSELF: Actor = must(parseActor(PACKAGE_NAME), "this package's own name");

export class MemberSignInsState {
  readonly store: MemberSignInsStart["store"];
  readonly ops: MemberSignInsStart["ops"];
  readonly scheduler: MemberSignInsStart["scheduler"];
  readonly fetching: MemberSignInsStart["fetching"];
  readonly contribute: MemberSignInsStart["contribute"];
  readonly activeMember: MemberSignInsStart["activeMember"];
  readonly lastDeparture: MemberSignInsStart["lastDeparture"];
  readonly browser: MemberSignInsStart["browser"];
  readonly clock: MemberSignInsStart["clock"];
  readonly randomness: MemberSignInsStart["randomness"];

  constructor(start: MemberSignInsStart) {
    this.store = start.store;
    this.ops = start.ops;
    this.scheduler = start.scheduler;
    this.fetching = start.fetching;
    this.contribute = start.contribute;
    this.activeMember = start.activeMember;
    this.lastDeparture = start.lastDeparture;
    this.browser = start.browser;
    this.clock = start.clock;
    this.randomness = start.randomness;
  }

  static of(value: MemberSignIns): MemberSignInsState {
    const given: object = value;
    if (!(given instanceof MemberSignInsState))
      throw new TypeError("member-sign-ins: the handle was not made by startMemberSignIns");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return instantAt(this.clock.now(), "millisecond");
  }

  /** Bytes no one can guess, in hexadecimal. */
  drawn(bytes: number): string {
    const filled = new Uint8Array(bytes);
    this.randomness.fill(filled);
    return [...filled].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the member whose act it is, or to this package itself. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    const done = transact(this.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => ({
      ok: true as const,
      value: work(tx),
    }));
    return must(done, "a transaction");
  }

  /** Runs one writing statement in a transaction of its own. */
  put(statement: Statement, actor: Actor | null = null): void {
    this.write(actor, (tx) => void runIn(tx, statement));
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`member-sign-ins: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: MemberSignInsState, ctx: CallContext): boolean =>
  ctx.class === "interface" && ctx.session !== null && state.activeMember(ctx.caller) === true;
