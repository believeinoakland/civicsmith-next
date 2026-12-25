// Readers of values from outside: each takes an unknown value and returns it as its type, or `undefined` where it is
// not one. Pure: nothing here reads storage or the clock.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { Day } from "../contract.ts";

export type Read<T> = (value: unknown) => T | undefined;
export type Loose = { readonly [key: string]: unknown };

/** How deep plain JSON from outside may nest. */
const DEPTH_MAX = 32;

export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Text that shows something, holds no half of a surrogate pair and at most `most` characters. */
export const said =
  (most: number): Read<string> =>
  (value) =>
    typeof value === "string" &&
    value.trim() !== "" &&
    value.length <= 2 * most &&
    [...value].length <= most &&
    !/\p{Surrogate}/u.test(value)
      ? value
      : undefined;

export const text: Read<string> = (value) => (typeof value === "string" ? value : undefined);
export const flag: Read<boolean> = (value) => (typeof value === "boolean" ? value : undefined);
/** A whole number of at least `least`. */
export const whole =
  (least: number): Read<number> =>
  (value) =>
    typeof value === "number" && Number.isSafeInteger(value) && value >= least ? value : undefined;

export const oneOf =
  <T extends string>(words: readonly T[]): Read<T> =>
  (value) =>
    words.find((word) => word === value);

export const orNull =
  <T>(read: Read<T>): Read<T | null> =>
  (value) =>
    value === null ? null : read(value);

/** A list of at most `most`, every item of which reads. */
export const list =
  <T>(read: Read<T>, most: number): Read<readonly T[]> =>
  (value) => {
    if (!Array.isArray(value) || value.length > most) return undefined;
    const items: T[] = [];
    for (const item of value) {
      const one = read(item);
      if (one === undefined) return undefined;
      items.push(one);
    }
    return items;
  };

/** An object holding exactly the fields named, each of which reads. */
export const record =
  <T extends object>(fields: { readonly [K in keyof T]-?: Read<T[K]> }): Read<T> =>
  (value) => {
    const names = Object.keys(fields);
    if (!isObject(value) || Object.keys(value).length !== names.length) return undefined;
    const held: { [key: string]: unknown } = {};
    for (const name of names) {
      const one = Object.hasOwn(value, name)
        ? (fields as Record<string, Read<unknown>>)[name]?.(value[name])
        : undefined;
      if (one === undefined) return undefined;
      held[name] = one;
    }
    return held as T;
  };

/** The first of several readers that takes the value. */
export const either =
  <T>(...reads: readonly Read<T>[]): Read<T> =>
  (value) => {
    for (const read of reads) {
      const one = read(value);
      if (one !== undefined) return one;
    }
    return undefined;
  };

export const day: Read<Day> = (value) => (isCalendarDate(value) ? (value as Day) : undefined);

/** Plain JSON, copied; `undefined` for anything JSON cannot hold, or that nests too deep. */
export function plainJson(value: unknown, depth = 0): JsonValue | undefined {
  if (depth > DEPTH_MAX) return undefined;
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (Array.isArray(value)) {
    const items = value.map((item) => plainJson(item, depth + 1));
    return items.includes(undefined) ? undefined : (items as JsonValue[]);
  }
  if (!isObject(value)) return undefined;
  const entries = Object.entries(value).map(([key, item]) => [key, plainJson(item, depth + 1)] as const);
  return entries.some(([, item]) => item === undefined)
    ? undefined
    : (Object.fromEntries(entries) as { [key: string]: JsonValue });
}

/** Maps every name of a closed list to what `of` gives it. */
export const byName = <N extends string, T>(names: readonly N[], of: (name: N) => T): { readonly [K in N]: T } =>
  Object.fromEntries(names.map((name) => [name, of(name)])) as { [K in N]: T };
