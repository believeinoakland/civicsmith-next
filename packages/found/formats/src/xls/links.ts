// The sheets, files and names a formula reaches by a number: BIFF8's one table of links for the workbook (MS-XLS
// 2.2.2.1), and BIFF5's list of sheets, which each sheet may have again for itself.

import { roomOf, type Taken } from "../rows/held.ts";
import { type Made, quoted, type Scope } from "./formula.ts";
import { KEPT, u16 } from "./records.ts";
import { roughly, type Texts } from "./strings.ts";

/** Where a link leads: this workbook, functions an add-in gives, another workbook, another program's data, or nowhere,
 * as one no formula uses or one that cannot be read. */
type Supplier = {
  readonly kind: "own" | "add-in" | "file" | "program" | "none";
  /** The file as the link names it, or the program and its document. */
  readonly target: string;
  readonly sheets: readonly string[];
  /** The names it gives, in the order the links count them, and the formula of one the program made. */
  readonly names: { readonly name: string; readonly made: Uint8Array | null }[];
  /** Whether the file keeps a copy of the other's cells. */
  copied: boolean;
};
type Joint = { readonly supplier: number; readonly first: number; readonly last: number };

/** The room a link of one sheet takes, which is three numbers. */
const JOINT = 48;

const signed = (n: number): number => (n >= 0x8000 ? n - 0x10000 : n);

/** A link's path as a program shows it, from the form the file writes it in (MS-XLS 2.5.277): marks stand for the
 * drive and the folders' separators. */
function pathShown(written: string): string {
  if (written.charCodeAt(0) !== 1) return written;
  let out = "";
  for (let i = 1; i < written.length; i++) {
    const c = written.charCodeAt(i);
    if (c === 1) {
      const volume = written.charAt(++i);
      out += volume === "@" ? "\\\\" : `${volume}:\\`;
    } else if (c === 2 || c === 3) out += "\\";
    else if (c === 4) out += "..\\";
    else if (c === 5) {
      const length = written.charCodeAt(++i);
      out += written.slice(i + 1, i + 1 + length);
      i += length;
    } else if (c > 8) out += written.charAt(i);
  }
  return out;
}

/** Two sheets and those between them, quoted together where either must be. */
const spanned = (a: string, b: string): string =>
  quoted(a) === a && quoted(b) === b ? `${a}:${b}` : `'${`${a}:${b}`.replace(/'/g, "''")}'`;

/** A file's folder and its own name. */
function parted(path: string): readonly [string, string] {
  const at = Math.max(path.lastIndexOf("\\"), path.lastIndexOf("/")) + 1;
  return [path.slice(0, at), path.slice(at)];
}

// The names a program gives a meaning of its own, each written as one character (MS-XLS 2.5.114), under the prefix
// SpreadsheetML gives them.
export const BUILTIN_NAMES = [
  "Consolidate_Area",
  "Auto_Open",
  "Auto_Close",
  "Extract",
  "Database",
  "Criteria",
  "Print_Area",
  "Print_Titles",
  "Recorder",
  "Data_Form",
  "Auto_Activate",
  "Auto_Deactivate",
  "Sheet_Title",
  "_FilterDatabase",
];

/** What a link to a sheet of another file is written as before the `!`. */
const inFile = (path: string, sheet: string): string => {
  const [folder, file] = parted(path);
  return quoted(`${folder}[${file}]${sheet}`);
};

/** A name the workbook defines: its text, and the number of the sheet it is of, from one, or 0. */
export type OwnName = { readonly name: string; readonly sheet: number; readonly tokens: Uint8Array };

/** Whether a name is one that Excel 3 and 4 made for a cell or a range a formula names in a file or a sheet by its name:
 * such a one begins with a mark no person's name does, and its formula is the range. */
export const isMade = (name: string): boolean => name.startsWith("\u0001");
/** Whether such a name's reference was written with no `$`: its formula has every one, and the name's first letter tells,
 * as OpenOffice's test documents for Excel 3 and 4 show, each formula of which stands beside its text. */
const isRelative = (name: string): boolean => /^\u0001[DPFK]/.test(name);

/** What links lead to outside the workbook: the other files and programs, and how many of them it keeps a copy of. `lost`
 * is how many links could not be read, and `rough` how many hold a character that could not be. */
export type Outside = {
  readonly targets: readonly string[];
  readonly copied: number;
  readonly lost: number;
  readonly rough: number;
};

