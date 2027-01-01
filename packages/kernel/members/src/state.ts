// The members at run time: the handles and seams the package was started with, and the reads and writes every op shares.
// Made once by `startMembers`; it holds nothing a request leaves behind, only what the composition root gave it.
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  append,
  type Clock,
  type PackageStore,
  type Randomness,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  Capability,
  CapabilityMissing,
  ConfidentialReader,
  DemandKindReader,
  DepartureWatcher,
  FoundingAct,
  MemberSecrets,
  MembersRoot,
  NotAnAdministrator,
  NotASession,
  PauseKind,
  PauseReader,
  WorkingCapability,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { COVERS, MEMBERS, PRODUCED_BY } from "./tables.ts";
import { CAPABILITIES, WORKING } from "./values.ts";

/** A member's row, as the ops read it. */
export type MemberRow = {
  readonly member: Actor;
  readonly active: boolean;
  /** The cover an administrator gave them, the founder's own handle, or `null` where none is held here. */
  readonly cover: string | null;
  readonly administrator: boolean;
  readonly founder: boolean;
  readonly working: readonly WorkingCapability[];
  readonly pairingMember: boolean | null;
  readonly pairingAdministrator: boolean | null;
  readonly invitedBy: Actor | null;
  readonly through: string;
  readonly joinedAt: Instant;
  readonly deactivatedAt: Instant | null;
};

const flag = (value: unknown): boolean | null => (value === null || value === undefined ? null : Number(value) === 1);

/** Reads a stored list of working capabilities, in order. */
export function workingIn(text: unknown): readonly WorkingCapability[] {
  const stored = typeof text === "string" ? (JSON.parse(text) as unknown[]) : [];
  return WORKING.filter((capability) => stored.includes(capability));
}

/** Reads a member's cover from their row read beside `COVERS`, whose cover is `held`. The member's own row has one only
 *  until `membersRebuild` has moved it. */
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
function coverIn({ member, founder, cover, held }: Row): string | null {
  const kept = held ?? cover;
  if (typeof kept === "string" && kept !== "") return kept;
  return Number(founder) === 1 ? String(member) : null;
}

export function memberOf(row: Row): MemberRow {
  return {
    member: row.member as Actor,
    active: Number(row.active) === 1,
    cover: coverIn(row),
    administrator: Number(row.administrator) === 1,
    founder: Number(row.founder) === 1,
    working: workingIn(row.capabilities),
    pairingMember: flag(row.pairing_member),
    pairingAdministrator: flag(row.pairing_administrator),
    invitedBy: (row.invited_by ?? null) as Actor | null,
    through: String(row.through),
    joinedAt: row.joined_at as Instant,
    deactivatedAt: (row.deactivated_at ?? null) as Instant | null,
  };
}

/** The capabilities a member holds. */
// canon:ghzhnq — An administrator holds every working capability, and nobody edits it
export const capabilitiesOf = (member: MemberRow): readonly Capability[] =>
  member.administrator ? CAPABILITIES : member.working;

/** Who the caller of a call is, when it is a member's own signed-in session: the session's member, active. */
export type Session = { readonly ctx: CallContext; readonly member: MemberRow };

export class Members {
  readonly store: PackageStore;
  readonly clock: Clock;
  readonly randomness: Randomness;
  secrets: MemberSecrets | null = null;
  readonly pauseReaders = new Map<PauseKind, PauseReader>();
  confidential: ConfidentialReader | null = null;
  /** Told of each member deactivated, once registered. */
  departures: DepartureWatcher | null = null;
  /** Done in the founder's claim, once registered. */
  founding: FoundingAct | null = null;
  /** Whether an active profile lists a kind of lawful demand, once registered; until then none is known. */
  demandKnown: DemandKindReader | null = null;
  /** The handles an enrollment or the claim holds while the seam keeps its password, so no other request in the same
   *  object can choose them meanwhile. Each is released when its request ends; nothing stays between requests. */
  private readonly pending = new Set<string>();

  constructor(store: PackageStore, clock: Clock, randomness: Randomness) {
    this.store = store;
    this.clock = clock;
    this.randomness = randomness;
  }

  /** Returns the value as this package's hold, or throws: one not made by `startMembers` is a defect. */
  static of(root: MembersRoot): Members {
    if (root instanceof Members) return root;
    throw new TypeError("members: its hold is made only by startMembers");
  }

