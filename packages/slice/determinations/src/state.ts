// The state, which the handle is: what the composition root gave. It holds nothing read from storage, so nothing
// outlives a request. Which state each thing goes through, and which one place answers each fact, is in `CLAUDE.md`.
import { type Id, type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareMechanicalOperation, type MechanicalOperation } from "@civicsmith/kernel-record";
import {
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT, PIN_KEY } from "./tables.ts";
import { accept, must } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("determinations"), "the package's own name as an actor");

export class State {
  readonly given: C.DeterminationsStart;
  #renewing: MechanicalOperation | null = null;
  constructor(given: C.DeterminationsStart) {
    this.given = given;
  }
  /** The operation by which a record's document is written anew with no member's act. */
  get renewing(): MechanicalOperation {
    if (this.#renewing === null) throw new TypeError("determinations: its operation was not declared");
    return this.#renewing;
  }
  /** Declares it with the record, once, as this package is started. */
  declareRenewing(): ReturnType<typeof declareMechanicalOperation> {
    const declared = declareMechanicalOperation(this.given.record, "renew_document", ["body", "references"]);
    if (declared.ok) this.#renewing = declared.value;
    return declared;
  }
  static of(handle: C.Determinations | State): State {
    if (!(handle instanceof State)) throw new TypeError("determinations: not a handle of startDeterminations");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers, those the open transaction wrote among them; a statement the store refuses is a defect. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. It awaits nothing. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }

  kept(name: string): string | null {
    const row = this.row(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === null ? null : String(row.value);
  }
  /** An opaque name for something made here: 32 characters drawn at random. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, 32);
  }
  /** Draws the secret of this copy where it has none: at the start, and once a copy was put back, since it never leaves;
   *  and that of the pins, which a copy put back holds unless it is one without what is for administrators. It takes a
   *  transaction of its own. */
  makeSecret(): void {
    const isPinned = this.row(sql`SELECT 1 AS one FROM ${PIN_KEY}`) !== null;
    if (this.kept("secret") !== null && isPinned) return;
    const [made, ofPins] = [`${this.drawn()}${this.drawn()}`, `${this.drawn()}${this.drawn()}`];
    this.transact(null, (tx) => {
      if (this.kept("secret") === null) keep(tx, "secret", made);
      if (!isPinned) runIn(tx, sql`INSERT INTO ${PIN_KEY} (one, secret) VALUES (1, ${ofPins})`);
      return accept(true);
    });
  }
  /** What is pinned in the place of words that may go: a digest under the pins' secret, and which secret that was. */
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  pinnedUnder(...parts: readonly string[]): { readonly under: string; readonly says: string } {
    const row = this.row(sql`SELECT secret FROM ${PIN_KEY}`);
    if (row === null) throw new TypeError("determinations: no secret of the pins was drawn");
    const digest = (...of: readonly string[]) => sha256([String(row.secret), ...of].join("\n"));
    return { under: digest("under").slice(0, 16), says: digest("says", ...parts) };
  }
  /** A digest that nobody without the secret can make again, or learn anything of what is under it by trying. */
  sealed(...parts: readonly string[]): string {
    const secret = this.kept("secret");
    if (secret === null) throw new TypeError("determinations: no secret was drawn");
    return sha256([secret, ...parts].join("\n"));
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
export const idOf = (value: unknown): Id<string> => String(value) as Id<string>;
