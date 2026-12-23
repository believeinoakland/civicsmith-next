// The rows of a file, whatever text it is: told by how it begins. Pure but for the reading it is given.
import { jsonRows } from "./json.ts";
import { tableRows, xmlRows } from "./markup.ts";
import { plainRows } from "./plain.ts";
import { openText, type ReadPart } from "./source.ts";
import type { Rows } from "./values.ts";

/** How a file that is no text begins, whatever its bytes would read as. */
const NO_TEXT = /^(?:PK[\x03\x05]|%PDF-|\x1f|\x7fELF)/;

/** The rows of a file, or `null` where it is no text or holds none. `key` is the field its rows are told apart by, which
 *  also tells in which form a text is written that could be read in several. */
// canon:v4vvtc — What is followed, and how each is read
export async function readRows(read: ReadPart, window: number, key: string): Promise<Rows | null> {
  const opened = await openText(read, window);
  if (opened === null) return null;
  const { text, head, isWhole } = opened;
  const start = head.trimStart();
  if (start === "" || NO_TEXT.test(start)) return null;
  if (start.startsWith("{") || start.startsWith("[")) {
    const rows = await jsonRows(text, key);
    if (rows !== "broken") return rows;
    // A line may begin with a bracket and be no JSON, as a log's does with its time.
    if (!/^\[[^\]"{[]*\]/.test(start)) return null;
  }
  if (start.startsWith("<"))
    return /^(?:<\?xml[^>]*>\s*|<!--[\s\S]*?-->\s*)*(?:<!doctype\s+html|<html|<table|<body|<head)/i.test(start)
      ? await tableRows(text)
      : await xmlRows(text, key);
  return await plainRows(text, head, isWhole, key);
}
