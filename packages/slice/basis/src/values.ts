// Readers of the values a basis is made of, for data from outside: each takes `unknown` and answers the value or `null`.

import {
  type Accepted,
  declareIdKind,
  type GradeLetter,
  type Id,
  type Instant,
  parseId,
  parseInstant,
  type Refused,
} from "@civicsmith/kernel-grammar";
import type { Axis } from "../contract.ts";

// canon:yps7gc — A grade is on one of three axes: capture, connection and testimony
export const AXES: readonly Axis[] = Object.freeze(["capture", "connection", "testimony"] as const);

const LETTERS: readonly GradeLetter[] = ["A", "B", "C", "D"];

/** A row of named values, as an act's argument or a document's list element is once it is known to be a map. */
export type Row = Readonly<Record<string, unknown>>;

export const accept = <T>(value: T): Accepted<T> => ({ ok: true, value });
export const refuse = <C extends string>(code: C): Refused<C> => ({ ok: false, code }) as Refused<C>;

export const asRow = (value: unknown): Row | null =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Row) : null;

/** A field's value; one that is not the row's own, or holds nothing, is `null`. */
export const field = (row: Row, name: string): unknown => (Object.hasOwn(row, name) ? (row[name] ?? null) : null);

// The two separators of lines and paragraphs are among them: a document's reader finds no field on a line with one.
export const hasLineBreak = (text: string): boolean => /[\r\n\u2028\u2029]/.test(text);

/** A text that says something, on one line: a field of front matter holds no line break. */
export const asText = (value: unknown): string | null =>
  typeof value === "string" && value.trim() !== "" && !hasLineBreak(value) ? value : null;

export const asInstant = (value: unknown): Instant | null => {
  const read = parseInstant(value);
  return read.ok ? read.value : null;
};

export const asLetter = (value: unknown): GradeLetter | null => LETTERS.find((letter) => letter === value) ?? null;

/** The prefix a value written as an id would carry. */
export const prefixOf = (value: unknown): string | null =>
  typeof value === "string" ? (value.split("-")[0] ?? null) : null;

/** An id of any kind, or of the kind whose prefix is given. The kinds belong to the packages whose objects they name,
 *  above this one or beside it, so the kind it is read under is made here in the widest form the grammar has. */
export function asId<P extends string>(value: unknown, prefix: P | null): Id<P> | null {
  const written = prefixOf(value);
  if (typeof value !== "string" || written === null || (prefix !== null && written !== prefix)) return null;
  const kind = declareIdKind(written as P, "opaque", "sequential", value.split("-").length > 3);
  if (!kind.ok) return null;
  const id = parseId(kind.value, value);
  return id.ok ? id.value : null;
}
