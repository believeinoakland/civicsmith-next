// Credentials at run time: the handles it was started with, and the reads and writes every op shares. Made once by
// `startCredentials`; it holds nothing a request leaves behind, only what the composition root gave it.
import { MEMBERS_EXPOSURE, type NotAnAdministrator, type NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, PackageOps } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type Clock,
  type PackageStore,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { SessionId } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { type KeptPassword, prepare } from "./secrets.ts";
import { PASSWORDS, PRODUCED_BY, SESSIONS } from "./tables.ts";

export const DAY = 86_400_000;

/** Who the caller of a call is, when it is a member's own signed-in session. */
export type Session = { readonly member: Actor; readonly session: SessionId };

export class Credentials {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly clock: Clock;
  readonly randomness: Randomness;

  constructor(store: PackageStore, ops: PackageOps, clock: Clock, randomness: Randomness) {
    this.store = store;
    this.ops = ops;
    this.clock = clock;
    this.randomness = randomness;
  }

  now(): Instant {
    return instantAt(this.clock.now(), "millisecond");
  }

  /** The instant `milliseconds` from now. */
  ahead(milliseconds: number): Instant {
    return instantAt(this.clock.now() + milliseconds, "millisecond");
  }

  /** Whether an instant stored by this package is past. */
  past(instant: unknown): boolean {
    return Date.parse(String(instant)) <= this.clock.now();
  }

  /** The rows a statement that only reads returns. A statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    const outcome = read(this.store, statement);
    if (!outcome.ok) throw new Error(`credentials: a read was refused (${outcome.code})`);
    return outcome.value;
  }

  one(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction attributed to the actor; what it writes lands together or not at all. */
  write<T, C extends string>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.store, { producedBy: PRODUCED_BY, actor }, work);
  }

  /** Whether a member holds the handle and is active, read through authority's exposure in whatever call. */
  active(member: string): boolean {
    const row = this.one(sql`SELECT active FROM ${MEMBERS_EXPOSURE} WHERE member = ${member}`);
    return row !== null && Number(row.active) === 1;
  }

  /** Whether any member holds the handle, active or not. */
  held(member: string): boolean {
    return this.one(sql`SELECT member FROM ${MEMBERS_EXPOSURE} WHERE member = ${member}`) !== null;
  }

  /** The password kept for a handle, or `null`. */
  password(member: string): KeptPassword | null {
    const row = this.one(sql`SELECT salt, iterations, hash FROM ${PASSWORDS} WHERE member = ${member}`);
    return row === null ? null : { salt: String(row.salt), iterations: Number(row.iterations), hash: String(row.hash) };
  }

  /** Derives a new password ready to keep. */
  prepare(password: string): Promise<KeptPassword> {
    return prepare(this.randomness, password);
  }

  /** Keeps a prepared password for a handle, replacing any kept before. */
  keepPassword(tx: Transaction, member: string, kept: KeptPassword): void {
    exec(
      tx,
      sql`INSERT INTO ${PASSWORDS} (member, salt, iterations, hash, at) VALUES (${member}, ${kept.salt},
        ${kept.iterations}, ${kept.hash}, ${this.now()}) ON CONFLICT (member) DO UPDATE SET salt = excluded.salt,
        iterations = excluded.iterations, hash = excluded.hash, at = excluded.at`,
    );
  }

  /** Ends the member's live sessions, but the one kept (or none), and returns how many ended. */
  endSessions(tx: Transaction, member: string, kept: string | null = null): number {
    const now = this.now();
    return exec(
      tx,
      sql`UPDATE ${SESSIONS} SET ended_at = ${now} WHERE member = ${member} AND ended_at IS NULL
        AND ends_at > ${now} AND session IS NOT ${kept} RETURNING session`,
    ).length;
  }

  /** The caller as a member's own signed-in session, or `not_a_session`. */
  // canon:16bxxq — Capabilities gate a session, not a credential
  session(ctx: CallContext): Outcome<Session, NotASession> {
    if (ctx.class !== "interface" || ctx.session === null) return refuse("not_a_session");
    return accept({ member: ctx.caller, session: ctx.session });
  }

  /** The caller as an administrator's own session, decided from the sight the call carries. */
  administrator(ctx: CallContext): Outcome<Session, NotASession | NotAnAdministrator> {
    const session = this.session(ctx);
    if (!session.ok) return session;
    return ctx.sight.administers ? session : refuse("not_an_administrator");
  }
}

/** Runs a statement in a transaction; a statement the store refuses is a defect here. */
export function exec(tx: Transaction, statement: Statement): readonly Row[] {
  const outcome = run(tx, statement);
  if (!outcome.ok) throw new Error(`credentials: a write was refused (${outcome.code})`);
  return outcome.value;
}
