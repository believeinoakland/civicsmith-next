// The cells of a text that marks none itself: the values of JSON and of XML, each under its name wherever the two stand,
// and the rows of a text whose lines are all parted alike.

import { readCells } from "@civicsmith/found-formats";
import type { CellBeside } from "../contract.ts";
import { Table } from "./beside.ts";
import { asRead, REFERENCE } from "./entities.ts";
import { utf8 } from "./platform.ts";
import type { Piece, Stretch } from "./reading.ts";
import type { Room } from "./refusal.ts";
import { DELIMITERS, type Field, fieldsOf } from "./text.ts";
import { weightOf } from "./xml.ts";

/** A stretch of a text that is looked at by itself, with what stands beside it. */
interface Told {
  readonly from: number;
  readonly to: number;
  readonly beside: CellBeside | null;
}
/** The same within one element, by the element's own characters. */
export interface CellIn extends Stretch {
  readonly beside: CellBeside | null;
}

/** Elements as one text, a line's end between each two, and a stretch of it by the elements it stands in. */
class Whole {
  readonly text: string;
  readonly #from: number[] = [];
  readonly #first: number;
  constructor(pieces: readonly Piece[], first = 0) {
    this.#first = first;
    let at = 0;
    for (const { text } of pieces) {
      this.#from.push(at);
      at += text.length + 1;
    }
    this.text = pieces.map(({ text }) => text).join("\n");
  }
  parts({ from, to, beside }: Told): readonly CellIn[] {
    let [low, high] = [0, this.#from.length - 1];
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if ((this.#from[middle] ?? 0) <= from) low = middle;
      else high = middle - 1;
    }
    const out: CellIn[] = [];
    for (let i = low; i < this.#from.length && (this.#from[i] ?? 0) < to; i++) {
      const begins = this.#from[i] ?? 0;
      const ends = (this.#from[i + 1] ?? this.text.length + 1) - 1;
      const part = trimmed(this.text, Math.max(from, begins), Math.min(to, ends));
      if (part !== null) out.push({ piece: this.#first + i, from: part[0] - begins, to: part[1] - begins, beside });
    }
    return out;
  }
}

/** A stretch without the blanks at its ends; null where nothing else is in it. */
function trimmed(text: string, from: number, to: number): readonly [number, number] | null {
  let [begins, ends] = [from, to];
  while (begins < ends && /\s/.test(text.charAt(begins))) begins++;
  while (ends > begins && /\s/.test(text.charAt(ends - 1))) ends--;
  return begins < ends ? [begins, ends] : null;
}

function byPiece(told: Iterable<CellIn>): ReadonlyMap<number, readonly CellIn[]> {
  const out = new Map<number, CellIn[]>();
  for (const one of told) {
    const held = out.get(one.piece);
    if (held === undefined) out.set(one.piece, [one]);
    else held.push(one);
  }
  return out;
}

// ---- JSON and XML ----

/** The values of a text of data, by the element each stands in. */
export function valuesIn(pieces: readonly Piece[], format: "json" | "xml"): ReadonlyMap<number, readonly CellIn[]> {
  const whole = new Whole(pieces);
  const values = format === "json" ? jsonValues(whole.text) : xmlValues(whole.text);
  return byPiece(
    (function* () {
      for (const one of values) yield* whole.parts(one);
    })(),
  );
}

/** The most names of what holds a value that are told with its own, the nearest. */
const HOLDERS = 6;
/** A value's headings: its name, and its name after that of each thing that holds it, as "number" in "phone". */
const under = (name: string | null, holders: readonly string[]): readonly string[] =>
  name === null
    ? []
    : [
        ...new Set([
          name,
          ...holders
            .slice(-HOLDERS)
            .reverse()
            .map((one) => `${one} ${name}`),
        ]),
      ];

const ESCAPES = { json: /\\(?:u[\da-f]{4}|[^])/gi, xml: new RegExp(REFERENCE.source, "g") } as const;
/** A value as it reads, without the escapes it is written in; and where each of its characters, and its end, stands in it
 *  as written, `null` where that is the same. */
export function readValue(
  written: string,
  format: keyof typeof ESCAPES,
): { readonly says: string; readonly at: readonly number[] | null } {
  if (!written.includes(format === "json" ? "\\" : "&")) return { says: written, at: null };
  let says = "";
  const at: number[] = [];
  let next = 0;
  const upTo = (end: number): void => {
    for (; next < end; next++) {
      says += written.charAt(next);
      at.push(next);
    }
  };
  for (const { 0: escape, index } of written.matchAll(ESCAPES[format])) {
    upTo(index);
    const one = format === "json" ? named(escape) : asRead(escape);
    for (let i = 0; i < one.length; i++) at.push(index);
    says += one;
    next = index + escape.length;
  }
  upTo(written.length);
  return { says, at: [...at, written.length] };
}
const besideOf = (column: readonly string[]): CellBeside => ({ column, row: null, before: "", after: "" });

/** An object or a list that is open: the name of its values, and those of what holds it, the nearest last. */
type Holder = {
  readonly isList: boolean;
  name: string | null;
  readonly holders: readonly string[];
  /** Of a list within a list, its values as a row, each with its place in it. */
  readonly row: { readonly at: number; readonly from: number; readonly to: number }[] | null;
  /** Of a list of lists, the table that they are the rows of. */
  table: Table | null;
  at: number;
};

const JSON_TOKEN = /"[^"\\]*(?:\\[^][^"\\]*)*"|[{}[\]:,]|[^\s"{}[\]:,]+/g;
function* jsonValues(text: string): Generator<Told> {
  const open: Holder[] = [];
  // A text is a name where a colon follows it.
  let last: readonly [from: number, to: number] | null = null;
  const given = function* (): Generator<Told> {
    if (last === null) return;
    const [from, to] = last;
    last = null;
    const holder = open.at(-1);
    if (holder === undefined) return;
    if (holder.row !== null) holder.row.push({ at: holder.at, from, to });
    else yield { from, to, beside: besideOf(under(holder.name, holder.holders)) };
  };
  for (const { 0: token, index } of text.matchAll(JSON_TOKEN)) {
    const holder = open.at(-1);
    switch (token) {
      case ":":
        if (last !== null && holder !== undefined) holder.name = named(text.slice(...last));
        last = null;
        break;
      case ",":
        yield* given();
        if (holder !== undefined) holder.at++;
        break;
      case "{":
      case "[": {
        yield* given();
        const isList = token === "[";
        const isRow = isList && holder?.isList === true;
        // What a list holds goes by the list's own name.
        const name = holder?.name ?? null;
        const above = holder?.holders ?? [];
        open.push({
          isList,
          name: isList ? name : null,
          holders: isList || name === null ? above : [...above.slice(1 - HOLDERS), name],
          row: isRow ? [] : null,
          table: null,
          at: 0,
        });
        break;
      }
      case "}":
      case "]": {
        yield* given();
        open.pop();
        const table = open.at(-1);
        if (holder?.row === null || holder?.row === undefined || table === undefined) break;
        table.table ??= new Table();
        const said = table.table.next(holder.row.map(({ at, from, to }) => [at, text.slice(from, to)] as const));
        const own = under(holder.name, holder.holders);
        for (const { at, from, to } of holder.row) {
          const beside = said.get(at) ?? besideOf([]);
          yield { from, to, beside: { ...beside, column: [...own, ...beside.column] } };
        }
        break;
      }
      default: {
        const isText = token.startsWith('"');
        if (isText || /\d/.test(token)) last = [index + Number(isText), index + token.length - Number(isText)];
      }
    }
  }
}
/** A name as JSON writes it, without its escapes. */
const named = (written: string): string => {
  if (!written.includes("\\")) return written;
  try {
    return String(JSON.parse(`"${written}"`));
  } catch {
    return written;
  }
};

const QUOTED = `"[^"<]*"|'[^'<]*'`;
const TAG = new RegExp(`<(/?)([^\\s<>/=!?"']+)([^<>"']*(?:(?:${QUOTED})[^<>"']*)*)>`, "y");
const ATTRIBUTE = new RegExp(`([^\\s=/"']+)\\s*=\\s*(${QUOTED})`, "g");
/** What stands in the markup and is no element, by how it begins and ends. */
const ASIDES = [
  ["<!--", "-->"],
  ["<![CDATA[", "]]>"],
  ["<?", "?>"],
  ["<!", ">"],
] as const;
/** The longest attribute that may name what its element holds. */
const SAYS_MOST = 60;
const localOf = (name: string): string => name.slice(name.indexOf(":") + 1);
function* xmlValues(text: string): Generator<Told> {
  // Each element that is open, with what its own attributes say, since one of them may name what it holds.
  const open: { readonly name: string; readonly says: readonly string[] }[] = [];
  const holders = (end: number): readonly string[] => open.slice(-1 - HOLDERS, end).map(({ name }) => name);
  const headings = (): readonly string[] => {
    const last = open.at(-1);
    return last === undefined ? [] : [...under(last.name, holders(-1)), ...last.says];
  };
  // Those of which no end is left, so that none is looked for again.
  const unended = new Set<string>();
  for (let at = 0; at < text.length; ) {
    const lt = text.indexOf("<", at);
    const to = lt < 0 ? text.length : lt;
    if (to > at) yield { from: at, to, beside: besideOf(headings()) };
    if (lt < 0) return;
    at = lt + 1;
    const aside = ASIDES.find(([begins]) => text.startsWith(begins, lt));
    if (aside !== undefined) {
      const [begins, ends] = aside;
      const end = unended.has(begins) ? -1 : text.indexOf(ends, lt + begins.length);
      if (end < 0) {
        unended.add(begins);
        continue;
      }
      if (begins === "<![CDATA[") yield { from: lt + begins.length, to: end, beside: besideOf(headings()) };
      at = end + ends.length;
      continue;
    }
    TAG.lastIndex = lt;
    const tag = TAG.exec(text);
    if (tag === null) continue;
    at = TAG.lastIndex;
    const [, closes = "", written = "", attributes = ""] = tag;
    const name = localOf(written);
    if (closes !== "") {
      open.pop();
      continue;
    }
    const begins = lt + 1 + written.length;
    const says: string[] = [];
    for (const { 0: whole, 1: attribute = "", 2: value = "", index } of attributes.matchAll(ATTRIBUTE)) {
      const to = begins + index + whole.length - 1;
      if (says.length < HOLDERS && value.length <= SAYS_MOST && /\p{L}/u.test(value)) says.push(value.slice(1, -1));
      yield {
        from: to - value.length + 2,
        to,
        beside: besideOf(under(localOf(attribute), [...holders(open.length), name])),
      };
    }
    if (!attributes.endsWith("/")) open.push({ name, says });
  }
}

// ---- rows of a text ----

/** A line of a text as one delimiter parts it: its fields, by their places in the block it is of; and whether it stands
 *  with another such line, so that the two are rows. */
type Line = { readonly block: Whole; readonly fields: readonly Field[]; readonly isRow: boolean };

/** The rows of a plain text, each its cells, by the element they stand in: lines that follow each other in a paragraph, or
 *  in a text of single lines, and are parted alike, as the reader of delimited files tells it; and a line apart from those
 *  with as many fields. All that one delimiter parts is one table, over the lines and gaps between, as a delimited file
 *  is, so that no number loses its heading. They are read as they are asked for, the elements in their order, so that the
 *  cells of a long text are never held together; `null` for an element with none. */
export async function rowsIn(
  pieces: readonly Piece[],
  room: Room,
): Promise<(piece: number) => Iterable<readonly CellIn[]> | null> {
  const isOfLines = !pieces.some(({ text }) => text.trim().includes("\n"));
  const blocks = (isOfLines ? [new Whole(pieces)] : pieces.map((piece, i) => new Whole([piece], i))).filter(
    ({ text }) => /[,;\t|]/.test(text),
  );
  const delimiters = new Map<Whole, string>();
  for (const block of blocks) {
    room.take(weightOf(block.text));
    if (!block.text.trim().includes("\n")) continue;
    const read = await readCells(utf8(`${block.text}\n`), { whole: "delimited" }, { charset: "utf-8" });
    const name = read.ok ? read.dialect?.delimiter : null;
    if (name !== null && name !== undefined) delimiters.set(block, DELIMITERS[name]);
  }
  const tables = [...new Set(delimiters.values())].map((delimiter) => {
    const rows = rowsOf(partedBy(delimiter, blocks, delimiters, room));
    return { rows, next: rows.next() };
  });
  return (piece) => {
    const here = tables.filter(({ next }) => next.done !== true && next.value[0] === piece);
    if (here.length === 0) return null;
    return (function* () {
      for (const table of here)
        for (; table.next.done !== true && table.next.value[0] === piece; table.next = table.rows.next())
          yield table.next.value[1];
    })();
  };
}
/** The cells of a table's lines, each row's by the elements it stands in. */
function* rowsOf(lines: readonly Line[]): Generator<readonly [piece: number, cells: readonly CellIn[]], void> {
  const table = new Table();
  for (const { block, fields } of lines) {
    const cells = fields.flatMap(({ from, to, column }) => {
      const isQuoted = to - from > 1 && block.text.charAt(from) === '"' && block.text.charAt(to - 1) === '"';
      const inside = trimmed(block.text, from + Number(isQuoted), to - Number(isQuoted));
      return inside === null ? [] : [{ from: inside[0], to: inside[1], column: column - 1 }];
    });
    const said = table.next(cells.map(({ from, to, column }) => [column, block.text.slice(from, to)] as const));
    yield* byPiece(cells.flatMap(({ column, ...at }) => block.parts({ ...at, beside: said.get(column) ?? null })));
  }
}

/** The lines of a text that are rows by one delimiter, in their order. */
function partedBy(
  delimiter: string,
  blocks: readonly Whole[],
  delimiters: ReadonlyMap<Whole, string>,
  room: Room,
): readonly Line[] {
  const lines = blocks.flatMap((block) => {
    const own = delimiters.get(block);
    return own === undefined || own === delimiter ? linesOf(block, delimiter, own !== undefined, room) : [];
  });
  // How many fields the row nearest to each line has, before it and after it.
  const widths = (all: readonly Line[]): readonly number[] => {
    let width = 0;
    return all.map(({ fields, isRow }) => (isRow ? (width = fields.length) : width));
  };
  const before = widths(lines);
  const after = widths(lines.toReversed()).toReversed();
  return lines.filter(({ fields, isRow }, i) => isRow || fields.length === before[i] || fields.length === after[i]);
}
/** What a field weighs in memory, in bytes about. */
const FIELD_WEIGHT = 150;
function linesOf(block: Whole, delimiter: string, isParted: boolean, room: Room): readonly Line[] {
  if (!block.text.includes(delimiter)) return [];
  for (const end of [delimiter, "\n"])
    for (let at = block.text.indexOf(end); at >= 0; at = block.text.indexOf(end, at + 1)) room.take(FIELD_WEIGHT);
  let fields: Field[];
  try {
    fields = fieldsOf(block.text, delimiter);
  } catch {
    // A quotation mark that nothing closes parts no fields.
    return [];
  }
  const rows: Field[][] = [];
  for (const field of fields) (rows[field.row - 1] ??= []).push(field);
  const isLong = (row: readonly Field[] | undefined): boolean => (row?.length ?? 0) > 1;
  return rows.flatMap((row, i) =>
    isLong(row) ? [{ block, fields: row, isRow: isParted && (isLong(rows[i - 1]) || isLong(rows[i + 1])) }] : [],
  );
}