  now(): Instant {
    return instantAt(this.clock.now(), "millisecond");
  }

  /** The instant `days` whole days from now. */
  daysAhead(days: number): Instant {
    return instantAt(this.clock.now() + days * 86_400_000, "millisecond");
  }

  /** The instant `milliseconds` before now. */
  before(milliseconds: number): Instant {
    return instantAt(this.clock.now() - milliseconds, "millisecond");
  }

  /** Lower-case hexadecimal text of `bytes` random bytes, from the randomness given. */
  draw(bytes: number): string {
    const drawn = new Uint8Array(bytes);
    this.randomness.fill(drawn);
    return [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** A new entry's key: random, so it says nothing of how many came before. */
  entry(): string {
    return this.draw(8);
  }

  /** A new secret: 32 random bytes, answered once and kept only as its digest. */
  secret(): string {
    return this.draw(32);
  }

  /** The rows a statement that only reads returns. A statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    const outcome = read(this.store, statement);
    if (!outcome.ok) throw new Error(`members: a read was refused (${outcome.code})`);
    return outcome.value;
  }

  one(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction attributed to the actor; what it writes lands together or not at all. */
  write<T, C extends string>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.store, { producedBy: PRODUCED_BY, actor }, work);
  }

  member(handle: string): MemberRow | null {
    const row = this.one(
      sql`SELECT m.*, c.cover AS held FROM ${MEMBERS} AS m LEFT JOIN ${COVERS} AS c ON c.member = m.member
        WHERE m.member = ${handle}`,
    );
    return row === null ? null : memberOf(row);
  }

  /** Every member, those who left included, in order of handle. */
  everyone(): readonly MemberRow[] {
    return this.rows(
      sql`SELECT m.*, c.cover AS held FROM ${MEMBERS} AS m LEFT JOIN ${COVERS} AS c ON c.member = m.member
        ORDER BY m.member`,
    ).map(memberOf);
  }

  /** Holds a handle no member holds while `work` runs, and releases it after; `null` when it is held or taken. */
  async holding<T>(handle: string, work: () => Promise<T>): Promise<T | null> {
    if (this.pending.has(handle) || this.member(handle) !== null) return null;
    this.pending.add(handle);
    try {
      return await work();
    } finally {
      this.pending.delete(handle);
    }
  }

  /** The active administrators, in order of handle. */
  administrators(): readonly Actor[] {
    return this.rows(sql`SELECT member FROM ${MEMBERS} WHERE administrator = 1 AND active = 1 ORDER BY member`).map(
      (row) => row.member as Actor,
    );
  }

  activeMembers(): readonly Actor[] {
    return this.rows(sql`SELECT member FROM ${MEMBERS} WHERE active = 1 ORDER BY member`).map(
      (row) => row.member as Actor,
    );
  }

  /** The caller as a member's own signed-in session, or `not_a_session`: only a session holds capabilities. */
  // canon:16bxxq — Capabilities gate a session, not a credential
  session(ctx: CallContext): Outcome<Session, NotASession> {
    if (ctx.class !== "interface" || ctx.session === null) return refuse("not_a_session");
    const member = this.member(ctx.caller);
    if (member === null || !member.active) return refuse("not_a_session");
    return accept({ ctx, member });
  }

  /** The caller as an administrator's own session. */
  administrator(ctx: CallContext): Outcome<Session, NotASession | NotAnAdministrator> {
    const session = this.session(ctx);
    if (!session.ok) return session;
    return session.value.member.administrator ? session : refuse("not_an_administrator");
  }

  /** Refuses a session that does not hold the capability. */
  // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
  holds(session: Session, capability: Capability): Outcome<true, CapabilityMissing> {
    return capabilitiesOf(session.member).includes(capability) ? accept(true) : refuse("capability_missing");
  }
}

/** The digest a secret is kept as. */
export const digestOf = (secret: string): string => sha256(secret);

/** Runs a statement in a transaction; a statement the store refuses is a defect here. */
export function exec(tx: Transaction, statement: Statement): readonly Row[] {
  const outcome = run(tx, statement);
  if (!outcome.ok) throw new Error(`members: a write was refused (${outcome.code})`);
  return outcome.value;
}

/** Adds a row to one of this package's append-only tables; a row the store refuses is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const outcome = append(tx, table, row);
  if (!outcome.ok) throw new Error(`members: an entry was refused (${outcome.code})`);
}
