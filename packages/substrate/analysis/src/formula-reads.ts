// What the formulas of a workbook read: which cells each names, by itself and through the names the workbook defines, as
// the file writes them, a spreadsheet of Excel's (`Jan:Dec!B5`) or an OpenDocument one (`[$Jan.B5:.B9]`).
import { hasLeftOut } from "@civicsmith/found-jurisdictions";
import { type Envelope, type On, type Rect, referredTo } from "./sheet-cells.ts";
import { readsItsArguments } from "./sheet-functions.ts";

/** What one formula reads, or one name that formulas use: the rectangles it names itself; the names it uses, each by its
 *  place among all that read; whether these, through every name used, are certainly all; and whether a number is written
 *  in it. They aren't certainly all of a formula that could not be read, of one that works out as it runs which cells it
 *  reads (`INDIRECT`, `OFFSET`), of one that calls a function of the workbook's own macros or of an add-in, and of one
 *  that names cells by what the workbook as held doesn't tell, such as a table's column. */
export type Reads = {
  readonly cells: readonly On[];
  readonly names: readonly number[];
  readonly isAll: boolean;
  readonly holdsNumber: boolean;
};

const NAME = String.raw`[\p{L}\p{M}\p{N}_.\\?]+`;
const REFERENCE = String.raw`\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?|\$?[A-Z]{1,3}:\$?[A-Z]{1,3}|\$?\d+:\$?\d+`;
/** An error; what follows a sheet that is gone (`#REF!A1`) is of it, and names no cell. */
const ERROR = String.raw`(?:\[[^\]]*\])?#REF!(?:${REFERENCE}|${NAME})?|#[A-Z0-9/]+[!?]?`;
/** The parts of a formula that tell what it reads: a text; cells, an error or a word, after the sheet, the run of sheets
 *  or the other file they are of (`on`), a word with the bracket that opens after it; cells as OpenDocument places them;
 *  and a range or a bracket that is none of these. */
const PARTS = new RegExp(
  [
    `"(?:[^"]|"")*"`,
    `(?:(?<on>'(?:[^']|'')+'|(?:\\[[^\\]]*\\])?(?:${NAME})?(?::${NAME})?)!)?(?:(?<cells>${REFERENCE})(?![\\p{L}\\p{M}\\p{N}_.(!\\[])|${ERROR}|(?<word>${NAME})(?<opens>[(\\[]?))`,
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
const NUMBER = /^\.?\d[\d.]*(?:E\d*)?$/i;
/** A word that names no cells: a yes-or-no, or what a formula names within itself. */
const NAMES_NONE = /^(?:TRUE|FALSE|_xlpm\..*)$/i;
/** An end of a reference that moves with the cell that reads it. */
const MOVES = /(?<![$A-Z])[A-Z]|(?<![$\d])\d/;

const unquoted = (name: string): string => (name.startsWith("'") ? name.slice(1, -1).replace(/''/g, "'") : name);

/** The last column and the last row a sheet has. */
const [LAST_COLUMN, LAST_ROW] = [16_384, 1_048_576];
/** What opens, parts and closes the arguments of a formula, texts and names in quotes or brackets passed over; `sums` is
 *  a sum by a condition, whose third argument stands for as many cells as its first has. */
const ARGUMENTS =
  /"(?:[^"]|"")*"|'(?:[^']|'')*'|\[(?:[^[\]']|'(?:[^']|'')*')*\]|(?<sums>(?:SUM|AVERAGE)IF)?\(|[){},;]/gi;

type Part = Readonly<Record<string, string | undefined>>;

/** The parts of a formula in their order. What is written as a cell but lies beyond a sheet's last (`YTD2024`) is a
 *  word, since a workbook may define a name so. */
function* partsOf(text: string): Generator<{ readonly written: string; readonly part: Part }> {
  for (const { 0: written, groups: part = {} } of text.matchAll(PARTS)) {
    const { on, cells } = part;
    const rect = cells === undefined ? null : referredTo(cells);
    const isOnSheet = (end: number, last: number) => end <= last || end === Number.POSITIVE_INFINITY;
    if (cells === undefined || (rect && isOnSheet(rect.right, LAST_COLUMN) && isOnSheet(rect.bottom, LAST_ROW)))
      yield { written, part };
    else yield { written, part: /[$:]/.test(cells) ? { odd: cells } : { on, word: cells, opens: "" } };
  }
}

