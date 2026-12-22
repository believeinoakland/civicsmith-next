// The words of a view's language: the shared list this package holds for it, with what the view's profiles add. A view
// naming no language, or one its profiles disagree on, has none; a reader asked for them answers its own code.
import type { LanguageWord, LanguageWordKind, LanguageWordsResult, View } from "../../contract.ts";
import { isObj, type Raw } from "../checks.ts";
import { deepFreeze } from "../held.ts";
import { languageWordKinds, languageWordValues } from "../lists.ts";
import { en } from "./en.ts";

const held: ReadonlyMap<string, typeof en> = new Map([[en.language, deepFreeze(en)]]);

/** Whether a value is one a word of that kind may carry; a kind with no values carries none. */
export function wordValueOk(kind: string, value: unknown): boolean {
  const spec = (languageWordValues as Raw)[kind];
  if (!spec) return value === undefined;
  if (Array.isArray(spec)) return spec.includes(value);
  return Number.isInteger(value) && (value as number) >= spec.from && (value as number) <= spec.to;
}

/** The words of the view's language, by kind: the shared list's, then each profile's additions in the view's order. */
export function languageWords(view: View): LanguageWordsResult {
  const v = view as Raw;
  const language = isObj(v) && isObj(v.language) && typeof v.language.value === "string" ? v.language.value : null;
  if (!language) return { ok: false, code: "no_language" };
  const shared = held.get(language);
  const added: Raw = isObj(v.language_words) ? v.language_words : {};
  const words = {} as Record<LanguageWordKind, LanguageWord[]>;
  for (const kind of languageWordKinds) {
    const own: LanguageWord[] = Array.isArray(added[kind])
      ? added[kind]
          .filter((e: Raw) => isObj(e) && isObj(e.pattern) && typeof e.pattern.re === "string")
          .map((e: Raw) => (e.value === undefined ? { pattern: e.pattern } : { pattern: e.pattern, value: e.value }))
      : [];
    words[kind] = [...(shared ? shared.words[kind] : []), ...own];
  }
  return { ok: true, words: { language, held: !!shared, words } };
}
