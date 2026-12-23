// The rows of a text that is neither JSON nor markup: parted by commas, tabs or other marks; set in columns of a fixed
// width; written as records of a name and a value to a line; or else each of its lines. Read as it comes. Pure.
import { drive } from "./cursor.ts";
import { namesOf, rowOf } from "./markup.ts";
import type { Text } from "./source.ts";
import { type Rows, RowTooLong, rowTextMax } from "./values.ts";

const LINE_ENDS = /[\r\n]/g;

/** Every line of a text, without what ends it. */
const eachLine = (text: Text, take: (line: string) => void): Promise<void> =>
  drive(text, function* (cursor) {
    while (yield* cursor.holds()) {
      cursor.keep();
      yield* cursor.seek(LINE_ENDS);
      take(cursor.read());
      if (cursor.text[cursor.at] === "\r" && (yield* cursor.begins("\r\n"))) cursor.at += 1;
      if (yield* cursor.holds()) cursor.at += 1;
    }
  });

// ---- parted by a mark ----

const PARTINGS = [",", "\t", ";", "|"] as const;

/** Every record of a parted text: a field may be closed in quotation marks, and then holds whatever stands in it, a
 *  mark doubled for one. */
const eachRecord = (text: Text, parting: string, take: (fields: readonly string[]) => void): Promise<void> => {
  const ends = new RegExp(`[${parting === "|" ? "\\|" : parting}\\r\\n]`, "g");
  return drive(text, function* (cursor) {
    let fields: string[] = [];
    let length = 0;
    while (yield* cursor.holds()) {
      let field = "";
      if (cursor.text[cursor.at] === '"') {
        for (cursor.at += 1; ; ) {
          cursor.keep();
          const isClosed = yield* cursor.past('"');
          const words = cursor.read();
          field += isClosed ? words.slice(0, -1) : words;
          if (field.length + length > rowTextMax) throw new RowTooLong();
          if (!isClosed || !(yield* cursor.begins('"'))) break;
          field += '"';
          cursor.at += 1;
        }
      }
      cursor.keep();
      yield* cursor.seek(ends);
      field += cursor.read();
      fields.push(field);
      length += field.length;
      if (length > rowTextMax) throw new RowTooLong();
      const mark = cursor.text[cursor.at];
      if (mark === parting) {
        cursor.at += 1;
        // A text that ends with its mark has one more field, with nothing in it.
        if (yield* cursor.holds()) continue;
        fields.push("");
      }
      if (fields.length > 1 || fields[0] !== "") take(fields);
      [fields, length] = [[], 0];
      if (mark === "\r" && (yield* cursor.begins("\r\n"))) cursor.at += 1;
      if (cursor.at < cursor.text.length) cursor.at += 1;
    }
  });
};

/** A text already held, as one that comes. */
const heldText = (text: string): Text =>
  async function* () {
    yield text;
  };

type Parted = { readonly parting: string; readonly names: readonly string[] };

/** What parts a text's fields, told by its beginning: the mark by which its first record names the key, or else that
 *  which cuts nearly all its records into as many fields as the first. */
async function partedBy(head: string, isWhole: boolean, key: string): Promise<Parted | null> {
  let best: (Parted & { readonly isKeyed: boolean }) | null = null;
  // The last line of a beginning may be cut.
  const last = Math.max(head.lastIndexOf("\n"), head.lastIndexOf("\r"));
  const lines = isWhole || last < 0 ? head : head.slice(0, last + 1);
  for (const parting of PARTINGS) {
    const records: (readonly string[])[] = [];
    await eachRecord(heldText(lines), parting, (fields) => {
      if (records.length < 200) records.push(fields);
    });
    const [first = [], ...others] = records;
    const names = namesOf(first);
    const isKeyed = names.includes(key);
    const alike = others.filter(({ length }) => length === first.length).length;
    if (!isKeyed && (first.length < 2 || others.length === 0 || alike < others.length * 0.9)) continue;
    if (
      best === null ||
      Number(isKeyed) - Number(best.isKeyed) > 0 ||
      (isKeyed === best.isKeyed && names.length > best.names.length)
    )
      best = { parting, names, isKeyed };
  }
  return best;
}

// ---- in columns ----

type Column = { readonly from: number; readonly to: number };

/** Where each column stands, by a line of rules beneath the heads, or by the blanks that every line leaves; or `null`
 *  where the text is not set in columns whose heads name the key. */
