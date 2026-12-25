// What stands in a title or a link's words: whole words, and the entities that the registry has under names there.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Entities, entitiesNamed } from "@civicsmith/substrate-entities";
import { wordsFor } from "./measured.ts";

/** From where to where something stands in a text. */
export type Span = readonly [from: number, to: number];

// A dash joins too, or "2026" would stand in "2026-27", and "final" in "semi-final".
const JOINS = "[\\p{L}\\p{M}\\p{N}\\p{Pd}]";
/** Where words stand in a title as whole words; both as `wordsFor` writes them. */
export function spansOf(title: string, words: string): readonly Span[] {
  const exactly = words.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
  const found = title.matchAll(new RegExp(`(?<!${JOINS})${exactly}(?!${JOINS})`, "gu"));
  return [...found].map(({ index }) => [index, index + words.length]);
}
/** Those that stand in no longer one. */
export const uncovered = <T extends { readonly at: Span }>(all: readonly T[]): readonly T[] =>
  all.filter(({ at: [from, to] }) => !all.some(({ at }) => at[0] <= from && to <= at[1] && at[1] - at[0] > to - from));

/** The registry is asked of 1,000 texts at once: every run of up to 12 words, of a title of up to 88. */
const NAME_WORDS = 12;
const TITLE_WORDS = 88;
/** The entities that a title names, each with where. Words that are part of a longer name of another entity's, or that
 *  two go by, name nobody. */
export function entitiesIn(entities: Entities, ctx: CallContext, title: string): ReadonlyMap<string, readonly Span[]> {
  const words = title.split(" ");
  if (words.length > TITLE_WORDS) return new Map();
  const runs = words.flatMap((_, from) =>
    words.slice(from, from + NAME_WORDS).map((_, more) => words.slice(from, from + more + 1).join(" ")),
  );
  const named = entitiesNamed(entities, ctx, [...new Set(runs)]).map(({ id, label, aliases }) => ({
    id,
    spans: [...new Set([label, ...aliases].map(wordsFor))].flatMap((name) => spansOf(title, name)),
  }));
  const isOwn = (id: string, [from, to]: Span): boolean =>
    !named.some((other) => other.id !== id && other.spans.some((span) => span[0] <= from && to <= span[1]));
  return new Map(named.map(({ id, spans }) => [id, spans.filter((span) => isOwn(id, span))]));
}

/** Whether two spans have a character in common. */
export const meets = (a: Span, b: Span): boolean => a[0] < b[1] && b[0] < a[1];

/** What a title may say beside the data it names without telling of any other: small words, and words for a document.
 *  Each other word may tell a part, a share, another period, another body, or the contrary, so none of them is passed by. */
const BESIDE = "the|of|in|(?:election )?results?|report|statement|summary|figures|document|pdf|download";
const LEFT = new RegExp(`(?<!${JOINS})(?:${BESIDE})(?!${JOINS})|[\\s.,:;|/()[\\]\\p{Pd}]+`, "gu");
/** Whether a title says nothing but what stands at some spans of it, and words that tell of no data. */
export function isWhole(title: string, spans: readonly Span[]): boolean {
  const left = title.split("");
  for (const [from, to] of spans) left.fill(" ", from, to);
  return left.join("").replace(LEFT, "") === "";
}
/** Where a period stands, with the "for" or "on" that leads to it: before anything else those tell for whom. */
export const led = (title: string, [from, to]: Span): Span => {
  const lead = /(?<![^\s.,:;(])(?:for|on) $/u.exec(title.slice(0, from));
  return [from - (lead?.[0].length ?? 0), to];
};
