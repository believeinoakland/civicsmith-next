// What a file tells of itself: how it is written, its headings, and whether its lines end in a comma. It is told from the
// file's first bytes alone, as many whatever stretch is asked for, so that a file reads alike in stretches of any size.

import type { FieldParted, FileTold, RecordParted, RegisterFileAsked, RegisterForm } from "../contract.ts";
import { decoded, type Encoding, encodingOf } from "./decode.ts";
import { Delimited } from "./delimited.ts";
import { JsonRecords } from "./json.ts";
import type { Feed, Opened } from "./open.ts";
import { MARKS } from "./parting.ts";
import { Unread } from "./pieces.ts";

/** What is told of a file of text, as a place in it keeps it. */
export type TextTold = Pick<FileTold, "inside" | "size" | "headings" | "closed"> & {
  readonly encoding: Encoding;
  /** The mark that parts its fields, or `null` of JSON; and then the field by which its list of records is found. */
  readonly delimiter: keyof typeof MARKS | null;
  readonly having: string | null;
};

/** How many bytes tell it, and up to how many it is looked for in, where the first record is so long or stands so far
 *  on. */
const TOLD_BY = 262_144;
const TOLD_WITHIN = 67_108_864;

/** A heading as it is told: without a byte-order mark, outer blanks or quotation marks. */
export const headingOf = (written: string): string =>
  written
    .replace(/^\ufeff/, "")
    .trim()
    .replace(/^(["'])(.*)\1$/s, "$2")
    .trim();

/** How the headings stand in a file of delimited text: as `form` says; or, with none, as whoever asks has them. */
const standsOf = ({ form, headings }: RegisterFileAsked): (RegisterForm & { readonly as: "delimited" })["headings"] =>
  form?.as === "delimited" ? form.headings : headings === null ? { stand: "first_row" } : { stand: "given", headings };

export const hasHeadingsWithin = (asked: RegisterFileAsked): boolean => standsOf(asked).stand === "first_row";

/** The whole of what a file tells, which leaves out nothing that `asked` says. */
export function fileTold(asked: RegisterFileAsked, told: TextTold): FileTold {
  const { inside, size, headings, closed, encoding, delimiter } = told;
  const form: RegisterForm =
    delimiter === null
      ? { as: "json_rows" }
      : {
          as: "delimited",
          encoding: encoding === "utf-16le" || encoding === "utf-16be" ? "utf-16" : encoding,
          delimiter,
          headings: standsOf(asked),
        };
  return { inside, form, headings, size, closed };
}

export async function toldOf(
  asked: RegisterFileAsked,
  opened: Opened,
  feed: Feed,
): Promise<TextTold & { mark: number }> {
  for (let within = TOLD_BY; ; within *= 2) {
    const { bytes, areAll } = await feed.head(within);
    if (bytes.length === 0) throw new Unread("no_rows");
    const { encoding, mark } = encodingOf(bytes, asked.form?.as === "delimited" ? asked.form.encoding : null);
    const { text } = decoded(encoding, bytes.subarray(mark), areAll);
    const found = foundIn(asked, text, areAll);
    if (found !== null) return { inside: opened.inside, size: opened.size, encoding, mark, ...found };
    if (areAll || within >= TOLD_WITHIN) throw new Unread("no_rows");
  }
}

type Found = Pick<TextTold, "headings" | "closed" | "delimiter" | "having">;

/** What a file's beginning tells, or `null` where it ends before a first record does. */
function foundIn(asked: RegisterFileAsked, text: string, isWhole: boolean): Found | null {
  // A page that says that a source is down is no file of rows, whatever was asked for.
  if (/^\s*<(?:!doctype|html|\?xml)/i.test(text)) throw new Unread("no_rows");
  const { form } = asked;
  if (form?.as === "json_rows" || (form === null && /^\s*[[{]/.test(text))) {
    const found = jsonIn(asked.headings, text, isWhole, form !== null);
    if (found !== "no_json") return found;
  }
  return delimitedIn(asked, text, isWhole);
}

// ---- a list in JSON ----

function jsonIn(
  given: readonly string[] | null,
  text: string,
  isWhole: boolean,
  isStated: boolean,
): Found | null | "no_json" {
  // A record may lack any one of the headings, so each that the text has may be the one that tells the list.
  const having = given?.filter((one) => text.includes(JSON.stringify(one))) ?? [null];
  for (const one of having) {
    const records: RecordParted[] = [];
    const reader = new JsonRecords(one, null, (record) => records.push(record));
    reader.push(text);
    if (isWhole) reader.end();
    if (reader.isBroken && records.length === 0) return isStated ? unreadJson(false) : "no_json";
    const names = new Set<string>();
    for (const record of records)
      if ("fields" in record) for (const { field } of record.fields) if (field !== null) names.add(headingOf(field));
    if (names.size > 0)
      return { headings: (given ?? [...names]).map(headingOf), closed: false, delimiter: null, having: one };
  }
  return isWhole ? unreadJson(isCutShort(text)) : null;
}

/** Whether a text is JSON that ends too early. */
function isCutShort(text: string): boolean {
  const reader = new JsonRecords(null, null, () => undefined);
  reader.push(text);
  return !reader.end() && !reader.isBroken;
}

function unreadJson(isCut: boolean): never {
  throw new Unread(isCut ? "file_damaged" : "no_rows");
}

/** A record of JSON as cells under the headings, or `null` where it has a field that is none of them, or one twice. */
export function cellsUnder(
  headings: readonly string[],
  fields: readonly FieldParted[],
): readonly (string | null)[] | null {
  const cells = Array<string | null>(headings.length).fill(null);
  const met = new Set<number>();
  for (const { field, value } of fields) {
    const at = field === null ? -1 : headings.indexOf(headingOf(field));
    if (at < 0 || met.has(at)) return null;
    met.add(at);
    cells[at] = value === null ? null : typeof value === "object" ? JSON.stringify(value) : String(value);
  }
  return cells;
}

// ---- delimited text ----

const isBlank = (cell: string | undefined): boolean => cell !== undefined && cell.trim() === "";

function recordsIn(mark: string, text: string, isWhole: boolean): readonly (readonly string[] | null)[] {
  const records: (readonly string[] | null)[] = [];
  const reader = new Delimited(mark, true, null, (record) => records.push("fields" in record ? record.fields : null));
  reader.push(text);
  if (isWhole) reader.end();
  return records;
}

function delimitedIn(asked: RegisterFileAsked, text: string, isWhole: boolean): Found | null {
  const stands = standsOf(asked);
  const elsewhere = stands.stand === "given" ? stands.headings : stands.stand === "at_address" ? asked.headings : [];
  if (elsewhere === null) throw new Unread("no_rows");
  const stated = asked.form?.as === "delimited" ? asked.form.delimiter : null;
  const delimiter = stated ?? delimiterOf(text, isWhole, elsewhere.length);
  const records = recordsIn(MARKS[delimiter], text, isWhole);
  if (records.length === 0) return null;
  const first = stands.stand === "first_row" ? records[0] : elsewhere;
  const headings = first?.map(headingOf) ?? [];
  if (headings.every((one) => one === "") || headings.some((one) => one.includes("\0"))) throw new Unread("no_rows");
  const rows = records.slice(stands.stand === "first_row" ? 1 : 0);
  return { ...columnsOf(headings, rows), delimiter, having: null };
}

/** The mark that parts a text into the most fields of which its records have as many as its first. A text that none
 *  parts has one column. */
function delimiterOf(text: string, isWhole: boolean, columns: number): keyof typeof MARKS {
  let best: keyof typeof MARKS = "comma";
  let most = 0;
  for (const one of Object.keys(MARKS) as (keyof typeof MARKS)[]) {
    const records = recordsIn(MARKS[one], text, isWhole);
    const width = columns > 0 ? columns : (records[0]?.length ?? 0);
    if (width < 2) continue;
    const alike = records.filter(
      (cells) => cells?.length === width || (cells?.length === width + 1 && isBlank(cells.at(-1))),
    );
    const score = (width * alike.length) / records.length;
    if (score > most) [best, most] = [one, score];
  }
  return best;
}

/** How many of a file's lines must show how they end, where its headings don't end so too; and how many times as many as
 *  those that show the other. */
const SHOWN_BY = 3;
const SHOWN_OVER = 9;

/** Finds from the rows at hand whether each line ends in one delimiter more than it has cells to part, and with it whether
 *  a blank last heading is a column's or only that delimiter's. */
// canon:8ghvb1 — Undetermined is a first-class answer
function columnsOf(
  all: readonly string[],
  rows: readonly (readonly string[] | null)[],
): Pick<Found, "headings" | "closed"> {
  const isClosedToo = all.length > 1 && all.at(-1) === "";
  const headings = isClosedToo ? all.slice(0, -1) : all;
  const wider = rows.filter((cells) => cells?.length === headings.length + 1);
  const closing = wider.filter((cells) => isBlank(cells?.at(-1))).length;
  const even = rows.filter((cells) => cells?.length === headings.length).length;
  if (isClosedToo && wider.length - closing > closing + even) return { headings: all, closed: false };
  if (closing >= (isClosedToo ? 1 : SHOWN_BY) && closing >= even * SHOWN_OVER) return { headings, closed: true };
  return { headings, closed: even > 0 && even >= closing * SHOWN_OVER ? false : null };
}

/** The cells of a record that has as many as the headings, or `null` for any other. Where every line ends in one
 *  delimiter more, the empty field after it is no cell. */
export function cellsOf(
  { headings, closed }: Pick<TextTold, "headings" | "closed">,
  fields: readonly string[],
): readonly string[] | null {
  if (closed !== true) return fields.length === headings.length ? fields : null;
  return fields.length === headings.length + 1 && isBlank(fields.at(-1)) ? fields.slice(0, -1) : null;
}
