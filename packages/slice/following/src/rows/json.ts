// The rows of a JSON text, read as it comes: the elements of its outermost list of records; or, where it is several
// values one after another, each of those. A list is told from the rest by its place alone, so that a file of any size is
// read holding one row at a time. Pure.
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

const parse = (text: string): JsonValue => {
  try {
    return JSON.parse(text) as JsonValue;
  } catch {
    throw new RowsBroken();
  }
};

/** What a walk is after: the elements of the list at one path, or of the text itself; and what stands around them. */
type Walk = {
  /** The path of the list whose elements are given with their text, `null` for none. */
  readonly wants: string | null;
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
    if (walk.wants === path) walk.element(path, first, yield* readValue(cursor));
    else {
      yield* skipValue(cursor);
      walk.element(path, first, null);
    }
  }
}

/** Goes past a value that lies in no list, telling of the outermost lists in it, and answers it where it is built. */
function* outer(cursor: Cursor, path: string, depth: number, walk: Walk): Read<JsonValue> {
  const first = cursor.text[cursor.at];
  if (first === "[" && (!walk.builds || walk.wants === path)) {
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
    if (walk.wants === TOP) walk.element(TOP, first, yield* readValue(cursor));
    else {
      last = yield* outer(cursor, "", 0, walk);
      walk.element(TOP, first, null);
    }
    // Between two values at the top a comma may stand, as in a list cut out of its brackets.
    if ((yield* cursor.seek(SPACE)) && cursor.text[cursor.at] === ",") cursor.at += 1;
  }
  return last;
}

type Counted = { records: number; lists: number };

/** Where the rows are: the values at the top, where there are several; else the outermost list of records, or of lists,
 *  the least deep and of those the longest. */
function placeOf(counts: ReadonlyMap<string, Counted>): string | null {
  const top = counts.get(TOP);
  if (top !== undefined && top.records + top.lists > 1) return TOP;
  const places = [...counts].filter(([path, { records, lists }]) => path !== TOP && records + lists > 0);
  const depth = (path: string) => path.split("/").length;
  places.sort(
    ([a, one], [b, other]) =>
      depth(a) - depth(b) || other.records + other.lists - (one.records + one.lists) || (a < b ? -1 : 1),
  );
  return places[0]?.[0] ?? null;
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

/** The rows of a JSON text, or `null` where it is none or holds no list of records. */
export async function jsonRows(text: Text): Promise<Rows | null> {
  const counts = new Map<string, Counted>();
  const count = (path: string, first: string): void => {
    const held = counts.get(path) ?? { records: 0, lists: 0 };
    if (first === "{") held.records += 1;
    if (first === "[") held.lists += 1;
    if (counts.has(path) || counts.size < 10_000) counts.set(path, held);
  };
  try {
    await drive(text, (cursor) => whole(cursor, { wants: null, element: count, builds: false }));
  } catch (error) {
    if (error instanceof RowsBroken) return null;
    throw error;
  }
  const place = placeOf(counts);
  if (place === null) return null;
  const { records, lists } = counts.get(place) as Counted;
  const walkRows = (take: (value: JsonValue) => void) =>
    drive(text, (cursor) =>
      whole(cursor, {
        wants: place,
        element: (path, _, given) => void (path === place && given !== null && take(parse(given))),
        builds: false,
      }),
    );
  if (records >= lists)
    return {
      keyed: true,
      each: async (take) => void (await walkRows((value) => void (isObject(value) && take(rowOf(value))))),
    };
  // Rows that are lists take their fields' names from what stands around them, or else from the first.
  let header: readonly JsonValue[] | null = null;
  await walkRows((value) => {
    if (header === null && Array.isArray(value)) header = value;
  });
  const top = (header ?? []) as readonly JsonValue[];
  const around =
    place === TOP
      ? null
      : await drive(text, (cursor) => whole(cursor, { wants: place, element: () => undefined, builds: true }));
  const named = columnsIn(around, top.length);
  const isHeader = named === null && top.every((name) => typeof name === "string") && new Set(top).size === top.length;
  const names = named ?? (isHeader ? (top as readonly string[]) : top.map((_, at) => `column ${at + 1}`));
  return {
    keyed: true,
    each: async (take) => {
      let isFirst = isHeader;
      await walkRows((value) => {
        if (!Array.isArray(value)) return;
        if (isFirst) isFirst = false;
        else take(Object.fromEntries(value.map((one, at) => [names[at] ?? `column ${at + 1}`, one])));
      });
    },
  };
}
