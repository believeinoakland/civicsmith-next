// Contradiction's state, which its handle is: what the composition root gave it, and the slots filled at startup. It holds
// nothing read from storage, so nothing outlives a request.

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
import type { CandidatesHold, ContradictionStart, Contradictions } from "../contract.ts";
import { drawn } from "./ids.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";
import { PASSAGE_KEY, REACHED, SECRET } from "./tables.ts";
import { textOrNull } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-contradiction"), "contradiction's own name as an actor");

type Feed = "changed" | "under_hold";

export class ContradictionState {
  readonly given: ContradictionStart;
  /** The name this package's one kind of relationship was registered under. */
  tension: RelationshipKindName | null = null;

  constructor(given: ContradictionStart) {
    this.given = given;
  }

  static of(value: Contradictions | ContradictionState): ContradictionState {
    if (!(value instanceof ContradictionState))
      throw new TypeError("contradiction: the handle was not made by startContradiction");
    return value;
  }

  /** The state behind the hold that `slice/contradiction-acts` alone is given, which the handle is not. */
  static holding(value: CandidatesHold): ContradictionState {
    if (!(value instanceof Acting)) throw new TypeError("contradiction: the hold was not made by startContradiction");
    return value.state;
  }

  /** The present, in milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** The present, or the first instant after another where the present is not after it. */
  instantAfter(other: string | null): Instant {
    return other === null ? this.instant() : instantAt(Math.max(this.now(), Date.parse(other) + 1), "millisecond");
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
    const held = this.secretHeld();
    if (held !== null) return held;
    return this.write(null, (tx) => this.secretIn(tx));
  }
  /** The same in a transaction that is open, drawn there where none is held. */
  secretIn(tx: Transaction): string {
    const held = this.secretHeld();
    if (held !== null) return held;
    const made = drawn(this.given.randomness);
    runIn(tx, sql`INSERT INTO ${SECRET} (one, secret) VALUES (1, ${made})`);
    return made;
  }
  /** The secret, or `null` where none is held yet, and so nothing is kept under one. */
  readonly secretHeld = (): string | null =>
    textOrNull(this.row(sql`SELECT secret FROM ${SECRET} WHERE one = 1`)?.secret);

  /** The secret that passages which went are named under, `null` while no passage was ever a side. */
  passageKey(): string | null {
    return textOrNull(this.row(sql`SELECT secret FROM ${PASSAGE_KEY}`)?.secret);
  }
  /** Draws it, where none is held, in the transaction that makes a passage a side. */
  drawPassageKey(tx: Transaction): void {
    if (this.passageKey() === null)
      runIn(tx, sql`INSERT INTO ${PASSAGE_KEY} (one, secret) VALUES (1, ${drawn(this.given.randomness)})`);
  }

  /** How far a feed was read, or another mark of the consumer's stands; `null` at its start. */
  reached(name: string): number | null {
    const row = this.row(sql`SELECT value FROM ${REACHED} WHERE name = ${name}`);
    return row === null ? null : Number(row.value);
  }
}

/** What the hold by which candidates are raised and acts kept is made of. */
export class Acting {
  readonly state: ContradictionState;

  constructor(state: ContradictionState) {
    this.state = state;
  }
}

/** The run a call is in, with the project it is over and whether that is hidden; `null` for a member's own. An id that
 *  names no project hides one. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function runOf(state: ContradictionState, ctx: CallContext) {
  if (ctx.run === null) return null;
  const { id, context } = ctx.run;
  const project = context.kind === "project" ? context.item : null;
  const hides = project !== null && (state.given.hidden(project)?.hidden ?? true);
  return { id, project, hides };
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
export function nextPosition(state: ContradictionState, tx: Transaction, feed: Feed): number {
  const [last] = runIn(tx, sql`SELECT value FROM ${REACHED} WHERE name = ${`feed ${feed}`}`);
  const position = Math.max(Number(last?.value ?? 0) + 1, state.now());
  setReached(tx, `feed ${feed}`, position);
  return position;
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`contradiction: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member acting in their own signed-in session. */
export const isSession = (ctx: CallContext): boolean => ctx.class === "interface" && ctx.session !== null && !ctx.away;

/** Whether the call is the system's own, which sees the whole record and reaches none of the ops that read it. */
export const isSystem = (ctx: CallContext): boolean => ctx.class === "scheduler";

/** Why a call may not make a member's authored act. */
// canon:s51edd — Members pose questions, take steps, hold hunches, follow leads, decide what becomes evidence, conclude, publish, determine and act
export function actRefused(state: ContradictionState, ctx: CallContext): "not_a_session" | "capability_missing" | null {
  if (!isSession(ctx)) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Whether the call sees a project's own thinking. */
export const seesProject = (ctx: CallContext, project: string): boolean =>
  ctx.sight.projects === "all" || (ctx.sight.projects as readonly string[]).includes(project);

/** Why a member may not work in a project they name; `null` where they joined it, or name none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function positionRefused(
  state: ContradictionState,
  ctx: CallContext,
  project: string | null,
): "project_absent" | "not_a_participant" | "not_joined" | null {
  if (project === null) return null;
  const held = state.given.position(ctx, project as Id<string>);
  if (held === null) return "project_absent";
  if (held === "uninvited") return "not_a_participant";
  return held === "invited" ? "not_joined" : null;
}
