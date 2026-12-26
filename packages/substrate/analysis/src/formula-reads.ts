// What the formulas of a workbook read: which cells each names, by itself and through the names the workbook defines, as
// the file writes them, a spreadsheet of Excel's (`Jan:Dec!B5`) or an OpenDocument one (`[$Jan.B5:.B9]`).
import { hasLeftOut } from "@civicsmith/found-jurisdictions";
import { type Envelope, type On, referredTo } from "./sheet-cells.ts";

/** What one formula reads: the rectangles it names itself, those of the names it uses, whether these are certainly all,
 *  and whether a number is written in it. They aren't certainly all of one that could not be read, of one that works out
 *  as it runs which cells it reads (`INDIRECT`, `OFFSET`), and of one that names cells by what the workbook as held
 *  doesn't tell, such as a table's column. */
export type FormulaReads = {
  readonly direct: readonly On[];
  readonly named: readonly On[];
  readonly isAll: boolean;
  readonly holdsNumber: boolean;
};

const NAME = String.raw`[\p{L}\p{M}\p{N}_.\\?]+`;
const REFERENCE = String.raw`\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?|\$?[A-Z]{1,3}:\$?[A-Z]{1,3}|\$?\d+:\$?\d+`;
/** The parts of a formula that tell what it reads: a text; cells, an error or a word, after the sheet, the run of sheets
 *  or the other file they are of (`on`), a word with the bracket that opens after it; cells as OpenDocument places them;
 *  and a range or a bracket that is none of these. */
const PARTS = new RegExp(
  [
    `"(?:[^"]|"")*"`,
    `(?:(?<on>'(?:[^']|'')+'|(?:\\[[^\\]]*\\])?(?:${NAME})?(?::${NAME})?)!)?(?:(?<cells>${REFERENCE})(?![\\p{L}\\p{M}\\p{N}_.(!\\[])|#[A-Z0-9/]+[!?]?|(?<word>${NAME})(?<opens>[(\\[]?))`,
    `(?<placed>\\[(?:[^[\\]']|'(?:[^']|'')*')*\\])`,
    `(?<odd>[:[])`,
  ].join("|"),
  "gu",
);
/** Cells as OpenDocument places them, each end with its sheet or without; between brackets in a formula. */
const PLACED =
  /^(?:\$?('(?:[^']|'')+'|[^.'\s:]+))?\.(\$?[A-Z]+\$?\d+|\$?[A-Z]+|\$?\d+)(?::(?:\$?('(?:[^']|'')+'|[^.'\s:]+))?\.(\$?[A-Z]+\$?\d+|\$?[A-Z]+|\$?\d+))?$/;
/** Such cells as a name refers to them, with no brackets around. */
const PLACED_BARE = /^\$?(?:'(?:[^']|'')+'|[\p{L}_][^.'\s:!(]*)\.\$?[A-Z]+\$?\d+(?::\S*)?$/u;
/** A function that works out which cells are read. */
const WORKS_OUT = /(?:^|\.)(?:INDIRECT|OFFSET|EVALUATE|ANCHORARRAY)$/i;
/** A sum by a condition whose third part is one cell, which stands for as many as the first has. */
const GROWS = /(?:SUM|AVERAGE)IF\((?:[^,;()]*[,;]){2}\s*(?:[^,;():]*!|\[[^,;():\]]*\.)?\$?[A-Z]{1,3}\$?\d+\]?\s*\)/i;
const NUMBER = /^\.?\d[\d.]*(?:E\d*)?$/i;
/** A word that names no cells: a yes-or-no, or what a formula names within itself. */
const NAMES_NONE = /^(?:TRUE|FALSE|_xlpm\..*)$/i;
/** An end of a reference that moves with the cell that reads it. */
const MOVES = /(?<![$A-Z])[A-Z]|(?<![$\d])\d/;

const unquoted = (name: string): string => (name.startsWith("'") ? name.slice(1, -1).replace(/''/g, "'") : name);

