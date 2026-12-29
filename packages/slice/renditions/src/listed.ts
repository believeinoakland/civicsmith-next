// The tables of a document as a member is shown them, and what goes of one that lists private persons: its columns, unless
// a member said that one stays, and the names that stand in the rest of the document.

import { type DocumentFormat, openDocument } from "@civicsmith/found-formats";
import { languageWords, type PersonHeading, personHeading, type View } from "@civicsmith/found-jurisdictions";
import { canonicalExtent, type Extent } from "@civicsmith/found-passages";
import {
  type CellPlace,
  type FoundPlace,
  findPlaces,
  type Place,
  type RedactRefusal,
  type Stretch,
} from "@civicsmith/found-redaction";
import type { RemovalPlace } from "@civicsmith/intake-withholding";
import { sha256 } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import { Given, Names, Singles } from "./named.ts";
import { written } from "./values.ts";

/** How many rows a heading is looked for in, from a table's top. */
const HEAD_ROWS = 8;
/** What is told of a table and of a document's tables. */
const [FIRST_CELLS, CELL_CHARS, TABLES_MOST, COLUMNS_MOST] = [5, 80, 200, 2_000];
/** How many words that stand elsewhere, and lines that go on after a name, are told, and places of one word. */
export const TOLD_MOST = 100;
const PLACES_MOST = 5;

type Reader = ((heading: string) => PersonHeading | null) | null;
type Row = { readonly row: number; readonly cells: Map<number, string> };
type Column = { filled: number; last: number; readonly first: { readonly row: number; text: string }[] };
const oneLine = (text: string): string => text.replace(/\s+/g, " ").trim();

/** The tables of one file, gathered as its cells are gone through: of each its first rows, and of each of its columns how
 *  many cells are filled, and the first of them. */
export class Tables {
  readonly #tables = new Map<
    number,
    { readonly at: Extent; readonly head: Row[]; readonly columns: Map<number, Column> }
  >();

  add(text: string, at: Extent, { table, row, column }: CellPlace): void {
    if (text.trim() === "") return;
    const its = this.#tables.get(table) ?? { at, head: [], columns: new Map<number, Column>() };
    this.#tables.set(table, its);
    let top = its.head.at(-1);
    if (top?.row !== row && its.head.length < HEAD_ROWS) {
      top = { row, cells: new Map() };
      its.head.push(top);
    }
    const isAgain = its.columns.get(column)?.last === row;
    if (top?.row === row) top.cells.set(column, oneLine(`${top.cells.get(column) ?? ""} ${text}`));
    const held = its.columns.get(column) ?? { filled: 0, last: -1, first: [] };
    its.columns.set(column, held);
    held.last = row;
    if (!isAgain) held.filled++;
    const last = held.first.at(-1);
    // One cell of a word-processing document is given paragraph by paragraph.
    if (isAgain && last?.row === row) last.text = oneLine(`${last.text} ${text}`);
    else if (!isAgain && held.first.length < HEAD_ROWS + FIRST_CELLS) held.first.push({ row, text: oneLine(text) });
  }

  read(headingSays: Reader): readonly Table[] {
    return [...this.#tables].map(([number, { at, head, columns }]) => {
      const top = headsOf(head, headingSays);
      const all = [...columns]
        .sort(([a], [b]) => a - b)
        .map(([column, { filled, first }]) => {
          const heading = top?.heading.cells.get(column) ?? "";
          const group = top === null ? "" : groupOver(top.group, column);
          const under = first.filter(({ row }) => top === null || !top.stays.has(row));
          return {
            column,
            key: String(column),
            heading,
            says:
              heading === "" || headingSays === null
                ? null
                : (headingSays(heading) ?? (group === "" ? null : headingSays(`${group} ${heading}`))),
            filled: filled - (first.length - under.length),
            first: under.slice(0, FIRST_CELLS).map(({ text }) => text.slice(0, CELL_CHARS)),
          };
        });
      const above = head
        .filter(({ row }) => top !== null && row < top.heading.row && top.stays.has(row))
        .flatMap(({ cells }) => [...cells.values()].map((one) => one.slice(0, CELL_CHARS)));
      const named = all.map(({ column, heading }) => [column, heading]);
      return {
        number,
        key: sha256(written(["table", number, canonicalExtent(at), named])),
        at,
        above,
        columns: all,
        stays: top?.stays ?? new Set<number>(),
      };
    });
  }
}
export type Table = {
  readonly number: number;
  readonly key: string;
  readonly at: Extent;
  readonly above: readonly string[];
  readonly columns: readonly (C.PrintedColumn & { readonly column: number })[];
  /** The rows that are no person's: that of the headings, and those above it. */
  readonly stays: ReadonlySet<number>;
};

