// How every job lays out what it was handed, and how large that may be. The program gives every document its number, and every
// sentence, title and claim stands on one line behind a number or within a line of the program's own, so that no document can
// make itself look like another, or like a line of the question.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { Document, JobTooLarge, Quote } from "../contract.ts";
import { type Sentence, sentencesOf } from "./sentences.ts";

/** The most that a job takes. The largest that was tried were 28 documents, 8 points, 21 rows, 7 columns, 21 sentences an
 *  edition, 127 counts and 64,000 characters. */
const MOST = {
  documents: 40,
  points: 20,
  rows: 60,
  columns: 20,
  sentences: 120,
  counts: 300,
  text: 120_000,
} as const satisfies { readonly [What in JobTooLarge["what"]]: number };
/** The refusal, where a job was handed more of a thing than it takes. */
export const beyond = (what: JobTooLarge["what"], many: number): JobTooLarge | null =>
  many > MOST[what] ? { ok: false, code: "job_too_large", what, most: MOST[what] } : null;

/** Told after the rules, wherever sentences are numbered and all of a sentence's words are the program's to set. */
const POINTING =
  "Each sentence of a source has a number. To quote one, give its number. The program sets its words beside your answer, so don't copy them.";
export const withPointing = (rules: string): string => `${rules}\n\n${POINTING}`;

/** A document with its number and its sentences. */
export type Paper = {
  readonly number: string;
  readonly document: Document;
  readonly sentences: readonly Sentence[];
};
export type Laid = {
  readonly ok: true;
  /** All that were handed in, in that order, with those that have no words. */
  readonly papers: readonly Paper[];
  /** A sentence as an AI is shown it, by its number, or `null` where there is none of that number. */
  readonly lineOf: (at: string) => string | null;
  /** How many characters of what was handed in are shown, with the sentences' numbers. */
  readonly length: number;
  /** The same sentence in its document's own words, with the caller's id. */
  readonly quoteOf: (at: string) => Quote | null;
};
export const lengthOf = (texts: readonly string[]): number => texts.reduce((all, { length }) => all + length, 0);
/** Numbers the documents and their sentences: `P1`, and `P1.1` for its first, or as `atOf` says. `beside` is every other text
 *  that the AI is shown with them, for the length of it all. Two documents with one id are a fault of the caller's code. */
export function laidOut(
  documents: readonly Document[],
  beside: readonly string[],
  atOf: (paper: number, sentence: number) => string = (paper, sentence) => `P${paper}.${sentence}`,
): Laid | JobTooLarge {
  if (new Set(documents.map(({ id }) => id)).size < documents.length) throw new Error("two documents have one id");
  const handed = [...beside, ...documents.flatMap(({ title, text }) => [title, text])];
  const isTooLarge = beyond("documents", documents.length) ?? beyond("text", lengthOf(handed));
  if (isTooLarge !== null) return isTooLarge;
  const papers = documents.map((document, n) => ({
    ...{ number: `P${n + 1}`, document },
    sentences: sentencesOf(document.text, (number) => atOf(n + 1, number)),
  }));
  const all = papers.flatMap(({ document, sentences }) => sentences.map((one) => ({ ...one, document })));
  // A text of the shortest sentences grows by their numbers.
  const length = lengthOf([...beside, ...all.flatMap(({ at, line }) => [at, line])]);
  const shown = beyond("text", length);
  if (shown !== null) return shown;
  const byNumber = new Map(all.map((one) => [one.at, one] as const));
  return {
    ...{ ok: true, papers, length },
    lineOf: (at) => byNumber.get(at)?.line ?? null,
    quoteOf(at) {
      const one = byNumber.get(at);
      if (one === undefined) return null;
      const { document, from, to } = one;
      return { document: document.id, from, text: document.text.slice(from, to) };
    },
  };
}
/** A paper as an AI is shown it, and under it the lines that the program adds. */
export const shownPaper = ({ number, document, sentences }: Paper, added: readonly string[] = []): string =>
  [`[${number}] ${inLine(document.title)}`, ...sentences.map(({ at, line }) => `${at} ${line}`), ...added].join("\n");
/** What is asked stands before the papers, and again after them. */
export const around = (question: string, blocks: readonly string[]): string =>
  [question, ...blocks, question].join("\n\n");
