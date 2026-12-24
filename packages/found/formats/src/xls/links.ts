// The sheets, files and names a formula reaches by a number: BIFF8's one table of links for the workbook (MS-XLS
// 2.2.2.1), and BIFF5's list of sheets, which each sheet may have again for itself.

import { roomOf, type Taken } from "../rows/held.ts";
import { quoted, type Scope } from "./formula.ts";
import { KEPT, u16 } from "./records.ts";
import { roughly, type Texts } from "./strings.ts";

/** Where a link leads: this workbook, functions an add-in gives, another workbook, another program's data, or nowhere,
 * as one no formula uses or one that cannot be read. */
type Supplier = {
  readonly kind: "own" | "add-in" | "file" | "program" | "none";
  /** The file as the link names it, or the program and its document. */
  readonly target: string;
  /** Its sheets; of this workbook, the one BIFF5 names, or "" for the sheet a formula stands on. */
  readonly sheets: readonly string[];
  /** The names it gives, in the order the links count them, each with BIFF5's number of the link to the sheet it is of,
   * or 0. */
  readonly names: { readonly name: string; readonly of: number }[];
  /** Whether the file keeps a copy of the other's cells. */
  copied: boolean;
};
/** Whether a link leads to the sheet its formula stands on, which a program shows as nothing before the `!`. */
const isHere = ({ kind, sheets }: Supplier): boolean => kind === "own" && sheets[0] === "";
type Joint = { readonly supplier: number; readonly first: number; readonly last: number };

/** The room a link of one sheet takes, which is three numbers. */
const JOINT = 48;

// The names a program gives a meaning of its own, each written as one character (MS-XLS 2.5.114).
const BUILTIN_NAMES = [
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
/** Such a name by its character, under the prefix SpreadsheetML gives them; a character that is none's as it stands. */
export function builtinName(written: string): string {
  const name = BUILTIN_NAMES[written.charCodeAt(0)];
  return name === undefined ? written : `_xlnm.${name}`;
}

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

/** What a link to a sheet of another file is written as before the `!`. */
const inFile = (path: string, sheet: string): string => {
  const [folder, file] = parted(path);
  return quoted(`${folder}[${file}]${sheet}`);
};

/** A name the workbook defines: its text, and the number of the sheet it is of, from one, or 0. */
export type OwnName = { readonly name: string; readonly sheet: number };

/** What links lead to outside the workbook: the other files and programs, and how many of them it keeps a copy of. `lost`
 * is how many links could not be read, and `rough` how many hold a character that could not be. */
export type Outside = {
  readonly targets: readonly string[];
  readonly copied: number;
  readonly lost: number;
  readonly rough: number;
};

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
    if (told.text === "\0") return this.add("own", "", [""]);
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
    // The count leaves out the mark that begins the name of one of the workbook's own sheets. Of another mark some
    // programs leave it out too, which the record's length tells.
    const [count = 0, mark = 0] = b;
    const length = count + (mark === 3 || (mark > 0 && mark < 5 && b.length > count + 1) ? 1 : 0);
    const told = this.texts.body(b, 1, length);
    if (told === null || (mark === 1 && length < 2)) {
      this.lost++;
      return this.add("none");
    }
    if (told.text === null) this.rough++;
    const text = roughly(told);
    // A mark says that the name is in code, or that it is of this workbook: every other is a file's as it stands, or a
    // program's with its document.
    // The sheet a formula stands on has no name, and the workbook as a whole no sheet.
    if (text === "" || (mark !== 1 && mark < 5)) return this.add("own", "", mark === 4 ? [] : [text.slice(1)]);
    if (text === ":") return this.add("add-in");
    if (mark !== 1 && text.includes("\u0003")) return this.add("program", text.replace("\u0003", "|"));
    const target = pathShown(text);
    this.add("file", target.replace(/\[([^\]]*)\].*$/, "$1"), [target]);
  }
  /** A name the last file or program gives. */
  externName(b: Uint8Array): void {
    const last = this.suppliers.at(-1);
    const told = this.texts.short(b, 6);
    const text = told === null ? "" : roughly(told);
    if (told?.text === null) this.rough++;
    const ofFile = last?.kind === "file";
    const name = ofFile && (u16(b, 0) & 1) !== 0 ? builtinName(text) : text;
    this.taken.hold(roomOf(name) + 32);
    last?.names.push({ name, of: ofFile && !this.texts.biff8 ? u16(b, 2) : 0 });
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
  /** A name by a link to the sheet a formula stands on: one the link gives, else one of the workbook's. */
  private nameHere(supplier: Supplier, index: number): string | null {
    const name = supplier.names[index - 1]?.name ?? this.name(index);
    return name === null ? null : `!${name}`;
  }
  private ownSheets(first: number, last: number): string | null {
    // A sheet that was deleted leaves its number at -1.
    if (first === -1) return "#REF!";
    const names = this.sheetNames();
    const [a, b] = [names[first], names[last]];
    return a === undefined || b === undefined ? null : `${first === last ? quoted(a) : spanned(a, b)}!`;
  }

  sheets(link: number): string | null {
    const joint = this.joints[link];
    const supplier = joint === undefined ? undefined : this.suppliers[joint.supplier];
    if (joint === undefined || supplier === undefined) return null;
    const { first, last } = joint;
    if (supplier.kind === "own") return isHere(supplier) ? "!" : this.ownSheets(first, last);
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
    if (isHere(supplier)) return this.nameHere(supplier, index);
    if (supplier.kind === "own") return this.ownName(index);
    const name = supplier.names[index - 1]?.name;
    if (name === undefined || supplier.kind === "add-in") return name ?? null;
    return `${supplier.kind === "program" ? `${quoted(supplier.target)}!` : (this.sheets(link) ?? "")}${name}`;
  }

  sheets5(link: number, first: number, last: number): string | null {
    if (link <= 0) return this.ownSheets(signed(first), signed(last));
    const supplier = this.suppliers[link - 1];
    if (supplier === undefined || (supplier.kind !== "own" && supplier.kind !== "file")) return null;
    if (isHere(supplier)) return "!";
    const [sheet] = supplier.sheets;
    return sheet === undefined ? null : `${quoted(sheet)}!`;
  }
  linkedName5(link: number, index: number): string | null {
    const supplier = link <= 0 ? undefined : this.suppliers[link - 1];
    if (supplier !== undefined && isHere(supplier)) return this.nameHere(supplier, index);
    if (link <= 0 || (supplier?.kind === "own" && supplier.names.length === 0)) return this.ownName(index);
    const named = supplier?.names[index - 1];
    if (supplier === undefined || named === undefined) return null;
    const { name, of } = named;
    if (supplier.kind === "program") return `${quoted(supplier.target)}!${name}`;
    if (supplier.kind !== "file") return name;
    // A name that one sheet of the file has for itself is of the sheet another link leads to.
    const [sheet] = (of === 0 ? supplier : this.suppliers[of - 1])?.sheets ?? [];
    return sheet === undefined ? null : `${quoted(sheet)}!${name}`;
  }
}
