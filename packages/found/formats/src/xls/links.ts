// The sheets, files and names a formula reaches by a number: BIFF8's one table of links for the workbook (MS-XLS
// 2.2.2.1), and BIFF5's list of sheets, which each sheet may have again for itself.

import { quoted, type Scope } from "./formula.ts";
import { u16 } from "./records.ts";
import { roughly, type Texts } from "./strings.ts";

/** Where a link leads: this workbook, functions an add-in gives, another workbook, or another program's data. */
type Supplier = {
  readonly kind: "own" | "add-in" | "file" | "program";
  /** The file as the link names it, or the program and its document. */
  readonly target: string;
  readonly sheets: readonly string[];
  /** The names it gives, in the order the links count them. */
  readonly names: string[];
  /** Whether the file keeps a copy of the other's cells. */
  copied: boolean;
};
type Joint = { readonly supplier: number; readonly first: number; readonly last: number };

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

/** What the links of a workbook, or of one BIFF5 sheet, lead to, gathered from their records. */
export class Links implements Scope {
  readonly texts: Texts;
  private readonly sheetNames: () => readonly string[];
  private readonly own: () => readonly OwnName[];
  private readonly suppliers: Supplier[] = [];
  private readonly joints: Joint[] = [];

  constructor(texts: Texts, sheetNames: () => readonly string[], own: () => readonly OwnName[]) {
    this.texts = texts;
    this.sheetNames = sheetNames;
    this.own = own;
  }

  get empty(): boolean {
    return this.suppliers.length === 0;
  }

  /** The other files and programs the links lead to, and how many of them the workbook keeps a copy of. */
  get outside(): { readonly targets: readonly string[]; readonly copied: number } {
    const outside = this.suppliers.filter((s) => s.kind === "file" || s.kind === "program");
    return { targets: [...new Set(outside.map((s) => s.target))], copied: outside.filter((s) => s.copied).length };
  }

  // ---- the records ----

  /** BIFF8's record of a file and its sheets. */
  supBook(b: Uint8Array): void {
    const count = u16(b, 0);
    const length = u16(b, 2);
    const add = (kind: Supplier["kind"], target = "", sheets: readonly string[] = []): void => {
      this.suppliers.push({ kind, target, sheets, names: [], copied: false });
    };
    if (b.length <= 4 && length === 0x0401) return add("own");
    if (b.length <= 4 && length === 0x3a01) return add("add-in");
    const told = this.texts.body(b, 4, length);
    if (told === null || told.text === null) return add("file");
    if (count === 0) return add("program", told.text.replace("\u0003", "|"));
    const sheets: string[] = [];
    for (let at = told.end; sheets.length < count; ) {
      const sheet = this.texts.long(b, at);
      if (sheet === null) break;
      sheets.push(sheet.text ?? "");
      at = sheet.end;
    }
    add("file", pathShown(told.text), sheets);
  }
  /** BIFF8's list of which sheets of which file each link is; BIFF5's record of one sheet of one file. */
  externSheet(b: Uint8Array): void {
    if (this.texts.biff8) {
      for (let at = 2; at + 6 <= b.length; at += 6)
        this.joints.push({ supplier: u16(b, at), first: signed(u16(b, at + 2)), last: signed(u16(b, at + 4)) });
      return;
    }
    // The count leaves out the mark that begins an encoded name.
    const mark = b[1] ?? 0;
    const length = (b[0] ?? 0) + (mark > 0 && mark < 5 ? 1 : 0);
    const told = this.texts.body(b, 1, Math.min(length, b.length - 1));
    const text = told === null ? "" : roughly(told);
    const kind = mark === 0x3a ? "add-in" : mark === 1 ? "file" : "own";
    const target = kind === "file" ? pathShown(text) : text.replace(/^[\u0002-\u0004]/, "");
    this.suppliers.push({
      kind,
      target: target.replace(/\[([^\]]*)\].*$/, "$1"),
      sheets: [target],
      names: [],
      copied: false,
    });
  }
  /** A name the last file or program gives. */
  externName(b: Uint8Array): void {
    const told = this.texts.short(b, 6);
    this.suppliers.at(-1)?.names.push(told === null ? "" : roughly(told));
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
    return a === undefined || b === undefined ? null : `${quoted(first === last ? a : `${a}:${b}`)}!`;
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
    if (supplier === undefined) return null;
    if (supplier.kind === "own") return this.ownName(index);
    const name = supplier.names[index - 1];
    if (name === undefined || supplier.kind === "add-in") return name ?? null;
    return `${supplier.kind === "program" ? `${quoted(supplier.target)}!` : (this.sheets(link) ?? "")}${name}`;
  }

  sheets5(link: number, first: number, last: number): string | null {
    if (link <= 0) return this.ownSheets(signed(first), signed(last));
    const supplier = this.suppliers[link - 1];
    if (supplier === undefined || supplier.kind === "add-in") return null;
    // One of the workbook's own is named by the record itself; one with no name is the sheet the formula is on.
    const [sheet = ""] = supplier.sheets;
    return sheet === "" ? "" : `${quoted(sheet)}!`;
  }
  linkedName5(link: number, index: number): string | null {
    const supplier = link <= 0 ? undefined : this.suppliers[link - 1];
    if (link <= 0 || (supplier?.kind === "own" && supplier.names.length === 0)) return this.ownName(index);
    const name = supplier?.names[index - 1];
    if (supplier === undefined || name === undefined) return null;
    return supplier.kind === "file" ? `${quoted(supplier.sheets[0] ?? "")}!${name}` : name;
  }
}
