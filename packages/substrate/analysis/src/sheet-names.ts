// The names that a workbook's sheets, and what its formulas call by a name, are held under: a name something is left out
// of is held as what is left of it, the same wherever the workbook names it, so that its cells and formulas still meet.
import type { WorkbookRead } from "@civicsmith/found-formats";

/** What takes the telephone numbers and street addresses out of a text. */
type Cut = (text: string) => string;

/** The names of a workbook's sheets as they are held, in its order: each cut; and where that leaves two of them alike, with
 *  the sheet's place after it, so that each stays one sheet's. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function sheetsHeld(names: readonly string[], cut: Cut): readonly string[] {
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

/** What a formula calls by its name, in any case of its letters: a sheet, or a name the workbook defines. */
export type Renaming = {
  readonly sheet: (name: string) => string;
  readonly defined: (name: string) => string;
};

/** How the sheets and the defined names of a file are held in what names them. A defined name something is left out of is
 *  held as one that a formula can still call. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export function renamingOf(file: WorkbookRead, held: readonly string[], cut: Cut): Renaming {
  const sheets = new Map(file.sheets.map(({ name }, i) => [name.toUpperCase(), held[i] ?? name]));
  const defined = new Map<string, string>();
  for (const { name } of file.names) {
    const key = name.toUpperCase();
    if (cut(name) !== name && !defined.has(key)) defined.set(key, `left_out_${defined.size + 1}`);
  }
  return {
    // One that is no sheet's here, as a run of sheets or another file's, is cut as any text.
    sheet: (name) => (cut(name) === name ? name : (sheets.get(name.toUpperCase()) ?? cut(name))),
    defined: (name) => defined.get(name.toUpperCase()) ?? name,
  };
}

/** What a formula quotes: a sheet's name, or a text; or a word of it, with the mark that makes it a sheet's. */
const PARTS = /'((?:[^']|'')*)'|"((?:[^"]|"")*)"|([\p{L}_\d][\p{L}\p{N}_.]*)(!?)/gu;

/** A formula with each text it quotes cut, each name in it as it is held, and all else as written. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
export const formulaHeld = (formula: string, cut: Cut, { sheet, defined }: Renaming): string =>
  formula.replace(PARTS, (whole, quoted?: string, words?: string, word?: string, mark?: string) => {
    if (words !== undefined) return `"${cut(words)}"`;
    const name = quoted === undefined ? (word ?? "") : quoted.replace(/''/g, "'");
    if (quoted === undefined && mark === "") return defined(name);
    const held = sheet(name);
    return held === name ? whole : `'${held.replace(/'/g, "''")}'${mark ?? ""}`;
  });
