// Understanding's state, which its handle is: what the composition root gave it, and the slots filled at startup. It
// holds nothing read from storage, so nothing outlives a request.
import type { RelationshipKindName } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  joinTransaction,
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
  FalseAlarmReader,
  NoticedReader,
  OpenGapReader,
  PursuitSource,
  Understanding,
  UnderstandingChanged,
  UnderstandingStart,
} from "../contract.ts";
import { drawn } from "./ids.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { CHANGED, REACHED, SECRET } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-understanding"), "understanding's own name as an actor");

export class UnderstandingState {
  readonly given: UnderstandingStart;
  /** How often an AI's hypotheses were false alarms, as the package that runs the assistant tells it. */
  falseAlarms: FalseAlarmReader | null = null;
  /** Whether work serves an open gap, as the package that keeps objectives tells it. */
  openGaps: OpenGapReader | null = null;
  readonly pursuits = new Map<string, PursuitSource>();
  readonly noticed = new Map<string, NoticedReader>();
  /** The name this package's one kind of relationship was registered under. */
  hunch: RelationshipKindName | null = null;

  constructor(given: UnderstandingStart) {
    this.given = given;
  }

  static of(value: Understanding | UnderstandingState): UnderstandingState {
    if (!(value instanceof UnderstandingState))
      throw new TypeError("understanding: the handle was not made by startUnderstanding");
    return value;
  }

  /** The present, in milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }
  /** The present to the second, as the owner of obligations reads an instant. */
  second(): Instant {
    return instantAt(this.now(), "second");
  }
  /** The present, or the first instant after another where the present is not after it, so that whoever read the one is
   *  told from whoever read the other. */
  instantAfter(other: string): Instant {
    return instantAt(Math.max(this.now(), Date.parse(other) + 1), "millisecond");
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.given.store, statement));
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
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
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.given.store);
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

  /** How far a feed was read, or another mark of the consumers' stands; `null` at its start. */
  mark(name: string): string | null {
    return textOrNull(this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`)?.value);
  }
  reached(name: string): number | null {
    const value = this.mark(name);
    return value === null ? null : Number(value);
  }
}

export function setReached(tx: Transaction, name: string, value: number | string): void {
  runIn(
    tx,
    sql`INSERT INTO ${REACHED} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
}

/** The next position of one of this package's feeds. It follows the clock and passes the last given, so that no two
 *  positions tell how many changes lie between them, and none is given again after a purge. */
// canon:m3nb22 — A count is a disclosure
export function nextPosition(state: UnderstandingState, tx: Transaction, feed: "changed" | "under_hold"): number {
  const [last] = runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = ${`feed ${feed}`}`);
  const position = Math.max(Number(last?.value ?? 0) + 1, state.now());
  setReached(tx, `feed ${feed}`, position);
  return position;
}

type Told = Pick<UnderstandingChanged, "did"> & {
  readonly by?: Actor | null;
  readonly project?: string | null;
  readonly question?: string | null;
  readonly of?: string | null;
};
/** Tells the packages above that something was done here. */
export function tell(state: UnderstandingState, tx: Transaction, told: Told): void {
  const { did, by = null, project = null, question = null, of = null } = told;
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, did, by_actor, at, project, question, of) VALUES (${nextPosition(state, tx, "changed")}, ${did}, ${by}, ${state.instant()}, ${project}, ${question}, ${of})`,
  );
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`understanding: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Why a call may not make a member's authored act. */
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export function actRefused(state: UnderstandingState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Why a member may not work in a project they name; `null` where they joined it, or name none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function positionRefused(
  state: UnderstandingState,
  ctx: CallContext,
  project: string | null,
): "project_absent" | "not_a_participant" | "not_joined" | null {
  if (project === null) return null;
  const held = state.given.position(ctx, project as Id<string>);
  if (held === null) return "project_absent";
  if (held === "uninvited") return "not_a_participant";
  return held === "invited" ? "not_joined" : null;
}
