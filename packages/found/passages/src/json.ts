// Canonical JSON for an extent's canonical form: keys sorted by code unit at every depth, no whitespace, scalars as
// `JSON.stringify` writes them. A foundation cannot use `kernel/grammar`'s, so this one is held here; both write the
// same text, which is what keeps an imported content address where it was.

/** A value the canonical form is written over. */
export type Plain = string | number | boolean | null | readonly Plain[] | { readonly [key: string]: Plain };

export function canonicalJson(value: Plain): string {
  if (Array.isArray(value)) return `[${value.map((item: Plain) => canonicalJson(item)).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const record = value as { readonly [key: string]: Plain };
    const keys = Object.keys(record).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key] as Plain)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
