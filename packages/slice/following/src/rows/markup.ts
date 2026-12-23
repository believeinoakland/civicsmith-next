// The rows of a text in markup: in XML, the element that is repeated least deep, among those that have the key where any
// has it, each a record whose fields are its attributes and what stands in it; in a web page, the rows of its longest table. Read as it comes, one record at a
// time. Pure.
import { unescapeHtml } from "@civicsmith/found-recognisers";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type Cursor, drive } from "./cursor.ts";
import type { Text } from "./source.ts";
import { isObject, type Row, type Rows, RowTooLong, rowTextMax } from "./values.ts";

/** What a walk over markup tells: an element opened, with its attributes as written, and whether it was closed at once;
 *  one closed; and text, its entities read. */
type Told = {
  readonly open: (name: string, attributes: string, closed: boolean) => void;
  readonly close: (name: string) => void;
  readonly text: (text: string) => void;
};

const TAG_ENDS = /["'>]/g;
const OPENS = /</g;
/** The elements of a web page whose content is no markup. */
const RAW = ["script", "style"];

function* walk(cursor: Cursor, isPage: boolean, told: Told): Generator<void, void> {
  while (yield* cursor.holds()) {
    if (cursor.text[cursor.at] !== "<") {
      cursor.keep();
      yield* cursor.seek(OPENS);
      const text = cursor.read();
      if (text.trim() !== "") told.text(unescapeHtml(text));
      continue;
    }
    if (yield* cursor.begins("<!--")) {
      yield* cursor.past("-->");
      continue;
    }
    if (yield* cursor.begins("<![CDATA[")) {
      cursor.at += 9;
      cursor.keep();
      const isClosed = yield* cursor.past("]]>");
      const text = cursor.read();
      told.text(isClosed ? text.slice(0, -3) : text);
      continue;
    }
    if (yield* cursor.begins("<?")) {
      yield* cursor.past("?>");
      continue;
    }
    cursor.keep();
    for (cursor.at += 1; yield* cursor.seek(TAG_ENDS); ) {
      const mark = cursor.text[cursor.at] as string;
      cursor.at += 1;
      if (mark === ">") break;
      if (!(yield* cursor.past(mark))) break;
    }
    const [, slash, written = "", rest = ""] = /^<(\/?)([^\s/>]*)([\s\S]*?)>?$/.exec(cursor.read()) ?? [];
    const name = isPage ? written.toLowerCase() : written;
    if (name === "" || name.startsWith("!")) continue;
    if (slash === "/") {
      told.close(name);
      continue;
    }
    const isClosed = rest.endsWith("/");
    told.open(name, isClosed ? rest.slice(0, -1) : rest, isClosed);
    if (isPage && RAW.includes(name)) yield* cursor.past(`</${written}`);
  }
}

const attributesOf = (written: string): readonly (readonly [string, string])[] =>
  [...written.matchAll(/([^\s=/]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map(([, name = "", a, b, c]) => [
    name,
    unescapeHtml(a ?? b ?? c ?? ""),
  ]);

/** A value beside those of its name read before it: a name that stands several times holds them all. */
function put(record: { [name: string]: JsonValue }, repeated: Set<string>, name: string, value: JsonValue): void {
  const held = Object.hasOwn(record, name) ? record[name] : undefined;
  if (held === undefined) record[name] = value;
  else if (repeated.has(name)) record[name] = [...(held as readonly JsonValue[]), value];
  else {
    repeated.add(name);
    record[name] = [held, value];
  }
}

/** An element being read: what stands in it so far. */
type Element = {
  readonly name: string;
  readonly record: { [name: string]: JsonValue };
  readonly repeated: Set<string>;
  text: string;
};
const begun = (name: string, attributes: string): Element => {
  const element: Element = { name, record: {}, repeated: new Set(), text: "" };
  for (const [key, value] of attributesOf(attributes))
    if (key !== "xmlns" && !key.startsWith("xmlns:")) put(element.record, element.repeated, key, value);
  return element;
};

/** What an element holds: its words where it has nothing else, or its fields, its words among them. */
const valueOf = ({ record, text }: Element): JsonValue => {
  const words = text.trim();
  if (Object.keys(record).length === 0) return words === "" ? null : words;
  return words === "" ? record : { ...record, text: words };
};

/** The rows of an XML text by a key, or `null` where no element in it is a record. */
export async function xmlRows(text: Text, key: string): Promise<Rows | null> {
  /** How often each path was met; whether it ever held an element or an attribute; and whether one of those was the
   *  key. */
  const paths = new Map<string, { times: number; holds: boolean; keyed: boolean }>();
  const open: string[] = [];
  await drive(text, (cursor) =>
    walk(cursor, false, {
      open: (name, attributes, closed) => {
        const above = paths.get(open.join("/"));
        if (above !== undefined) {
          above.holds = true;
          above.keyed ||= name === key;
        }
        const path = [...open, name].join("/");
        const held = paths.get(path) ?? { times: 0, holds: false, keyed: false };
        held.times += 1;
        if (attributes.includes("=")) {
          held.holds = true;
          held.keyed ||= attributesOf(attributes).some(([written]) => written === key);
        }
        if (paths.has(path) || paths.size < 10_000) paths.set(path, held);
        if (!closed) open.push(name);
      },
      close: (name) => {
        const at = open.lastIndexOf(name);
        if (at >= 0) open.length = at;
      },
      text: () => undefined,
    }),
  );
  const depth = (path: string) => path.split("/").length;
  const records = [...paths].filter(([path, { holds }]) => holds && depth(path) > 1);
  const [place] = records.sort(
    ([a, one], [b, other]) =>
      Number(other.keyed) - Number(one.keyed) ||
      Number(other.times > 1) - Number(one.times > 1) ||
      depth(a) - depth(b) ||
      other.times - one.times ||
      (a < b ? -1 : 1),
  );
  if (place === undefined) return null;
  const wanted = place[0];
  return {
    keyed: true,
    each: async (take) => {
      const above: string[] = [];
      let within: Element[] = [];
      let length = 0;
      const end = () => {
        const ended = within.pop();
        if (ended === undefined) return;
        const value = valueOf(ended);
        const parent = within.at(-1);
        if (parent !== undefined) put(parent.record, parent.repeated, ended.name, value);
        else take(isObject(value) ? value : { text: value });
      };
      await drive(text, (cursor) =>
        walk(cursor, false, {
          open: (name, attributes, closed) => {
            if (within.length > 0 || [...above, name].join("/") === wanted) {
              if (within.length === 0) length = 0;
              length += attributes.length;
              within.push(begun(name, attributes));
              if (closed) end();
            } else if (!closed) above.push(name);
          },
          close: (name) => {
            if (within.length > 0) {
              // What was never closed ends with what it stands in.
              if (!within.some((one) => one.name === name)) return;
              while (within.at(-1)?.name !== name) end();
              end();
              return;
            }
            const at = above.lastIndexOf(name);
            if (at >= 0) above.length = at;
          },
          text: (words) => {
            const element = within.at(-1);
            if (element === undefined) return;
            length += words.length;
            if (length > rowTextMax) throw new RowTooLong();
            element.text += words;
          },
        }),
      );
      within = [];
    },
  };
}

/** Walks the tables of a web page, telling of each row its table's place, its cells' words and whether they head it. */
const walkTables = (text: Text, row: (table: number, cells: readonly string[], heads: boolean) => void) => {
  const tables: { readonly table: number; cells: string[] | null; heads: boolean; isInCell: boolean }[] = [];
  let count = 0;
  const end = () => {
    const table = tables.at(-1);
    if (table === undefined || table.cells === null) return;
    row(
      table.table,
      table.cells.map((cell) => cell.replace(/\s+/g, " ").trim()),
      table.heads,
    );
    table.cells = null;
  };
  return drive(text, (cursor) =>
    walk(cursor, true, {
      open: (name) => {
        if (name === "table") {
          tables.push({ table: count, cells: null, heads: false, isInCell: false });
          count += 1;
          return;
        }
        const table = tables.at(-1);
        if (table === undefined) return;
        if (name === "tr") {
          end();
          Object.assign(table, { cells: [], heads: true, isInCell: false });
        } else if ((name === "td" || name === "th") && table.cells !== null) {
          table.cells.push("");
          table.isInCell = true;
          if (name === "td") table.heads = false;
        } else if (name === "br" && table.cells !== null && table.isInCell) table.cells.push(`${table.cells.pop()} `);
      },
      close: (name) => {
        const table = tables.at(-1);
        if (table === undefined) return;
        if (name === "td" || name === "th") table.isInCell = false;
        else if (name === "tr") end();
        else if (name === "table") {
          end();
          tables.pop();
        }
      },
      text: (words) => {
        const table = tables.at(-1);
        if (table?.cells == null || !table.isInCell) return;
        const cell = (table.cells.pop() ?? "") + words;
        if (cell.length > rowTextMax) throw new RowTooLong();
        table.cells.push(cell);
      },
    }),
  );
};

/** Names for a table's columns: its heads, one that is blank or stands twice told by its place. */
export function namesOf(heads: readonly string[]): readonly string[] {
  const names = new Set<string>();
  return heads.map((head, at) => {
    const words = head.trim();
    const name = words === "" ? `column ${at + 1}` : names.has(words) ? `${words} (column ${at + 1})` : words;
    names.add(name);
    return name;
  });
}

export const rowOf = (names: readonly string[], cells: readonly string[]): Row =>
  Object.fromEntries(cells.map((cell, at) => [names[at] ?? `column ${at + 1}`, cell]));

/** The rows of a web page's longest table, or `null` where it has none of two rows. */
export async function tableRows(text: Text): Promise<Rows | null> {
  const lengths = new Map<number, { rows: number; heads: readonly string[] | null; first: readonly string[] }>();
  await walkTables(text, (table, cells, heads) => {
    const held = lengths.get(table);
    if (held === undefined) lengths.set(table, { rows: 1, heads: heads ? cells : null, first: cells });
    else {
      held.rows += 1;
      if (heads && held.heads === null) held.heads = cells;
    }
  });
  const [longest] = [...lengths].sort(([a, one], [b, other]) => other.rows - one.rows || a - b);
  if (longest === undefined || longest[1].rows < 2) return null;
  const [place, { heads, first }] = longest;
  const names = namesOf(heads ?? first);
  return {
    keyed: true,
    each: async (take) => {
      let isFirst = heads === null;
      await walkTables(text, (table, cells, isHead) => {
        if (table !== place || isHead) return;
        if (isFirst) isFirst = false;
        else take(rowOf(names, cells));
      });
    },
  };
}
