// A row as it is read from any form of text, how two are told apart, and what reading a file's rows comes to.
import { type JsonValue, sha256 } from "@civicsmith/kernel-grammar";

/** One row: each of its fields by name, as the text gives it. */
export type Row = Readonly<Record<string, JsonValue>>;

/** A file's rows, in the order written, read anew each time they are asked for. `keyed` is `false` where the text gives
 *  its rows no fields, so that each line of it is a row of its own and tells itself from another by its words. */
export type Rows = {
  readonly keyed: boolean;
  readonly each: (take: (row: Row) => void) => Promise<void>;
};

/** The most characters one row holds; no file with a longer one is compared by its rows. */
export const rowTextMax = 8 * 1024 * 1024;
/** One row is longer than is read. */
export class RowTooLong extends Error {}
/** The text turned out, past its beginning, to be no text of its form. */
export class RowsBroken extends Error {}

export const isObject = (value: unknown): value is { readonly [key: string]: JsonValue } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** A value written the same whatever order its fields stand in. */
export function steady(value: JsonValue | undefined): string {
  if (value === undefined || value === null) return "null";
  if (typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map(steady).join(",")}]`;
  return `{${Object.keys(value)
    .sort()
    .map((name) => `${JSON.stringify(name)}:${steady((value as { readonly [key: string]: JsonValue })[name])}`)
    .join(",")}}`;
}

/** A row's key by a field of it, or `null` where it has none. */
export function keyOf(row: Row, field: string): string | null {
  const value = Object.hasOwn(row, field) ? row[field] : null;
  if (value === undefined || value === null || value === "") return null;
  return typeof value === "string" ? value : typeof value === "object" ? steady(value) : String(value);
}

/** What a row says, a field with nothing in it as one that is not there. */
export const textOf = (row: Row): string =>
  Object.keys(row)
    .filter((name) => row[name] !== null && row[name] !== undefined)
    .sort()
    .map((name) => `${JSON.stringify(name)}:${steady(row[name])}`)
    .join(",");

/** Tells texts apart by a number of 53 bits. It is seeded by the digests of the very files compared, so that nobody can
 *  write a file two of whose rows are taken for one: to change a row is to change the seed. */
export function telling(...files: readonly string[]): (text: string) => number {
  const digest = String(sha256(files.join(" ")));
  const [one, other] = [Number.parseInt(digest.slice(0, 8), 16), Number.parseInt(digest.slice(8, 16), 16)];
  return (text) => {
    let a = 0xdeadbeef ^ one;
    let b = 0x41c6ce57 ^ other;
    for (let at = 0; at < text.length; at += 1) {
      const code = text.charCodeAt(at);
      a = Math.imul(a ^ code, 2654435761);
      b = Math.imul(b ^ code, 1597334677);
    }
    a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
    b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  };
}
