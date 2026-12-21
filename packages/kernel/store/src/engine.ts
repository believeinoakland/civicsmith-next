// The runtime's storage as the store uses it: a Durable Object's SQLite, its synchronous transactions, and the values
// kept beside its alarm. Typed here by shape alone, so the package compiles without the Workers types.
import type { Row, SqlValue } from "../contract.ts";

/** A value the engine binds. */
export type EngineValue = null | number | string | Uint8Array;

/** The rows a statement returns, and how many rows it wrote. */
export type Cursor = { toArray(): Record<string, unknown>[]; readonly rowsWritten: number };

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

/** Takes the rows the engine returned and returns them as rows, blobs as bytes. */
export function rowsOf(cursorRows: readonly Record<string, unknown>[]): readonly Row[] {
  return cursorRows.map((raw) => {
    const row: Record<string, SqlValue> = {};
    for (const [column, value] of Object.entries(raw)) {
      row[column] = value instanceof ArrayBuffer ? new Uint8Array(value) : (value as SqlValue);
    }
    return row;
  });
}

/** Returns the engine's code for an error it threw, its extended code where it gives one, or `undefined`. The engine
 *  ends its message with `: SQLITE_<CODE>`, then ` (extended: SQLITE_<CODE>_<DETAIL>)` where there is one. */
export function engineCodeOf(error: unknown): string | undefined {
  const message = error instanceof Error ? error.message : "";
  const found = /: (SQLITE_[A-Z_]+)(?: \(extended: (SQLITE_[A-Z_]+)\))?$/.exec(message);
  return found === null ? undefined : (found[2] ?? found[1]);
}

/** Returns the message of an error the engine threw, or the empty string. */
export const messageOf = (error: unknown): string => (error instanceof Error ? error.message : "");
