// Front matter read under the restricted grammar and written in the canonical layout. The grammar: `---` fences;
// top-level keys at the first column; a field's one-level map or list indented two spaces, with `- ` items; a list
// element's further keys indented four; inline `[a, b]` lists for a top-level value and for a map's or an element's
// value; `# ` comments after values; a value wrapped in double or single quotes is taken literally, with no escapes.
import type {
  CoreFieldName,
  FrontMatterFields,
  FrontMatterFinding,
  FrontMatterFindingCode,
  FrontMatterMap,
  FrontMatterScalar,
  FrontMatterValue,
  ReadDocument,
} from "../contract.ts";

// canon:bvdff6 — Every bundle carries exactly the core fields
export const CORE_FIELDS: readonly CoreFieldName[] = Object.freeze([
  "id",
  "object_type",
  "schema",
  "title",
  "current_state",
  "prior_state",
  "created",
  "last_updated",
  "produced_by",
  "group",
  "references",
  "state_history",
  "annotations_open",
  "reeval_pending",
  "visuals",
] as const);

// canon:067m39 — Field names are canonical and exclusive
export const FIELD_ALIASES: Readonly<Record<string, CoreFieldName>> = Object.freeze({
  status: "current_state",
  state: "current_state",
  pipeline_state: "current_state",
  verdict: "current_state",
  type: "object_type",
  updated: "last_updated",
  modified: "last_updated",
});

const FENCE = "---";
const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;
const KEY_LINE = /^([A-Za-z_][A-Za-z0-9_]*):(.*)$/;
const INDENTED_KEY_LINE = /^( +)([A-Za-z_][A-Za-z0-9_]*):(.*)$/;
const ITEM_LINE = /^( +)- (.*)$/;
const INTEGER = /^-?\d+$/;
const DECIMAL = /^-?\d+\.\d+$/;
// U+2028 and U+2029 count: the line patterns above stop at them, so a line holding one would not be read back.
const LINE_BREAK = /[\r\n\u2028\u2029]/;

const isCore = (key: string): boolean => (CORE_FIELDS as readonly string[]).includes(key);
const aliasOf = (key: string): CoreFieldName | null =>
  Object.hasOwn(FIELD_ALIASES, key) ? (FIELD_ALIASES[key] ?? null) : null;

// Every key is written as an own data property, so a key named `__proto__` is a field like any other and never reaches
// the object's prototype.
function put(target: object, key: string, value: unknown): void {
  Object.defineProperty(target, key, { value, writable: true, enumerable: true, configurable: true });
}

// Cuts a `#` comment that starts the text or follows a space, outside quotes.
function stripComment(raw: string): string {
  if (!raw.includes("#")) return raw;
  let single = false;
  let double = false;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (c === "'" && !double) single = !single;
    else if (c === '"' && !single) double = !double;
    else if (c === "#" && !single && !double && (i === 0 || raw[i - 1] === " ")) return raw.slice(0, i);
  }
  return raw;
}

function parseScalar(raw: string): FrontMatterScalar {
  const v = stripComment(raw).trim();
  if (v === "null" || v === "~") return null;
  if (v === "true") return true;
  if (v === "false") return false;
  // Wrapped means two quote characters: a lone quote is the string it is.
  if (v.length >= 2 && ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))) {
    return v.slice(1, -1);
  }
  if (!INTEGER.test(v) && !DECIMAL.test(v)) return v;
  // One of more digits than any number holds is the text it is, so that what is read can be written again.
  const number = Number.parseFloat(v);
  return Number.isFinite(number) ? number : v;
}

// A value written after a key, at the top level or in a map or a list element, may be an inline list of scalars; a
// bare list item is always a scalar, so a value read always has the shape the contract gives it.
function parseKeyedValue(raw: string): FrontMatterScalar | FrontMatterScalar[] {
  const v = stripComment(raw).trim();
  if (v.startsWith("[") && v.endsWith("]")) {
    const inner = v.slice(1, -1).trim();
    return inner === "" ? [] : inner.split(",").map(parseScalar);
  }
  return parseScalar(raw);
}

