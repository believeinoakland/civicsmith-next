// Fetch's state, which its handle is: what it was given at startup and the slots other packages fill. It holds nothing
// read from storage, so nothing outlives a request.
import { type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { DirectingActKind } from "@civicsmith/kernel-provenance";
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
import type { Fetching, FetchStart, MandateReader, OtherRoutes, UnattendedGate } from "../contract.ts";
import { PACKAGE_NAME, PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";

/** What fetch writes on no one's behalf is written as its own. */
const ITSELF: Actor = must(parseActor(PACKAGE_NAME), "fetch's own name");

/** A service as declared: its host, the figure it allows, and whose it is. */
export type DeclaredService = {
  readonly host: string;
  readonly perMinute: number | null;
  readonly whose: "outside" | "own";
};

export class FetchState {
  readonly store: FetchStart["store"];
  readonly ops: FetchStart["ops"];
  readonly scheduler: FetchStart["scheduler"];
  readonly secrets: FetchStart["secrets"];
  readonly provenance: FetchStart["provenance"];
  readonly contribute: FetchStart["contribute"];
  readonly activeMember: FetchStart["activeMember"];
  readonly memberContributes: FetchStart["memberContributes"];
  readonly ownHosts: FetchStart["ownHosts"];
  readonly locale: FetchStart["locale"];
  readonly network: FetchStart["network"];
  readonly browser: unknown;
  // Private at run time too, so that nothing that prints or walks this object shows the key.
  readonly #signingKey: unknown;
  readonly settings: FetchStart["settings"];
  readonly clock: FetchStart["clock"];
  readonly randomness: FetchStart["randomness"];

  readonly mandates = new Map<DirectingActKind, MandateReader>();
  readonly slots: { gate: UnattendedGate | null; routes: OtherRoutes | null } = { gate: null, routes: null };
  /** The figure a part of the system states for a host it knows, by the host. */
  readonly stated = new Map<string, number>();
  readonly services = new WeakMap<object, DeclaredService>();
  /** The greatest figure a service declared on a host allows, by the host. */
  readonly serviceRates = new Map<string, number>();

  constructor(start: FetchStart) {
    this.store = start.store;
    this.ops = start.ops;
    this.scheduler = start.scheduler;
    this.secrets = start.secrets;
    this.provenance = start.provenance;
    this.contribute = start.contribute;
    this.activeMember = start.activeMember;
    this.memberContributes = start.memberContributes;
    this.ownHosts = start.ownHosts;
    this.locale = start.locale;
    this.network = start.network;
    this.browser = start.browser;
    this.#signingKey = start.signingKey;
    this.settings = start.settings;
    this.clock = start.clock;
    this.randomness = start.randomness;
  }

  static of(value: Fetching): FetchState {
    const given: object = value;
    if (!(given instanceof FetchState)) throw new TypeError("fetch: the handle was not made by startFetch");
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

  /** Bytes no one can guess, in hexadecimal. */
  drawn(bytes: number): string {
    return hex(this.random(bytes));
  }

  random(bytes: number): Uint8Array {
    const filled = new Uint8Array(bytes);
    this.randomness.fill(filled);
    return filled;
  }

  /** A number from 0 up to, and not, 1. */
  chance(): number {
    const [a = 0, b = 0, c = 0, d = 0] = this.random(4);
    return (((a << 24) | (b << 16) | (c << 8) | d) >>> 0) / 2 ** 32;
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }

  /** The one row a read statement answers, or `null`. */
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the member whose act it is, or to fetch itself. */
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

export const hex = (bytes: Uint8Array): string => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export function runIn(tx: Transaction, statement: Statement): readonly Row[] {
  return rowsOf(run(tx, statement));
}

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok) throw new TypeError(`fetch: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

/** Whether the call is a member's own signed-in session, the member active now. */
export const ownSession = (state: FetchState, ctx: CallContext): boolean =>
  ctx.class === "interface" && ctx.session !== null && state.activeMember(ctx.caller) === true;
