// What of a register's files is kept from a call. `keptFrom` of `intake/text` alone says it: of a kept file, by a row's
// place in it and by every document that has the file its rows came from; and of a file by its digest. No document is
// looked for here. A register is public as a rule, but a member may declare a standard whose text is kept inside the team
// from a file of one.
import { keptFrom } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { placeAt } from "./rows.ts";
import type { State } from "./state.ts";
import type { KeptRow, TextRow } from "./texts.ts";

type RowsKept = {
  /** Whether a row of a kept file is kept. */
  readonly row: (kept: KeptRow, text: TextRow) => boolean;
  /** Whether some row of one may be, whether or not it is asked for. */
  readonly any: (kept: KeptRow) => boolean;
};
/** Tells which rows a call is not given. It is made once for each call. A kept file with no document has no rows. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
export function rowsKept(state: State, ctx: CallContext): RowsKept {
  const keptIn = keptFrom(state.given.text, ctx);
  return {
    row: ({ document, columns }, { line }) =>
      document !== null && keptIn(document)?.(placeAt(line, columns.length)) === true,
    any: ({ document }) => document !== null && keptIn(document) !== null,
  };
}

/** A file as a call is told it: without the words by which it says its date and its standing where they lie in a
 *  document that holds a text kept from the call. `own` are the documents that keep its rows under its headings. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function fileTold(
  state: State,
  ctx: CallContext,
  { sha256 }: Pick<C.SourceFile, "sha256">,
  own: readonly string[],
  told: C.SourceFile,
): C.SourceFile {
  const { dated, standing } = told;
  if ((dated.dated !== "stated" || dated.words === null) && standing.words === null) return told;
  const keptIn = keptFrom(state.given.text, ctx);
  const isKept = own.some((one) => keptIn(one) !== null) || (sha256 !== null && keptIn({ file: sha256 }) !== null);
  const isPageKept = standing.passage?.in === "document" ? keptIn(standing.passage.document) !== null : isKept;
  const on = dated.dated === "stated" && dated.words !== null && isKept ? { ...dated, words: null } : dated;
  const says = standing.words !== null && isPageKept ? { ...standing, words: null, passage: null } : standing;
  return on === dated && says === standing ? told : { ...told, dated: on, standing: says, membersOnly: true };
}
