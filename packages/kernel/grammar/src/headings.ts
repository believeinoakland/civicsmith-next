// Literal level-two headings and the one section slicer. A heading is a whole line: text that merely contains one,
// or a line that differs from it by a character, is not it.
import type { Heading, HeadingMalformed, Outcome } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

const HEADING = /^## \S(?:[^\r\n]*\S)?$/;
const LEVEL_TWO = "## ";

type Line = { readonly text: string; readonly start: number; readonly end: number };

// Each line of a body with where it starts and where its text ends, its line ending (`\n` or `\r\n`) left out.
function linesOf(body: string): Line[] {
  const lines: Line[] = [];
  let start = 0;
  while (start <= body.length) {
    const newline = body.indexOf("\n", start);
    const stop = newline < 0 ? body.length : newline;
    const end = stop > start && body[stop - 1] === "\r" && newline >= 0 ? stop - 1 : stop;
    lines.push({ text: body.slice(start, end), start, end });
    if (newline < 0) break;
    start = newline + 1;
  }
  return lines;
}

export function parseHeading(value: unknown): Outcome<Heading, HeadingMalformed> {
  return typeof value === "string" && HEADING.test(value) ? accept(value as Heading) : refuse("heading_malformed");
}

// canon:mcxve1 — Prose section headings are literal constants per type
export function headingsIn(body: string): readonly string[] {
  return linesOf(body)
    .filter((line) => line.text.startsWith(LEVEL_TWO))
    .map((line) => line.text);
}

// canon:mcxve1 — Prose section headings are literal constants per type
export function sectionOf(body: string, heading: Heading): string | null {
  const lines = linesOf(body);
  const at = lines.findIndex((line) => line.text === heading);
  if (at < 0) return null;
  const next = lines.findIndex((line, i) => i > at && line.text.startsWith(LEVEL_TWO));
  const first = lines[at] as Line;
  // The section ends where the line before the next heading ends, its line ending left out.
  const end = next < 0 ? body.length : (lines[next - 1] as Line).end;
  return body.slice(first.start, end);
}