/** The row of a table's headings, by whichever of its first rows says most of a person; the row of groups right above it;
 *  and the rows that are headings or stand above them. `null` where no row says anything of a person, or the headings go
 *  down the first column: then the first row may be somebody's as well as any other. */
function headsOf(head: readonly Row[], headingSays: Reader) {
  if (headingSays === null) return null;
  const says = (cell: string | undefined): boolean => cell !== undefined && headingSays(cell) !== null;
  let heading: Row | null = null;
  let most = 0;
  for (const one of head) {
    const many = [...one.cells.values()].filter(says).length;
    if (many > most) [heading, most] = [one, many];
  }
  if (heading === null) return null;
  const left = Math.min(...head.flatMap(({ cells }) => [...cells.keys()]));
  if (head.filter(({ cells }) => says(cells.get(left))).length > most) return null;
  const row = heading.row;
  const above = head.filter((one) => one.row < row);
  const near = above.at(-1);
  const group = near !== undefined && near.cells.size > 1 && near.cells.size < heading.cells.size ? near : null;
  // Any other row of several cells above the headings may be of a list that stands there.
  const titles = above.filter((one) => one === group || one.cells.size === 1);
  return { heading, group, stays: new Set([...titles.map((one) => one.row), row]) };
}
/** The group a column stands under: the nearest filled cell above it or at its left. */
const groupOver = (group: Row | null, column: number): string =>
  [...(group?.cells ?? [])].filter(([at]) => at <= column).sort(([a], [b]) => b - a)[0]?.[1] ?? "";

export const headingReader = (view: View): Reader => personHeading(view);

/** The tables a member is shown: those with a fact's heading first. */
export function tablesTold(tables: readonly Table[]): Pick<C.PrintedDetails, "tables" | "tablesMore"> {
  const isOfFacts = ({ columns }: Table): boolean => columns.some(({ says }) => says === "fact" || says === "both");
  const inOrder = [...tables.filter(isOfFacts), ...tables.filter((one) => !isOfFacts(one))];
  let columns = 0;
  const told = inOrder.filter((one, n) => {
    columns += one.columns.length;
    return n === 0 || (n < TABLES_MOST && columns <= COLUMNS_MOST);
  });
  return {
    tables: told.map(({ key, at, above, columns: all }) => ({
      key,
      at,
      above,
      columns: all.map(({ column: _, ...one }) => one),
    })),
    tablesMore: inOrder.length - told.length,
  };
}

// ---- what goes ----

/** What is covered as one of a list: its places, by kind; what is told of the words that stand elsewhere; and what finds
 *  the whole names in a text. */
export type ListedPlaces = {
  readonly places: readonly C.ToCover[];
  readonly elsewhere: C.CoveredCopy["elsewhere"];
  readonly elsewhereMore: number;
  readonly namesIn: (text: string) => readonly Stretch[];
  /** The links that stay in a row of which something goes, by the copy itself. */
  readonly linksIn: (copy: Uint8Array, format: C.CoveredCopy["format"]) => Promise<readonly LinkTold[] | null>;
  /** Where a whole name stands that no place takes out. */
  readonly unplaced: readonly Extent[];
};
export type ListUnknown = Extract<C.CoverUnmade, { readonly by: "list" }>;

type Kinds = readonly C.ToCover["what"][];
type Going = { readonly kinds: Kinds; readonly isNamed: boolean; readonly isWho: boolean };
type OfTable = { readonly table: Table; readonly columns: ReadonlyMap<number, Going> };

const kindsOf = (says: PersonHeading | null): Kinds =>
  says === "both" ? ["listed_person", "person_fact"] : [says === "fact" ? "person_fact" : "listed_person"];

/** What becomes of each column of the tables a member said are lists; or the first key that names none. */
function goingIn(tables: readonly Table[], listed: C.ListedCover): ReadonlyMap<number, OfTable> | ListUnknown {
  const all = new Map<number, OfTable>();
  for (const [index, { key, columns: said }] of listed.tables.entries()) {
    const table = tables.find((one) => one.key === key);
    const how = new Map(said.map((one) => [one.key, one.is]));
    if (table === undefined || said.some((one) => !table.columns.some((its) => its.key === one.key)))
      return { by: "list", code: "list_unknown", field: "tables", index };
    const columns = new Map<number, Going>();
    for (const { column, key: its, says } of table.columns) {
      const is = how.get(its);
      const isWho = says === "who" || says === "both";
      if (is === "stays" || (is === "material" && says !== "both")) continue;
      columns.set(column, {
        kinds: is === "material" ? [] : kindsOf(says),
        isNamed: isWho || is === "everywhere",
        isWho,
      });
    }
    all.set(table.number, { table, columns });
  }
  return all;
}