/** Of links there are none of. */
export const NOWHERE: Outside = Object.freeze({ targets: [], copied: 0, lost: 0, rough: 0 });

/** What the links of a workbook, or of one BIFF5 sheet, lead to, gathered from their records and counted in `taken`. */
export class Links implements Scope {
  readonly texts: Texts;
  private readonly sheetNames: () => readonly string[];
  private readonly own: () => readonly OwnName[];
  private readonly taken: Taken;
  private readonly suppliers: Supplier[] = [];
  private readonly joints: Joint[] = [];
  private lost = 0;
  private rough = 0;

  constructor(texts: Texts, sheetNames: () => readonly string[], own: () => readonly OwnName[], taken: Taken) {
    this.texts = texts;
    this.sheetNames = sheetNames;
    this.own = own;
    this.taken = taken;
  }

  get empty(): boolean {
    return this.suppliers.length === 0;
  }

  get outside(): Outside {
    const outside = this.suppliers.filter((s) => s.kind === "file" || s.kind === "program");
    return {
      targets: [...new Set(outside.map((s) => s.target))],
      copied: outside.filter((s) => s.copied).length,
      lost: this.lost,
      rough: this.rough,
    };
  }

  // ---- the records ----

  private add(kind: Supplier["kind"], target = "", sheets: readonly string[] = []): void {
    this.taken.keep(target, ...sheets);
    this.taken.hold(KEPT);
    this.suppliers.push({ kind, target, sheets, names: [], copied: false });
  }

