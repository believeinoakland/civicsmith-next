// How every job lays out what it was handed, and how large that may be. The program gives every document its number, and every
// sentence, title and claim stands on one line behind a number or within a line of the program's own, so that no document can
// make itself look like another, or like a line of the question.

import { inLine } from "@civicsmith/found-ai-exchange";
import type { Document, JobTooLarge, Quote } from "../contract.ts";
import { type Sentence, sentencesIn, type Unnumbered } from "./sentences.ts";

/** The most that a job takes. `documents` and `text` are those of one message where a matter isn't cut (`parts.ts` has the sizes of
 *  a part, which are the largest that were tried: 28 documents, 8 points, 21 sentences an edition and 64,000 characters). Of a
 *  table 21 rows and 7 columns were tried, and of a rule beside the record 127 counts. */
const MOST = {
  documents: 40,
  rows: 60,
  columns: 20,
  counts: 300,
  text: 120_000,
  parts: 40,
  claim: 32_000,
  rests: 14,
} as const satisfies { readonly [What in JobTooLarge["what"]]: number };
/** The refusal, where a job was handed more of a thing than it takes. */
export const beyond = (what: JobTooLarge["what"], many: number, most: number = MOST[what]): JobTooLarge | null =>
  many > most ? { ok: false, code: "job_too_large", what, most, many } : null;

/** Told after the rules, wherever sentences are numbered and all of a sentence's words are the program's to set. */
const POINTING =
  "Each sentence of a source has a number. To quote one, give its number. The program sets its words beside your answer, so don't copy them.";
export const withPointing = (rules: string): string => `${rules}\n\n${POINTING}`;

/** A document that was read, or a piece of one that has only some of its sentences. They have no numbers yet. */
export type Read = { readonly document: Document; readonly sentences: readonly Unnumbered[] };
/** A document with its number and its sentences. */
export type Paper = {
  readonly number: string;
  readonly document: Document;
  readonly sentences: readonly Sentence[];
};
export type Numbered = {
  /** All that were handed in, in that order, with those that have no words. */
  readonly papers: readonly Paper[];
  /** A sentence as an AI is shown it, by its number, or `null` where there is none of that number. */
  readonly lineOf: (at: string) => string | null;
  /** How many characters are shown: of the sentences with their numbers, and of `beside`. */
  readonly length: number;
  /** The same sentence in its document's own words, with the caller's id. */
  readonly quoteOf: (at: string) => Quote | null;
};
export type Laid = { readonly ok: true } & Numbered;
export const lengthOf = (texts: readonly string[]): number => texts.reduce((all, { length }) => all + length, 0);
/** How many characters are handed in, before anything of them is read. */
export const handedIn = (documents: readonly Document[], beside: readonly string[]): number =>
  lengthOf([...beside, ...documents.flatMap(({ title, text }) => [title, text])]);
/** Reads the documents. Two with one id are a fault of the caller's code. */
export function readOf(documents: readonly Document[]): readonly Read[] {
  if (new Set(documents.map(({ id }) => id)).size < documents.length) throw new Error("two documents have one id");
  return documents.map((document) => ({ document, sentences: sentencesIn(document.text) }));
}
/** Numbers documents and their sentences for one message: `P1`, and `P1.1` for its first, or as `atOf` says. `beside` is every
 *  other text that the AI is shown with them, for the length of it all. Of a piece of a document the numbers begin anew, and
 *  its quotes have their places in the whole of it. */
export function numbered(
  reads: readonly Read[],
  beside: readonly string[],
  atOf: (paper: number, sentence: number) => string = (paper, sentence) => `P${paper}.${sentence}`,
): Numbered {
  const papers = reads.map(({ document, sentences }, n) => ({
    ...{ number: `P${n + 1}`, document },
    sentences: sentences.map((one, place) => ({ ...one, at: atOf(n + 1, place + 1) })),
  }));
  const all = papers.flatMap(({ document, sentences }) => sentences.map((one) => ({ ...one, document })));
  const byNumber = new Map(all.map((one) => [one.at, one] as const));
  return {
    papers,
    length: lengthOf([...beside, ...all.flatMap(({ at, line }) => [at, line])]),
    lineOf: (at) => byNumber.get(at)?.line ?? null,
    quoteOf(at) {
      const one = byNumber.get(at);
      if (one === undefined) return null;
      const { document, from, to } = one;
      return { document: document.id, from, text: document.text.slice(from, to) };
    },
  };
}
/** Lays out a whole matter for one message, or refuses it where it is more than one takes. */
export function laidOut(
  documents: readonly Document[],
  beside: readonly string[],
  atOf?: (paper: number, sentence: number) => string,
): Laid | JobTooLarge {
  const isTooLarge = beyond("documents", documents.length) ?? beyond("text", handedIn(documents, beside));
  if (isTooLarge !== null) return isTooLarge;
  const laid = numbered(readOf(documents), beside, atOf);
  // A text of the shortest sentences grows by their numbers.
  return beyond("text", laid.length) ?? { ok: true, ...laid };
}
/** A paper as an AI is shown it, and under it the lines that the program adds. */
export const shownPaper = ({ number, document, sentences }: Paper, added: readonly string[] = []): string =>
  [`[${number}] ${inLine(document.title)}`, ...sentences.map(({ at, line }) => `${at} ${line}`), ...added].join("\n");
/** What is asked stands before the papers, and again after them. */
export const around = (question: string, blocks: readonly string[]): string =>
  [question, ...blocks, question].join("\n\n");
