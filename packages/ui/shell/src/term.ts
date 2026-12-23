// The keys of the fixed terms, which the word list gives by name alone.

import { findWord, type WordKey } from "@civicsmith/edge-words";

/** Takes a fixed term's key and returns it as the list has it. One the list lacks is a defect, found as the module
 *  loads. */
export function term(key: string): WordKey {
  const word = findWord(key);
  if (word === null) throw new Error(`the word list has no ${key}`);
  return word.key;
}
