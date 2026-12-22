// The canonical form of a chain: each step as stored, keys sorted at every depth, no white space. A foundation cannot
// use `kernel/grammar`'s canonical JSON, so this writes the same text, which keeps an imported content address where
// it was.
import type { CanonicalChain, Chain } from "../contract.ts";
import { storedNames } from "./read.ts";

function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map((item: unknown) => canonicalJson(item)).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const record = value as { readonly [key: string]: unknown };
    const keys = Object.keys(record)
      .filter((key) => record[key] !== undefined)
      .sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(record[key])}`).join(",")}}`;
  }
  return JSON.stringify(value);
}

// canon:10xrxj — Reading a capture again under a different chain yields new content, and the earlier is marked stale
export function canonicalChain(chain: Chain): CanonicalChain {
  const stored = chain.map((step) => {
    const out: { [key: string]: unknown } = {};
    for (const [key, value] of Object.entries(step))
      out[Object.hasOwn(storedNames, key) ? storedNames[key as keyof typeof storedNames] : key] = value;
    return out;
  });
  return canonicalJson(stored) as CanonicalChain;
}
