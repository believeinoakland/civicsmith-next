// The names that a workbook's sheets, and what its formulas call by a name, are held under: a name something is left out
// of is held as what is left of it, the same wherever the workbook names it, so that its cells and formulas still meet.
import type { WorkbookRead } from "@civicsmith/found-formats";

/** What takes the telephone numbers and street addresses out of a text. */
type Cut = (text: string) => string;

/** The names of a workbook's sheets, or a table's headings, as they are held, in their order: each cut; and where that
 *  leaves two of them alike, with its place after it, so that each stays one's own. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function namesHeld(names: readonly string[], cut: Cut): readonly string[] {
  const cuts = names.map(cut);
  return names.map((name, i) => {
    const left = cuts[i] as string;
    return left === name || cuts.indexOf(left) === cuts.lastIndexOf(left) ? left : `${left} (${i + 1})`;
  });
}

/** Answers under which name a sheet of a file is held, given the names held of its sheets in the file's order. */
export function heldUnder(file: WorkbookRead, held: readonly string[]): (sheet: string) => string {
  const names = new Map(file.sheets.map(({ name }, i) => [name, held[i] ?? name]));
  return (sheet) => names.get(sheet) ?? sheet;
}

/** What a formula calls by its name, in any case of its letters: a sheet; or a name the workbook defines, one of its
 *  tables, or one of another file. */
export type Renaming = {
  readonly sheet: (name: string) => string;
  readonly defined: (name: string) => string;
};

/** How the sheets and the other names of a file are held in what names them. One of the others that something is left out
 *  of is held as a name that a formula can still call, the same wherever it stands, and none that the file defines. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function renamingOf(file: WorkbookRead, held: readonly string[], cut: Cut): Renaming {
  const sheets = new Map(file.sheets.map(({ name }, i) => [name.toUpperCase(), held[i] ?? name]));
  const taken = new Set(file.names.map(({ name }) => name.toUpperCase()));
  const drawn = new Map<string, string>();
  let last = 0;
  const draw = (): string => {
    do last++;
    while (taken.has(`LEFT_OUT_${last}`));
    return `left_out_${last}`;
  };
  return {
    // One that is no sheet's here, as a run of sheets or another file's, is cut as any text.
    sheet: (name) => (cut(name) === name ? name : (sheets.get(name.toUpperCase()) ?? cut(name))),
    defined: (name) => {
      // A name holds no blank, so no street; and a telephone number has seven digits or more.
      if (name.replace(/\D/g, "").length < 7 || cut(name) === name) return name;
      const key = name.toUpperCase();
      const held = drawn.get(key) ?? draw();
      drawn.set(key, held);
      return held;
    },
  };
}

/** What a formula quotes: a sheet's name, or a text; or a column of a table, or another file, in brackets, where a quote
 *  mark stands before a character that is none of the grammar's; or a word of it, with the mark that makes it a sheet's. */
const PARTS =
  /'((?:[^']|'')*)'|"((?:[^"]|"")*)"|\[((?:[^[\]']|'[\s\S])*)\]|([\p{L}_\d\\][\p{L}\p{M}\p{N}_.\\?]*)(!?)/gu;
/** A number written in a formula, which stays as it is. */
const NUMBER = /^\d+\.?\d*(?:E\d*)?$/i;
/** A mark's own brackets, as they are written within a column's. */
const inBrackets = (held: string): string => held.replace(/(?<!')\[([^[\]']*)\]/g, "'[$1']");

/** A formula with each text it quotes cut, by `cutText` where that is another way than its names are cut, each name in it
 *  as it is held, and all else as written. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const formulaHeld = (formula: string, cut: Cut, { sheet, defined }: Renaming, cutText: Cut = cut): string =>
  formula.replace(PARTS, (whole, quoted?: string, words?: string, column?: string, word?: string, mark?: string) => {
    if (words !== undefined) return `"${cutText(words)}"`;
    if (column !== undefined) return `[${inBrackets(cut(column))}]`;
    const name = quoted === undefined ? (word ?? "") : quoted.replace(/''/g, "'");
    if (quoted === undefined && mark === "") return NUMBER.test(name) ? name : defined(name);
    const held = sheet(name);
    return held === name ? whole : `'${held.replace(/'/g, "''")}'${mark ?? ""}`;
  });
