// Word before Word 6, by its families: which one a file's head is of, and its answers as the head of a Word 6 file.

import { type Fib, STORIES, type StoryName } from "../fib.ts";
import { MAIN_STREAM } from "../names.ts";
import { dos } from "./dos.ts";
import type { Family, Older, OlderTable } from "./form.ts";
import { macintosh } from "./macintosh.ts";
import { windows } from "./windows.ts";

/** The families, each a line of its own; no head begins as two. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
const FAMILIES: readonly Family[] = [dos, windows, macintosh];

/** The family a file's first bytes are of, or null for a file of Word 6 or later and for one that is none. */
export const familyOf = (head: Uint8Array): Family | null => FAMILIES.find((family) => family.begins(head)) ?? null;

/** The head of such a file as the reader takes it. */
export function fibOfOlder(older: Older): Fib {
  const { template, glossary, macros, codePage, encoding, lengths, tables } = older;
  let from = 0;
  const range = (name: StoryName) => {
    const to = from + Math.max(0, lengths[name] ?? 0);
    const story = { from, to };
    from = to;
    return story;
  };
  return {
    old: true,
    template,
    encrypted: false,
    glossary,
    codePage,
    tablesPage: codePage,
    encoding,
    extended: false,
    tables: MAIN_STREAM,
    stories: Object.fromEntries(STORIES.map((name) => [name, range(name)])) as Fib["stories"],
    textAt: 0,
    // Its tables are asked of it by their names and stand nowhere; what is asked here is whether there is one.
    at: (name) => ({
      offset: 0,
      length: name === "oldMacros" ? Number(macros) : (tables[name as OlderTable]?.length ?? 0),
    }),
    pages: null,
  };
}
