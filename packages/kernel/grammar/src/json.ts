// Canonical JSON: keys sorted by code unit at every depth, no whitespace, scalars as `JSON.stringify` writes them.
import type { JsonValue } from "../contract.ts";

export function canonicalJson(value: JsonValue): string {
  if (Array.isArray(value)) return `[${value.map((item: JsonValue) => canonicalJson(item)).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const record = value as { readonly [key: string]: JsonValue };
    // The default sort compares UTF-16 code units, never the locale.
    const keys = Object.keys(record).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key] as JsonValue)}`).join(",")}}`;
  }
  // `JSON.stringify` writes a number that is not finite as `null`.
  return JSON.stringify(value);
}
