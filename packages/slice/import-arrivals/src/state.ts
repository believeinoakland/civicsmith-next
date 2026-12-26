// This package's state, which its handle is: what the composition root gave it. It holds nothing read from storage, so
// nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  acquireClaim,
  parseActor,
  type Row,
  read,
  releaseClaim,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { ImportArrivals, ImportArrivalsStart } from "../contract.ts";
import { drawn } from "./ids.ts";
import { CLAIM_MS } from "./limits.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED, SECRET } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-import-arrivals"), "this package's own name as an actor");

export class ArrivalsState {
  readonly given: ImportArrivalsStart;

  constructor(given: ImportArrivalsStart) {
    this.given = given;
  }

  static of(value: ImportArrivals | ArrivalsState): ArrivalsState {
    if (!(value instanceof ArrivalsState))
      throw new TypeError("import-arrivals: the handle was not made by startImportArrivals");
    return value;
  }

  /** The present, in milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  has(statement: Statement): boolean {
    return this.row(statement) !== null;
  }

  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    const actor: Actor = ctx?.caller ?? ITSELF;
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  /** Runs work that refuses nothing as one transaction. */
  write<T>(ctx: CallContext | null, work: (tx: Transaction) => T): T {
    return must(
      this.transact(ctx, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }

  /** The secret positions are sealed under, drawn where the store holds none, as at the first start and in a copy put
   *  back. */
  secret(): string {
    const held = () => textOrNull(this.row(sql`SELECT secret FROM ${SECRET} WHERE one = 1`)?.secret);
    const secret = held();
    if (secret !== null) return secret;
    const made = drawn(this.given.randomness);
    this.write(null, (tx) => runIn(tx, sql`INSERT INTO ${SECRET} (one, secret) VALUES (1, ${made})`));
    return made;
  }

  /** How far a feed was read, `null` at its start. */
  reached(name: string): number | null {
    const row = this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`);
    return row === null ? null : Number(row.value);
  }

  /** Does a piece of work under a claim on it; or, where another run holds it, or was stopped with it, answers until
   *  when, for the work to be looked at again then. */
  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  // canon:amzw46 — A claim carries its time and expires by itself
  async claimed(key: string, work: () => Promise<unknown>): Promise<{ readonly heldUntil: number } | null> {
    const claim = acquireClaim(this.given.store, key, ITSELF, CLAIM_MS);
    if (!claim.ok) return { heldUntil: Date.parse(claim.until ?? this.instant()) + 1 };
    try {
      await work();
      return null;
    } finally {
      releaseClaim(this.given.store, claim.value);
    }
  }
}

export const handleOf = (state: ArrivalsState): ImportArrivals => {
  const handle: object = state;
  return handle as ImportArrivals;
};

export function setReached(tx: Transaction, name: string, value: number): void {
  runIn(
    tx,
    sql`INSERT INTO ${REACHED} (name, value) VALUES (${name}, ${value}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`import-arrivals: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:97q32s — A member authors every transition that binds
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export function actRefused(state: ArrivalsState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
