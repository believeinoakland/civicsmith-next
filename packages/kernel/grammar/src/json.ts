// Canonical JSON: keys sorted by code unit at every depth, no whitespace, scalars as `JSON.stringify` writes them.
import type { JsonValue } from "../contract.ts";

export function canonicalJson(value: JsonValue): string {
  // A value the type rules out but a cast lets through is written as `JSON.stringify` writes it, so the text is always
  // JSON: a hole or an `undefined` in an array is `null`, and a member holding `undefined` is left out.
  if (Array.isArray(value)) {
    const items: string[] = [];
    for (let i = 0; i < value.length; i++)
      items.push(value[i] === undefined ? "null" : canonicalJson(value[i] as JsonValue));
    return `[${items.join(",")}]`;
  }
  if (value !== null && typeof value === "object") {
    const record = value as { readonly [key: string]: JsonValue };
    // The default sort compares UTF-16 code units, never the locale.
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key] as JsonValue)}`).join(",")}}`;
  }
  // `JSON.stringify` writes a number that is not finite as `null`.
  return JSON.stringify(value);
}
