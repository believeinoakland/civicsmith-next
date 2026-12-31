// Shapes for a docket entry read from outside. A shape takes a value and where it stands, and answers `null` for a
// value of its type or the path of the first field that is not. Each is typed by what it admits, so a field added to
// the entry's type does not compile until its shape has it.
import { type Instant, instantAt, parseInstant } from "@civicsmith/kernel-grammar";

export interface Shape<T> {
  (value: unknown, at: string): string | null;
  /** Never set: it ties a shape to the type it admits. */
  readonly admits?: T;
  /** Set on the shape of a field that may be left out. */
  readonly mayLack?: true;
}

type Row = Readonly<Record<string, unknown>>;
export const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const when =
  <T>(holds: (value: unknown) => boolean): Shape<T> =>
  (value, at) =>
    holds(value) ? null : at;

/** A text that says something: not blank. */
export const text: Shape<string> = when((value) => typeof value === "string" && value.trim() !== "");
export const none: Shape<null> = when((value) => value === null);
export const flag: Shape<boolean> = when((value) => typeof value === "boolean");
/** A number counted from one. */
export const ordinal: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 1);
export const word = <W extends string | boolean>(only: W): Shape<W> => when((value) => value === only);

/** A day the calendar has, `YYYY-MM-DD`. */
export const isDay = (value: unknown): value is string =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && parseInstant(`${value}T00:00:00Z`).ok;
export const day: Shape<string> = when(isDay);

/** The day it is, somewhere on earth, at an instant: the earliest is twelve hours behind UTC, the latest fourteen
 *  ahead. */
export const dayAt = (instant: Instant, somewhere: "earliest" | "latest"): string =>
  instantAt(Date.parse(instant) + (somewhere === "earliest" ? -12 : 14) * 3_600_000, "second").slice(0, 10);

/** A field that is left out where there is nothing to say: never `null`, so that a text has one spelling. */
export const leftOut = <T>(shape: Shape<T>): Shape<T> =>
  Object.assign((value: unknown, at: string) => shape(value, at), { mayLack: true } as const);

export const orNull =
  <T>(shape: Shape<T>): Shape<T | null> =>
  (value, at) =>
    value === null ? null : shape(value, at);

/** A list with at least one item. */
export const some =
  <T>(shape: Shape<T>): Shape<readonly [T, ...T[]]> =>
  (value, at) => {
    if (!Array.isArray(value) || value.length === 0) return at;
    for (const [i, one] of value.entries()) {
      const bad = shape(one, `${at}[${i}]`);
      if (bad !== null) return bad;
    }
    return null;
  };

export type Fields<T> = { readonly [K in keyof T]-?: Shape<T[K]> };

export const below = (at: string, name: string): string => (at === "" ? name : `${at}.${name}`);

/** An object with these fields and no other, each its own, and all of them but those that may be left out. */
export function object<T>(fields: Fields<T>): Shape<T> {
  const named = Object.entries(fields) as [string, Shape<unknown>][];
  return (value, at) => {
    if (!isRow(value)) return at;
    for (const [name, shape] of named) {
      if (!Object.hasOwn(value, name)) {
        if (shape.mayLack) continue;
        return below(at, name);
      }
      const bad = shape(value[name], below(at, name));
      if (bad !== null) return bad;
    }
    for (const name of Object.keys(value)) if (!Object.hasOwn(fields, name)) return below(at, name);
    return null;
  };
}

/** The part of a union whose field `K` holds the word `W`. */
type Holding<T, K extends keyof T, W> = T extends unknown
  ? W extends T[K]
    ? Omit<T, K> & { readonly [F in K]: W }
    : never
  : never;

/** One of several shapes, by the word in a field they all have. */
export const tagged =
  <T, K extends keyof T & string>(
    tag: K,
    shapes: { readonly [W in T[K] & string]: Shape<Holding<T, K, W>> },
  ): Shape<T> =>
  (value, at) => {
    if (!isRow(value)) return at;
    const given = Object.hasOwn(value, tag) ? value[tag] : null;
    if (typeof given !== "string" || !Object.hasOwn(shapes, given)) return below(at, tag);
    return (shapes as Readonly<Record<string, Shape<unknown>>>)[given]?.(value, at) ?? null;
  };
