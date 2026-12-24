// The files of a captured archive: where each stands, and what other sections ask of them. They are listed, cut and
// filed in `unpack.ts`.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { CAPTURE_LIMITS, type Packed } from "./kinds.ts";
import { insert, rowOf, runIn, update } from "./rows.ts";
import { docRow, documentStanding, seenDoc } from "./sight.ts";
import { page, type Run, type Standing, type State } from "./state.ts";
import { ARCHIVE, type ArchiveRow, DOCUMENT, type DocRow, ENTRY, type EntryRow, OPENING } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** An archive's row, with no sight applied; `null` for a document that is none. */
export function archiveRow(state: State, document: string): ArchiveRow | null {
  const [row] = state.rows(sql`SELECT * FROM ${ARCHIVE} WHERE document = ${document}`);
  return row === undefined ? null : rowOf(ARCHIVE, row);
}

// ---- what a call is told ----

export const archiveEntriesStanding: Standing<typeof C.archiveEntries> = (state, ctx, target) => {
  const refused = documentStanding(state, ctx, target, "sight") as ReturnType<Standing<typeof C.archiveEntries>>;
  return refused.length === 0 && archiveRow(state, target) === null ? [{ code: "not_an_archive" }] : refused;
};
// canon:2r9zeb — Archive
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export const archiveEntriesRun: Run<typeof C.archiveEntries> = async (
  state,
  ctx,
  { document, state: is, ...asked },
) => {
  const own = seenDoc(state, ctx, document);
  if (own === null) return refuse("document_unknown");
  const archive = archiveRow(state, own.document);
  if (archive === null) return refuse("not_an_archive");
  // Until all of its entries are written it shows none, so that it never reads as an archive with fewer.
  const listed = archive.state === "listed";
  const entries = page(
    state,
    `entries ${own.document} ${is ?? "all"}`,
    asked.after,
    asked.limit,
    (after, most) => (listed ? entryRows(state, own.document, is, after ?? -1, most) : []),
    (row): C.ArchiveEntry => ({
      index: row.idx,
      name: entryName(row, own),
      bytes: row.bytes,
      state: standsAs(row, (held) => seenDoc(state, ctx, held)?.document ?? null),
    }),
    (row) => row.idx,
  );
  if (!entries.ok) return entries;
  const { why, limit_n: limit, since } = archive;
  return accept({
    counts: listed ? countsOf(state, own.document) : NONE,
    refused: archive.state === "refused" && why !== null ? { why, limit } : null,
    waits: archive.state === "not_opened" || archive.state === "needs_memory" ? { why: archive.state, since } : null,
    entries: entries.value,
  });
};

/** The entries of an archive that stand so, or all for `null`, after the one of an index, in the archive's order. */
export const entryRows = (
  state: State,
  document: string,
  is: EntryRow["state"] | null,
  after: number,
  most: number,
): readonly EntryRow[] =>
  state
    .rows(
      is === null
        ? sql`SELECT * FROM ${ENTRY} WHERE document = ${document} AND idx > ${after} ORDER BY idx LIMIT ${most}`
        : sql`SELECT * FROM ${ENTRY} WHERE document = ${document} AND state = ${is} AND idx > ${after}
              ORDER BY idx LIMIT ${most}`,
    )
    .map((row) => rowOf(ENTRY, row));

/** The entries still to be cut, or cut again, after the one of an index, in the archive's order. */
export const entriesToCut = (state: State, document: string, after: number, most: number): readonly EntryRow[] =>
  state
    .rows(
      sql`SELECT * FROM ${ENTRY} WHERE document = ${document} AND (state = 'waiting' OR again = 1) AND idx > ${after}
          ORDER BY idx LIMIT ${most}`,
    )
    .map((row) => rowOf(ENTRY, row));

