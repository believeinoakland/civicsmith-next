// How papers are laid out by their pages, for a question that an AI answers by the numbers of their lines. Each paper begins with
// a line of the program's own that has its number, title, day and pages; each of its sentences stands on one line behind a number;
// and a line without a number, which no paper can write, says which pages between two aren't shown. Sentences are cut within each
// page alone, so that each stands at one address.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { PaperSentence, RecordPaper } from "../contract.ts";
import { lengthOf } from "./laid.ts";
import { listed } from "./names.ts";
import { sentencesIn } from "./sentences.ts";

/** A sentence as an AI is shown it, and where it stands. */
export type Line = PaperSentence & { readonly at: string; readonly line: string };
export type LaidPages = {
  /** Each paper as it is shown. */
  readonly blocks: readonly string[];
  readonly lines: ReadonlyMap<string, Line>;
  /** The numbers of the papers themselves, which no sentence has. */
  readonly papers: ReadonlySet<string>;
  readonly length: number;
};

const pagesIn = (numbers: readonly number[]): string =>
  `${numbers.length === 1 ? "page" : "pages"} ${listed("", numbers)}`;
/** What stands between two pages that are shown, where the numbers of both tell that there are others. */
function gapOf(before: number | null | undefined, page: number | null): readonly string[] {
  if (typeof before !== "number" || page === null || page - before < 2) return [];
  const [from, to] = [before + 1, page - 1];
  return [
    from === to ? `(page ${from} isn't shown)` : `(pages ${from} ${to - from === 1 ? "and" : "to"} ${to} aren't shown)`,
  ];
}

/** Lays out the sentences that were named before, each under its paper's title, and then the papers' pages. A paper or page without
 *  words isn't shown. */
export function laidPages(before: readonly PaperSentence[], papers: readonly RecordPaper[]): LaidPages {
  const blocks: string[] = [];
  const lines = new Map<string, Line>();
  const numbers = new Set<string>();
  const begin = ({ title, day, isMeetingDay = false }: RecordPaper, pages: readonly string[]): string => {
    const number = `P${numbers.size + 1}`;
    numbers.add(number);
    const beside = [day === null ? "" : `${isMeetingDay ? "meeting of " : ""}${inLine(day)}`, ...pages]
      .filter((one) => one !== "")
      .join("; ");
    blocks.push(`[${number}] ${inLine(title)}${beside === "" ? "" : ` (${beside})`}`);
    return number;
  };
  const put = (shown: readonly string[]): void => {
    blocks.push([blocks.pop(), ...shown].join("\n"));
  };
  const numbered = (number: string, all: readonly (PaperSentence & { readonly line: string })[], from: number) =>
    all.map((one, n) => {
      const at = `${number}.${from + n}`;
      lines.set(at, { ...one, at });
      return `${at} ${one.line}`;
    });

  for (const paper of papers) {
    const own = before.filter((one) => one.paper === paper.id);
    if (own.length > 0)
      put(
        numbered(
          begin(paper, []),
          own.map(({ address, text }) => ({ paper: paper.id, address, text, line: inLine(text) })),
          1,
        ),
      );
  }
  for (const paper of papers) {
    const shown = paper.pages.flatMap(({ address, page, text }) => {
      const sentences = sentencesIn(text).map(({ from, to, line }) => ({
        ...{ paper: paper.id, address, text: text.slice(from, to), line },
      }));
      return sentences.length === 0 ? [] : [{ page, sentences }];
    });
    if (shown.length === 0) continue;
    const pages = shown.flatMap(({ page }) => page ?? []);
    const number = begin(paper, pages.length === shown.length ? [pagesIn(pages)] : []);
    let many = 1;
    shown.forEach(({ page, sentences }, n) => {
      put([...gapOf(shown[n - 1]?.page, page), ...numbered(number, sentences, many)]);
      many += sentences.length;
    });
  }
  return { blocks, lines, papers: numbers, length: lengthOf(blocks) };
}
