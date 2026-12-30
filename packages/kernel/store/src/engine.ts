// The runtime's storage as the store uses it: a Durable Object's SQLite, its synchronous transactions, and the values
// kept beside its alarm. Typed here by shape alone, so the package compiles without the Workers types.
import type { Row, SqlValue } from "../contract.ts";

/** A value the engine binds. */
export type EngineValue = null | number | string | Uint8Array;

/** The rows a statement returns, all at once or one by one as they are read, and how many rows it wrote. */
export type Cursor = Iterable<Record<string, unknown>> & {
  toArray(): Record<string, unknown>[];
  readonly rowsWritten: number;
};

/** The storage of one storage object. */
export type Engine = {
  readonly sql: { exec(query: string, ...bindings: EngineValue[]): Cursor };
  transactionSync<T>(work: () => T): T;
  get(key: string): Promise<unknown>;
  put(key: string, value: unknown): Promise<void>;
};

/** Returns the binding as an engine, or `null` when it lacks what the store uses. */
export function asEngine(binding: unknown): Engine | null {
  if (typeof binding !== "object" || binding === null) return null;
  const candidate = binding as Partial<Record<keyof Engine, unknown>>;
  const sql = candidate.sql as { exec?: unknown } | null | undefined;
  const usable =
    typeof sql === "object" &&
    sql !== null &&
    typeof sql.exec === "function" &&
    typeof candidate.transactionSync === "function" &&
    typeof candidate.get === "function" &&
    typeof candidate.put === "function";
  return usable ? (binding as Engine) : null;
}

/** An engine that tells how much was done through it: `writes` has grown wherever a statement changed anything, or what
 *  one had changed was undone. */
export type CountedEngine = Engine & { readonly writes: number };

// Dropping a table takes its rows, and the engine counts none as written.
const DROPS = /\bDROP\s+TABLE\b/i;
// A view holds no row, and the store makes one where an exposure is first read.
const MAKES_VIEW = /^\s*CREATE\s+VIEW\b/i;
// A statement of these that fails may leave what it had changed before (`OR FAIL`), or undo all that was open
// (`OR ROLLBACK`).
const CHANGES = /\b(?:INSERT|UPDATE|DELETE|REPLACE\s+INTO)\b/i;

/** Takes an engine and returns it with its writes counted, whichever way each is made, so that no writer of the store's
 *  has to say that it wrote. The engine has changed all that a statement changes once it gave the cursor. */
// canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
export function counted(engine: Engine): CountedEngine {
  let writes = 0;
  return {
    get writes() {
      return writes;
    },
    sql: {
      exec(query, ...bindings) {
        try {
          const cursor = engine.sql.exec(query, ...bindings);
          if (cursor.rowsWritten > 0 ? !MAKES_VIEW.test(query) : DROPS.test(query)) writes++;
          return cursor;
        } catch (error) {
          if (CHANGES.test(query)) writes++;
          throw error;
        }
      },
    },
    transactionSync(work) {
      const before = writes;
      try {
        return engine.transactionSync(work);
      } catch (error) {
        if (writes !== before) writes++;
        throw error;
      }
    },
    get: (key) => engine.get(key),
    put: (key, value) => engine.put(key, value),
  };
}

/** Whether a value is one a statement may bind or a row may hold. */
export function isSqlValue(value: unknown): value is SqlValue {
  return (
    value === null ||
    typeof value === "number" ||
    typeof value === "bigint" ||
    typeof value === "string" ||
    value instanceof Uint8Array
  );
}

/** Takes a value and returns it as the engine binds it. The engine binds no bigint, and SQLite's integers are read
 *  back as numbers, so a bigint is bound as the number it equals; one past the safe integers has no such number and
 *  throws. */
export function engineValue(value: SqlValue): EngineValue {
  if (typeof value !== "bigint") return value;
  const number = Number(value);
  if (!Number.isSafeInteger(number)) throw new RangeError("a bigint past the safe integers cannot be bound");
  return number;
}

/** Whether a value can be stored exactly: a bigint past the safe integers, and a number that is not finite, cannot. */
export function isStorable(value: unknown): value is SqlValue {
  if (!isSqlValue(value)) return false;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "bigint") return Number.isSafeInteger(Number(value));
  return true;
}

/** The most bytes one string or blob a statement binds may hold, and all it binds together: the platform's SQLite
 *  refuses a larger value with SQLITE_TOOBIG, at a limit of about 2 MB that a local workerd does not keep. The value is
 *  the largest the old suite measured passing on the platform (2,098,176 B passed, 2,252,800 B failed). */
export const VALUE_LIMIT = 2_098_176;

// The bytes a string holds in UTF-8: one to four for each code point, three for a lone surrogate, which the engine
// stores as the replacement character.
function utf8Bytes(text: string): number {
  let bytes = 0;
  for (const char of text) {
    const point = char.codePointAt(0) ?? 0;
    bytes += point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4;
  }
  return bytes;
}

/** The bytes a string holds in UTF-8 or a blob holds; none for a number, a bigint and null. */
export const bytesOf = (value: SqlValue): number => {
  if (typeof value === "string") return utf8Bytes(value);
  return value instanceof Uint8Array ? value.byteLength : 0;
};

/** The bytes the values hold together. */
export const bytesOfAll = (values: readonly SqlValue[]): number =>
  values.reduce<number>((total, value) => total + bytesOf(value), 0);

/** Whether the values fit the platform's limit: each string or blob, and all of them together, at most `VALUE_LIMIT`
 *  bytes, as a row of them must. A number, a bigint and null are not counted. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export const withinValueLimit = (values: readonly SqlValue[]): boolean => bytesOfAll(values) <= VALUE_LIMIT;

/** Bytes written as lower-case hexadecimal. */
export const hexOf = (bytes: Uint8Array): string =>
  [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/** The bytes `hexOf` wrote as the text given. */
export const bytesOfHex = (hex: string): Uint8Array =>
  Uint8Array.from(hex.match(/../g) ?? [], (pair) => Number.parseInt(pair, 16));

/** Takes a row the engine returned and returns it as a row, blobs as bytes. */
export function rowOf(raw: Record<string, unknown>): Row {
  const row: Record<string, SqlValue> = {};
  for (const [column, value] of Object.entries(raw)) {
    row[column] = value instanceof ArrayBuffer ? new Uint8Array(value) : (value as SqlValue);
  }
  return row;
}

/** Takes the rows the engine returned and returns them as rows, blobs as bytes. */
export const rowsOf = (cursorRows: readonly Record<string, unknown>[]): readonly Row[] => cursorRows.map(rowOf);

/** Returns the engine's code for an error it threw, its extended code where it gives one, or `undefined`. The engine
 *  ends its message with `: SQLITE_<CODE>`, then ` (extended: SQLITE_<CODE>_<DETAIL>)` where there is one. */
export function engineCodeOf(error: unknown): string | undefined {
  const message = error instanceof Error ? error.message : "";
  const found = /: (SQLITE_[A-Z_]+)(?: \(extended: (SQLITE_[A-Z_]+)\))?$/.exec(message);
  return found === null ? undefined : (found[2] ?? found[1]);
}

/** Returns the message of an error the engine threw, or the empty string. */
export const messageOf = (error: unknown): string => (error instanceof Error ? error.message : "");