const NONE = { filed: 0, already_held: 0, not_filed: 0, no_file: 0, waiting: 0 } as const;
function countsOf(state: State, document: string): Readonly<Record<C.EntryState["entry"], number>> {
  const rows = state.rows(sql`SELECT state, COUNT(*) AS n FROM ${ENTRY} WHERE document = ${document} GROUP BY state`);
  return { ...NONE, ...Object.fromEntries(rows.map((row) => [String(row.state), Number(row.n)])) };
}
/** An entry's state as it is told, given what the call is shown of the document it is held as. */
function standsAs(row: EntryRow, shown: (held: C.InformationId) => C.InformationId | null): C.EntryState {
  switch (row.state) {
    case "filed":
    case "already_held":
      return { entry: row.state, document: row.filed_as === null ? null : shown(row.filed_as) };
    case "not_filed":
      return { entry: "not_filed", why: row.why as NotFiled, limit: row.limit_n };
    case "no_file":
      return { entry: "no_file", what: row.why as NoFile };
    case "waiting":
      return { entry: "waiting" };
  }
}
export type NotFiled = Extract<C.EntryState, { readonly entry: "not_filed" }>["why"];
export type NoFile = Extract<C.EntryState, { readonly entry: "no_file" }>["what"];

/** An entry's name; for a compressed file that states none, the archive's own without its ending, or else its place. */
export function entryName({ name, idx }: EntryRow, archive: DocRow): string {
  if (name !== "") return name;
  const own = archive.name?.replace(/\.[^.]*$/, "").trim() ?? "";
  return own === "" ? String(idx + 1) : own;
}

// ---- an archive arrives ----

/** Writes that a document filed in the open transaction is an archive still to be opened: one of its own, or one that
 *  lies in another, `from` which it was cut. One held already that comes less deep than before, or by itself, is judged
 *  anew where it was refused for what it lay in; and the archives inside it are cut again, which judges those. */
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
export function archiveFiled(
  tx: Transaction,
  state: State,
  document: C.InformationId,
  packed: Packed,
  from: { readonly opening: string; readonly depth: number } | null,
): void {
  const depth = from === null ? 0 : from.depth + 1;
  const row = archiveRow(state, document);
  const now = state.instant();
  if (row === null || (row.state === "refused" && isJudgedAnew(row, depth, from?.opening ?? null))) {
    // The outermost is at 0, so a file in one at the last depth allowed lies in as many archives as are opened.
    const deep = depth >= CAPTURE_LIMITS.archiveDepth;
    const made = {
      document,
      format: packed,
      tar: false,
      depth,
      opening: from?.opening ?? state.word(),
      since: now,
      state: deep ? "refused" : "not_opened",
      why: deep ? "container_too_deep" : null,
      next_at: deep ? null : now,
      idle_runs: 0,
    } as const;
    return insert(tx, ARCHIVE, made, "replace");
  }
  if (depth < row.depth) {
    const opening = from?.opening ?? state.word();
    update(tx, ARCHIVE, { document }, { depth, opening });
    if (row.state === "listed") {
      const [sum] = state.rows(sql`SELECT SUM(bytes) AS bytes FROM ${ENTRY} WHERE document = ${document}`);
      countIn(tx, opening, row.count_n ?? 0, Number(sum?.bytes ?? 0));
    }
    // How deep a file lies is read from the receipts of what it was cut from, so each needs one of the shorter way.
    runIn(
      tx,
      sql`UPDATE ${ENTRY} SET again = 1 WHERE document = ${document} AND filed_as <> ${document}
          AND filed_as IN (SELECT document FROM ${ARCHIVE})`,
    );
  }
  // One that had nothing to be cut, or lay too deep for the rest of it, goes on by this arrival.
  if (row.next_at === null && row.state === "listed" && entriesToCut(state, document, -1, 1).length > 0)
    update(tx, ARCHIVE, { document }, { next_at: now, idle_runs: 0 });
}
/** Whether a refusal rested on what the archive lay in, and it now lies elsewhere: less deep, or with fewer beside it. */
const isJudgedAnew = (row: ArchiveRow, depth: number, opening: string | null): boolean =>
  depth < row.depth || (row.why === "over-limit" && row.depth > 0 && opening !== row.opening);