type Block =
  | { readonly mode: "open"; readonly key: string; readonly into: Record<string, unknown> }
  | { readonly mode: "map"; readonly key: string; readonly map: Record<string, MapValue> }
  | {
      readonly mode: "list";
      readonly key: string;
      readonly list: (FrontMatterScalar | FrontMatterMap)[];
      element: Record<string, MapValue> | null;
    };

type MapValue = FrontMatterScalar | FrontMatterScalar[];

// canon:0c3kz4 — Front matter
// canon:nhj8th — Every top-level key starts at the first column
// canon:067m39 — Field names are canonical and exclusive
// canon:bvdff6 — Every bundle carries exactly the core fields
export function readDocument(text: string): ReadDocument {
  const findings: FrontMatterFinding[] = [];
  const find = (code: FrontMatterFindingCode, line: number | null, key: string | null, repairable = false): void => {
    findings.push({ code, line, key, repairable });
  };
  const lines = text.split(/\r?\n/);
  if (lines[0] !== FENCE) {
    find("fence_missing", null, null);
    return { fields: null, findings, body: text };
  }
  const end = lines.indexOf(FENCE, 1);
  if (end < 0) {
    find("fence_unclosed", null, null);
    return { fields: null, findings, body: text };
  }

  const fields: Record<string, unknown> = {};
  const seen = new Set<string>();
  // The written key each alias-filled core field was taken from: a canonical key replaces it, another alias does not.
  const fromAlias = new Map<string, string>();
  let block: Block | null = null;

  // Places a top-level value under its canonical name, and answers where a block under it collects, or `null` when a
  // value already held under that name keeps it.
  const field = (key: string, lineNumber: number, value: unknown): Record<string, unknown> | null => {
    if (seen.has(key)) find("key_duplicated", lineNumber, key);
    seen.add(key);
    const canonical = aliasOf(key);
    if (canonical === null) {
      fromAlias.delete(key);
      put(fields, key, value);
      return fields;
    }
    find("alias_used", lineNumber, key, true);
    const holder = fromAlias.get(canonical);
    if (Object.hasOwn(fields, canonical) && holder !== key) return null;
    fromAlias.set(canonical, key);
    put(fields, canonical, value);
    return fields;
  };

  for (let i = 1; i < end; i++) {
    const line = lines[i] as string;
    const lineNumber = i + 1;
    if (stripComment(line).trim() === "") continue;
    let m: RegExpExecArray | null = KEY_LINE.exec(line);
    if (m !== null) {
      const [, key, rest] = m as unknown as [string, string, string];
      block = null;
      if (stripComment(rest).trim() === "") {
        // A key with no value opens a block, decided by its first child; one with none is an empty list.
        const into = field(key, lineNumber, []);
        const canonical = aliasOf(key) ?? key;
        block = { mode: "open", key: canonical, into: into ?? {} };
      } else {
        field(key, lineNumber, parseKeyedValue(rest));
      }
      continue;
    }
    m = ITEM_LINE.exec(line);
    if (m !== null) {
      const [, indent, rest] = m as unknown as [string, string, string];
      if (block === null) {
        find("item_outside_field", lineNumber, null);
        continue;
      }
      if (indent.length !== 2) find("item_misindented", lineNumber, block.key);
      if (block.mode === "open") {
        const list: (FrontMatterScalar | FrontMatterMap)[] = [];
        put(block.into, block.key, list);
        block = { mode: "list", key: block.key, list, element: null };
      }
      if (block.mode === "map") {
        find("item_in_map", lineNumber, block.key);
        continue;
      }
      const elementKey = KEY_LINE.exec(rest);
      if (elementKey !== null && stripComment(elementKey[2] as string).trim() !== "") {
        const element: Record<string, MapValue> = {};
        put(element, elementKey[1] as string, parseKeyedValue(elementKey[2] as string));
        block.list.push(element);
        block.element = element;
      } else {
        block.list.push(parseScalar(rest));
        block.element = null;
      }
      continue;
    }
    m = INDENTED_KEY_LINE.exec(line);
    if (m !== null) {
      const [, indent, key, rest] = m as unknown as [string, string, string, string];
      if (block !== null && block.mode === "open" && indent.length === 2) {
        const map: Record<string, MapValue> = {};
        put(block.into, block.key, map);
        put(map, key, parseKeyedValue(rest));
        block = { mode: "map", key: block.key, map };
      } else if (block !== null && block.mode === "map" && indent.length === 2) {
        put(block.map, key, parseKeyedValue(rest));
      } else if (block !== null && block.mode === "list" && block.element !== null && indent.length === 4) {
        put(block.element, key, parseKeyedValue(rest));
      } else if (isCore(key) || aliasOf(key) !== null) {
        // A core field absorbed under another is recovered at the top level for the checks that follow.
        find("key_buried", lineNumber, key, true);
        if (stripComment(rest).trim() === "") {
          // With no value it opens its own block, so the items under it are its own, not the preceding field's.
          const into = field(key, lineNumber, []);
          block = { mode: "open", key: aliasOf(key) ?? key, into: into ?? {} };
        } else {
          field(key, lineNumber, parseKeyedValue(rest));
        }
      } else {
        find("key_misindented", lineNumber, key);
      }
      continue;
    }
    find("line_unreadable", lineNumber, null);
  }

  for (const name of CORE_FIELDS) if (!Object.hasOwn(fields, name)) find("core_field_missing", null, name);
  return { fields: fields as FrontMatterFields, findings, body: text.slice(bodyStart(text, lines, end)) };
}

