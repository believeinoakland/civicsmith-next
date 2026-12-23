// Readers of the acts' arguments. Each takes a value and the place it stands at, and returns it as its type or throws
// `Misshapen` with the first place that did not read; `readAs` turns that into a refusal.
import { AI_PARTS, type AiPart } from "@civicsmith/found-ai-gate";
import { type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ArgumentsMalformed, RunAsked } from "../contract.ts";

export type Reader<T> = (value: unknown, at: string) => T;

class Misshapen extends Error {
  readonly at: string;
  constructor(at: string) {
    super(at);
    this.at = at;
  }
}
const misshapen = (at: string): never => {
  throw new Misshapen(at);
};

export function readAs<T>(read: Reader<T>, value: unknown): Outcome<T, ArgumentsMalformed, { readonly at: string }> {
  try {
    return { ok: true, value: read(value, "") };
  } catch (error) {
    if (error instanceof Misshapen) return { ok: false, code: "arguments_malformed", at: error.at } as const;
    throw error;
  }
}

/** The longest text an argument holds. */
const TEXT_MOST = 2000;
const text = <T extends string = string>(value: unknown, at: string): T =>
  typeof value === "string" && value.trim() !== "" && value.length <= TEXT_MOST ? (value as T) : misshapen(at);
const bool: Reader<boolean> = (value, at) => (typeof value === "boolean" ? value : misshapen(at));
const digest: Reader<Sha256Hex> = (value, at) => {
  const read = parseSha256(value);
  return read.ok ? read.value : misshapen(at);
};
const parts: Reader<readonly AiPart[]> = (value, at) => {
  if (!Array.isArray(value) || value.length === 0 || new Set(value).size < value.length) return misshapen(at);
  return value.map((part, index) => AI_PARTS.find((known) => known === part) ?? misshapen(`${at}[${index}]`));
};

/** An object holding exactly the fields named, each of which reads. */
const record =
  <T extends object>(fields: { readonly [K in keyof T]-?: Reader<T[K]> }): Reader<T> =>
  (value, at) => {
    if (typeof value !== "object" || value === null || Array.isArray(value)) return misshapen(at);
    const place = (name: string) => (at === "" ? name : `${at}.${name}`);
    const strange = Object.keys(value).find((name) => !Object.hasOwn(fields, name));
    if (strange !== undefined) return misshapen(place(strange));
    const held = value as { readonly [name: string]: unknown };
    const read = Object.entries<Reader<unknown>>(fields).map(([name, reader]) => [
      name,
      reader(held[name], place(name)),
    ]);
    return Object.fromEntries(read) as T;
  };

export const nothing: Reader<null> = (value, at) => (value === null ? null : misshapen(at));
export const byReceipt = record<{ receipt: Sha256Hex }>({ receipt: digest });
export const byRun = record<{ run: string }>({ run: text });
export const runAsked = record<RunAsked>({
  ai: text,
  plan: text,
  adapter: text,
  address: text,
  withKey: bool,
  parts,
  ceiling: record<RunAsked["ceiling"]>({ amount: text, currency: text }),
});
