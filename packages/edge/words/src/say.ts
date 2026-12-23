import type { Said, Translated, Word, WordKey, WordValues } from "../contract.ts";
import { wordList } from "./list.ts";

const PLACEHOLDER = /\{(\w+)\}/g;

/** The names of a text's placeholders, each once. */
// canon:pegcmp — Placeholder
export const placeholdersOf = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(PLACEHOLDER)].map(([, name]) => name as string)),
];

export const words = (): readonly Word[] => [...wordList().values()] as readonly Word[];

export const findWord = (key: string): Word | null => (wordList().get(key) as Word | undefined) ?? null;

/** The translation, where there is one that names no placeholder the English lacks: one that does could not be filled,
 *  and a member would read a gap. */
// canon:xydv97 — Each member chooses their language; a missing translation falls back to English word by word, never blank
function inLanguage(key: WordKey, en: string, translated: Translated | null): string {
  const text = translated === null ? null : translated(key);
  if (text === null || text.trim() === "") return en;
  const held = placeholdersOf(en);
  return placeholdersOf(text).every((name) => held.includes(name)) ? text : en;
}

export function say(said: WordKey | Said, translated: Translated | null = null): string {
  const { key, values = {} as WordValues } = typeof said === "string" ? { key: said } : said;
  const word = wordList().get(key);
  if (word === undefined) throw new Error(`no word has the key ${key}`);
  return inLanguage(key, word.en, translated).replace(PLACEHOLDER, (_, name: string) => {
    const value = Object.hasOwn(values, name) ? values[name] : undefined;
    if (value === undefined || value === null) throw new Error(`${key} needs a value for {${name}}`);
    return typeof value === "object" ? say(value, translated) : String(value);
  });
}
