// The words of a chart embedded in an OpenDocument file, which is a small document of its own: its titles, and the table
// of its figures.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { cellOf, repeats, valueOf } from "../ods.ts";
import { inLine } from "../office/graphics.ts";
import { Gathered, hasPart } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { isVisible, symbolsIn, symbolsUnread, unread, unreadOf } from "../units.ts";
import { encrypted, type Manifest, walkSidePart } from "./package.ts";
import type { TreeReader } from "./tree.ts";
import { Paragraph } from "./walk.ts";

const CELLS: ReadonlySet<string> = new Set(["table:table-cell", "table:covered-table-cell"]);

class ChartWords implements TreeReader {
  found = false;
  readonly lines: string[] = [];
  private readonly gathered: Gathered;
  // The row in hand, how many times it stands, and the empty cells since its last that says something.
  private row: string[] | null = null;
  private times = 1;
  private blanks = 0;
  // The cell in hand: its paragraphs, the value it states, and how many times it stands.
  private cell: { readonly lines: string[]; readonly value: string; readonly times: number } | null = null;
  private paragraph: Paragraph | null = null;
  constructor(gathered: Gathered) {
    this.gathered = gathered;
  }
  // canon:cf3tg4 — An empty cell keeps its column, and each row keeps the row number its sheet gave it
  open(name: string, attrs: Attributes): void {
    if (name === "office:chart") this.found = true;
    if (!this.found) return;
    if (name === "table:table-row") {
      this.row = [];
      this.blanks = 0;
      this.times = repeats(attrs.get("number-rows-repeated"));
    } else if (CELLS.has(name)) {
      this.gathered.object();
      const type = attrs.get("value-type");
      const stated = { column: 0, type, error: false, value: valueOf(attrs.all(), type), formula: null };
      const times = repeats(attrs.get("number-columns-repeated"));
      this.cell = { lines: [], value: cellOf(stated, "").text ?? "", times };
    } else if (name === "text:p") {
      this.gathered.object();
      this.paragraph = new Paragraph();
    } else if (name === "text:s" || name === "text:tab" || name === "text:line-break") this.paragraph?.exact(" ");
  }
  close(name: string): void {
    if (name === "text:p") {
      const text = this.paragraph?.text ?? "";
      if (this.cell !== null) this.cell.lines.push(text);
      else this.says(text);
      this.paragraph = null;
    } else if (CELLS.has(name)) {
      if (this.cell !== null) this.stands(this.cell);
      this.cell = null;
    } else if (name === "table:table-row") {
      this.says((this.row ?? []).join("\t").trimEnd(), this.times);
      this.row = null;
    }
  }
  text(text: string): void {
    if (this.paragraph !== null) this.gathered.text(this.paragraph.add(text).length);
  }
  /** A cell takes as many columns as it stands for, the empty ones counted once one after them says something. */
  private stands({ lines, value, times }: NonNullable<ChartWords["cell"]>): void {
    const said = lines.join(" ");
    const text = inLine(isVisible(said) ? said : value);
    if (this.row === null) return;
    if (text === "") {
      this.blanks += times;
      return;
    }
    this.gathered.text(this.blanks + times * (text.length + 1));
    if (this.gathered.refusal !== null) return;
    for (; this.blanks > 0; this.blanks--) this.row.push("");
    for (let k = 0; k < times; k++) this.row.push(text);
  }
  private says(line: string, times = 1): void {
    if (!isVisible(line)) return;
    if (times > 1) this.gathered.text(times * (line.length + 1));
    if (this.gathered.refusal !== null) return;
    for (let k = 0; k < times; k++) this.lines.push(line);
  }
}

/** The words of an embedded object that is a chart, a line each; null for one that is none, or could not be read or
 * holds more than may be kept, which is stated among `into`. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
async function readChart(
  file: OfficeFile,
  part: string,
  into: Unread[],
): Promise<{ readonly ok: true; readonly text: string | null } | DocumentRefusal> {
  const over = () => {
    into.push(unread("part-unreadable", true, { part, detail: "over-limit" }));
    return { ok: true, text: null } as const;
  };
  const declared = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (declared > readBounds.office.text_bytes.standard) return over();
  const gathered = new Gathered();
  const words = new ChartWords(gathered);
  const notes: Unread[] = [];
  const read = await walkSidePart(file, part, words, gathered, notes);
  if (gathered.refusal !== null) return over();
  if (typeof read !== "boolean") return read;
  // Another document kept in this one is not opened, whatever state it is in.
  if (!words.found) {
    into.push(...(read ? [unread("part-not-opened", true, { part })] : notes));
    return { ok: true, text: null };
  }
  into.push(...notes);
  if (!read) return { ok: true, text: null };
  const text = words.lines.join("\n");
  into.push(...symbolsUnread(part, symbolsIn(text)));
  return { ok: true, text };
}

/** An embedded object of the package, by its name and the part that holds its text: its words where it is a chart, else
 * null, with why among `into`. */
// canon:66ax1y — What an OpenDocument reader does not open, stated
export async function readObject(
  file: OfficeFile,
  manifest: Manifest,
  name: string,
  part: string,
  into: Unread[],
): ReturnType<typeof readChart> {
  const locked = encrypted(manifest, part);
  if (locked === null && hasPart(file, part) && part !== name) return readChart(file, part, into);
  if (locked !== null) into.push(unreadOf(locked, part));
  else if (!hasPart(file, part)) into.push(unread("part-unreadable", true, { part, detail: "part-absent" }));
  // An object kept as one member is another program's own.
  else into.push(unread("part-not-opened", true, { part }));
  return { ok: true, text: null };
}