/** Adds what an archive holds to what its outermost one and all inside that came to. */
export const countIn = (tx: Transaction, opening: string, files: number, unpacked: number): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${OPENING} (opening, files, unpacked) VALUES (${opening}, ${files}, ${unpacked})
        ON CONFLICT (opening) DO UPDATE SET files = files + excluded.files, unpacked = unpacked + excluded.unpacked`,
  );
/** When an archive next wants to be listed or cut; one that needs more memory than there is wants nothing. */
export function nextArchive(state: State, _now: Instant): Instant | null {
  const [row] = state.rows(sql`SELECT MIN(next_at) AS next FROM ${ARCHIVE}`);
  return (row?.next ?? null) as Instant | null;
}

// ---- what other sections ask ----

/** The archives among the files of one, each once. */
const archivesIn = (state: State, document: string): readonly ArchiveRow[] =>
  state
    .rows(
      sql`SELECT a.* FROM ${ARCHIVE} AS a
          WHERE a.document IN (SELECT filed_as FROM ${ENTRY} WHERE document = ${document}) AND a.document <> ${document}`,
    )
    .map((row) => rowOf(ARCHIVE, row));
/** An archive and every one inside it, each once: one may hold itself. */
function archivesUnder(state: State, document: string): readonly ArchiveRow[] {
  const top = archiveRow(state, document);
  const found = new Map<string, ArchiveRow>(top === null ? [] : [[top.document, top]]);
  // What is added while it is gone through is gone through too.
  for (const one of found.values())
    for (const inner of archivesIn(state, one.document))
      if (!found.has(inner.document)) found.set(inner.document, inner);
  return [...found.values()];
}

/** The documents that the files of an archive are held as, and still held, with no sight applied: those cut from it,
 *  and those that held their bytes before. `deep` takes in those of the archives inside it. */
export function filesCut(state: State, document: C.InformationId, deep: boolean): readonly C.InformationId[] {
  const found = new Set<C.InformationId>();
  const archives = deep ? archivesUnder(state, document).map((one) => one.document) : [document];
  for (const archive of archives) {
    const rows = state.rows(
      sql`SELECT DISTINCT e.filed_as AS held FROM ${ENTRY} AS e JOIN ${DOCUMENT} AS d ON d.document = e.filed_as
          WHERE e.document = ${archive} AND e.filed_as <> ${document} ORDER BY d.n`,
    );
    for (const row of rows) found.add(row.held as C.InformationId);
  }
  return [...found];
}
/** How many files of an archive are still to be cut, those of the archives inside it included; 0 for what is none. One
 *  that isn't listed yet counts as one, since how many it holds isn't known. */
export const filesLeft = (state: State, document: C.InformationId): number =>
  archivesUnder(state, document).reduce(
    (left, { document: one, state: is }) =>
      left + (is === "listed" ? countsOf(state, one).waiting : is === "refused" ? 0 : 1),
    0,
  );
/** How many of its files are not held and won't be, those of the archives inside it included. An archive refused whole
 *  counts as one, since how many it holds isn't told. */
export const filesMissing = (state: State, document: C.InformationId): number =>
  archivesUnder(state, document).reduce(
    (missing, { document: one, state: is }) =>
      missing + (is === "listed" ? countsOf(state, one).not_filed : is === "refused" ? 1 : 0),
    0,
  );
/** The archives that hold a file of these bytes, the outer ones too, with no sight applied. It finds them by the
 *  documents of the bytes, so whoever removes one of those asks first. */
export function entriesHolding(state: State, digest: Sha256Hex): readonly C.InformationId[] {
  const holding = (held: string) =>
    state
      .rows(sql`SELECT DISTINCT document FROM ${ENTRY} WHERE filed_as = ${held}`)
      .map((row) => row.document as C.InformationId);
  const documents = state.rows(sql`SELECT document FROM ${DOCUMENT} WHERE capture = ${digest}`);
  const found = new Set(documents.flatMap((row) => holding(String(row.document))));
  // What is added while it is gone through is gone through too.
  for (const one of found) for (const outer of holding(one)) found.add(outer);
  return [...found].filter((one) => docRow(state, one) !== null);
}