function columnsOf(head: string, key: string): { readonly columns: readonly Column[]; readonly skips: number } | null {
  const lines = head
    .split(/\r\n|\r|\n/)
    .slice(0, -1)
    .filter((line) => line.trim() !== "")
    .slice(0, 200);
  const [heads = "", rule = ""] = lines;
  const named = ({ from, to }: Column) => heads.slice(from, to).trim();
  if (/^\s*[-=]+(\s+[-=]+)+\s*$/.test(rule)) {
    const starts = [...rule.matchAll(/[-=]+/g)].map(({ index }) => index);
    const columns = starts.map((from, at) => ({
      from: at === 0 ? 0 : from,
      to: starts[at + 1] ?? Number.MAX_SAFE_INTEGER,
    }));
    return columns.some((column) => named(column) === key) ? { columns, skips: 2 } : null;
  }
  if (lines.length < 3) return null;
  const width = Math.max(...lines.map(({ length }) => length));
  const isBlank = (at: number) => at < 0 || lines.every((line) => (line[at] ?? " ") === " ");
  const starts = Array.from({ length: width }, (_, at) => at).filter(
    (at) => !isBlank(at) && isBlank(at - 1) && (at < 2 || isBlank(at - 2)),
  );
  const columns = starts.map((from, at) => ({
    from: at === 0 ? 0 : from,
    to: starts[at + 1] ?? Number.MAX_SAFE_INTEGER,
  }));
  return columns.length > 1 && columns.some((column) => named(column) === key) ? { columns, skips: 1 } : null;
}

// ---- a name and a value to a line ----

const FIELD = /^(-\s+)?([^\s:=#][^:=]{0,199}?)\s*[:=]\s*(.*)$/;

/** Whether a text's beginning holds a line that gives the key a value. */
const namesKey = (head: string, key: string): boolean =>
  head.split(/\r\n|\r|\n/).some((line) => FIELD.exec(line.trim())?.[2] === key);

const recordRows = (text: Text, key: string): Rows => ({
  keyed: true,
  each: async (take) => {
    let record: { [name: string]: string } = {};
    let last: string | null = null;
    const end = () => {
      if (Object.keys(record).length > 0) take(record);
      [record, last] = [{}, null];
    };
    await eachLine(text, (line) => {
      if (line.trim() === "" || /^-{3,}\s*$/.test(line)) return end();
      const [, dash, name, value = ""] = FIELD.exec(line.trim()) ?? [];
      const isGoingOn = /^\s/.test(line) && last !== null && name === undefined;
      if (isGoingOn && last !== null) {
        record[last] = `${record[last]} ${line.trim()}`.trim();
        return;
      }
      if (name === undefined) return;
      // A record begins at its key where nothing else parts it from the one before.
      if (dash !== undefined || (name === key && Object.hasOwn(record, key))) end();
      record[name] = Object.hasOwn(record, name) ? `${record[name]}; ${value}` : value;
      last = name;
    });
    end();
  },
});

// ---- any of them ----

/** The rows of a text that is neither JSON nor markup. */
export async function plainRows(text: Text, head: string, isWhole: boolean, key: string): Promise<Rows> {
  const parted = await partedBy(head, isWhole, key);
  const isNamed = parted?.names.includes(key) === true;
  const set = isNamed ? null : columnsOf(isWhole ? `${head}\n` : head, key);
  if (set !== null)
    return {
      keyed: true,
      each: async (take) => {
        let place = 0;
        let names: readonly string[] = [];
        await eachLine(text, (line) => {
          if (line.trim() === "") return;
          const cells = set.columns.map(({ from, to }) => line.slice(from, to).trim());
          if (place === 0) names = namesOf(cells);
          if (place >= set.skips) take(rowOf(names, cells));
          place += 1;
        });
      },
    };
  if (!isNamed && namesKey(head, key)) return recordRows(text, key);
  if (parted !== null)
    return {
      keyed: true,
      each: async (take) => {
        let isFirst = true;
        await eachRecord(text, parted.parting, (fields) => {
          if (isFirst) isFirst = false;
          else take(rowOf(parted.names, fields));
        });
      },
    };
  return {
    keyed: false,
    each: (take) => eachLine(text, (line) => void (line.trim() !== "" && take({ line }))),
  };
}
