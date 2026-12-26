// The state, which the handle is: what the composition root gave, and the slot. It holds nothing read from storage, so
// nothing outlives a request.
//
// Which one place answers each fact:
//
//   what the profiles say of a register now      the profiles, by `listed` of the start, at each use
//   what they last said, and since when no more  the table `listed`, moved by `LISTING` below alone
//   what a member says of a register             the last row of `stated`; those before it are its history
//   who named it, and when                       `named`
//   what its source came to when asked           `measured`
//   the hosts and headings its files were met by `met`, from which the limit is worked out
//   what the team holds of it                    `slice/registers`, by the slot
//   a register described, its limit, its size    `src/described.ts`, worked out at each use and kept nowhere
//   what tells one description from another      `stampOf` of `src/reading.ts`, worked out of the description
//   what a file says of itself                   `src/file-said.ts`, of what it is given, and kept nowhere
//
// One thing alone goes through states: a register's place in the profiles.
import type { CapabilityMissing, NotASession } from "@civicsmith/kernel-authority";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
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
import { KEPT, LISTED } from "./tables.ts";
import { accept, must } from "./values.ts";

/** What becomes of a register's row in `listed` as the profiles are read: where they have it, what they say is written
 *  and it stands as listed; where they don't, one that was listed is gone since then, and one gone stays so. */
export const LISTING = Object.freeze({
  listed: { found: "listed", missing: "gone" },
  gone: { found: "listed", missing: "gone" },
} as const);

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("register-list"), "the package's own name as an actor");

/** What the active profiles say at one moment. */
export type Now = {
  readonly view: ReturnType<C.RegisterListStart["view"]>;
  readonly registers: ReadonlyMap<string, C.ListedRegister>;
  readonly limits: readonly C.ListedLimit[];
  readonly words: readonly C.RegisterWord[];
};

export class State {
  readonly given: C.RegisterListStart;
  use: C.RegisterUse | null = null;
  constructor(given: C.RegisterListStart) {
    this.given = given;
  }
  static of(handle: C.RegisterList | State): State {
    if (!(handle instanceof State)) throw new TypeError("register-list: the handle was not made by startRegisterList");
    return handle;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  now(): Now {
    const view = this.given.view();
    const { registers, limits, words } = this.given.listed(view);
    return { view, registers: new Map(registers.map((one) => [one.key, one])), limits, words };
  }
  /** The secret positions are sealed under, drawn where none is held: at the first page, and in a copy put back. */
  secret(): string {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = 'secret'`);
    if (row !== undefined) return String(row.value);
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    const made = sha256(bytes);
    this.transact(null, (tx) => {
      runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES ('secret', ${made})`);
      return accept(true);
    });
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");

/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export function actRefused(state: State, ctx: CallContext): NotASession | CapabilityMissing | null {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
}

/** Keeps what the profiles say now of each register, where it isn't what was kept. Every op begins with it, and so does a
 *  file opened for a reading, so whoever has read a register's id here can still be told of it once the profiles leave it out. It writes nothing where
 *  nothing changed. */
export function noteListed(state: State, now: Now): void {
  const held = new Map(
    state.rows(sql`SELECT register, said, gone_since FROM ${LISTED}`).map((row) => [String(row.register), row]),
  );
  const writes: Statement[] = [];
  for (const [register, listed] of now.registers) {
    const said = JSON.stringify(listed);
    if (held.get(register)?.said !== said)
      writes.push(
        sql`INSERT INTO ${LISTED} (register, said, gone_since) VALUES (${register}, ${said}, NULL) ON CONFLICT (register) DO UPDATE SET said = excluded.said`,
      );
  }
  for (const [register, row] of held) {
    const from = row.gone_since === null ? "listed" : "gone";
    const to = LISTING[from][now.registers.has(register) ? "found" : "missing"];
    if (to === from) continue;
    const since = to === "gone" ? state.instant() : null;
    writes.push(sql`UPDATE ${LISTED} SET gone_since = ${since} WHERE register = ${register}`);
  }
  if (writes.length === 0) return;
  state.transact(null, (tx) => {
    for (const write of writes) runIn(tx, write);
    return accept(true);
  });
}
