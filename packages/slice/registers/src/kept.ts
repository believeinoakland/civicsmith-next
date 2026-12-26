// What of a register's files is kept from a call, by `keptFrom` of `intake/text`, which alone says it. A register is
// public as a rule, but a member may declare a standard whose text is kept inside the team from a file of one.
import { holdersOf, tiesOf } from "@civicsmith/intake-capture";
import { keptFrom } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { fileAt } from "./files.ts";
import { placeAt } from "./rows.ts";
import { parsed, type State } from "./state.ts";
import { KEPT_FILE } from "./tables.ts";
import type { KeptRow, TextRow } from "./texts.ts";
import { jsonOf } from "./values.ts";

type Tie = { readonly way: ReturnType<typeof tiesOf>[number]["way"]; readonly other: string };
type Ties = ReadonlyMap<string, readonly Tie[]>;
/** What each of some kept files came out of, or what came out of it, and how; of one that stands in the place of another,
 *  what that one came out of too, which is written here since it goes with that one (`KEPT_FILE.came_of`). */
export function tiesTo(state: State, documents: readonly string[]): Ties {
  const ties = new Map<string, Tie[]>(documents.map((one) => [one, []]));
  if (documents.length === 0) return ties;
  for (const { way, document, source } of tiesOf(state.given.capturing, documents as readonly Id<string>[])) {
    ties.get(document)?.push({ way, other: source });
    ties.get(source)?.push({ way, other: document });
  }
  for (const { document, came_of: came } of state.rows(
    sql`SELECT document, came_of FROM ${KEPT_FILE} WHERE came_of IS NOT NULL AND document IN (SELECT value FROM json_each(${jsonOf(documents)}))`,
  ))
    for (const other of parsed<string[]>(came)) ties.get(String(document))?.push({ way: "register_part", other });
  return ties;
}
/** The documents that have a register's file, since it is noted once, whichever of them it comes in next: the one it was
 *  first read from; each that a kept file with rows of it came out of (`own`); and each that has the same bytes, or has
 *  them in it. */
const carriersOf = (state: State, from: C.FileReadFrom, own: readonly string[], ties: Ties): ReadonlySet<string> =>
  new Set([
    ...(from.document === null ? [] : [String(from.document)]),
    ...own.flatMap((one) =>
      (ties.get(one) ?? []).flatMap(({ way, other }) => (way === "register_part" ? [other] : [])),
    ),
    ...holdersOf(state.given.capturing, from.sha256).map(({ document }) => String(document)),
  ]);
/** Whether nothing is kept from a call, so that no document need be looked for. */
const isGivenAll = ({ class: is, session, away }: CallContext): boolean =>
  away || is === "scheduler" || (is === "interface" && session !== null);

type RowsKept = {
  /** Whether a row of a kept file is kept: by its place there, or wherever anything is of a document that has the file it
   *  was read from, since a row is known there by its line and not by a place. */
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
  type Known = { readonly ties: Ties; readonly ofFile: ReadonlyMap<number, readonly string[]> };
  const registers = new Map<string, Known>();
  /** The kept files of a register by the file their rows were read from, and what each came out of, read together. */
  const knownOf = (register: string): Known => {
    const before = registers.get(register);
    if (before !== undefined) return before;
    const ofFile = new Map<number, string[]>();
    for (const { file, document } of state.rows(
      sql`SELECT file, document FROM ${KEPT_FILE} WHERE register = ${register} AND file IS NOT NULL AND document IS NOT NULL`,
    )) {
      const own = ofFile.get(Number(file)) ?? [];
      ofFile.set(Number(file), own);
      own.push(String(document));
    }
    const known = { ofFile, ties: tiesTo(state, [...ofFile.values()].flat()) };
    registers.set(register, known);
    return known;
  };
  /** What was declared from a document that a kept file came out of is known of the kept file by `keptFrom`, and all of it
   *  is kept then; that document, asked itself, would keep every row for one, since it is kept by its part. One of the
   *  same bytes is no such document: there a text is known by its place alone. */
  const isKnownThere = (register: string, document: string, carrier: string): boolean => {
    const ties = (knownOf(register).ties.get(document) ?? []).filter(({ other }) => other === carrier);
    return ties.length > 0 && ties.every(({ way }) => way !== "same_bytes");
  };
  const files = new Map<number, readonly string[]>();
  /** The documents that have a file, of which anything is kept. */
  const keptOf = (file: number): readonly string[] => {
    const before = files.get(file);
    if (before !== undefined) return before;
    const row = fileAt(state, file);
    const { ofFile, ties } = knownOf(row?.register ?? "");
    const carriers = row === null ? [] : carriersOf(state, row.from, ofFile.get(file) ?? [], ties);
    const found = [...carriers].filter((one) => keptIn(one) !== null);
    files.set(file, found);
    return found;
  };
  const isFileKept = ({ document, register }: KeptRow, file: number): boolean =>
    keptOf(file).some((one) => document === null || (one !== document && !isKnownThere(register, document, one)));
  return {
    row: (kept, { file, line }) =>
      isFileKept(kept, file) ||
      (kept.document !== null && keptIn(kept.document)?.(placeAt(line, kept.columns.length)) === true),
    any: (kept) =>
      (kept.document !== null && keptIn(kept.document) !== null) || (kept.file !== null && isFileKept(kept, kept.file)),
  };
}

/** A file as a call is told it: without the words by which it says its date and its standing where they lie in a
 *  document that holds a text kept from the call. `own` are the documents that keep its rows under its headings, beside
 *  those that have it. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function fileTold(
  state: State,
  ctx: CallContext,
  from: C.FileReadFrom,
  own: readonly string[],
  told: C.SourceFile,
): C.SourceFile {
  const { dated, standing } = told;
  if (isGivenAll(ctx)) return told;
  const keptIn = keptFrom(state.given.text, ctx);
  const isKept = (document: string): boolean => keptIn(document) !== null;
  if ((dated.dated !== "stated" || dated.words === null) && standing.words === null) return told;
  const all = [...own, ...carriersOf(state, from, own, tiesTo(state, own))];
  const pages = standing.passage?.in === "document" ? [standing.passage.document] : all;
  const on = dated.dated === "stated" && dated.words !== null && all.some(isKept) ? { ...dated, words: null } : dated;
  const says = standing.words !== null && pages.some(isKept) ? { ...standing, words: null, passage: null } : standing;
  return on === dated && says === standing ? told : { ...told, dated: on, standing: says, membersOnly: true };
}
