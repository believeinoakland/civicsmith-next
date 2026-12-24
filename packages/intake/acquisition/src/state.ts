// The state, which the handle is: what the composition root gave, and the slots filled at startup. It holds nothing read
// from storage, so nothing outlives a request. Here too are the reads and writes everything else is made of.
import { type Instant, instantAt, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type Row,
  read,
  run,
  type SqlValue,
  type Statement,
  sql,
  type TableDeclaration,
  type Transaction,
  transact,
} from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { ITSELF, PRODUCED_BY } from "./package.ts";
import { KEPT, type LONG } from "./tables.ts";
import { accept, must, PART_CHARACTERS } from "./values.ts";

export class State {
  readonly given: C.AcquisitionStart;
  index: C.TextIndex | null = null;
  listener: C.ReadingListener | null = null;
  transcriber: C.Transcriber | null = null;
  purposeWords: C.PurposeWordsReader | null = null;
  registerFiles: C.RegisterFiles | null = null;
  workOrder: C.WorkOrder | null = null;
  constructor(given: C.AcquisitionStart) {
    this.given = given;
  }
  static of(handle: C.Acquiring | State): State {
    if (!(handle instanceof State)) throw new TypeError("acquisition: the handle was not made by startAcquisition");
    return handle;
  }

  now(): number {
    return this.given.clock.now();
  }
  instant(): Instant {
    return instantAt(this.now(), "millisecond");
  }
  /** Rows a read answers; a statement the store refuses is a defect here. Inside a transaction it reads what that wrote. */
  rows(statement: Statement): readonly Row[] {
    return must(read(this.given.store, statement), "a statement");
  }
  row(statement: Statement): Row | null {
    return this.rows(statement)[0] ?? null;
  }
  /** Runs the work as one transaction; a refusal it returns undoes it. The work awaits nothing. Only a member's own act
   *  is attributed to its caller: of the assistant's class the caller names a run, which nothing here may keep. An act
   *  that must not say who made it, as opening a part, passes `null`. */
  transact<R extends Outcome<unknown, string, object>>(ctx: CallContext | null, work: (tx: Transaction) => R): R {
    const actor = ctx?.class === "interface" ? ctx.caller : ITSELF;
    return transact(this.given.store, { producedBy: PRODUCED_BY, actor }, work) as R;
  }
  /** An opaque name, that tells nothing: of a reading, a stated reading, a piece of work or a claim on it. */
  opaque(): string {
    const bytes = new Uint8Array(20);
    this.given.randomness.fill(bytes);
    return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
  }

  kept(name: string): string | null {
    const row = this.row(sql`SELECT value FROM ${KEPT} WHERE name = ${name}`);
    return row === null ? null : String(row.value);
  }
  /** The secret that positions and costs shown are sealed under, drawn where none is held: at the first use, and in a
   *  copy put back. Inside a transaction it is asked with that transaction, since none opens in another. */
  secret(tx: Transaction | null = null): string {
    const held = this.kept("secret");
    if (held !== null) return held;
    const made = sha256(this.opaque());
    if (tx !== null) keep(tx, "secret", made);
    else
      this.transact(null, (own) => {
        keep(own, "secret", made);
        return accept(true);
      });
    return made;
  }
}

/** Why this copy reads nothing of any document, or `null` where it reads. */
export const nothingReads = (state: State): C.NothingReads | null => {
  if (state.index === null) return "text_index_absent";
  return state.listener === null ? "reading_listener_absent" : null;
};