  /** BIFF8's record of a file and its sheets. */
  supBook(b: Uint8Array): void {
    const count = u16(b, 0);
    const length = u16(b, 2);
    if (b.length <= 4 && length === 0x0401) return this.add("own");
    if (b.length <= 4 && length === 0x3a01) return this.add("add-in");
    const told = this.texts.body(b, 4, length);
    if (told === null || !told.text) {
      this.lost++;
      return this.add("none");
    }
    // A path of one NUL is the sheet a formula stands on, and of one space a link nothing uses (MS-XLS 2.4.271).
    if (told.text === "\0") return this.add("own");
    if (told.text === " ") return this.add("none");
    if (count === 0) return this.add("program", told.text.replace("\u0003", "|"));
    const sheets: string[] = [];
    for (let at = told.end; sheets.length < count; ) {
      const sheet = this.texts.long(b, at);
      if (sheet === null) break;
      sheets.push(sheet.text ?? "");
      at = sheet.end;
    }
    this.add("file", pathShown(told.text), sheets);
  }
  /** BIFF8's list of which sheets of which file each link is; BIFF5's record of one sheet of one file. */
  externSheet(b: Uint8Array): void {
    if (this.texts.biff8) {
      this.taken.hold(JOINT * Math.floor(b.length / 6));
      if (this.taken.refusal !== null) return;
      for (let at = 2; at + 6 <= b.length; at += 6)
        this.joints.push({ supplier: u16(b, at), first: signed(u16(b, at + 2)), last: signed(u16(b, at + 4)) });
      return;
    }
    // The count leaves out the mark before a sheet of the workbook's own, and as some programs write it, any mark.
    const mark = b[1] ?? 0;
    const length = (b[0] ?? 0) + (mark === 3 || (mark > 0 && mark < 5 && b.length === (b[0] ?? 0) + 2) ? 1 : 0);
    const told = this.texts.body(b, 1, length);
    if (told === null || (mark === 1 && length < 2)) {
      this.lost++;
      return this.add("none");
    }
    if (told.text === null) this.rough++;
    const text = roughly(told);
    // Another program's data is named by the program and its document, with a mark between them, and nothing else of the
    // record is encoded; so is a file whose name begins with no mark.
    const kind =
      mark === 0x3a ? "add-in" : mark === 1 ? "file" : mark < 5 ? "own" : text.includes("\u0003") ? "program" : "file";
    if (kind === "program") return this.add(kind, text.replace("\u0003", "|"));
    const target = kind === "file" ? pathShown(text) : text.replace(/^[\u0002-\u0004]/, "");
    this.add(kind, target.replace(/\[([^\]]*)\].*$/, "$1"), [target]);
  }
  /** A name the last file or program gives. */
  externName(b: Uint8Array): void {
    const told = this.texts.short(b, 6);
    const name = told === null ? "" : roughly(told);
    if (told?.text === null) this.rough++;
    const made = this.texts.former !== null && isMade(name);
    this.taken.hold(roomOf(name) + 32 + (made ? KEPT : 0));
    this.suppliers.at(-1)?.names.push({
      // A program gives some names a meaning of its own, and writes a number for each.
      name: (u16(b, 0) & 1) !== 0 && name.length === 1 ? (BUILTIN_NAMES[name.charCodeAt(0)] ?? name) : name,
      made: made && told !== null ? b.slice(told.end + 2, told.end + 2 + u16(b, told.end)) : null,
    });
  }
  /** Cells of the last file, copied. */
  copy(): void {
    const last = this.suppliers.at(-1);
    if (last !== undefined) last.copied = true;
  }

  // ---- what a formula asks ----

  name(index: number): string | null {
    return this.own()[index - 1]?.name ?? null;
  }
  private ownName(index: number): string | null {
    const own = this.own()[index - 1];
    if (own === undefined) return null;
    const sheet = own.sheet === 0 ? undefined : this.sheetNames()[own.sheet - 1];
    return sheet === undefined ? own.name : `${quoted(sheet)}!${own.name}`;
  }
  private ownSheets(first: number, last: number): string | null {
    // A sheet that was deleted leaves its number at -1.
    if (first === -1) return "#REF!";
    if (first < 0) return "";
    const names = this.sheetNames();
    const [a, b] = [names[first], names[last]];
    return a === undefined || b === undefined ? null : `${first === last ? quoted(a) : spanned(a, b)}!`;
  }

  sheets(link: number): string | null {
    const joint = this.joints[link];
    const supplier = joint === undefined ? undefined : this.suppliers[joint.supplier];
    if (joint === undefined || supplier === undefined) return null;
    const { first, last } = joint;
    if (supplier.kind === "own") return this.ownSheets(first, last);
    if (supplier.kind !== "file") return null;
    if (first === -1) return "#REF!";
    if (first < 0) return `${quoted(supplier.target)}!`;
    const [a, b] = [supplier.sheets[first], supplier.sheets[last]];
    return a === undefined || b === undefined ? null : `${inFile(supplier.target, first === last ? a : `${a}:${b}`)}!`;
  }
  linkedName(link: number, index: number): string | null {
    const joint = this.joints[link];
    const supplier = joint === undefined ? undefined : this.suppliers[joint.supplier];
    if (supplier === undefined || supplier.kind === "none") return null;
    if (supplier.kind === "own") return this.ownName(index);
    const name = supplier.names[index - 1]?.name;
    if (name === undefined || supplier.kind === "add-in") return name ?? null;
    return `${supplier.kind === "program" ? `${quoted(supplier.target)}!` : (this.sheets(link) ?? "")}${name}`;
  }

  sheets5(link: number, first: number, last: number): string | null {
    if (link <= 0) return this.ownSheets(signed(first), signed(last));
    const supplier = this.suppliers[link - 1];
    if (supplier === undefined || supplier.kind === "add-in" || supplier.kind === "none") return null;
    // One of the workbook's own is named by the record itself; one with no name is the sheet the formula is on.
    const [sheet = ""] = supplier.sheets;
    return sheet === "" ? "" : `${quoted(sheet)}!`;
  }
  linkedName5(link: number, index: number): string | null {
    const supplier = link <= 0 ? undefined : this.suppliers[link - 1];
    if (link <= 0 || (supplier?.kind === "own" && supplier.names.length === 0)) return this.ownName(index);
    const name = supplier?.names[index - 1]?.name;
    if (supplier === undefined || name === undefined) return null;
    if (supplier.kind === "program") return `${quoted(supplier.target)}!${name}`;
    return supplier.kind === "file" ? `${quoted(supplier.sheets[0] ?? "")}!${name}` : name;
  }
  made(link: number | null, index: number): Made | null {
    const supplier = link === null ? undefined : this.suppliers[link - 1];
    if (supplier !== undefined && supplier.names.length > 0) {
      const { name = "", made = null } = supplier.names[index - 1] ?? {};
      return made === null ? null : { tokens: made, relative: isRelative(name) };
    }
    const own = this.own()[index - 1];
    if (own === undefined || this.texts.former === null || !isMade(own.name)) return null;
    return { tokens: own.tokens, relative: isRelative(own.name) };
  }
}
