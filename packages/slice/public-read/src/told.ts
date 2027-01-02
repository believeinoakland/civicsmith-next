// The words of an edition's page, cut into parts that are read a few at a time: what the page says above its facts, by the
// headings it stands under.
import type { CaseWords } from "../contract.ts";

/** The most characters of one part, and of the parts of one answer. */
const PART = 3_000;
const ANSWER = 12_000;

/** A line longer than a part, cut where a sentence of it ends, else between words. */
function piecesOf(line: string): readonly string[] {
  const pieces: string[] = [];
  let rest = line;
  while (rest.length > PART) {
    // No half of a pair of code units is left at its end.
    const most = rest.slice(0, PART).replace(/\p{Cs}$/u, "");
    // "Mr. Smith" ends none.
    const ended = [...most.matchAll(/\p{Ll}{3}[.?!]["')\]]* (?=\p{Lu})/gu)].at(-1);
    const to = ended === undefined ? most.lastIndexOf(" ") + 1 : ended.index + ended[0].length;
    pieces.push(most.slice(0, to || most.length));
    rest = rest.slice(pieces.at(-1)?.length);
  }
  return [...pieces, rest];
}

/** Where a part that is full ends: before the last thing of the page that begins at the margin, so that what stands beneath
 *  an item or a heading stays with it; or after all of it, where that is one thing. */
function endOf(lines: readonly string[]): number {
  const last = lines.findLastIndex(
    (line, at) => at > 0 && /^[^\s|>]/.test(line) && lines[at - 2]?.startsWith("### ") !== true,
  );
  return last === -1 ? lines.length : last;
}

/** Takes an edition's signed text, and returns what its page says above its facts, in order: what stands under its title
 *  first, and then each section under its heading, in as many parts as it takes. */
export function partsOf(text: string): readonly CaseWords[] {
  const parts: CaseWords[] = [];
  let heading = "";
  let held: readonly string[] = [];
  const close = (to: number): void => {
    const words = held
      .slice(0, to)
      .join("\n")
      .replace(/^\n+|\n+$/g, "");
    if (words !== "") parts.push({ heading, words });
    held = held.slice(to);
  };
  // The first line names the format, and the last one holds the facts. Only the format itself begins a line so: a text of
  // the case's own never does (`slice/case-document`).
  for (const line of text
    .slice(0, text.lastIndexOf("\n", text.length - 2))
    .split("\n")
    .slice(1)) {
    if (/^##? /.test(line)) {
      close(held.length);
      heading = line.slice(line.indexOf(" ") + 1);
      continue;
    }
    for (const piece of piecesOf(line)) {
      while (held.length > 0 && held.join("\n").length + 1 + piece.length > PART) close(endOf(held));
      held = [...held, piece];
    }
  }
  close(held.length);
  return parts;
}

/** The parts of one answer from a place on, one at least, and the place of the next, `null` after the last. */
export function partsFrom(
  parts: readonly CaseWords[],
  from: number,
): { readonly parts: readonly CaseWords[]; readonly next: number | null } {
  let left = ANSWER;
  let to = from;
  for (const { words } of parts.slice(from)) {
    left -= words.length;
    if (left < 0 && to > from) break;
    to += 1;
  }
  return { parts: parts.slice(from, to), next: to < parts.length ? to : null };
}
