// What of a register's files is kept from a call, by `keptFrom` of `intake/text`, which alone says it. A register is
// public as a rule, but a member may declare a standard whose text is kept inside the team from a file of one.
//
// One rule: a row is kept by its place in the document that keeps it; and with every row of its file by whatever was
// declared from a document that has that file (`carriersOf`), judged by itself and what it came out of. So what else came
// out of such a document never counts: neither another kept file with rows of it, nor a file beside it in an archive or a
// page. A document that has the file therefore keeps nothing by being held, seen or hidden, and needs no exception.
import { keptFrom } from "@civicsmith/intake-text";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { carriersOf } from "./carriers.ts";
import { fileAt } from "./files.ts";
import { placeAt } from "./rows.ts";
import type { State } from "./state.ts";
import type { KeptRow, TextRow } from "./texts.ts";

/** Whether nothing is kept from a call, so that no document need be looked for. */
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);
/** Whether anything is kept of a file by the documents that have it. */
function isFileKept(state: State, keptIn: ReturnType<typeof keptFrom>, sha: string): boolean {
  const carriers = carriersOf(state, sha);
  return carriers === "untold" || [...carriers].some((one) => keptIn(one, "above") !== null);
}

type RowsKept = {
  /** Whether a row of a kept file is kept. */
  readonly row: (kept: KeptRow, text: TextRow) => boolean;
  /** Whether some row of one may be, whether or not it is asked for. */
  readonly any: (kept: KeptRow) => boolean;
};
/** Tells which rows a call is not given. It is made once for each call. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
// canon:aj7pvs — A correction opens the place that was named by mistake, and a later edition or copy opens nothing
export function rowsKept(state: State, ctx: CallContext): RowsKept {
  if (isGivenAll(ctx)) return { row: () => false, any: () => false };
  const keptIn = keptFrom(state.given.text, ctx);
  const files = new Map<number, boolean>();
  const isWhole = (file: number): boolean => {
    const known = files.get(file);
    if (known !== undefined) return known;
    const row = fileAt(state, file);
    const isKept = row !== null && isFileKept(state, keptIn, row.sha256);
    files.set(file, isKept);
    return isKept;
  };
  return {
    row: ({ document, columns }, { file, line }) =>
      (document !== null && keptIn(document)?.(placeAt(line, columns.length)) === true) || isWhole(file),
    any: ({ document, file }) => (document !== null && keptIn(document) !== null) || (file !== null && isWhole(file)),
  };
}

/** A file as a call is told it: without the words by which it says its date and its standing where they lie in a
 *  document that holds a text kept from the call. `own` are the documents that keep its rows under its headings. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function fileTold(
  state: State,
  ctx: CallContext,
  { sha256 }: C.FileReadFrom,
  own: readonly string[],
  told: C.SourceFile,
): C.SourceFile {
  const { dated, standing } = told;
  if (isGivenAll(ctx)) return told;
  if ((dated.dated !== "stated" || dated.words === null) && standing.words === null) return told;
  const keptIn = keptFrom(state.given.text, ctx);
  const isKept = own.some((one) => keptIn(one) !== null) || isFileKept(state, keptIn, sha256);
  const isPageKept = standing.passage?.in === "document" ? keptIn(standing.passage.document) !== null : isKept;
  const on = dated.dated === "stated" && dated.words !== null && isKept ? { ...dated, words: null } : dated;
  const says = standing.words !== null && isPageKept ? { ...standing, words: null, passage: null } : standing;
  return on === dated && says === standing ? told : { ...told, dated: on, standing: says, membersOnly: true };
}