/** The arguments of each sum by a condition in a formula, as written. */
function sumsByCondition(text: string): readonly (readonly string[])[] {
  const out: string[][] = [];
  const open: { from: number; readonly given: string[] | null }[] = [];
  for (const { 0: sign, index, groups } of text.matchAll(ARGUMENTS)) {
    const from = index + sign.length;
    if (sign.endsWith("(") || sign === "{") open.push({ from, given: groups?.sums === undefined ? null : [] });
    else if (/^[)},;]/.test(sign)) {
      const inner = open.at(-1);
      inner?.given?.push(text.slice(inner.from, index).trim());
      if (inner !== undefined) inner.from = from;
      if (!/[,;]/.test(sign) && open.pop()?.given) out.push(inner?.given as string[]);
    }
  }
  return out;
}

/** Of each that reads, those that use it: of a name, the formulas and names that call it. */
export function usersOf(reads: readonly Reads[]): readonly (readonly number[])[] {
  const users = reads.map((): number[] => []);
  for (const [by, { names }] of reads.entries()) for (const name of names) users[name]?.push(by);
  return users;
}

/** What every formula of a workbook reads, in their order, and after them what each name reads that they use, by
 *  themselves or through another. Each name's cells stand there once, however many use it. A reference to another file
 *  reads nothing here. */