/** Whether a cell says nothing but words that a member said stay. */
function isLeft(visible: Names, text: string): boolean {
  let [rest, at] = ["", 0];
  for (const { from, to } of visible.in(text)) {
    rest += text.slice(at, from);
    at = to;
  }
  return at > 0 && !/[\p{L}\p{N}]{2}/u.test(rest + text.slice(at));
}

const refKey = (place: Extent): string => canonicalExtent(place);
const isOfSheet = (at: Extent): at is Extract<Extent, { kind: "sheet-cell" }> => at.kind === "sheet-cell";

/** The cells of a sheet's columns that go, as few ranges as hold them. */
class Ranges {
  readonly #runs = new Map<string, { sheet: string; letters: string; top: number; bottom: number; kinds: Kinds }[]>();
  /** The columns whose next cell begins a run of its own, since one between them stays. */
  readonly #broken = new Set<string>();
  add(at: Extract<Extent, { kind: "sheet-cell" }>, kinds: Kinds): void {
    const [, letters = "", row = ""] = /^([A-Z]+)(\d+)$/.exec(at.cell) ?? [];
    const column = `${at.sheet}\n${letters}`;
    const runs = this.#runs.get(column) ?? [];
    this.#runs.set(column, runs);
    const last = runs.at(-1);
    const isApart = this.#broken.delete(column);
    if (last === undefined || isApart)
      runs.push({ sheet: at.sheet, letters, top: Number(row), bottom: Number(row), kinds });
    else last.bottom = Number(row);
  }
  part(at: Extract<Extent, { kind: "sheet-cell" }>): void {
    this.#broken.add(`${at.sheet}\n${at.cell.replace(/\d+$/, "")}`);
  }
  *places(): Generator<C.ToCover> {
    for (const { sheet, letters, top, bottom, kinds } of [...this.#runs.values()].flat()) {
      const [first, last] = [`${letters}${top}`, `${letters}${bottom}`];
      const extent: Extent =
        first === last
          ? { kind: "sheet-cell", ref: `${sheet}!${first}`, sheet, cell: first }
          : { kind: "sheet-range", ref: `${sheet}!${first}:${last}`, sheet, range: `${first}:${last}` };
      for (const what of kinds) yield { what, place: { at: "extent", extent: extent as never } };
    }
  }
}

type LinkTold = NonNullable<C.CoveredCopy["links"]>[number];
type Told = { readonly words: string; readonly covered: boolean; readonly at: Extent[]; times: number };
/** The words that stand elsewhere, each once with the first of its places. */
class Elsewhere {
  readonly #told = new Map<string, Told>();
  add(words: string, at: Extent, covered: boolean): void {
    const says = oneLine(words).slice(0, CELL_CHARS);
    const key = `${covered} ${says.toLowerCase()}`;
    const one = this.#told.get(key) ?? { words: says, covered, at: [], times: 0 };
    this.#told.set(key, one);
    one.times++;
    if (one.at.length < PLACES_MOST && !one.at.some((its) => refKey(its) === refKey(at))) one.at.push(at);
  }
  told(): Pick<C.CoveredCopy, "elsewhere" | "elsewhereMore"> {
    // What stands still comes first, since the member may do something about it.
    const all = [...this.#told.values()].sort((a, b) => Number(a.covered) - Number(b.covered));
    return {
      elsewhere: all.slice(0, TOLD_MOST) as unknown as C.CoveredCopy["elsewhere"],
      elsewhereMore: Math.max(0, all.length - TOLD_MOST),
    };
  }
}

/** The rows a place is in, each by its table; of a web page, whose rows are a passage each, the passage. */
function* rowsOf(at: Extent): Generator<string> {
  if (at.kind === "sheet-cell" || (at.kind === "sheet-range" && at.run === undefined)) {
    const rows = [...(at.kind === "sheet-cell" ? at.cell : at.range).matchAll(/\d+/g)].map(([row]) => Number(row));
    const [top = 0, bottom = top] = rows;
    for (let row = top; row <= bottom; row++) yield `${at.sheet}\n${row}`;
  } else if (at.kind === "doc-table" && at.cell !== undefined) yield `${at.table} ${at.cell.replace(/^[A-Z]+/i, "")}`;
  else yield canonicalExtent(at);
}
/** An address as it is told: whole, but for one longer than anybody reads. */
const URL_CHARS = 200;
/** The addresses that a document's links lead to, each with the place it stands at, `null` where they can't be read. A
 *  text and a delimited file have none but in their words. */
async function linksOf(file: Uint8Array, format: C.CoveredCopy["format"]): Promise<readonly LinkTold[] | null> {
  if (!["docx", "xlsx", "pptx", "odt", "ods", "odp", "html"].includes(format)) return [];
  const opened = await openDocument(file, format as DocumentFormat, { charset: null });
  if (!opened.ok) return null;
  const read = await opened.structure();
  if (!read.ok || read.links === null) return null;
  return read.links.flatMap((one): readonly LinkTold[] =>
    one.from !== null && "url" in one ? [{ at: one.from as never, to: one.url.slice(0, URL_CHARS) }] : [],
  );
}

/** Everything of a list that goes from a file, by what a member said of its tables and by words. `pictures` are the
 *  places it shows a picture at, with what a machine read there. */
// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
export async function listedPlaces(
  file: Uint8Array,
  declaredType: string | null,
  view: View,
  tables: readonly Table[],
  listed: C.ListedCover,
  pictures: readonly { readonly at: Extent; readonly text: string }[],
): Promise<ListedPlaces | ListUnknown | RedactRefusal> {
  const going = goingIn(tables, listed);
  if ("by" in going) return going;
  const read = languageWords(view);
  const conjunctions = read.ok ? read.words.words.conjunctions.map(({ pattern }) => pattern.re) : [];
  const conjunction = new RegExp(conjunctions.length === 0 ? "(?!)" : `\\s(?:${conjunctions.join("|")})\\s`, "iu");
  const [names, visible, singles] = [new Names(), new Names(), new Singles()];
  for (const one of listed.visible) visible.add(one);

  /** The column's fate for a cell that is a person's, `null` for one that stays, or that is of no such table. */
  const fateOf = (text: string, cell: CellPlace | null): Going | null => {
    const its = cell === null ? undefined : going.get(cell.table);
    const column = cell === null ? undefined : its?.columns.get(cell.column);
    if (its === undefined || cell === null || column === undefined || its.table.stays.has(cell.row)) return null;
    // A heading written again further down.
    if (its.table.columns.find((one) => one.column === cell.column)?.heading === oneLine(text)) return null;
    return column.kinds.includes("listed_person") && !column.kinds.includes("person_fact") && isLeft(visible, text)
      ? null
      : column;
  };

  // The cells that go, and the names in them.
  const ranges = new Ranges();
  const row = { is: "", cells: new Map<number, string>() };
  const endRow = (): void => {
    const cells = [...row.cells].sort(([a], [b]) => a - b);
    let run: string[] = [];
    let before = -2;
    for (const [column, text] of cells) {
      if (column !== before + 1) run = [];
      run = [...run, text].slice(-3);
      names.addAcross(run);
      before = column;
    }
    for (const [, text] of cells) names.addCell(text, conjunction);
    row.cells.clear();
  };
  const cut = await findPlaces(
    file,
    (text, of, _beside, at, cell) => {
      // What a page's markup says again beside its passages has no place.
      if (cell === null || of === "row" || at.kind === "document" || text.trim() === "") return [];
      const goes = fateOf(text, cell);
      if (goes === null || goes.kinds.length === 0) {
        if (isOfSheet(at)) ranges.part(at);
        return [];
      }
      if (goes.isNamed) {
        const is = `${cell.table} ${cell.row}`;
        if (row.is !== is) endRow();
        row.is = is;
        row.cells.set(cell.column, `${row.cells.get(cell.column) ?? ""} ${text}`);
        if (goes.isWho) singles.add(text);
      }
      if (isOfSheet(at)) ranges.add(at, goes.kinds);
      else return [{ from: 0, to: text.length, kinds: goes.kinds }];
      return [];
    },
    { declaredType },
  );
  if (!cut.ok) return cut;
  endRow();
  const places: C.ToCover[] = [...ranges.places()];
  const gone = new Map<string, Stretch[]>();
  for (const { of, places: its } of cut.found) {
    for (const place of its) {
      for (const what of of.kinds) places.push({ what, place: place as RemovalPlace });
      if (place.at !== "extent" || place.chars === undefined) continue;
      const key = refKey(place.extent as Extent);
      gone.set(key, [...(gone.get(key) ?? []), { from: place.chars[0], to: place.chars[1] }]);
    }
  }
  /** Whether cells that go hold all of a place, which may reach over the sign between two of them. */
  const isGone = (place: Place): boolean => {
    if (place.at !== "extent" || place.chars === undefined) return false;
    const [begins, end] = place.chars;
    let at = begins;
    for (const { from, to } of (gone.get(refKey(place.extent as Extent)) ?? []).sort((a, b) => a.from - b.from))
      if (from <= at + 1 && to > at) at = to;
    return at >= end;
  };

  // The names in the rest of the document, and where words that were given stand nowhere.
  for (const one of listed.names) {
    names.add(one);
    if (one.trim().includes(" ")) singles.add(one);
  }
  const given = { names: new Given(listed.names), visible: new Given(listed.visible) };
  const meet = (text: string): void => {
    given.names.meet(text);
    given.visible.meet(text);
  };
  const namesIn = (text: string): readonly Stretch[] => {
    const found = names.in(text);
    if (found.length === 0) return found;
    const left = visible.in(text);
    return found.filter(({ from, to }) => !left.some((one) => one.from < to && one.to > from));
  };
  const elsewhere = new Elsewhere();
  /** The addresses written out in cells that stay. */
  const spelled: LinkTold[] = [];
  /** `words` is `null` for what is no name to be told of. */
  type Named = Stretch & { readonly words: string | null };
  const named = await findPlaces(
    file,
    (text, of, _beside, at, cell): readonly Named[] => {
      meet(text);
      const goes = of === "row" ? null : fateOf(text, cell);
      // A name in a cell that goes is told where it can be, so that it isn't taken for one that a page's menus show.
      if (goes !== null && goes.kinds.length > 0)
        return isOfSheet(at) ? [] : namesIn(text).map(({ from, to }) => ({ from, to, words: null }));
      if (isInList(going, cell))
        for (const [to] of text.matchAll(/(?:https?:\/\/|www\.)\S+/gi))
          spelled.push({ at: at as never, to: to.slice(0, URL_CHARS) });
      const found = namesIn(text);
      // A cell that gives both a name and a fact goes whole where no name in it is told.
      const isBare = goes !== null && found.length === 0 && !isLeft(visible, text) && at.kind !== "document";
      const whole = isBare ? [{ from: 0, to: text.length }] : found;
      if (of !== "row" && at.kind !== "document" && !isInList(going, cell))
        for (const one of singles.in(text))
          if (!whole.some(({ from, to }) => from < one.to && to > one.from))
            elsewhere.add(text.slice(one.from, one.to), at, false);
      return whole.map(({ from, to }) => ({ from, to, words: isBare ? null : text.slice(from, to) }));
    },
    { declaredType },
  );
  if (!named.ok) return named;
  const unplaced: Extent[] = [];
  for (const { of, at, places: its } of named.found as readonly FoundPlace<Named>[]) {
    if (its.length > 0 && its.every(isGone)) continue;
    if (its.length === 0) unplaced.push(at);
    else if (of.words !== null) elsewhere.add(of.words, at, true);
    for (const place of its) places.push({ what: "listed_person", place: place as RemovalPlace });
  }
  for (const { at, text } of pictures) {
    meet(text);
    const [one] = namesIn(text);
    if (one === undefined) continue;
    // A picture in a document goes whole; where in a page's picture the words stand, no reading says.
    if (at.kind !== "image") unplaced.push(at);
    else {
      elsewhere.add(text.slice(one.from, one.to), at, true);
      places.push({ what: "listed_person", place: { at: "extent", extent: at as never } });
    }
  }
  for (const field of ["names", "visible"] as const) {
    const index = given[field].unmet;
    if (index !== null) return { by: "list", code: "list_unknown", field, index };
  }
  const linksIn = async (copy: Uint8Array, format: C.CoveredCopy["format"]) => {
    const links = await linksOf(copy, format);
    const rows = new Set(
      places.flatMap(({ place }) => (place.at === "extent" ? [...rowsOf(place.extent as unknown as Extent)] : [])),
    );
    const isBeside = ({ at }: LinkTold): boolean => [...rowsOf(at as unknown as Extent)].some((row) => rows.has(row));
    return links && [...links, ...spelled].filter(isBeside);
  };
  return { places, ...elsewhere.told(), namesIn, linksIn, unplaced };
}
/** Whether a cell is of one of the lists. What stays there, as a race may, is no sign of somebody's name. */
const isInList = (going: ReadonlyMap<number, OfTable>, cell: CellPlace | null): boolean =>
  cell !== null && going.has(cell.table);
