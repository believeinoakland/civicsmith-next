// The words of what an office file draws from a part of its own: a chart, in both forms Office writes, a diagram, and the
// shapes a chart carries. A program draws them from the part, so they stand in no other text of the document.

import type { Relationship } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { isOn } from "../docx/styles.ts";
import type { OfficeFile } from "../reader.ts";
import { isVisible, symbolsIn, symbolsUnread, unread } from "../units.ts";
import { formatKind, serialToIso } from "../xlsx.ts";
import { Gathered, partNames, type Relationships, resolveTarget, sameName, scanSidePart } from "./parts.ts";
import { type Attributes, oneBranch, type PartReader } from "./scan.ts";

const DRAWN_BY = /\/(?:chart|chartEx|chartUserShapes|diagramData)$/;
const DRAWN = /^[^/]+\/(?:charts\/chart(?:ex)?\d*|diagrams\/data\d*)\.xml$/i;

/** Whether a relationship's target is drawn. */
export const draws = (r: Relationship): boolean => !r.external && DRAWN_BY.test(r.type ?? "");

/** The parts of a package that are charts and diagrams, in its order: known by the relationship that names one, as a
 * program reaches it, or by its usual place. */
export function graphicParts(file: OfficeFile, relationships: Relationships): readonly string[] {
  const named = new Set<string>();
  for (const [from, list] of relationships.of)
    for (const r of list) if (draws(r)) named.add(sameName(resolveTarget(from, r.target)));
  return partNames(file).filter((part) => DRAWN.test(part) || named.has(sameName(part)));
}

/** A column of a chart's table: what it holds by the place each value states. */
export type Column = Map<number, string>;
/** A series: its name, and the columns its figures are set beside and those of its figures. */
export type Series = { name: string; readonly by: Column[]; readonly of: Column[] };

/** What of a series its figures are set beside: its categories, or its first axis. */
const BY: ReadonlySet<string> = new Set(["cat", "xVal", "strDim"]);

const writesDates = (code: string | null): boolean => code !== null && formatKind(code) === "date";

/** The words of one graphic as its part passes. */
class Words implements PartReader {
  root: string | null = null;
  private readonly lines: string[] = [];
  private readonly series: Series[] = [];
  private readonly gathered: Gathered;
  private line: string | null = null;
  private inText = false;
  // The value in hand, and the element whose words it is.
  private value: { readonly in: string; text: string } | null = null;
  private at = 0;
  private one: Series | null = null;
  private naming = false;
  private by = false;
  private column: Column | null = null;
  // Whether the figures in hand are written as dates, and the one of them; and which day the first is.
  private dates = false;
  private date = false;
  private date1904 = false;
  // A title in hand: its words as formatted, and the same as a program keeps them beside without formatting.
  private title: { readonly lines: string[]; readonly plain: string[] } | null = null;
  constructor(gathered: Gathered) {
    this.gathered = gathered;
  }

  open(name: string, attrs: Attributes, empty: boolean): void {
    this.root ??= name;
    if (name === "date1904") this.date1904 = isOn(attrs);
    if (empty) {
      if (name === "br") this.put("\n");
      return;
    }
    if (name === "p") {
      this.gathered.object();
      this.line = "";
    } else if (name === "t") this.inText = this.line !== null;
    else if (this.root !== "chartSpace") return;
    else if (name === "tx" && this.one === null) this.title = { lines: [], plain: [] };
    else if (name === "ser" || name === "data") {
      this.gathered.object();
      this.one = { name: "", by: [], of: [] };
    } else if (name === "tx" && this.one !== null) this.naming = true;
    else if (BY.has(name)) this.by = true;
    else if (this.one !== null && !this.naming && (/(?:Cache|Lit)$/.test(name) || name === "lvl")) {
      this.dates = writesDates(attrs.get("formatCode"));
      this.begins(name);
    } else if (name === "formatCode") this.value = { in: name, text: "" };
    else if (name === "pt") {
      const own = attrs.get("formatCode");
      this.date = own === null ? this.dates : writesDates(own);
      this.at = Number(/^\d{1,9}$/.exec(attrs.get("idx") ?? "")?.[0] ?? 0);
      this.value = { in: name, text: "" };
    } else if (name === "v" || name === "name") this.value = { in: name, text: "" };
  }

  close(name: string): void {
    if (name === "p" && this.line !== null) {
      this.says(this.line);
      this.line = null;
    } else if (name === "t") this.inText = false;
    else if (name === "ser" || name === "data") {
      if (this.one !== null) this.series.push(this.one);
      this.one = this.column = null;
    } else if (name === "tx") {
      this.naming = false;
      this.titled();
    } else if (name === "formatCode" && this.value?.in === name) {
      this.dates = writesDates(this.value.text);
      this.value = null;
    } else if (BY.has(name)) this.by = false;
    else if (name === this.value?.in) {
      // A trend line's name is a label of the chart.
      if (name === "name") this.says(this.value.text.trim());
      else this.keeps(this.value.text);
      this.value = null;
    } else if (/(?:Cache|Lit)$/.test(name)) this.column = null;
  }

  text(text: string): void {
    if (this.line !== null) {
      if (this.inText) this.put(text);
    } else if (this.value !== null) {
      this.gathered.text(text.length);
      this.value.text += text;
    }
  }

