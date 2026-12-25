// Shapes for data from outside. A shape takes a value and where it stands, and answers `null` for a value of its type
// or the path of the first field that is not. Each is typed by what it admits, so a field added to a type does not
// compile until the shape has it. A field no type has is refused, never passed over: a reader would otherwise vouch for
// something it did not read.

import { declareIdKind, type Id, parseId, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";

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
/** A count, or a place from zero. */
export const count: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 0);
/** A number counted from one. */
export const ordinal: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 1);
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
