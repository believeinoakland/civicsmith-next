// How a row's value is written in a page and read back, and the size of a text in bytes.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Row, SqlValue } from "@civicsmith/kernel-store";
import { fromBase64, toBase64 } from "./base64.ts";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** How many bytes a text takes in UTF-8, a lone surrogate as the replacement character. */
export function utf8Size(text: string): number {
  let size = 0;
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at);
    if (code < 0x80) size += 1;
    else if (code < 0x800) size += 2;
    else if ((code & 0xfc00) === 0xd800 && (text.charCodeAt(at + 1) & 0xfc00) === 0xdc00) {
      size += 4;
      at += 1;
    } else size += 3;
  }
  return size;
}

function writeValue(value: SqlValue): JsonValue {
  if (typeof value === "bigint") return { integer: String(value) };
  if (value instanceof Uint8Array) return { bytes: toBase64(value) };
  if (typeof value !== "number") return value;
  if (Object.is(value, -0)) return { real: "-0" };
  if (value === Number.POSITIVE_INFINITY) return { real: "inf" };
  if (value === Number.NEGATIVE_INFINITY) return { real: "-inf" };
  if (Number.isNaN(value)) throw new TypeError("export: a row holds a number that is none");
  return value;
}

const REALS: { readonly [text: string]: number } = {
  "-0": -0,
  inf: Number.POSITIVE_INFINITY,
  "-inf": Number.NEGATIVE_INFINITY,
};

// The value written, or `undefined` for one no value is written as.
function readValue(written: unknown): SqlValue | undefined {
  if (written === null || typeof written === "string" || typeof written === "number") return written;
  if (!isObject(written)) return undefined;
  const [form, ...more] = Object.keys(written);
  const text = form === undefined ? undefined : written[form];
  if (more.length > 0 || typeof text !== "string") return undefined;
  if (form === "real") return Object.hasOwn(REALS, text) ? REALS[text] : undefined;
  if (form === "bytes") return fromBase64(text) ?? undefined;
  return form === "integer" && /^(?:0|-?[1-9][0-9]*)$/.test(text) ? BigInt(text) : undefined;
}

// The order of a value's type among the engine's: null, then a number, then a text, then bytes.
const rankOf = (value: SqlValue): number =>
  value === null ? 0 : typeof value === "string" ? 2 : value instanceof Uint8Array ? 3 : 1;

// The order the engine keeps texts in is that of their characters' numbers, where one written in two units here comes
// after every one written in one.
function compareTexts(a: string, b: string): number {
  const numberAt = (text: string, at: number): number => {
    const unit = text.charCodeAt(at);
    return (unit & 0xf800) === 0xd800 ? unit + 0x10000 : unit;
  };
  const most = Math.min(a.length, b.length);
  for (let at = 0; at < most; at++) if (a[at] !== b[at]) return numberAt(a, at) - numberAt(b, at);
  return a.length - b.length;
}

function compareBytes(a: Uint8Array, b: Uint8Array): number {
  const most = Math.min(a.length, b.length);
  for (let at = 0; at < most; at++) if (a[at] !== b[at]) return (a[at] as number) - (b[at] as number);
  return a.length - b.length;
}

/** Tells the order two values stand in as the engine orders them: below zero where the first comes first. */
export function compareValues(a: SqlValue, b: SqlValue): number {
  if (typeof a === "string" && typeof b === "string") return compareTexts(a, b);
  if (a instanceof Uint8Array && b instanceof Uint8Array) return compareBytes(a, b);
  if (rankOf(a) !== rankOf(b) || a === null || b === null) return rankOf(a) - rankOf(b);
  return a < b ? -1 : a > b ? 1 : 0;
}

/** A row as a page's body holds it. */
export const writeRow = (row: Row): JsonValue =>
  Object.fromEntries(Object.entries(row).map(([column, value]) => [column, writeValue(value)]));

/** The row a page's body holds, or `null` where it holds none. */
export function readRow(written: unknown): Row | null {
  if (!isObject(written)) return null;
  const read = Object.entries(written).map(([column, value]) => [column, readValue(value)] as const);
  return read.every(([, value]) => value !== undefined) ? (Object.fromEntries(read) as Row) : null;
}
