// The state, which the handle is: what the composition root gave, and the one reader of texts that `slice/filings`
// gives once it has started. Nothing that was read outlives an asking. Here too is who may act, and a page's position.
import { type Instant, instantAt, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  parseActor,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { PRODUCED_BY } from "./declare.ts";
import { KEPT } from "./tables.ts";
import { accept, must, refuse, textOfUtf8, utf8 } from "./values.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("filing-templates"), "the package's own name as an actor");

export class State {
  readonly given: C.FilingTemplatesStart;
  /** What answers of the texts that templates are made from, `null` until it is given. */
  texts: C.TextsReader | null = null;
  constructor(given: C.FilingTemplatesStart) {
    this.given = given;
  }
  static of(handle: C.FilingTemplates | State): State {
    if (!((handle as unknown) instanceof State))
      throw new TypeError("filing-templates: the handle was not made by startFilingTemplates");
    return handle as State;
  }

  instant(): Instant {
    return instantAt(this.given.clock.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  /** Runs the work as one transaction, attributed to the caller; a refusal it returns undoes it. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor: ctx?.caller ?? ITSELF }, work) as R;
  }
  /** An opaque name that no other drawing gives. */
  drawn(): string {
    const bytes = new Uint8Array(16);
    this.given.randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  kept(name: string): string | null {
    const [row] = this.rows(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === undefined ? null : String(row.value);
  }
  /** The secret behind a page's positions, drawn where none is held: at the first use, and in a copy put
   *  back. Asked before a transaction is open. */
  secret(): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = sha256(`${this.drawn()}${this.drawn()}`);
    this.transact(null, (tx) =>
      accept(runIn(tx, sql`INSERT INTO ${KEPT} (name, value) VALUES (${"secret"}, ${made})`)),
    );
    return made;
  }
}

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
/** Adds a row to a table that is only added to; a key given twice is a defect here. */
export const add = (tx: Transaction, table: TableDeclaration, row: Row): void => {
  if (must(append(tx, table, row), `a row of ${table.name}`) !== "appended")
    throw new TypeError(`filing-templates: a row of ${table.name} was held already`);
};
// ---- who may act ----

/** Why a call is no member's act on a template, which asks contribute alone. */
export const actRefused = (state: State, ctx: CallContext): "not_a_session" | "capability_missing" | null => {
  if (ctx.class !== "interface" || ctx.session === null || ctx.away) return "not_a_session";
  return state.given.contribute(ctx) ? null : "capability_missing";
};

// ---- positions of a page ----

/** The position after a place of the library, whose parts it holds under the secret, so that a page goes on from it
 *  whether or not what stood there still does, and nobody reads there what it was. */
// canon:m3nb22 — A count is a disclosure
const covered = (state: State, mark: string, bytes: Uint8Array): Uint8Array =>
  bytes.map((byte, at) => {
    const key = sha256(`${state.secret()}\nlibrary\n${mark}\n${Math.floor(at / 32)}`);
    return byte ^ Number.parseInt(key.slice((at % 32) * 2, (at % 32) * 2 + 2), 16);
  });
const markOf = (state: State, said: string): string => sha256(`${state.secret()}\nlibrary\n${said}`).slice(0, 16);
export function positionOf(state: State, place: readonly string[]): string {
  const said = JSON.stringify(place);
  const mark = markOf(state, said);
  return `${mark}${[...covered(state, mark, utf8(said))].map((byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}
export function placeAfter(
  state: State,
  position: string | null,
): Outcome<readonly string[] | null, "position_malformed"> {
  if (position === null) return accept(null);
  if (!/^[0-9a-f]{16}([0-9a-f]{2})+$/.test(position)) return refuse("position_malformed");
  const mark = position.slice(0, 16);
  const bytes = Uint8Array.from(position.slice(16).match(/../g) ?? [], (one) => Number.parseInt(one, 16));
  const said = textOfUtf8(covered(state, mark, bytes));
  return markOf(state, said) === mark ? accept(JSON.parse(said) as readonly string[]) : refuse("position_malformed");
}