// canon:w8nq59 — A binding ties a rectangle of input cells to a source, and a range holding formulas cannot be bound
// canon:8ghvb1 — Undetermined is a first-class answer
export function readsOf(envelope: Envelope): readonly Reads[] {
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
  type Name = { readonly text: string; readonly rect: Rect | null };
  /** The cells a part places as OpenDocument does, with the sheet each end names; `null` where it is none. */
  const placedBy = (placed = "") => {
    const [, first, from, last = first, to = from] = PLACED.exec(placed.slice(1, -1)) ?? [];
    return from === undefined ? null : { first, last, reference: `${from}:${to}` };
  };
  /** The rectangle of a text that is one reference and nothing else, or that of the name it is, found by `named`. */
  const oneRect = (text: string, named: (word: string, on?: string) => Name | undefined): Rect | null => {
    const first = partsOf(text).next().value;
    if (first === undefined || first.written !== text) return null;
    const { on, cells, word, opens, placed } = first.part;
    if (word !== undefined) return opens === "" ? (named(word, on)?.rect ?? null) : null;
    const reference = cells ?? placedBy(placed)?.reference;
    return reference === undefined ? null : referredTo(reference);
  };
  /** Each defined name, by its letters in capitals: that of a sheet by it, and the workbook's by `null`. */
  const names = new Map<string, Map<string | null, Name>>();
  for (const { name, sheet, refersTo } of envelope.names) {
    const held = names.get(name.toUpperCase()) ?? new Map<string | null, Name>();
    const text = PLACED_BARE.test(refersTo) ? `[${refersTo}]` : refersTo;
    names.set(name.toUpperCase(), held.set(sheet, { text, rect: oneRect(text, () => undefined) }));
  }
  /** The name a word calls on a sheet, the sheet's own before the workbook's (`scope`). */
  const nameOn = (word: string, on: string): (Name & { readonly scope: string | null }) | undefined => {
    const held = names.get(word.toUpperCase());
    const [own, shared] = [held?.get(on), held?.get(null)];
    if (own !== undefined) return { ...own, scope: on };
    return shared && { ...shared, scope: null };
  };
  /** Whether a sum by a condition may read past the cells it names to sum, fewer than those it tests, or not told. */
  const readsPast = ([tested = "", , summed]: readonly string[], sheet: string): boolean => {
    if (summed === undefined) return false;
    const [over, taken] = [tested, summed].map((text) =>
      oneRect(text, (word, on) => {
        const [first] = on === undefined ? [sheet] : (sheetsNamed(unquoted(on), sheet) ?? []);
        return first === undefined ? undefined : nameOn(word, first);
      }),
    );
    if (!over || !taken) return true;
    return taken.bottom - taken.top < over.bottom - over.top || taken.right - taken.left < over.right - over.left;
  };
  /** The names used, each by its place among all that read, with the sheet it is read on: a name of the workbook's that
   *  names no sheet reads that of the formula calling it. */
  const used: { readonly name: Name; readonly sheet: string }[] = [];
  const placeOf = new Map<string, number>();
  const read = (formula: string, sheet: string): Reads => {
    const text = formula.replace(/^[a-z]+:(?==)/i, "");
    const cells: On[] = [];
    const called = new Set<number>();
    let isAll = text !== "" && !sumsByCondition(text).some((given) => readsPast(given, sheet));
    let holdsNumber = false;
    const lay = (sheets: readonly string[] | null, reference: string) => {
      const rect = referredTo(reference);
      if (sheets === null || rect === null) isAll = false;
      else for (const one of sheets) cells.push({ sheet: one, rect });
    };
    for (const { part } of partsOf(text)) {
      const { on, word, opens, placed } = part;
      const sheets = on === undefined ? [sheet] : sheetsNamed(unquoted(on), sheet);
      if (part.cells !== undefined) lay(sheets, part.cells);
      else if (placed !== undefined) {
        // What names another file, or a cell that is gone, has a `#` outside its quotes.
        if (placed.replace(/'(?:[^']|'')*'/g, "").includes("#")) continue;
        const ends = placedBy(placed);
        if (ends === null) isAll = false;
        else {
          const [first, last] = [ends.first, ends.last].map((end) => (end === undefined ? undefined : unquoted(end)));
          if (first === last) lay(first === undefined ? [sheet] : sheetsNamed(first, sheet), ends.reference);
          else lay(sheetsNamed(`${first ?? sheet}:${last ?? sheet}`, sheet), ends.reference);
        }
      } else if (part.odd !== undefined) isAll = false;
      else if (word === undefined || NAMES_NONE.test(word)) continue;
      else if (opens === "[") isAll = false;
      else if (opens === "(" && (sheets?.length === 0 || !names.has(word.toUpperCase())))
        isAll &&= on === undefined && readsItsArguments(word);
      else if (on === undefined && NUMBER.test(word)) holdsNumber = true;
      else if (sheets === null) isAll = false;
      else if (sheets[0] !== undefined) {
        const name = nameOn(word, sheets[0]);
        if (name === undefined) isAll = false;
        else {
          const by = name.scope ?? sheet;
          const key = JSON.stringify([word.toUpperCase(), name.scope, by]);
          const place = placeOf.get(key) ?? envelope.formulas.length + used.push({ name, sheet: by }) - 1;
          placeOf.set(key, place);
          called.add(place);
        }
      }
    }
    return { cells, names: [...called], isAll, holdsNumber };
  };
  const unread = new Set(envelope.unread.map(({ sheet, cell }) => `${sheet}!${cell}`));
  const reads = envelope.formulas.map(({ sheet, cell, formula }) =>
    unread.has(`${sheet}!${cell}`) ? { cells: [], names: [], isAll: false, holdsNumber: false } : read(formula, sheet),
  );
  // Reading a name may add to those used.
  for (const { name, sheet } of used) {
    const moves = [...partsOf(name.text)].some(({ part }) =>
      MOVES.test(part.cells ?? placedBy(part.placed)?.reference ?? ""),
    );
    const own = read(name.text, sheet);
    reads.push({ ...own, isAll: own.isAll && !moves });
  }
  const users = usersOf(reads);
  const waiting = reads.flatMap(({ isAll }, i) => (isAll ? [] : [i]));
  for (let next = waiting.pop(); next !== undefined; next = waiting.pop())
    for (const by of users[next] ?? []) {
      const one = reads[by] as Reads;
      if (one.isAll) waiting.push(by);
      reads[by] = { ...one, isAll: false };
    }
  return reads;
}
