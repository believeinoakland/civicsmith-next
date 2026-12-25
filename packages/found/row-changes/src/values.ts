// A row's fields and its key, made of what a reader found; and when two values read the same.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import type { SourceRow } from "../contract.ts";

export type Field = SourceRow["fields"][number];

/** A value in one spelling, the same for two values exactly where they read the same: the members of an object in any
 *  order, and a number and the text of its digits alike, since a number too long to be held is held as its text. */
export function spelling(value: JsonValue): string {
  if (value === null) return "n";
  if (typeof value === "boolean") return value ? "y" : "x";
  if (typeof value === "string" || typeof value === "number") {
    const text = String(value);
    return `${text.length}:${text}`;
  }
  if (isList(value)) return `[${value.map(spelling).join("")}]`;
  const members = Object.keys(value).sort();
  return `{${members.map((name) => `${name.length}:${name}${spelling(value[name] ?? null)}`).join("")}}`;
}

const isList = (value: JsonValue): value is readonly JsonValue[] => Array.isArray(value);

/** The key that a field's value makes, as the text writes it; `null` where it is empty. */
export function keyOf(value: JsonValue): string | null {
  if (value === null) return null;
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  return text.trim() === "" ? null : text;
}

/** A row of its fields, told by the first field of the key's name. */
export function rowOf(fields: readonly Field[], key: string | null): SourceRow {
  const told = key === null ? undefined : fields.find(({ field }) => field === key);
  return { key: told === undefined ? null : keyOf(told.value), fields };
}

/** A row of cells under the names of their columns. A cell past the last name has none; a cell that is empty holds
 *  nothing. */
export function rowUnder(names: readonly string[], cells: readonly JsonValue[], key: string | null): SourceRow {
  return rowOf(
    cells.map((value, at) => ({ field: names[at] ?? "", value })),
    key,
  );
}

/** What a cell or an element of text holds: nothing where it is empty. */
export const held = (text: string): string | null => (text === "" ? null : text);
