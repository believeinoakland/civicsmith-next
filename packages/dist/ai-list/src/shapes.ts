// Readers of values from outside. Each takes a value and the place it stands at, and returns it as its type or throws
// `Misshapen` with the first place that did not read; `readAs` turns that into a refusal.
import { type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { AiPart, Day } from "@civicsmith/slice-ai-accounts";
import type { ArgumentsMalformed } from "../contract.ts";

type Loose = { readonly [key: string]: unknown };
export type Reader<T> = (value: unknown, at: string) => T;

class Misshapen extends Error {
  readonly at: string;
  constructor(at: string) {
    super(at);
    this.at = at;
  }
}
export const misshapen = (at: string): never => {
  throw new Misshapen(at);
};

export function readAs<T>(read: Reader<T>, value: unknown): Outcome<T, ArgumentsMalformed, { readonly at: string }> {
  try {
    return { ok: true, value: read(value, "") };
  } catch (error) {
    if (error instanceof Misshapen) return { ok: false, code: "arguments_malformed", at: error.at };
    throw error;
  }
}

/** The longest id, name or code kept, as `slice/ai-accounts` reads them. */
const ID_MAX = 200;

export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const said = <T extends string = string>(value: unknown, at: string): T =>
  typeof value === "string" && value.trim() !== "" && value.length <= ID_MAX && !/\p{Surrogate}/u.test(value)
    ? (value as T)
    : misshapen(at);

export const whole: Reader<number> = (value, at) =>
  typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : misshapen(at);

export const day: Reader<Day> = (value, at) => {
  const isDay =
    typeof value === "string" &&
    /^\d{4}-\d\d-\d\d$/.test(value) &&
    !Number.isNaN(Date.parse(value)) &&
    new Date(value).toISOString().startsWith(value);
  return isDay ? (value as Day) : misshapen(at);
};

export const digest: Reader<Sha256Hex> = (value, at) => {
  const read = parseSha256(value);
  return read.ok ? read.value : misshapen(at);
};

/** How many bytes a text comes to as it is stored and sent. */
export const bytesOf = (text: string): number => new TextEncoder().encode(text).length;

export const nothing: Reader<null> = (value, at) => (value === null ? null : misshapen(at));

export const oneOf =
  <T extends string>(...words: readonly T[]): Reader<T> =>
  (value, at) =>
    words.find((word) => word === value) ?? misshapen(at);

export const orNull =
  <T>(read: Reader<T>): Reader<T | null> =>
  (value, at) =>
    value === null ? null : read(value, at);

/** The most entries one list holds, as `slice/ai-accounts` reads them. */
export const ENTRIES_MAX = 5000;

export const list =
  <T>(read: Reader<T>, most = ENTRIES_MAX): Reader<readonly T[]> =>
  (value, at) =>
    Array.isArray(value) && value.length <= most
      ? value.map((item: unknown, index) => read(item, `${at}[${index}]`))
      : misshapen(at);

/** An object holding exactly the fields named, each of which reads. */
export const record =
  <T extends object>(fields: { readonly [K in keyof T]-?: Reader<T[K]> }): Reader<T> =>
  (value, at) => {
    if (!isObject(value)) return misshapen(at);
    const place = (name: string) => (at === "" ? name : `${at}.${name}`);
    const strange = Object.keys(value).find((name) => !Object.hasOwn(fields, name));
    if (strange !== undefined) return misshapen(place(strange));
    const read = Object.entries<Reader<unknown>>(fields).map(([name, reader]) => [
      name,
      reader(value[name], place(name)),
    ]);
    return Object.fromEntries(read) as T;
  };

const PART_NAMES: { readonly [P in AiPart]: true } = {
  ask: true,
  draft: true,
  transcribe: true,
  check: true,
  interview: true,
  case_account: true,
  explain_rule: true,
  investigate: true,
  extract: true,
  explore: true,
};
/** Every part of the assistant. */
export const PARTS = Object.freeze(Object.keys(PART_NAMES)) as readonly AiPart[];

/** Maps every part to what `of` gives it. */
export const byPart = <T>(of: (part: AiPart) => T): { readonly [P in AiPart]: T } =>
  Object.fromEntries(PARTS.map((part) => [part, of(part)])) as { [P in AiPart]: T };
