// What a job's check finds, and what is told of an answer once the exchange is over.

import { type Finding, inLine, type JsonValue } from "@civicsmith/found-ai-exchange";
import type { AiWords, Fault, Quote, ResultFault } from "../contract.ts";

/** What a check gathers, by the elements' ids. */
export class Findings extends Map<string, readonly Finding[]> {
  put(id: string, finding: Finding): void {
    this.set(id, [...(this.get(id) ?? []), finding]);
  }
  /** Two answers that don't agree: each is told of the other. `isFirm`: by the form itself, so that no sentence can show it
   *  otherwise. `parts`: which parts of each it touches, where that isn't all of it. */
  between(
    [one, other]: readonly [string, string],
    at: readonly string[],
    { isFirm, parts = {} }: { readonly isFirm: boolean; readonly parts?: { readonly [id: string]: readonly string[] } },
  ): void {
    const pairs = [
      [one, other],
      [other, one],
    ] as const;
    for (const [id, against] of pairs)
      this.put(id, {
        ...{ code: "contradicts_itself", other: against, at },
        ...(parts[id] === undefined ? {} : { parts: parts[id] }),
        ...(isFirm ? { isFirm: true } : {}),
      });
  }
}

/** A field of an answer. An answer without it, or of another form, has nothing there. */
const fieldOf = (value: JsonValue, name: string): JsonValue =>
  typeof value === "object" && value !== null && !Array.isArray(value) && Object.hasOwn(value, name)
    ? ((value as { readonly [name: string]: JsonValue })[name] ?? null)
    : null;
export const textIn = (value: JsonValue, name: string): string | null => {
  const field = fieldOf(value, name);
  return typeof field === "string" ? field : null;
};
export const listIn = (value: JsonValue, name: string): readonly string[] => {
  const field = fieldOf(value, name);
  return Array.isArray(field) ? field.filter((one) => typeof one === "string") : [];
};

/** Words that an AI wrote itself, or `null` where there are none. */
export const aiWords = (words: string | null): AiWords | null =>
  words === null || inLine(words) === "" ? null : { byAi: words };

/** What a result itself says of an answer. `other`: the caller's id of what it doesn't go with, or the name of a part. */
export const faultOf = (code: ResultFault, other: string | null = null): Fault => ({
  ...{ code, ways: null, other, quotes: [] },
});
/** A number or letter by which an AI is told a sentence, a count or a column. */
const isMark = (way: string): boolean => /^[A-Z]\d*(?:\.\d+)?$/.test(way);
/** What is said of an answer, in the caller's own ids. The AI's words at fault aren't told: a figure that no source has isn't
 *  shown to a member. `idOf` gives the caller's id of an element, or the name of a part. */
export const faultsOf = (
  findings: readonly Omit<Finding, "says">[],
  quoteOf: (at: string) => Quote | null,
  idOf: (element: string) => string,
): readonly Fault[] =>
  findings.flatMap(({ code, ways, other, at = [] }) => {
    if (code === "says_it_directly" || code === "read_as_meant" || code === "no_check") return [];
    // The program's own numbers say nothing to a member, who sees the sentences themselves.
    const marks = ways?.some(isMark) ? ways : [];
    return [
      {
        ...{ code, ways: marks.length > 0 ? null : (ways ?? null), other: other === undefined ? null : idOf(other) },
        quotes: [...new Set([...at, ...marks])].flatMap((one) => quoteOf(one) ?? []),
      },
    ];
  });
