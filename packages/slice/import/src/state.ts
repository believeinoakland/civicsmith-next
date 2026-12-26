// Import's state, which its handle is: what the composition root gave it, and the slots filled at startup. It holds
// nothing read from storage, so nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  ArrivalsAbove,
  ImportHold,
  Importing,
  ImportStart,
  PublisherWordsCopied,
  WrittenOnEdition,
} from "../contract.ts";
import { drawn } from "./ids.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { REACHED, SECRET } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-import"), "import's own name as an actor");

export class ImportState {
  readonly given: ImportStart;
  /** What removes the words that `slice/import-lens` keeps on an edition; `null` until that package gives it. */
  writtenOn: WrittenOnEdition | null = null;
  /** What `slice/import-arrivals` answers and does here; `null` until it says. */
  arrivals: ArrivalsAbove | null = null;
  /** What empties each package's copies of a publisher's words, by the package's name. */
  readonly copied = new Map<string, PublisherWordsCopied>();

  constructor(given: ImportStart) {
    this.given = given;
  }

  static of(value: Importing | ImportState): ImportState {
    if (!(value instanceof ImportState)) throw new TypeError("import: the handle was not made by startImport");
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
}

/** The hold given to the two packages above, which is no handle of any other. */
class Within {
  readonly state: ImportState;
  constructor(state: ImportState) {
    this.state = state;
  }
}
export const handlesOf = (state: ImportState): { readonly importing: Importing; readonly within: ImportHold } => {
  const [importing, within]: readonly [object, object] = [state, new Within(state)];
  return { importing: importing as Importing, within: within as ImportHold };
};
export function withinOf(hold: object): ImportState {
  if (hold instanceof Within) return hold.state;
  throw new TypeError("import: the hold was not made by startImport");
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
  if (!outcome.ok) throw new TypeError(`import: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:97q32s — A member authors every transition that binds
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export function actRefused(state: ImportState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}
