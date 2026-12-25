import type { Said, Translated, Word, WordKey, WordValues } from "../contract.ts";
import { wordOf } from "./keys.ts";
import { listed } from "./list.ts";

const PLACEHOLDER = /\{(\w+)\}/g;

/** The names of a text's placeholders, each once. */
// canon:pegcmp — Placeholder
export const placeholdersOf = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(PLACEHOLDER)].map(([, name]) => name as string)),
];

export const words = (): readonly Word[] => listed() as readonly Word[];

export const findWord = (key: string): Word | null => wordOf(key) as Word | null;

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
  const word = findWord(key);
  if (word === null) throw new Error(`no word has the key ${key}`);
  return inLanguage(word.key, word.en, translated).replace(PLACEHOLDER, (_, name: string) => {
    const value = Object.hasOwn(values, name) ? values[name] : undefined;
    if (value === undefined || value === null) throw new Error(`${key} needs a value for {${name}}`);
    return typeof value === "object" ? say(value, translated) : String(value);
  });
}
