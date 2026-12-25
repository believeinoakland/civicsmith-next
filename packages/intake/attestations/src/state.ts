// This package's state, which its handle is: what it was given at startup. It holds nothing read from storage, so nothing
// outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Actor,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { AttestationsStart, Attesting } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";

/** What this package writes on no one's behalf is written as its own. */
const ITSELF: Actor = must(parseActor(PACKAGE_NAME), "this package's own name");

export class AttestationsState {
  readonly store: AttestationsStart["store"];
  readonly ops: AttestationsStart["ops"];
  readonly scheduler: AttestationsStart["scheduler"];
  readonly provenance: AttestationsStart["provenance"];
  readonly fetching: AttestationsStart["fetching"];
  readonly signIns: AttestationsStart["signIns"];
  readonly activeMember: AttestationsStart["activeMember"];
  // Private at run time too, so that nothing that prints or walks this object shows the key.
  readonly #signingKey: unknown;
  readonly clock: AttestationsStart["clock"];
  readonly randomness: AttestationsStart["randomness"];

  constructor(start: AttestationsStart) {
    this.store = start.store;
    this.ops = start.ops;
    this.scheduler = start.scheduler;
    this.provenance = start.provenance;
    this.fetching = start.fetching;
    this.signIns = start.signIns;
    this.activeMember = start.activeMember;
    this.#signingKey = start.signingKey;
    this.clock = start.clock;
    this.randomness = start.randomness;
  }

  static of(value: Attesting): AttestationsState {
    const given: object = value;
    if (!(given instanceof AttestationsState))
      throw new TypeError("attestations: the handle was not made by startAttestations");
    return given;
  }

  /** Whether the signing key bound has been found not to be one: it is then no key until the next start. */
  keyUnusable = false;

  /** The team's signing key as bound from outside, unread. */
  signingKey(): unknown {
    return this.#signingKey;
  }

  /** The present as milliseconds since the epoch. */
  now(): number {
    return this.clock.now();
  }

  /** The present, to the millisecond. */
  instant(): Instant {
    return instantAt(this.clock.now(), "millisecond");
  }

  random(bytes: number): Uint8Array {
    const filled = new Uint8Array(bytes);
    this.randomness.fill(filled);
    return filled;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the member whose act it is, or to this package itself. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    const done = transact(this.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, (tx) => ({
      ok: true as const,
      value: work(tx),
    }));
    return must(done, "a transaction");
  }

  /** Runs one writing statement in a transaction of its own. */
  put(statement: Statement, actor: Actor | null = null): void {
    this.write(actor, (tx) => void runIn(tx, statement));
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`attestations: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: AttestationsState, ctx: CallContext): boolean =>
  ctx.class === "interface" && ctx.session !== null && state.activeMember(ctx.caller) === true;