// Where the body begins: after the closing fence's line and its own line ending, so the body keeps its bytes as written,
// `\r\n` included.
function bodyStart(text: string, lines: readonly string[], fence: number): number {
  let at = 0;
  for (let i = 0; i <= fence; i++) {
    at += (lines[i] as string).length;
    if (text.startsWith("\r\n", at)) at += 2;
    else if (text[at] === "\n") at += 1;
  }
  return at;
}

// ---- writing ----

// Where a scalar is written decides how it is read back: a top-level value may open a block, a value after a key may
// read as an inline list, a list item may read as a map element, and the first key of a list element must hold a value
// to be read as one.
type Place = "top" | "map" | "first" | "item";

function readsBack(raw: string, value: FrontMatterScalar, place: Place): boolean {
  const v = stripComment(raw).trim();
  if (v === "" && place !== "map") return false;
  if (place !== "item" && v.startsWith("[") && v.endsWith("]")) return false;
  if (place === "item") {
    const asKey = KEY_LINE.exec(raw);
    if (asKey !== null && stripComment(asKey[2] as string).trim() !== "") return false;
  }
  // `Object.is`, so that `-0` is told from `0`.
  return Object.is(parseScalar(raw), value);
}

// A number in digits alone, the only way one is read: `String` turns to an exponent for the very large and very small.
function digits(value: number): string {
  if (Object.is(value, -0)) return "-0";
  const m = /^(-?)(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(String(value));
  if (m === null) return String(value);
  const [, sign, whole, part = "", power] = m;
  const shown = `${whole}${part}`;
  const exponent = Number(power);
  return exponent < 0
    ? `${sign}0.${"0".repeat(-exponent - 1)}${shown}`
    : `${sign}${shown}${"0".repeat(exponent - part.length)}`;
}

const scalarCandidates = (value: FrontMatterScalar): string[] =>
  typeof value === "string"
    ? [value, `"${value}"`, `'${value}'`]
    : [typeof value === "number" ? digits(value) : String(value)];

// The first spelling of a value that reads back as given where it is written, or `undefined` when none does.
const spelled = (value: FrontMatterScalar, place: Place): string | undefined =>
  scalarCandidates(value).find((raw) => !LINE_BREAK.test(raw) && readsBack(raw, value, place));

const PLACES: readonly Place[] = ["top", "map", "first", "item"];
// Half of a surrogate pair: held as text it becomes another character, so it is not read back.
const HALF = /\p{Cs}/u;

// canon:0c3kz4 — Front matter
export function frontMatterCarries(text: string): boolean {
  return !HALF.test(text) && PLACES.every((place) => spelled(text, place) !== undefined);
}

// A value the layout cannot carry, such as a string holding a line break, is a defect of the caller and throws.
function writeScalar(value: FrontMatterScalar, place: Place): string {
  const written = spelled(value, place);
  if (written === undefined) throw new RangeError("front matter cannot carry this value");
  return written;
}

// An inline list after a key in a map or a list element. Each element takes the first spelling under which the list
// written so far reads back as given; an element no spelling carries, such as one holding a comma, throws.
function writeInlineList(list: readonly FrontMatterScalar[]): string {
  const written: string[] = [];
  for (const [i, value] of list.entries()) {
    const raw = scalarCandidates(value).find((candidate) => {
      if (LINE_BREAK.test(candidate)) return false;
      const read = parseKeyedValue(`[${[...written, candidate].join(", ")}]`);
      return Array.isArray(read) && read.length === i + 1 && read.every((item, j) => Object.is(item, list[j]));
    });
    if (raw === undefined) throw new RangeError("front matter cannot carry this value");
    written.push(raw);
  }
  return `[${written.join(", ")}]`;
}

function writeMapValue(value: FrontMatterScalar | readonly FrontMatterScalar[], place: Place): string {
  return Array.isArray(value) ? writeInlineList(value) : writeScalar(value as FrontMatterScalar, place);
}

function writeKey(key: string): string {
  if (!KEY.test(key)) throw new RangeError("front matter cannot carry this key");
  return key;
}

function writeMapLines(map: FrontMatterMap, first: string, rest: string): string[] {
  const keys = Object.keys(map);
  if (keys.length === 0) throw new RangeError("front matter cannot carry an empty map");
  return keys.map(
    (key, i) =>
      `${i === 0 ? first : rest}${writeKey(key)}: ${writeMapValue(map[key] as FrontMatterScalar, i === 0 && first.endsWith("- ") ? "first" : "map")}`,
  );
}

function writeField(key: string, value: FrontMatterValue): string[] {
  const head = writeKey(key);
  if (Array.isArray(value)) {
    if (value.length === 0) return [`${head}: []`];
    const lines = [`${head}:`];
    for (const item of value as readonly (FrontMatterScalar | FrontMatterMap)[]) {
      if (item !== null && typeof item === "object") lines.push(...writeMapLines(item, "  - ", "    "));
      else lines.push(`  - ${writeScalar(item, "item")}`);
    }
    return lines;
  }
  if (value !== null && typeof value === "object")
    return [`${head}:`, ...writeMapLines(value as FrontMatterMap, "  ", "  ")];
  return [`${head}: ${writeScalar(value as FrontMatterScalar, "top")}`];
}

// canon:bvdff6 — Every bundle carries exactly the core fields
// canon:067m39 — Field names are canonical and exclusive
// canon:nhj8th — Every top-level key starts at the first column
export function writeDocument(
  fields: { readonly [K in CoreFieldName]: FrontMatterValue } & FrontMatterFields,
  body: string,
): string {
  const lines = [FENCE];
  for (const name of CORE_FIELDS) {
    if (!Object.hasOwn(fields, name)) throw new TypeError("front matter must hold every core field");
    lines.push(...writeField(name, fields[name]));
  }
  for (const key of Object.keys(fields)) {
    if (isCore(key)) continue;
    if (aliasOf(key) !== null) throw new RangeError("front matter is written under canonical names only");
    lines.push(...writeField(key, fields[key] as FrontMatterValue));
  }
  lines.push(FENCE);
  return `${lines.join("\n")}\n${body}`;
}
