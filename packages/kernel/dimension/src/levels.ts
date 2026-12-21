// The closed list of the four levels a search may look at, and the reading of a stored one.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { SearchLevel, SearchLevelUnknown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

// canon:xv7by1 — Level, in a search
export const SEARCH_LEVELS: readonly SearchLevel[] = Object.freeze(["meaning", "content", "documents", "internet"]);

// canon:r6qz6p — A statement of absence names the search level it was found at
export function parseSearchLevel(value: unknown): Outcome<SearchLevel, SearchLevelUnknown> {
  return SEARCH_LEVELS.includes(value as SearchLevel) ? accept(value as SearchLevel) : refuse("search_level_unknown");
}
