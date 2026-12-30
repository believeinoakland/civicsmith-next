// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage. What a sign-in opened for a run is held by the handle too, in memory alone (`openRunLogin`).

import type { RunSignIn } from "@civicsmith/intake-gathering";
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  type PackageName,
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
import { KEPT } from "./tables.ts";
import { accept, asText, must, orNothing, refuse } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("assistant"), "the package's own name as an actor");

export type Opening = RunSignIn["opening"];

export class State {
  readonly given: C.AssistantStart;
  /** Which of the proposals a package received were cited, by its name. */
  readonly cited = new Map<PackageName, C.ProposalsCitedReader>();
  /** The runs being opened now, by their number. One that is opening and isn't here was cut short. */
  readonly opening = new Set<number>();
  /** What is being started or used now, by the name of its quote, its request or its use, so that a second press waits
   *  for the first (`once`). */
  readonly starting = new Map<string, Promise<unknown>>();
  /** What is being sent or looked for now, by its run and its id (`alone`). */
  readonly sending = new Map<string, Promise<unknown>>();
  /** What each run with a use of a tool under way was told meanwhile of other runs' words, by its id (`carried.ts`). */
  readonly told = new Map<string, { uses: number; readonly of: Map<number, Instant> }>();
  /** What a sign-in opened for a run is presented by, by the run's number and the place. It is lost with this object, and
   *  the member's page is then asked for another. */
  // canon:dmfxpy — Wherever it can, a source sees a member's sign-in as a remembered one
  readonly openings = new Map<string, { readonly n: number; readonly opening: Opening; readonly until: Instant }>();
  /** What is told as each reading for a standing question ends. */
  tells: Parameters<ReturnType<typeof C.standingReading>["ended"]>[0] | null = null;
  constructor(given: C.AssistantStart) {
    this.given = given;
  }
  static of(handle: C.Assistant | State): State {
    if (!(handle instanceof State)) throw new TypeError("assistant: the handle was not made by startAssistant");
    return handle;
  }

  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(
    who: CallContext | Actor | null,
    work: (tx: Transaction) => R,
  ): R {
    const actor = who === null ? ITSELF : typeof who === "string" ? who : (who as CallContext).caller;
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return orNothing(row?.value, asText);
  }
  /** A name drawn at random, which tells nothing and is given to nothing else. */
  drawn(): string {
    const bytes = new Uint8Array(32);
    this.given.randomness.fill(bytes);
    return sha256(bytes).slice(0, 32);
  }
  /** The secret of this copy, drawn where none is held: at the first start, and in a copy put back, which carries none.
   *  Never called in an open transaction. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = this.drawn() + this.drawn();
    this.transact(null, (tx) => accept(keep(tx, "secret", made)));
    return made;
  }
  /** A digest that only this copy can make again, so that none tells whoever has a thing that it was here. */
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  digest(...of: readonly (string | number)[]): string {
    return sha256(JSON.stringify([this.secret(), ...of]));
  }
}

/** The name under which a member's request is begun (`once`). */
export const requestOf = (member: string, request: string): string => `${member} ${request}`;
/** Has what is begun under a name begun once: whoever comes while it is waits for it, and is answered alike. */
export function once<T>(state: State, name: string, work: () => Promise<T>): Promise<T> {
  const under = state.starting.get(name) as Promise<T> | undefined;
  if (under !== undefined) return under;
  const begun = work().finally(() => state.starting.delete(name));
  state.starting.set(name, begun);
  return begun;
}
/** Does a piece of work that nobody else does meanwhile; whoever comes while it is done waits till it is over, however
 *  that came, and is answered `null`: they look again at what is left to do. */
export async function alone<T>(state: State, name: string, work: () => Promise<T>): Promise<T | null> {
  const under = state.sending.get(name);
  if (under !== undefined) {
    await under.catch(() => undefined);
    return null;
  }
  const begun = work().finally(() => state.sending.delete(name));
  state.sending.set(name, begun);
  return begun;
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );

// ---- positions of a page ----

/** An opaque position: the order of the last thing answered, sealed, so that it tells no count of what was passed over. */
const crossed = (state: State, mark: string, n: number): number =>
  Number(BigInt(n) ^ BigInt(`0x${state.digest("position", mark).slice(0, 12)}`));
export function positionAt(state: State, list: string, n: number): string {
  const mark = state.digest("list", list, n).slice(0, 16);
  return `${mark}${crossed(state, mark, n).toString(16).padStart(12, "0")}`;
}
export function orderAfter(
  state: State,
  list: string,
  position: string | null,
  start: number,
): Outcome<number, "position_malformed"> {
  if (position === null) return accept(start);
  if (!/^[0-9a-f]{28}$/.test(position)) return refuse("position_malformed");
  const n = crossed(state, position.slice(0, 16), Number.parseInt(position.slice(16), 16));
  return positionAt(state, list, n) === position ? accept(n) : refuse("position_malformed");
}
