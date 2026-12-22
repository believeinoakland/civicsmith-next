// The words of a chart embedded in an OpenDocument file, which is a small document of its own: its titles, and the table
// of its figures.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { Gathered } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import { isVisible, unread } from "../units.ts";
import { walkSidePart } from "./package.ts";
import type { TreeReader } from "./tree.ts";
import { Paragraph } from "./walk.ts";

class ChartWords implements TreeReader {
  found = false;
  readonly lines: string[] = [];
  private readonly gathered: Gathered;
  private row: string[] | null = null;
  private cell: string[] | null = null;
  private paragraph: Paragraph | null = null;
  constructor(gathered: Gathered) {
    this.gathered = gathered;
  }
  open(name: string): void {
    if (name === "office:chart") this.found = true;
    if (!this.found) return;
    if (name === "table:table-row") this.row = [];
    else if (name === "table:table-cell") {
      this.gathered.object();
      this.cell = [];
    } else if (name === "text:p") {
      this.gathered.object();
      this.paragraph = new Paragraph();
    } else if (name === "text:s" || name === "text:tab" || name === "text:line-break") this.paragraph?.exact(" ");
  }
  close(name: string): void {
    if (name === "text:p") {
      const text = this.paragraph?.text ?? "";
      if (this.cell !== null) this.cell.push(text);
      else this.says(text);
      this.paragraph = null;
    } else if (name === "table:table-cell") {
      this.row?.push((this.cell ?? []).join(" "));
      this.cell = null;
    } else if (name === "table:table-row") {
      this.says((this.row ?? []).join("\t").trimEnd());
      this.row = null;
    }
  }
  text(text: string): void {
    if (this.paragraph !== null) this.gathered.text(this.paragraph.add(text).length);
  }
  private says(line: string): void {
    if (isVisible(line)) this.lines.push(line);
  }
}

/** The words of an embedded object that is a chart, a line each; null for one that is none, or could not be read or
 * holds more than may be kept, which is stated among `into`. */
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export async function readChart(
  file: OfficeFile,
  part: string,
  into: Unread[],
): Promise<{ readonly ok: true; readonly text: string | null } | DocumentRefusal> {
  const over = () => {
    into.push(unread("part-unreadable", { part, detail: "over-limit" }));
    return { ok: true, text: null } as const;
  };
  const declared = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (declared > readBounds.office.streamed_text_bytes.standard) return over();
  const gathered = new Gathered();
  const words = new ChartWords(gathered);
  const notes: Unread[] = [];
  const read = await walkSidePart(file, part, words, gathered, notes);
  if (gathered.refusal !== null) return over();
  if (typeof read !== "boolean") return read;
  // Another document kept in this one is not opened, whatever state it is in.
  if (!words.found) {
    into.push(...(read ? [unread("part-not-opened", { part })] : notes));
    return { ok: true, text: null };
  }
  into.push(...notes);
  return { ok: true, text: read ? words.lines.join("\n") : null };
}
