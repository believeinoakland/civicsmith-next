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
import type { CredentialsRoot, QuestionCheck, SchedulerCredential, SessionId } from "../contract.ts";
import { CREDENTIALS } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
import { type KeptPassword, prepare } from "./secrets.ts";
import { AI_CREDENTIALS, PASSWORDS, PRODUCED_BY, RESET_LINKS, SEALED_SECRETS, SESSIONS } from "./tables.ts";

export const DAY = 86_400_000;

/** Who the caller of a call is, when it is a member's own signed-in session. */
export type Session = { readonly member: Actor; readonly session: SessionId };

/** Throws for a call made for a member who is away: it only reads, so under it no sealed secret is kept, opened,
 *  replaced or destroyed and no attempt is counted, and a package that asks has a defect. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export function notAway(ctx: CallContext): void {
  if (ctx.away) throw new TypeError("credentials: a call made for a member who is away only reads");
}

export class Credentials {
  readonly store: PackageStore;
  readonly ops: PackageOps;
  readonly clock: Clock;
  readonly randomness: Randomness;
  /** The scheduler's credential: an object no request can carry, since the door's credentials arrive as text, so only
   *  the composition root, which is given this one, and credentials itself can present it. */
  readonly scheduler = Object.freeze({}) as SchedulerCredential;
  questions: QuestionCheck | null = null;
  /** Whether what counts attempts refused outside this package was given its counter, at startup. */
  countedElsewhere = false;

  constructor(store: PackageStore, ops: PackageOps, clock: Clock, randomness: Randomness) {
    this.store = store;
    this.ops = ops;
    this.clock = clock;
    this.randomness = randomness;
  }

  /** Returns the value as credentials' hold, or throws: one not made by `startCredentials` is a defect. */
  static of(root: CredentialsRoot): Credentials {
    if (root instanceof Credentials) return root;
    throw new TypeError("credentials: its hold is made only by startCredentials");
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

  /** Whether the member administers the team now, read as `active` is. */
  administers(member: string): boolean {
    const row = this.one(sql`SELECT administrator FROM ${MEMBERS_EXPOSURE} WHERE member = ${member}`);
    return row !== null && Number(row.administrator) === 1;
  }

  /** Whether the member is active. Where a member holds the handle and is not, it first ends what their credentials
   *  still hold open: their sessions, the AI credentials minted to act for them, their open reset links, and the
   *  outside secrets sealed as their own, credentials the writer and none of them named for an actor's act.
   *  Deactivation ends access, and no contract item tells credentials of a deactivation when it happens, so this runs
   *  wherever credentials finds the member inactive, and what it ends stays ended once they are reactivated. Not for
   *  use inside a transaction. */
  // canon:szpcqh — A member is never deleted
  stillActive(member: string): boolean {
    if (this.active(member)) return true;
    if (!this.held(member)) return false;
    const now = this.now();
    this.write(CREDENTIALS, (tx) => {
      exec(tx, sql`UPDATE ${SESSIONS} SET ended_at = ${now} WHERE member = ${member} AND ended_at IS NULL`);
      exec(
        tx,
        sql`UPDATE ${AI_CREDENTIALS} SET revoked_at = ${now} WHERE principal = ${member} AND revoked_at IS NULL`,
      );
      exec(
        tx,
        sql`UPDATE ${RESET_LINKS} SET state = 'withdrawn', closed_at = ${now} WHERE member = ${member}
          AND state = 'open'`,
      );
      exec(
        tx,
        sql`UPDATE ${SEALED_SECRETS} SET nonce = NULL, sealed = NULL, destroyed_at = ${now} WHERE member = ${member}
          AND destroyed_at IS NULL`,
      );
      return accept(true);
    });
    return false;
  }

  /** Whether what was issued to a member, or kept as their own, at the instant given came before their latest
   *  deactivation, which authority exposes: at that instant or earlier, as nothing is issued to a member, or kept as
   *  theirs, while they are inactive, so one of the very millisecond came before it. Such a session, AI credential or
   *  reset link is refused, and such a sealed secret destroyed, once the member is active again, whether or not it was
   *  presented while they were not. */
  // canon:szpcqh — A member is never deleted
  issuedBefore(member: string, issued: unknown): boolean {
    const row = this.one(sql`SELECT deactivated_at FROM ${MEMBERS_EXPOSURE} WHERE member = ${member}`);
    const deactivated = row?.deactivated_at ?? null;
    return deactivated !== null && Date.parse(String(issued)) <= Date.parse(String(deactivated));
  }

  /** Whether a session is live: neither ended nor past its term, and its member active and not deactivated since it was
   *  issued. `active` says whether the member is: as it stands, or, outside a transaction, by `stillActive`. */
  // canon:szpcqh — A member is never deleted
  sessionLive(session: string, active = (member: string): boolean => this.active(member)): boolean {
    const row = this.one(sql`SELECT member, issued_at, ends_at, ended_at FROM ${SESSIONS} WHERE session = ${session}`);
    if (row === null || row.ended_at !== null || this.past(row.ends_at)) return false;
    const member = String(row.member);
    return active(member) && !this.issuedBefore(member, row.issued_at);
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
