// What of a register's files is kept from a call, by `keptFrom` of `intake/text`, which alone says it. A register is
// public as a rule, but a member may declare a standard whose text is kept inside the team from a file of one.
import { keptFrom } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { fileAt } from "./files.ts";
import { placeAt } from "./rows.ts";
import type { State } from "./state.ts";
import type { KeptRow, TextRow } from "./texts.ts";

type RowsKept = {
  /** Whether a row of a kept file is kept: by its place there, or wherever anything is of the document its file came
   *  as, since a row is known there by its line and not by a place. */
  readonly row: (kept: KeptRow, text: TextRow) => boolean;
  /** Whether some row of one may be, whether or not it is asked for. */
  readonly any: (kept: KeptRow) => boolean;
};
/** Tells which rows a call is not given. It is made once for each call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function rowsKept(state: State, ctx: CallContext): RowsKept {
  const keptIn = keptFrom(state.given.text, ctx);
  const sources = new Map<number, boolean>();
  const isSourceKept = (file: number): boolean => {
    const known = sources.get(file);
    if (known !== undefined) return known;
    const document = fileAt(state, file)?.from.document ?? null;
    const isKept = document !== null && keptIn(document) !== null;
    sources.set(file, isKept);
    return isKept;
  };
  return {
    row: ({ document, columns }, { file, line }) =>
      isSourceKept(file) || (document !== null && keptIn(document)?.(placeAt(line, columns.length)) === true),
    any: ({ document, file }) =>
      (document !== null && keptIn(document) !== null) || (file !== null && isSourceKept(file)),
  };
}

/** A file as a call is told it: without the words by which it says its date and its standing where they lie in a
 *  document that holds a text kept from the call. `own` are the documents of the file: the one it came as, and those that
 *  keep its rows under its headings. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function fileTold(
  state: State,
  ctx: CallContext,
  own: readonly (string | null)[],
  told: C.SourceFile,
): C.SourceFile {
  const { dated, standing } = told;
  const keptIn = keptFrom(state.given.text, ctx);
  const isKept = (document: string | null): boolean => document !== null && keptIn(document) !== null;
  const pages = standing.passage?.in === "document" ? [standing.passage.document] : own;
  const on = dated.dated === "stated" && dated.words !== null && own.some(isKept) ? { ...dated, words: null } : dated;
  const says = standing.words !== null && pages.some(isKept) ? { ...standing, words: null, passage: null } : standing;
  return on === dated && says === standing ? told : { ...told, dated: on, standing: says, membersOnly: true };
}
