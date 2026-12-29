// Readers of values from outside: each takes an unknown value and returns it as its type, or `undefined` where it is
// not one. Pure: nothing here reads storage or the clock.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import type { Day } from "@civicsmith/slice-ai-catalog";

export type Read<T> = (value: unknown) => T | undefined;
type Loose = { readonly [key: string]: unknown };

const isObject = (value: unknown): value is Loose =>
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

/** The furthest back a month is asked for: fifty years. */
const MONTHS_BACK_MAX = 600;
/** How many months before the one that runs. */
export const monthsBack: Read<number> = (value) => {
  const back = whole(0)(value);
  return back === undefined || back > MONTHS_BACK_MAX ? undefined : back;
};

/** Maps every name of a closed list to what `of` gives it. */
export const byName = <N extends string, T>(names: readonly N[], of: (name: N) => T): { readonly [K in N]: T } =>
  Object.fromEntries(names.map((name) => [name, of(name)])) as { [K in N]: T };
