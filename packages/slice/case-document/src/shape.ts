// Shapes for data from outside. A shape takes a value and where it stands, and answers `null` for a value of its type
// or the path of the first field that is not. Each is typed by what it admits, so a field added to a type, or a word
// to a closed list, does not compile until the shape has it. A field no type has is refused, never passed over: a
// reader would otherwise vouch for something it did not read.

import { type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import {
  declareIdKind,
  type Id,
  type JsonValue,
  parseId,
  parseInstant,
  parseSha256,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";
import type { CaseDay, CaseMoment } from "../contract.ts";

export interface Shape<T> {
  (value: unknown, at: string): string | null;
  /** Never set: it ties a shape to the type it admits. */
  readonly admits?: T;
}

type Row = Readonly<Record<string, unknown>>;
export const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const when =
  <T>(holds: (value: unknown) => boolean): Shape<T> =>
  (value, at) =>
    holds(value) ? null : at;

export const text: Shape<string> = when((value) => typeof value === "string");
export const flag: Shape<boolean> = when((value) => typeof value === "boolean");
export const none: Shape<null> = when((value) => value === null);
export const yes: Shape<true> = when((value) => value === true);
export const anyJson: Shape<JsonValue> = when((value) => value !== undefined);
/** A count, or a place from zero. */
export const count: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 0);
/** A number counted from one. */
export const ordinal: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 1);
/** A day of the calendar. */
export const day: Shape<CaseDay> = when((value) => typeof value === "string" && isCalendarDate(value));
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export const moment: Shape<CaseMoment> = when((value) => parseInstant(value).ok || day(value, "") === null);
export const digest: Shape<Sha256Hex> = when((value) => parseSha256(value).ok);
export const matching = <T extends string>(form: (value: string) => boolean): Shape<T> =>
  when((value) => typeof value === "string" && form(value));

/** An id by its form, and by its prefix where one is given. The kinds are declared by packages this one may not
 *  import, so the kind an id is read under is made here in the widest form the grammar has. */
export function id<P extends string>(prefix?: P): Shape<Id<P>> {
  return when((value) => {
    if (typeof value !== "string") return false;
    const parts = value.split("-");
    if (prefix !== undefined && parts[0] !== prefix) return false;
    const kind = declareIdKind(parts[0] ?? "", "opaque", "sequential", parts.length > 3);
    return kind.ok && parseId(kind.value, value).ok;
  });
}

/** An id of a kind that is opaque and never had a slug or a number in order. */
// canon:a7ncz0 — The id grammar
export function opaqueId<P extends string>(prefix: P): Shape<Id<P>> {
  const kind = declareIdKind(prefix, "opaque", null, false);
  return when((value) => kind.ok && parseId(kind.value, value).ok);
}

export const word = <W extends string>(only: W): Shape<W> => when((value) => value === only);

/** One of a closed list, given as every word of its type. */
export const oneOf = <T extends string>(words: Readonly<Record<T, true>>): Shape<T> =>
  when((value) => typeof value === "string" && Object.hasOwn(words, value));

export const orNull =
  <T>(shape: Shape<T>): Shape<T | null> =>
  (value, at) =>
    value === null ? null : shape(value, at);

export const list =
  <T>(shape: Shape<T>): Shape<readonly T[]> =>
  (value, at) => {
    if (!Array.isArray(value)) return at;
    for (let i = 0; i < value.length; i++) {
      const bad = shape(value[i], `${at}[${i}]`);
      if (bad !== null) return bad;
    }
    return null;
  };

/** A list no two entries of which have one key; the second of two is the field that is not of its form. */
export const keyed =
  <T>(shape: Shape<T>, key: keyof T & string): Shape<readonly T[]> =>
  (value, at) => {
    const bad = list(shape)(value, at);
    if (bad !== null) return bad;
    const seen = new Set<unknown>();
    for (const [i, one] of (value as readonly Row[]).entries()) {
      if (seen.has(one[key])) return `${at}[${i}].${key}`;
      seen.add(one[key]);
    }
    return null;
  };

export type Fields<T> = { readonly [K in keyof T]-?: Shape<T[K]> };

const below = (at: string, name: string): string => (at === "" ? name : `${at}.${name}`);

/** An object with these fields and no other, each its own. */
export function object<T>(fields: Fields<T>): Shape<T> {
  const named = Object.entries(fields) as [string, Shape<unknown>][];
  return (value, at) => {
    if (!isRow(value)) return at;
    for (const [name, shape] of named) {
      if (!Object.hasOwn(value, name)) return below(at, name);
      const bad = shape(value[name], below(at, name));
      if (bad !== null) return bad;
    }
    for (const name of Object.keys(value)) if (!Object.hasOwn(fields, name)) return below(at, name);
    return null;
  };
}

/** A date-time by its form alone. Its zone is a name, since which zones a runtime knows is no fact of the case. */
export const dateTime: Shape<DateTime> = (value, at) => {
  const bad = object<DateTime>({
    value: text,
    precision: oneOf({ day: true, minute: true, second: true, edtf: true }),
    zone: matching((zone) => zone.trim() !== ""),
  })(value, at);
  if (bad !== null) return bad;
  const { value: written, precision } = value as DateTime;
  if (precision === "edtf") return "refused" in parseEdtf(written) ? `${at}.value` : null;
  const time = { day: /^$/, minute: /^T([01]\d|2[0-3]):[0-5]\d$/, second: /^T([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/ }[
    precision
  ];
  return isCalendarDate(written.slice(0, 10)) && time.test(written.slice(10)) ? null : `${at}.value`;
};

/** One of several shapes, chosen by looking at the value. */
export const chosen =
  <T>(choose: (row: Row) => Shape<T>): Shape<T> =>
  (value, at) =>
    isRow(value) ? choose(value)(value, at) : at;

/** The part of a union whose field `K` may hold the word `W`, holding that word. */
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
