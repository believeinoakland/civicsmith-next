// This package's state, which its handle is: what it was given at startup, the slot the inbox fills, and the work that
// outlasted its wait. It holds nothing read from storage, so nothing outlives a request.
import { type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Row, read, run, type Statement, type Transaction, transact } from "@civicsmith/kernel-store";
import type { SafeViews, SafeViewsStart, WaitingFileReader } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { timer } from "./platform.ts";

export class ViewsState {
  readonly given: SafeViewsStart;
  readonly slots: { waiting: WaitingFileReader | null } = { waiting: null };
  /** The work that outlasted its wait, by what it is on. It is kept so that it isn't lost, and is joined by whoever
   *  asks for the same meanwhile; should the object end, its claim in storage expires and it is done again. */
  readonly #going = new Map<string, Promise<void>>();

  constructor(start: SafeViewsStart) {
    this.given = start;
  }

  static of(value: SafeViews): ViewsState {
    const given: object = value;
    if (!(given instanceof ViewsState)) throw new TypeError("safe views: the handle was not made by startSafeViews");
    return given;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** An id no one can guess, for a claim. */
  drawn(): string {
    const filled = new Uint8Array(16);
    this.given.randomness.fill(filled);
    return `claim-${[...filled].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work that refuses nothing as one transaction, attributed to this package alone. */
  // canon:dzsrsj — No record is kept of who opened, downloaded or asked about which file
  write(work: (tx: Transaction) => void): void {
    must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: ITSELF }, (tx) => {
        work(tx);
        return { ok: true as const, value: true };
      }),
      "a transaction",
    );
  }

  /** Has the alarm set for the work this package now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }

  /** Waits for a piece of work so long and no longer; one still going on under the same name is joined, not begun
   *  again. What work leaves owing when it ends after its wait is owed by no act or firing, so its end arms the alarm.
   *  Work that fails after its wait is dropped: its claim expires, and the next run takes it up. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  async within(name: string, milliseconds: number, work: () => Promise<void>): Promise<void> {
    let going = this.#going.get(name);
    if (going === undefined) {
      going = work().finally(() => this.#going.delete(name));
      this.#going.set(name, going);
    }
    const settled = going;
    const wait = timer(milliseconds);
    try {
      const isLate = await Promise.race([settled.then(() => false), wait.ended.then(() => true)]);
      if (isLate) settled.then(() => this.arm()).catch(() => undefined);
    } finally {
      wait.stop();
      settled.catch(() => undefined);
    }
  }

  /** Whether work of that name is going on now. */
  isGoing(name: string): boolean {
    return this.#going.has(name);
  }
}

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: ViewsState, ctx: CallContext): boolean =>
  !ctx.away && ctx.class === "interface" && ctx.session !== null && state.given.activeMember(ctx.caller) === true;

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

export const digestOf = (value: unknown): Sha256Hex => must(parseSha256(value), "a digest kept here");

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`safe views: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
