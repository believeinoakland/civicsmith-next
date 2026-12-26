// The state behind both handles: what the composition root gave, and the slot filled at startup. It holds nothing read
// from storage, so nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  acquireClaim,
  joinTransaction,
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
import type {
  ImportKeepingStart,
  ImportsHeld,
  ImportsHeldChange,
  ImportsHeldTold,
  ImportsHeldWriter,
} from "../contract.ts";
import { drawn } from "./ids.ts";
import { CLAIM_MS } from "./limits.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED, SECRET } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-import-keeping"), "import-keeping's own name as an actor");

export class HeldState {
  readonly given: ImportKeepingStart;
  /** What `slice/import` does as it is told of a change; `null` until it says. */
  told: ImportsHeldTold | null = null;

  constructor(given: ImportKeepingStart) {
    this.given = given;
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

  /** The caller's open transaction, as this package writes its own tables in it. */
  joined(tx: Transaction): Transaction {
    return joinTransaction(tx, this.given.store);
  }
  /** Runs the work as one transaction of this package's own, attributed to the caller; a refusal it returns undoes it. */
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

  /** Tells of a change in the commit that makes it, whose own rows are written by then. */
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  tell(tx: Transaction, change: ImportsHeldChange): void {
    if (this.told === null) throw new TypeError("import-keeping: a change that nobody is told of yet");
    this.told(tx, change);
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

  /** How far a feed was read, or a count was given, `null` at its start. */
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

/** Each handle is an object of its own, so that whoever is given the one can't write by it. */
class Reading {
  readonly state: HeldState;
  constructor(state: HeldState) {
    this.state = state;
  }
}
class Writing {
  readonly state: HeldState;
  constructor(state: HeldState) {
    this.state = state;
  }
}
export const handlesOf = (state: HeldState): { readonly held: ImportsHeld; readonly writing: ImportsHeldWriter } => {
  const [held, writing]: readonly [object, object] = [new Reading(state), new Writing(state)];
  return { held: held as ImportsHeld, writing: writing as ImportsHeldWriter };
};
export function readingOf(held: object): HeldState {
  if (held instanceof Reading) return held.state;
  throw new TypeError("import-keeping: the reading handle was not made by startImportKeeping");
}
export function writingOf(writing: object): HeldState {
  if (writing instanceof Writing) return writing.state;
  throw new TypeError("import-keeping: the writing handle was not made by startImportKeeping");
}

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
    throw new TypeError(`import-keeping: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}
