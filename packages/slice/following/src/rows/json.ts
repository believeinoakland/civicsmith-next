// The rows of a JSON text, read as it comes: the elements of the list whose records have the key; where none has it, of
// the outermost list of records; or, where the text is several values one after another, each of those. A list is told
// from the rest by its place, so that a file of any size is read holding one row at a time. Pure.
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Cursor, drive } from "./cursor.ts";
import type { Text } from "./source.ts";
import { isObject, type Row, type Rows, RowsBroken } from "./values.ts";

type Read<T> = Generator<void, T>;

const SPACE = /[^\s\u001e\ufeff]/g;
const QUOTE = /["\\]/g;
/** What ends a value that is no text, list or record, and what opens and closes those. */
const MARKS = /["{}[\],\s]/g;

function* skipText(cursor: Cursor): Read<void> {
  cursor.at += 1;
  for (;;) {
    if (!(yield* cursor.seek(QUOTE))) throw new RowsBroken();
    const isEscape = cursor.text[cursor.at] === "\\";
    cursor.at += 1;
    if (!isEscape) return;
    if (!(yield* cursor.holds())) throw new RowsBroken();
    cursor.at += 1;
  }
}

/** Goes past one value, whatever it holds. */
function* skipValue(cursor: Cursor): Read<void> {
  for (let depth = 0; ; ) {
    if (!(yield* cursor.seek(MARKS))) {
      if (depth > 0) throw new RowsBroken();
      return;
    }
    const mark = cursor.text[cursor.at] as string;
    if (mark === '"') yield* skipText(cursor);
    else if (mark === "{" || mark === "[") {
      depth += 1;
      cursor.at += 1;
      continue;
    } else if (depth === 0) return;
    else if (mark === "}" || mark === "]") {
      depth -= 1;
      cursor.at += 1;
    } else {
      cursor.at += 1;
      continue;
    }
    if (depth === 0) return;
  }
}

/** Reads a value whole. */
function* readValue(cursor: Cursor): Read<string> {
  cursor.keep();
  yield* skipValue(cursor);
  return cursor.read();
}

/** A run of digits as long as the shortest that a number of 64 bits may not hold as written. */
const LONG = /\d[\d.]{15}/;
/** A number's digits short of what adds nothing to them. */
const digitsOf = (written: string): string => (written.includes(".") ? written.replace(/\.?0+$/, "") : written);
/** A number as it is written where its value would be rounded, as a long id's is; `source` is what stands in the text. */
const exact = (_: string, value: unknown, { source }: { readonly source?: string } = {}): unknown =>
  typeof value === "number" && source !== undefined && !/e/i.test(source) && String(value) !== digitsOf(source)
    ? source
    : value;

const parse = (text: string): JsonValue => {
  try {
    return JSON.parse(text, LONG.test(text) ? exact : undefined) as JsonValue;
  } catch {
    throw new RowsBroken();
  }
};

/** What a walk is after: elements of the lists at some paths, or of the text itself; and what stands around them. */
type Walk = {
  /** Whether the next element of the list at a path is given with its text. */
  readonly wants: (path: string) => boolean;
  readonly element: (path: string, first: string, text: string | null) => void;
  /** Whether everything but the elements wanted is read into a value. */
  readonly builds: boolean;
};

/** Records within records are followed so far down; what lies deeper is gone past. */
const DEEPEST = 32;

function* list(cursor: Cursor, path: string, walk: Walk): Read<void> {
  cursor.at += 1;
  for (;;) {
    if (!(yield* cursor.seek(SPACE))) throw new RowsBroken();
    const first = cursor.text[cursor.at] as string;
    if (first === "]" || first === ",") {
      cursor.at += 1;
      if (first === "]") return;
      continue;
    }
    if (first === "}" || first === ":") throw new RowsBroken();
    if (walk.wants(path)) walk.element(path, first, yield* readValue(cursor));
    else {
      yield* skipValue(cursor);
      walk.element(path, first, null);
    }
  }
}

/** Goes past a value that lies in no list, telling of the outermost lists in it, and answers it where it is built. */
function* outer(cursor: Cursor, path: string, depth: number, walk: Walk): Read<JsonValue> {
  const first = cursor.text[cursor.at];
  if (first === "[" && (!walk.builds || walk.wants(path))) {
    yield* list(cursor, path, walk);
    return [];
  }
  if (first !== "{" || depth > DEEPEST) {
    if (walk.builds) return parse(yield* readValue(cursor));
    yield* skipValue(cursor);
    return null;
  }
  cursor.at += 1;
  const built: { [name: string]: JsonValue } = {};
  for (;;) {
    if (!(yield* cursor.seek(SPACE))) throw new RowsBroken();
    const mark = cursor.text[cursor.at];
    if (mark === "}" || mark === ",") {
      cursor.at += 1;
      if (mark === "}") return built;
      continue;
    }
    if (mark !== '"') throw new RowsBroken();
    cursor.keep();
    yield* skipText(cursor);
    const name = String(parse(cursor.read()));
    if (!(yield* cursor.seek(SPACE)) || cursor.text[cursor.at] !== ":") throw new RowsBroken();
    cursor.at += 1;
    if (!(yield* cursor.seek(SPACE))) throw new RowsBroken();
    const value = yield* outer(cursor, `${path}/${name}`, depth + 1, walk);
    if (walk.builds) built[name] = value;
  }
}

/** The path of the values at the top of the text, one after another. */
const TOP = "top";

function* whole(cursor: Cursor, walk: Walk): Read<JsonValue> {
  let last: JsonValue = null;
  while (yield* cursor.seek(SPACE)) {
    const first = cursor.text[cursor.at] as string;
    if (walk.wants(TOP)) walk.element(TOP, first, yield* readValue(cursor));
    else if (first !== "{" && first !== "[") {
      // A word that is no value shows that the text only begins as JSON does.
      const text = yield* readValue(cursor);
      if (text === "") throw new RowsBroken();
      parse(text);
      walk.element(TOP, first, null);
    } else {
      last = yield* outer(cursor, "", 0, walk);
      walk.element(TOP, first, null);
    }
    // Between two values at the top a comma may stand, as in a list cut out of its brackets.
    if ((yield* cursor.seek(SPACE)) && cursor.text[cursor.at] === ",") cursor.at += 1;
  }
  return last;
}

/** What a list was found to hold: how many records and lists; whether one of the records looked at has the key; and of
 *  the first of them, the fields of one and the short words in all, by which a list of columns is told. */
type Counted = {
  records: number;
  lists: number;
  keyed: boolean;
  fields: readonly string[];
  readonly words: Set<string>;
};
/** How many records of a list are looked at for the key, how many of those for their words, and how long a word is. */
const LOOKED = 1000;
const FIRST = 200;
const WORD_MAX = 200;

/** Whether one list only names the fields of another's records, as a source's list of its columns does. */
const describes = ({ words }: Counted, { fields }: Counted): boolean =>
  fields.length > 0 && fields.every((name) => name === "geometry" || words.has(name));

/** Where the rows may be, the likeliest first: the lists of records that have the key; then the rest, the least deep and
 *  of those the longest. */
function placesOf(counts: ReadonlyMap<string, Counted>): readonly string[] {
  const places = [...counts].filter(([path, { records, lists }]) => path !== TOP && records + lists > 0);
  const depth = (path: string) => path.split("/").length;
  const isKeyed = ([path, one]: readonly [string, Counted]): boolean =>
    one.keyed && !places.some(([other, held]) => other !== path && held.keyed && describes(one, held));
  return places
    .map((place) => ({ place, keyed: isKeyed(place) }))
    .sort(
      ({ place: [a, one], keyed }, { place: [b, other], keyed: isOther }) =>
        Number(isOther) - Number(keyed) ||
        depth(a) - depth(b) ||
        other.records + other.lists - (one.records + one.lists) ||
        (a < b ? -1 : 1),
    )
    .map(({ place: [path] }) => path);
}

const NAMES = ["fieldName", "field_name", "name", "field", "key", "id", "title", "label"];
const nameIn = (value: JsonValue): string | null => {
  if (typeof value === "string") return value;
  if (!isObject(value)) return null;
  const named = NAMES.map((name) => value[name]).find((one) => typeof one === "string");
  return named === undefined ? null : String(named);
};

/** The names of a list's columns, as what stands around it gives them: a list of as many names, or of things that have
 *  one each. */
function columnsIn(around: JsonValue, width: number, depth = 0): readonly string[] | null {
  if (depth > 6 || typeof around !== "object" || around === null) return null;
  if (Array.isArray(around) && around.length === width) {
    const names = around.map(nameIn);
    if (names.every((name) => name !== null) && new Set(names).size === width) return names as string[];
  }
  for (const value of Array.isArray(around) ? [] : Object.values(around)) {
    const found = columnsIn(value, width, depth + 1);
    if (found !== null) return found;
  }
  return null;
}

/** A record as a row: a feature of a map by its properties, with its geometry and id beside them. */
function rowOf(record: { readonly [key: string]: JsonValue }): Row {
  const properties = record.type === "Feature" ? record.properties : record.attributes;
  const isFeature =
    record.type === "Feature" || Object.keys(record).every((name) => ["attributes", "geometry"].includes(name));
  if (!isFeature || !isObject(properties)) return record;
  const { geometry, id } = record;
  return { ...(geometry == null ? {} : { geometry }), ...(id == null ? {} : { id }), ...properties };
}

/** What reading a text's rows by their place needs: each of its values there, and what stands around them. */
const rowsAt = (text: Text, place: string) => ({
  each: (take: (value: JsonValue) => void) =>
    drive(text, (cursor) =>
      whole(cursor, {
        wants: (path) => path === place,
        element: (path, _, given) => void (path === place && given !== null && take(parse(given))),
        builds: false,
      }),
    ),
  around: (): Promise<JsonValue> =>
    drive(text, (cursor) => whole(cursor, { wants: (path) => path === place, element: () => undefined, builds: true })),
});

/** Rows that are lists: the names of their fields, from what stands around them or else from the first; and whether the
 *  first gives them. */
async function namesAt(
  text: Text,
  place: string,
): Promise<{ readonly names: readonly string[]; readonly isHeader: boolean }> {
  const at = rowsAt(text, place);
  let header: readonly JsonValue[] | null = null;
  await at.each((value) => {
    if (header === null && Array.isArray(value)) header = value;
  });
  const top = (header ?? []) as readonly JsonValue[];
  const named = columnsIn(place === TOP ? null : await at.around(), top.length);
  const isHeader = named === null && top.every((name) => typeof name === "string") && new Set(top).size === top.length;
  return { names: named ?? (isHeader ? (top as readonly string[]) : top.map((_, n) => `column ${n + 1}`)), isHeader };
}

/** The rows of a JSON text by a key, or `null` where it holds no list of records; `"broken"` where it is none. */
export async function jsonRows(text: Text, key: string): Promise<Rows | "broken" | null> {
  const counts = new Map<string, Counted>();
  const count = (path: string, first: string, given: string | null): void => {
    const held = counts.get(path) ?? {
      records: 0,
      lists: 0,
      keyed: false,
      fields: [],
      words: new Set<string>(),
    };
    if (first === "{") held.records += 1;
    if (first === "[") held.lists += 1;
    if (given !== null && first === "{") {
      const row = rowOf(parse(given) as Row);
      if (Object.hasOwn(row, key)) held.keyed = true;
      if (held.records === 1) held.fields = Object.keys(row);
      if (held.records <= FIRST)
        for (const value of Object.values(row))
          if (typeof value === "string" && value.length <= WORD_MAX) held.words.add(value);
    }
    if (counts.has(path) || counts.size < 10_000) counts.set(path, held);
  };
  const isLooked = (path: string): boolean => {
    const held = counts.get(path);
    if (path === TOP || (held === undefined && counts.size >= 10_000)) return false;
    return held === undefined || held.records < (held.keyed ? FIRST : LOOKED);
  };
  try {
    await drive(text, (cursor) => whole(cursor, { wants: isLooked, element: count, builds: false }));
  } catch (error) {
    if (error instanceof RowsBroken) return "broken";
    throw error;
  }
  const top = counts.get(TOP);
  const places = top !== undefined && top.records + top.lists > 1 ? [TOP] : placesOf(counts);
  const isOfLists = (place: string): boolean => {
    const { records, lists } = counts.get(place) as Counted;
    return lists > records;
  };
  let [place] = places;
  if (place === undefined) return null;
  // Lists have no names of their own, so each place that holds them is asked for the key, where no record has it.
  let names = isOfLists(place) ? await namesAt(text, place) : null;
  const isFound = counts.get(place)?.keyed === true || names?.names.includes(key) === true;
  if (!isFound)
    for (const other of places.filter((one) => one !== place && isOfLists(one)).slice(0, 8)) {
      const read = await namesAt(text, other);
      if (!read.names.includes(key)) continue;
      [place, names] = [other, read];
      break;
    }
  const { each } = rowsAt(text, place);
  if (names === null)
    return {
      keyed: true,
      each: async (take) => void (await each((value) => void (isObject(value) && take(rowOf(value))))),
    };
  const { names: fields, isHeader } = names;
  return {
    keyed: true,
    each: async (take) => {
      let isFirst = isHeader;
      await each((value) => {
        if (!Array.isArray(value)) return;
        if (isFirst) isFirst = false;
        else take(Object.fromEntries(value.map((one, at) => [fields[at] ?? `column ${at + 1}`, one])));
      });
    },
  };
}
