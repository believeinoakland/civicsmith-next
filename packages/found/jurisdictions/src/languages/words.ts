// The words of a view's language: the shared list this package holds for it, with what the view's profiles add. A view
// naming no language, or one its profiles disagree on, has none; nor has one naming a language with no shared list, as
// what a profile adds is never the whole of a language. A reader asked for them answers its own code.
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

/** A word as compared for sameness: its pattern as written, flags and all, and its value. */
export const wordKey = (e: Raw): string =>
  JSON.stringify([e?.pattern?.re ?? null, e?.pattern?.flags ?? "", e?.value ?? null]);

/** The shared list's words of one kind for a language, as compared for sameness; empty where none is held. */
export function heldWordKeys(language: unknown, kind: string): ReadonlySet<string> {
  const shared = typeof language === "string" ? held.get(language) : undefined;
  const words = shared ? (shared.words as Raw)[kind] : undefined;
  return new Set(Array.isArray(words) ? words.map(wordKey) : []);
}

/** The words of the view's language, by kind: the shared list's, then each profile's additions in the view's order,
 *  each word once. */
export function languageWords(view: View): LanguageWordsResult {
  const v = view as Raw;
  const language = isObj(v) && isObj(v.language) && typeof v.language.value === "string" ? v.language.value : null;
  if (!language) return { ok: false, code: "no_language" };
  const shared = held.get(language);
  if (!shared) return { ok: false, code: "language_not_held" };
  const added: Raw = isObj(v.language_words) ? v.language_words : {};
  const words = {} as Record<LanguageWordKind, LanguageWord[]>;
  for (const kind of languageWordKinds) {
    const basis = shared.unmeasured.includes(kind) ? "UNMEASURED" : shared.basis;
    const out: LanguageWord[] = shared.words[kind].map((w) => ({ ...w, basis }));
    const seen = new Set(out.map(wordKey));
    for (const e of Array.isArray(added[kind]) ? added[kind] : []) {
      if (!isObj(e) || !isObj(e.pattern) || typeof e.pattern.re !== "string" || seen.has(wordKey(e))) continue;
      seen.add(wordKey(e));
      out.push({
        pattern: e.pattern as LanguageWord["pattern"],
        ...(e.value === undefined ? {} : { value: e.value }),
        basis: typeof e.basis === "string" ? e.basis : "",
      });
    }
    words[kind] = out;
  }
  return { ok: true, words: { language, words } };
}