/** Runs a statement in a transaction. */
export const runIn = (tx: Transaction, statement: Statement): readonly Row[] => must(run(tx, statement), "a statement");
export const keep = (tx: Transaction, name: string, value: string | number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES (${name}, ${String(value)}) ON CONFLICT (name) DO UPDATE SET value = excluded.value`,
  );
/** The next number of a count that never goes back, whatever rows were removed since, and is after the last one held. */
export function numberOf(state: State, tx: Transaction, count: "ended", last: number): number {
  const next = Math.max(Number(state.kept(`count ${count}`) ?? 0), last) + 1;
  keep(tx, `count ${count}`, next);
  return next;
}

// ---- what a row holds ----

export const orNull = <T>(value: SqlValue | undefined, as: (value: SqlValue) => T): T | null =>
  value === null || value === undefined ? null : as(value);
export const textIn = (value: SqlValue | undefined): string | null => orNull(value, String);
export const numberIn = (value: SqlValue | undefined): number | null => orNull(value, Number);
export const flagIn = (value: SqlValue | undefined): boolean => Number(value ?? 0) === 1;
/** JSON this package wrote. What another package's contract reads back itself, such as a chain, is read by that. */
export const jsonIn = <T>(value: SqlValue | undefined): T | null =>
  orNull(value, (held) => JSON.parse(String(held)) as T);
export const asJson = (value: unknown): string => JSON.stringify(value);
export const asFlag = (value: boolean): number => (value ? 1 : 0);

// ---- values that may be long ----

/** The tables that hold a value in parts, of one shape: `long`, which travels, and two that stay. */
type InParts = typeof LONG;
/** What a long value is of: the document, the body it goes with (`null` for none), and what of the document owns it. */
export type OwnedBy = { readonly document: string; readonly body: number | null; readonly owner: string };

/** A text in parts that a row can hold, none cut inside a character. */
function inParts(value: string): readonly string[] {
  const parts: string[] = [];
  for (let from = 0; from < value.length || parts.length === 0; ) {
    let to = Math.min(from + PART_CHARACTERS, value.length);
    const last = value.charCodeAt(to - 1);
    if (to < value.length && last >= 0xd800 && last <= 0xdbff) to -= 1;
    parts.push(value.slice(from, to));
    from = to;
  }
  return parts;
}
/** Holds a long text under an owner and a name, in place of the one before. Only the parts that changed are written. */
export function putLong(
  state: State,
  tx: Transaction,
  into: InParts,
  of: OwnedBy,
  name: string,
  value: string | null,
): void {
  const parts = value === null ? [] : inParts(value);
  for (const [part, held] of parts.entries()) {
    const same = state.row(
      sql`SELECT 1 FROM ${into} WHERE document = ${of.document} AND owner = ${of.owner} AND name = ${name} AND part = ${part} AND value = ${held}`,
    );
    if (same !== null) continue;
    runIn(
      tx,
      sql`INSERT INTO ${into} (document, body, owner, name, part, value) VALUES (${of.document}, ${of.body}, ${of.owner}, ${name}, ${part}, ${held}) ON CONFLICT (document, owner, name, part) DO UPDATE SET value = excluded.value`,
    );
  }
  runIn(
    tx,
    sql`DELETE FROM ${into} WHERE document = ${of.document} AND owner = ${of.owner} AND name = ${name} AND part >= ${parts.length}`,
  );
}
export function longOf(state: State, from: InParts, document: string, owner: string, name: string): string | null {
  const parts = state.rows(
    sql`SELECT value FROM ${from} WHERE document = ${document} AND owner = ${owner} AND name = ${name} ORDER BY part`,
  );
  return parts.length === 0 ? null : parts.map((part) => String(part.value)).join("");
}
export const putLongJson = (
  state: State,
  tx: Transaction,
  into: InParts,
  of: OwnedBy,
  name: string,
  value: unknown,
): void => putLong(state, tx, into, of, name, value === null ? null : asJson(value));
export const longJson = <T>(state: State, from: InParts, document: string, owner: string, name: string): T | null => {
  const held = longOf(state, from, document, owner, name);
  return held === null ? null : (JSON.parse(held) as T);
};
export const dropLong = (tx: Transaction, from: InParts, document: string, owner: string): void =>
  void runIn(tx, sql`DELETE FROM ${from} WHERE document = ${document} AND owner = ${owner}`);

/** What a row's own column holds of a value that is short as a rule: its JSON, or "" where that is long and stands in
 *  parts under the owner given. Read back by `jsonHeld`. */
export function heldJson(
  state: State,
  tx: Transaction,
  into: InParts,
  of: OwnedBy,
  name: string,
  value: JsonValue,
): string {
  const json = asJson(value);
  const isLong = json.length > PART_CHARACTERS;
  putLong(state, tx, into, of, name, isLong ? json : null);
  return isLong ? "" : json;
}
export function jsonHeld<T>(
  state: State,
  from: InParts,
  column: SqlValue | undefined,
  document: string,
  owner: string,
  name: string,
): T {
  const json = column === "" ? longOf(state, from, document, owner, name) : textIn(column);
  if (json === null) throw new TypeError(`acquisition: ${name} is not held`);
  return JSON.parse(json) as T;
}

/** Whether a table holds anything of a document. */
export const holdsOf = (state: State, table: TableDeclaration, document: string): boolean =>
  state.row(sql`SELECT 1 FROM ${table} WHERE document = ${document} LIMIT 1`) !== null;