/** What every formula of a workbook reads, in their order. A reference to another file reads nothing here. */
// canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
// canon:8ghvb1 — Undetermined is a first-class answer
export function readsOf(envelope: Envelope): readonly FormulaReads[] {
  const places = new Map(envelope.sheets.map((name, i) => [name.toUpperCase(), i]));
  /** The sheets that what stands before a reference names: one, or a run in the workbook's order; none of another file's,
   *  and `null` where it isn't told. */
  const sheetsNamed = (named: string, sheet: string): readonly string[] | null => {
    // A spreadsheet writes itself as `[0]`.
    const name = named.replace(/^\[0\]/, "");
    if (name === "") return [sheet];
    const one = places.get(name.toUpperCase());
    if (one !== undefined) return [envelope.sheets[one] as string];
    const [first, last, ...more] = name.split(":").map((end) => places.get(end.toUpperCase()));
    if (first !== undefined && last !== undefined && more.length === 0)
      return envelope.sheets.slice(Math.min(first, last), Math.max(first, last) + 1);
    return name.includes("[") && !hasLeftOut(name) ? [] : null;
  };
  /** Each defined name, by its letters in capitals: that of a sheet by it, and the workbook's by `null`. */
  const names = new Map<string, Map<string | null, string>>();
  for (const { name, sheet, refersTo } of envelope.names) {
    const held = names.get(name.toUpperCase()) ?? new Map<string | null, string>();
    names.set(name.toUpperCase(), held.set(sheet, refersTo));
  }
  const read = (formula: string, sheet: string): FormulaReads => {
    const text = formula.replace(/^[a-z]+:(?==)/i, "");
    const [direct, named]: [On[], On[]] = [[], []];
    let isAll = text !== "" && !GROWS.test(text);
    let holdsNumber = false;
    const lay = (sheets: readonly string[] | null, reference: string) => {
      const rect = referredTo(reference);
      if (sheets === null || rect === null) isAll = false;
      else for (const one of sheets) direct.push({ sheet: one, rect });
    };
    for (const { groups = {} } of text.matchAll(PARTS)) {
      const { on, cells, word, opens, placed, odd } = groups;
      const sheets = on === undefined ? [sheet] : sheetsNamed(unquoted(on), sheet);
      if (cells !== undefined) lay(sheets, cells);
      else if (placed !== undefined) {
        // What names another file, or a cell that is gone, has a `#` outside its quotes.
        if (placed.replace(/'(?:[^']|'')*'/g, "").includes("#")) continue;
        const [, first, from, last = first, to = from] = PLACED.exec(placed.slice(1, -1)) ?? [];
        if (from === undefined) isAll = false;
        else {
          const run = first === undefined ? [sheet] : sheetsNamed(unquoted(first), sheet);
          const end =
            last === first ? run : sheetsNamed(`${unquoted(first ?? sheet)}:${unquoted(last ?? sheet)}`, sheet);
          lay(end, `${from}:${to}`);
        }
      } else if (odd !== undefined) isAll = false;
      else if (word === undefined || NAMES_NONE.test(word)) continue;
      else if (opens === "(") isAll &&= !WORKS_OUT.test(word);
      else if (opens === "[") isAll = false;
      else if (on === undefined && NUMBER.test(word)) holdsNumber = true;
      else if (sheets === null) isAll = false;
      else if (sheets[0] !== undefined) {
        const through = readName(word, sheets[0], sheet);
        named.push(...through.direct, ...through.named);
        isAll &&= through.isAll;
      }
    }
    return { direct, named, isAll, holdsNumber };
  };
  const NOTHING: FormulaReads = { direct: [], named: [], isAll: true, holdsNumber: false };
  const known = new Map<string, FormulaReads>();
  /** What a name reads that is called on a sheet by a formula of another, or of the same: the sheet's own name before the
   *  workbook's. One that rests on itself reads nothing more by that. */
  const readName = (word: string, on: string, by: string): FormulaReads => {
    const held = names.get(word.toUpperCase());
    const refersTo = held?.get(on) ?? held?.get(null);
    if (refersTo === undefined) return { ...NOTHING, isAll: false };
    const key = JSON.stringify([word.toUpperCase(), on, by]);
    const before = known.get(key);
    if (before !== undefined) return before;
    known.set(key, NOTHING);
    const text = PLACED_BARE.test(refersTo) ? `[${refersTo}]` : refersTo;
    const reads = read(text, held?.has(on) ? on : by);
    const moves = [...text.matchAll(PARTS)].some(({ groups = {} }) => {
      const ends = PLACED.exec((groups.placed ?? "").slice(1, -1));
      return MOVES.test(groups.cells ?? `${ends?.[2] ?? ""}:${ends?.[4] ?? ""}`);
    });
    const told = moves ? { ...reads, isAll: false } : reads;
    known.set(key, told);
    return told;
  };
  const unread = new Set(envelope.unread.map(({ sheet, cell }) => `${sheet}!${cell}`));
  return envelope.formulas.map(({ sheet, cell, formula }) =>
    unread.has(`${sheet}!${cell}`) ? { ...NOTHING, isAll: false } : read(formula, sheet),
  );
}