  private put(text: string): void {
    if (this.line === null) return;
    this.gathered.text(text.length);
    this.line += text;
  }

  private says(line: string): void {
    if (isVisible(line)) (this.title?.lines ?? this.lines).push(line);
  }

  /** A title ended: written with its formatting and once more without it, it is given once. */
  private titled(): void {
    if (this.title === null) return;
    const { lines, plain } = this.title;
    this.title = null;
    const words = (all: readonly string[]): string => all.join(" ").replace(/\s+/g, " ").trim();
    if (words(lines) !== words(plain)) this.lines.push(...plain);
    this.lines.push(...lines);
  }

  // Categories of several levels are a cache that holds a column for each.
  private begins(name: string): void {
    if (name === "multiLvlStrCache" || this.one === null) return;
    this.gathered.object();
    this.column = new Map();
    // The innermost level comes first, and is written last.
    if (this.by && name === "lvl") this.one.by.unshift(this.column);
    else (this.by ? this.one.by : this.one.of).push(this.column);
  }

  private keeps(value: string): void {
    this.gathered.object();
    if (!isVisible(value)) return;
    if (this.one === null) (this.title?.plain ?? this.lines).push(value.trim());
    else if (this.naming) this.one.name ||= value.trim();
    else if (this.column !== null && !this.column.has(this.at)) {
      // canon:m7p351 — A spreadsheet's date cells are read as dates, with the stored number kept beside
      const iso = this.date ? serialToIso(value, this.date1904) : null;
      this.column.set(this.at, iso ?? value.trim());
    }
  }

  /** Every line. */
  get all(): string {
    this.titled();
    return chartWords(this.lines, this.series, this.gathered);
  }
}

/** The words of a chart: its titles and labels, a line each, then a table for the series that share their categories,
 * headed by their names. Once `gathered` is over its limit the text is not whole. */
export function chartWords(titles: readonly string[], series: readonly Series[], gathered: Gathered): string {
  const lines = [...titles];
  for (let from = 0; from < series.length && gathered.refusal === null; ) {
    const first = series[from];
    let to = from + 1;
    while (to < series.length && sameColumns(first?.by, series[to]?.by)) to++;
    table(series.slice(from, to), lines, gathered);
    from = to;
  }
  return lines.join("\n");
}

/** A value as a line of a chart's table holds it: what tells its lines and their cells apart is a space in it. */
export const inLine = (value: string): string => value.replace(/\r\n|[\t\r\n]/g, " ");

function table(series: readonly Series[], into: string[], gathered: Gathered): void {
  const by = series[0]?.by ?? [];
  const columns = [...by, ...series.flatMap((s) => s.of)];
  const heads = [...by.map(() => ""), ...series.flatMap((s) => s.of.map((_, k) => (k === 0 ? s.name : "")))];
  // A series that keeps no figures has a name all the same.
  for (const s of series) if (s.of.length === 0 && s.name !== "") into.push(inLine(s.name));
  // By the cells that hold something: a few values may name as many rows as columns.
  const rows = new Map<number, [column: number, value: string][]>();
  for (const [k, column] of columns.entries())
    for (const [at, value] of column) {
      const row = rows.get(at);
      if (row === undefined) rows.set(at, [[k, value]]);
      else row.push([k, value]);
    }
  const add = (cells: Iterable<readonly [column: number, value: string]>): void => {
    let line = "";
    let at = 0;
    for (const [k, value] of cells) {
      line += "\t".repeat(k - at) + inLine(value);
      at = k;
    }
    if (isVisible(line)) into.push(line.trimEnd());
  };
  gathered.text(columns.length);
  add(heads.entries());
  for (const at of [...rows.keys()].sort((a, b) => a - b)) {
    // Counted before it is made.
    gathered.text(columns.length);
    if (gathered.refusal !== null) return;
    add(rows.get(at) ?? []);
  }
}

function sameColumns(a: readonly Column[] | undefined, b: readonly Column[] | undefined): boolean {
  if (a === undefined || b === undefined || a.length !== b.length) return false;
  return a.every((column, k) => {
    const other = b[k];
    return column.size === other?.size && [...column].every(([at, value]) => other.get(at) === value);
  });
}

/** The words of a chart or a diagram, a line each; empty for one that shows none. One that could not be read, or holds
 * more than may be kept, is stated among `into`. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export async function readGraphic(
  file: OfficeFile,
  part: string,
  into: Unread[],
): Promise<{ readonly ok: true; readonly text: string } | DocumentRefusal> {
  const none = { ok: true, text: "" } as const;
  const over = (): typeof none => {
    into.push(unread("part-unreadable", true, { part, detail: "over-limit" }));
    return none;
  };
  const declared = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (declared > readBounds.office.text_bytes.standard) return over();
  const gathered = new Gathered();
  const words = new Words(gathered);
  const notes: Unread[] = [];
  const read = await scanSidePart(file, part, oneBranch(words), notes, gathered);
  if (gathered.refusal !== null) return over();
  if (typeof read !== "boolean") return read;
  into.push(...notes);
  if (!read) return none;
  if (words.root === null || !/^(?:chartSpace|dataModel|userShapes)$/.test(words.root)) {
    into.push(unread("part-not-opened", true, { part }));
    return none;
  }
  const text = words.all;
  if (gathered.refusal !== null) return over();
  into.push(...symbolsUnread(part, symbolsIn(text)));
  return { ok: true, text };
}
