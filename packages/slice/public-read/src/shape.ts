// Shapes for data from outside. A shape takes a value and where it stands, and answers `null` for a value of its type
// or the path of the first field that is not. Each is typed by what it admits, so a field added to a type, or a word
// to a closed list, does not compile until the shape has it. A field no type has is refused, never passed over: what is
// returned as a page is then all that the page says.

export interface Shape<T> {
  (value: unknown, at: string): string | null;
  /** Never set: it ties a shape to the type it admits. */
  readonly admits?: T;
}

type Row = Readonly<Record<string, unknown>>;
export const isRow = (value: unknown): value is Row =>
  typeof value === "object" && value !== null && !Array.isArray(value);

export const when =
  <T>(holds: (value: unknown) => boolean): Shape<T> =>
  (value, at) =>
    holds(value) ? null : at;

export const text: Shape<string> = when((value) => typeof value === "string");
export const flag: Shape<boolean> = when((value) => typeof value === "boolean");
/** A number counted from one. */
export const ordinal: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 1);

/** How many there are of something there may be none of. */
export const count: Shape<number> = when((value) => Number.isSafeInteger(value) && (value as number) >= 0);

export const word = <W extends string>(only: W): Shape<W> => when((value) => value === only);

/** One of a closed list, given as every word of its type. */
export const oneOf = <T extends string>(words: Readonly<Record<T, true>>): Shape<T> =>
  when((value) => typeof value === "string" && Object.hasOwn(words, value));

export const orNull =
  <T>(shape: Shape<T>): Shape<T | null> =>
  (value, at) =>
    value === null ? null : shape(value, at);

/** One shape for a text, another for anything else. */
export const textOr =
  <A extends string, B>(texts: Shape<A>, others: Shape<B>): Shape<A | B> =>
  (value, at) =>
    typeof value === "string" ? texts(value, at) : others(value, at);

export const list =
  <T>(shape: Shape<T>, most = Number.POSITIVE_INFINITY): Shape<readonly T[]> =>
  (value, at) => {
    if (!Array.isArray(value) || value.length > most) return at;
    for (let i = 0; i < value.length; i++) {
      const bad = shape(value[i], `${at}[${i}]`);
      if (bad !== null) return bad;
    }
    return null;
  };

/** A list with something in it. */
export const some =
  <T>(shape: Shape<T>): Shape<readonly [T, ...T[]]> =>
  (value, at) =>
    Array.isArray(value) && value.length === 0 ? at : list(shape)(value, at);

export type Fields<T> = { readonly [K in keyof T]-?: Shape<T[K]> };

const below = (at: string, name: string): string => (at === "" ? name : `${at}.${name}`);

/** The names of the fields a type may lack. */
type Lackable<T> = { [K in keyof T]-?: Record<never, never> extends Pick<T, K> ? K : never }[keyof T];

/** An object with these fields and no other, each its own; it may lack only those named after them. */
export function object<T>(fields: Fields<T>, ...mayLack: readonly NoInfer<Lackable<T>>[]): Shape<T> {
  const named = Object.entries(fields) as [string, Shape<unknown>][];
  return (value, at) => {
    if (!isRow(value)) return at;
    for (const [name, shape] of named) {
      if (!Object.hasOwn(value, name)) {
        if ((mayLack as readonly string[]).includes(name)) continue;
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
