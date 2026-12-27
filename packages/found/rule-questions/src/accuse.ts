// Where a member's own words say that somebody broke a rule: by the language's list of such words, outside quotations.
import type { Jurisdiction } from "@civicsmith/found-civil-time";
import { type LanguageWord, languageWords } from "@civicsmith/found-jurisdictions";

/** What stands between a pair of quotation marks. One that isn't closed in its line is no quotation. */
const QUOTED = /"[^"\n]*"|“[^”\n]*”|„[^“”\n]*[“”]|«[^»\n]*»|(?<![\p{L}\p{N}])‘[^\n]*?’(?![\p{L}\p{N}])/gu;

type Found = { readonly start: number; readonly end: number; readonly words: string };

/** The stretches of a text in which one of the words stands and no quotation holds it whole. */
export function outsideQuotes(text: string, words: readonly LanguageWord[]): readonly Found[] {
  const quoted = [...text.matchAll(QUOTED)].map((m) => [m.index, m.index + m[0].length] as const);
  const out: Found[] = [];
  for (const w of words)
    for (const m of text.matchAll(
      new RegExp(String.raw`(?<![\p{L}\p{N}])(?:${w.pattern.re})(?![\p{L}\p{N}])`, "giu"),
    )) {
      const [start, end] = [m.index, m.index + m[0].length];
      if (!quoted.some(([a, b]) => a <= start && end <= b)) out.push({ start, end, words: m[0] });
    }
  out.sort((a, b) => a.start - b.start || b.end - a.end);
  return out.filter((x, i) => !out.slice(0, i).some((o) => o.start <= x.start && x.end <= o.end));
}

// canon:c02xkd — A member's own words never say that an office or an official broke a rule
export function accusingWords(text: string, place: Jurisdiction): readonly Found[] | null {
  const found = languageWords(place.view);
  const kinds = new Map<string, readonly LanguageWord[]>(found.ok ? Object.entries(found.words.words) : []);
  const words = kinds.get("accusing_words") ?? [];
  return words.length === 0 ? null : outsideQuotes(text, words);
}
