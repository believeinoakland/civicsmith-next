// The languages that the check has lists of words for. A language is opened by writing its lists and naming them here.

import { ENGLISH } from "./english.ts";
import type { WordLists } from "./lists.ts";

export type { WordLists } from "./lists.ts";

export const LISTS: readonly WordLists[] = [ENGLISH];

/** Takes the words of a sentence, and returns the lists of the language it is in, or `null` where none reads it. */
export const listsFor = (words: readonly string[]): WordLists | null =>
  LISTS.find((lists) => lists.reads(words)) ?? null;
