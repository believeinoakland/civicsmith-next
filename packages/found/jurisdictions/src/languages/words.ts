// The words of a view's language: the shared list this package holds for it, with what the view's profiles add. A view
// naming no language, or one its profiles disagree on, has none; nor has one naming a language with no shared list, as
// what a profile adds is never the whole of a language. A reader asked for them answers its own code.
import type { LanguageWord, LanguageWordKind, LanguageWordsResult, View } from "../../contract.ts";
import { isObj, type Raw } from "../checks.ts";
import { deepFreeze } from "../held.ts";
import { languageWordKinds, languageWordValues } from "../lists.ts";
import { en } from "./en.ts";

type Words = Readonly<Record<LanguageWordKind, readonly LanguageWord[]>>;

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

/** A shared list's words by kind as every view of its language is given them, each with its basis, and as they are
 *  compared for sameness. They are made once, for a reader asks for a view's words again and again. */
function given(list: typeof en): { readonly words: Words; readonly keys: ReadonlyMap<string, ReadonlySet<string>> } {
  const words = {} as Record<LanguageWordKind, readonly LanguageWord[]>;
  const keys = new Map<string, ReadonlySet<string>>();
  for (const kind of languageWordKinds) {
    const basis = list.unmeasured.includes(kind) ? "UNMEASURED" : list.basis;
    words[kind] = list.words[kind].map((w) => ({ ...w, basis }));
    keys.set(kind, new Set(words[kind].map(wordKey)));
  }
  return { words: deepFreeze(words), keys };
}
const held: ReadonlyMap<string, ReturnType<typeof given>> = new Map([[en.language, given(en)]]);

/** The shared list's words of one kind for a language, as compared for sameness; empty where none is held. */
export function heldWordKeys(language: unknown, kind: string): ReadonlySet<string> {
  return (typeof language === "string" ? held.get(language)?.keys.get(kind) : undefined) ?? new Set();
}

/** The words a profile adds to one kind of a shared list, each once, and none that the list holds. */
function addedTo(shared: ReadonlySet<string> | undefined, entries: readonly unknown[]): readonly LanguageWord[] {
  const added = new Map<string, LanguageWord>();
  for (const e of entries) {
    if (!isObj(e) || !isObj(e.pattern) || typeof e.pattern.re !== "string") continue;
    const key = wordKey(e);
    if (shared?.has(key) || added.has(key)) continue;
    added.set(key, {
      pattern: e.pattern as LanguageWord["pattern"],
      ...(e.value === undefined ? {} : { value: e.value }),
      basis: typeof e.basis === "string" ? e.basis : "",
    });
  }
  return [...added.values()];
}

/** The words of the view's language, by kind: the shared list's, then each profile's additions in the view's order,
 *  each word once. */
export function languageWords(view: View): LanguageWordsResult {
  const v = view as Raw;
  const language = isObj(v) && isObj(v.language) && typeof v.language.value === "string" ? v.language.value : null;
  if (!language) return { ok: false, code: "no_language" };
  const shared = held.get(language);
  if (!shared) return { ok: false, code: "language_not_held" };
  const words: Record<LanguageWordKind, readonly LanguageWord[]> = { ...shared.words };
  for (const [kind, entries] of Object.entries(isObj(v.language_words) ? v.language_words : {})) {
    if (!Array.isArray(entries) || !Object.hasOwn(shared.words, kind)) continue;
    const of = kind as LanguageWordKind;
    words[of] = [...shared.words[of], ...addedTo(shared.keys.get(kind), entries)];
  }
  return { ok: true, words: { language, words } };
}
