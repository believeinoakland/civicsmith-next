// Case-drafts' state, which its handle is: what the composition root gave it, and the two slots filled at startup; and a
// project's shelf, through which that project's rows are read and written. It holds nothing read from storage, so nothing
// outlives a request.

import { type Id, type Instant, instantAt, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type Actor,
  joinTransaction,
  type PackageStore,
  parseActor,
  projectStore,
  type Row,
  read,
  run,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type { CaseDrafts, CaseDraftsStart, CopyKeeper, DraftHolds } from "../contract.ts";
import { PIECE } from "./limits.ts";
import { PRODUCED_BY } from "./names.ts";
import { must } from "./outcome.ts";

/** Who a write is attributed to that no call makes. */
const ITSELF = must(parseActor("slice-case-drafts"), "case-drafts' own name as an actor");

export class DraftsState {
  readonly given: CaseDraftsStart;
  holds: DraftHolds | null = null;
  #keeper: CopyKeeper | null = null;

  constructor(given: CaseDraftsStart) {
    this.given = given;
  }

  static of(value: CaseDrafts): DraftsState {
    const given: object = value;
    if (!(given instanceof DraftsState)) throw new TypeError("case-drafts: the handle was not made by startCaseDrafts");
    return given;
  }

  /** The keeper of copies. Before there is one, whatever asks it throws: evidence and links may be held that nobody here
   *  can see. */
  get keeper(): CopyKeeper {
    if (this.#keeper === null) throw new TypeError("case-drafts: no keeper of copies is registered");
    return this.#keeper;
  }
  /** Takes the one keeper of copies, and answers whether it was the first. */
  keepCopiesBy(keeper: CopyKeeper): boolean {
    if (this.#keeper !== null) return false;
    this.#keeper = keeper;
    return true;
  }

  /** The present, in milliseconds since the epoch. */
  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }

  /** So many random bytes as lower-case hexadecimal. */
  draw(bytes: number): string {
    const drawn = new Uint8Array(bytes);
    this.given.randomness.fill(drawn);
    return [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  shelf(project: Id<string>): Shelf {
    return new Shelf(this, project);
  }
}

/** One project's rows. Its handle may reach other projects' too, so every statement names the project. */
// canon:vkf4bz — A project scope, one per project, holds the project's own thinking
export class Shelf {
  readonly state: DraftsState;
  readonly project: Id<string>;
  readonly store: PackageStore;

  constructor(state: DraftsState, project: Id<string>) {
    this.state = state;
    this.project = project;
    this.store = projectStore(state.given.store, project);
  }

  /** Rows a read statement answers; a statement the store refuses is a defect here. */
  rows(statement: Statement): readonly Row[] {
    return rowsOf(read(this.store, statement));
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }

  /** Runs the work as one transaction, attributed to the actor; a refusal it returns, whose detail is kept, undoes it. */
  transact<T, C extends string, D extends object = Record<never, never>>(
    actor: Actor | null,
    work: (tx: Transaction) => Outcome<T, C, D>,
  ): Outcome<T, C, D> {
    const done: Outcome<T, C> = transact(this.store, { producedBy: PRODUCED_BY, actor: actor ?? ITSELF }, work);
    return done as Outcome<T, C, D>;
  }
  /** Runs work that refuses nothing as one transaction. */
  write<T>(actor: Actor | null, work: (tx: Transaction) => T): T {
    return must(
      this.transact(actor, (tx): Outcome<T, never> => ({ ok: true, value: work(tx) })),
      "a transaction",
    );
  }
  join(open: Transaction): Transaction {
    return joinTransaction(open, this.store);
  }
}

/** Rows a statement run in a transaction answers; a statement the store refuses is a defect here. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => rowsOf(run(tx, statement));

function rowsOf(outcome: Outcome<readonly Row[], string, { readonly engineCode?: string }>): readonly Row[] {
  if (!outcome.ok)
    throw new TypeError(`case-drafts: a statement was refused (${outcome.code} ${outcome.engineCode ?? ""})`);
  return outcome.value;
}

// ---- long texts ----

/** Puts a text in place of what an owner held in a table of pieces; `null` puts none. */
export function putText(
  tx: Transaction,
  shelf: Shelf,
  table: TableDeclaration,
  owner: string,
  text: string | null,
): void {
  runIn(tx, sql`DELETE FROM ${table} WHERE project = ${shelf.project} AND owner = ${owner}`);
  if (text === null) return;
  for (let at = 0, piece = 0; at < text.length || piece === 0; piece += 1) {
    let end = Math.min(at + PIECE, text.length);
    // A pair of surrogates cut in two would read back as two other characters.
    if (end < text.length && /[\uD800-\uDBFF]/.test(text.charAt(end - 1))) end -= 1;
    runIn(
      tx,
      sql`INSERT INTO ${table} (project, owner, piece, words) VALUES (${shelf.project}, ${owner}, ${piece}, ${text.slice(at, end)})`,
    );
    at = end;
  }
}

/** The text an owner holds in a table of pieces, or `null` for none. */
export function getText(shelf: Shelf, table: TableDeclaration, owner: string): string | null {
  const pieces = shelf.rows(
    sql`SELECT words FROM ${table} WHERE project = ${shelf.project} AND owner = ${owner} ORDER BY piece`,
  );
  return pieces.length === 0 ? null : pieces.map(({ words }) => String(words)).join("");
}
