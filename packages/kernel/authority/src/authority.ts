// Authority at run time: the handles and seams it was started with, and the reads and writes every op shares. Made
// once by `startAuthority`; it holds nothing a request leaves behind, only what the composition root gave it.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { MemberStanding, MembersAsked } from "@civicsmith/kernel-members";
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
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type {
  AuthorityRoot,
  Capability,
  CapabilityMissing,
  KeepAwayReader,
  NotAnAdministrator,
  NotASession,
  StakeCopied,
  StakeWatcher,
} from "../contract.ts";
import { accept } from "./outcome.ts";
import { PRODUCED_BY } from "./tables.ts";

/** Who the caller of a call is, when it is a member's own signed-in session: the session's member, active. */
export type Session = { readonly ctx: CallContext; readonly member: MemberStanding };

const sessionOf = <C extends string>(ctx: CallContext, member: Outcome<MemberStanding, C>): Outcome<Session, C> =>
  member.ok ? accept({ ctx, member: member.value }) : member;

export class Authority {
  readonly store: PackageStore;
  readonly clock: Clock;
  readonly randomness: Randomness;
  /** Who the members are and what each may do, asked at each use and never kept. */
  readonly members: MembersAsked;
  keepAway: KeepAwayReader | null = null;
  /** Told of each stake declared, once registered. */
  stakes: StakeWatcher | null = null;
  /** What empties each package's copies of a stake, by the package's name, in the order registered. */
  readonly stakeCopies = new Map<string, StakeCopied>();

  constructor(store: PackageStore, clock: Clock, randomness: Randomness, members: MembersAsked) {
    this.store = store;
    this.clock = clock;
    this.randomness = randomness;
    this.members = members;
  }

  /** Returns the value as authority's hold, or throws: one not made by `startAuthority` is a defect. */
  static of(root: AuthorityRoot): Authority {
    if (root instanceof Authority) return root;
    throw new TypeError("authority: its hold is made only by startAuthority");
  }

  now(): Instant {
    return instantAt(this.clock.now(), "millisecond");
  }

  year(): number {
    return new Date(this.clock.now()).getUTCFullYear();
  }

  /** A new entry's key, 8 random bytes in lower-case hexadecimal: it says nothing of how many came before. */
  entry(): string {
    const drawn = new Uint8Array(8);
    this.randomness.fill(drawn);
    return [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  /** The rows a statement that only reads returns. A statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    const outcome = read(this.store, statement);
    if (!outcome.ok) throw new Error(`authority: a read was refused (${outcome.code})`);
    return outcome.value;
  }

  one(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction attributed to the actor; what it writes lands together or not at all. */
  write<T, C extends string>(actor: Actor, work: (tx: Transaction) => Outcome<T, C>): Outcome<T, C> {
    return transact(this.store, { producedBy: PRODUCED_BY, actor }, work);
  }

  /** Where a member stands, or `null` where no member holds the handle. */
  member(handle: Actor): MemberStanding | null {
    return this.members.standing(handle);
  }

  /** The caller as a member's own signed-in session, or `not_a_session`. */
  // canon:16bxxq — Capabilities gate a session, not a credential
  session(ctx: CallContext): Outcome<Session, NotASession> {
    return sessionOf(ctx, this.members.session(ctx));
  }

  /** The caller as an administrator's own session. */
  administrator(ctx: CallContext): Outcome<Session, NotASession | NotAnAdministrator> {
    return sessionOf(ctx, this.members.administering(ctx));
  }

  /** Refuses a session that does not hold the capability. */
  // canon:4vtfh4 — A capability not held is absent from the interface and refused by the operation
  holds({ ctx }: Session, capability: Capability): Outcome<true, NotASession | CapabilityMissing> {
    const held = this.members.holding(ctx, capability);
    return held.ok ? accept(true) : held;
  }
}

/** Runs a statement in a transaction; a statement the store refuses is a defect here. */
export function exec(tx: Transaction, statement: Statement): readonly Row[] {
  const outcome = run(tx, statement);
  if (!outcome.ok) throw new Error(`authority: a write was refused (${outcome.code})`);
  return outcome.value;
}

/** Adds a row to one of authority's append-only tables; a row the store refuses is a defect here. */
export function add(tx: Transaction, table: TableDeclaration, row: Row): void {
  const outcome = append(tx, table, row);
  if (!outcome.ok) throw new Error(`authority: an entry was refused (${outcome.code})`);
}
