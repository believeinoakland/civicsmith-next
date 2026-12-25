// This package's state, which its handle is: what it was given at startup, and the work that outlasted its wait. It holds
// nothing read from storage, so nothing outlives a request.
import type { FileScanner } from "@civicsmith/fleet-file-scanner";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible, wholeRestriction } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, type Row, read, run, type Statement, type Transaction, transact } from "@civicsmith/kernel-store";
import type { FileToolsStart } from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { timer } from "./platform.ts";
import { at } from "./values.ts";

export class ToolsState {
  readonly given: FileToolsStart;
  /** The work that outlasted its wait, by what it is on. It is kept so that it isn't lost, and is joined by whoever
   *  asks for the same meanwhile; should the object end, its claim in storage expires and it is done again. */
  readonly #going = new Map<string, Promise<void>>();

  constructor(start: FileToolsStart) {
    this.given = start;
  }

  get scanner(): FileScanner {
    return this.given.scanner;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return at(this.now());
  }

  /** The id of a tool, which no one can guess. */
  drawn(): string {
    const filled = new Uint8Array(16);
    this.given.randomness.fill(filled);
    return `tool-${[...filled].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs work that refuses nothing as one transaction, attributed to the member whose act it is or to this package. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      transact(this.given.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => ({
        ok: true as const,
        value: work(tx),
      })),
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
}

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: ToolsState, ctx: CallContext): boolean =>
  !ctx.away && ctx.class === "interface" && ctx.session !== null && state.given.activeMember(ctx.caller) === true;

/** Whether the call may see a held document. */
export function sees(state: ToolsState, ctx: CallContext, document: string): boolean {
  const held = heldAndVisible(state.given.record, ctx, document as Id<string>);
  return held.ok && held.value.held === "bundle";
}

/** Whether a document is limited to projects, whoever may see them. */
export const isLimited = (state: ToolsState, document: Id<string>): boolean =>
  wholeRestriction(state.given.record, document) !== null;

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`file tools: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
