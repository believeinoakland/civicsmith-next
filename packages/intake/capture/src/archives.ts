// The files of a captured archive: where each stands, and what other sections ask of them. They are listed, cut and
// filed in `unpack.ts`.
import type { Instant, Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { fileStands } from "./keep.ts";
import { CAPTURE_LIMITS, type Packed } from "./kinds.ts";
import { insert, rowOf, runIn, update } from "./rows.ts";
import { arrivalRows, docRow, documentStanding, seenDoc } from "./sight.ts";
import { page, type Run, type Standing, type State } from "./state.ts";
import {
  ARCHIVE,
  ARRIVAL,
  ARRIVAL_UNTOLD,
  ARRIVAL_UNTOLD_APART,
  type ArchiveRow,
  type ArrivalRow,
  DOCUMENT,
  type DocRow,
  ENTRY,
  ENTRY_GONE,
  ENTRY_GONE_APART,
  type EntryRow,
  OPENING,
} from "./tables.ts";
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
  const waits = whyWaits(state, archive, own);
  return accept({
    counts: listed ? countsOf(state, own.document) : NONE,
    refused: archive.state === "refused" && why !== null ? { why, limit } : null,
    waits: waits === null ? null : { why: waits, since },
    entries: entries.value,
  });
};

/** Why an archive waits, `null` where it does not, or where nothing more can be cut from it. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
function whyWaits(state: State, archive: ArchiveRow, { capture }: DocRow): C.ArchiveWaits["why"] | null {
  const { document, state: is, by_worker, next_at } = archive;
  if (is === "refused" || next_at === null) return null;
  if (is === "listed" && entryRows(state, document, "waiting", -1, 1).length === 0) return null;
  if (capture !== null && fileStands(state, capture) === "unsound") return "file_unsound";
  if (by_worker) return state.given.largeArchives === null ? "no_archive_worker" : "needs_memory";
  return is === "not_opened" ? "not_opened" : null;
}

/** The entries of an archive that stand so, or all for `null`, after the one of an index, in the archive's order. */
const entryRows = (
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
      by_worker: false,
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
/** The archives that may be listed or cut from an instant on (`null` for whenever), the longest waiting first. One whose
 *  bytes are unsound waits until they come again; and one for the archive worker, while there is none, or until its file
 *  is held whole under its own key, by which alone it is named to the worker. Each goes on by itself once that is so. */
export function archivesDue(state: State, by: Instant | null, most: number): readonly ArchiveRow[] {
  const due: ArchiveRow[] = [];
  for (let from = 0; ; from += BATCH) {
    const rows = state.rows(
      sql`SELECT a.*, d.capture AS held FROM ${ARCHIVE} AS a JOIN ${DOCUMENT} AS d ON d.document = a.document
          WHERE a.next_at IS NOT NULL AND (${by} IS NULL OR a.next_at <= ${by})
          ORDER BY a.next_at, a.since, a.rowid LIMIT ${BATCH} OFFSET ${from}`,
    );
    for (const { held, ...row } of rows) {
      const one = rowOf(ARCHIVE, row);
      const stands = fileStands(state, held as Sha256Hex);
      const waits = one.by_worker ? stands !== "whole" || state.given.largeArchives === null : stands === "unsound";
      if (!waits) due.push(one);
      if (due.length === most) return due;
    }
    if (rows.length < BATCH) return due;
  }
}
const BATCH = 100;
/** When an archive next wants to be listed or cut. */
export const nextArchive = (state: State, _now: Instant): Instant | null =>
  archivesDue(state, null, 1)[0]?.next_at ?? null;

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

/** The documents that hold the files lying in an archive, with no sight applied: those cut from it, and one that held
 *  the same bytes before and says nothing of the archive (`EntryState`). It is for what becomes of their bytes with the
 *  archive's. `deep` takes in those of the archives inside it. */
export function filesLyingIn(state: State, document: C.InformationId, deep: boolean): readonly C.InformationId[] {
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
/** The archives that a document was cut from and that are held, by its own arrivals, with no sight applied. */
export const archivesCutInto = (state: State, document: C.InformationId): readonly C.InformationId[] =>
  state
    .rows(
      sql`SELECT DISTINCT a.from_document AS archive FROM ${ARRIVAL} AS a JOIN ${DOCUMENT} AS d ON d.document = a.from_document
          WHERE a.document = ${document} AND a.came = 'unpacked'`,
    )
    .map((row) => row.archive as C.InformationId);
/** The documents that were cut from an archive or from one inside it, by the same arrivals, each once and not itself: the
 *  files that stand under it. One whose bytes the team held openly before a limited archive brought them is none. */
export function filesCutFrom(state: State, document: C.InformationId): readonly C.InformationId[] {
  const found = new Set([document]);
  // What is added while it is gone through is gone through too.
  for (const one of found) {
    const rows = state.rows(
      sql`SELECT DISTINCT a.document FROM ${ARRIVAL} AS a WHERE a.from_document = ${one} AND a.came = 'unpacked'`,
    );
    for (const row of rows) found.add(row.document as C.InformationId);
  }
  found.delete(document);
  return [...found];
}
/** Whether an archive that is held is the team's own redacted copy, or came by such copies alone: before the first
 *  arrival that made it one, if any did, it was cut each time from an archive of which the same is so. */
// canon:d5fzkw — Source and disclosure
export function isTeamsCopy(state: State, archive: C.InformationId): boolean {
  // Two archives may each hold the other, and one its own bytes: how each came first settles it, so none is asked twice.
  const asked = new Set([archive]);
  // What is added while it is gone through is gone through too.
  for (const one of asked)
    for (const { came, from_document: from, from_copy } of arrivalRows(state, one)) {
      if (came === "redacted") break;
      if (came !== "unpacked" || from === null) return false;
      if (docRow(state, from) !== null) asked.add(from);
      else if (from_copy !== true) return false;
    }
  return true;
}
/** `Arrived.fromCopy` of an arrival: judged anew while the archive is held, and else as it was last judged. */
export function fromCopy(state: State, { came, from_document: from, from_copy }: ArrivalRow): boolean | null {
  if (came !== "unpacked" || from === null) return null;
  return docRow(state, from) === null ? from_copy === true : isTeamsCopy(state, from);
}
/** The documents that a document's bytes came of as well, with no arrival of its own that says so: what is kept of it, and
 *  of every archive that is held and that it was cut from, since a limited archive that held one of those held it too,
 *  and was not cut that far. */
// canon:d5fzkw — Source and disclosure
export function waysUntold(
  state: State,
  document: C.InformationId,
  tables: readonly (typeof ARRIVAL_UNTOLD | typeof ARRIVAL_UNTOLD_APART)[] = [ARRIVAL_UNTOLD, ARRIVAL_UNTOLD_APART],
): readonly C.InformationId[] {
  const asked = new Set([document]);
  const found = new Set<C.InformationId>();
  const said = new Set(arrivalRows(state, document).map((one) => one.from_document));
  // What is added while it is gone through is gone through too.
  for (const one of asked) {
    for (const table of tables)
      for (const row of state.rows(sql`SELECT from_document FROM ${table} WHERE document = ${one}`)) {
        const from = row.from_document as C.InformationId;
        // What was kept of the document itself stays told, though an arrival came of the same since.
        if (one === document || !said.has(from)) found.add(from);
      }
    for (const archive of archivesCutInto(state, one)) asked.add(archive);
  }
  found.delete(document);
  return [...found];
}
/** Leaves with each file cut from an archive the ways that only what is kept of the archive tells, in the transaction
 *  that removes it and before any of it goes. */
// canon:d5fzkw — Source and disclosure
export function keepWaysFrom(tx: Transaction, state: State, archive: C.InformationId): void {
  // What no copy may tell of stays where no copy takes it.
  for (const table of [ARRIVAL_UNTOLD, ARRIVAL_UNTOLD_APART])
    for (const from of waysUntold(state, archive, [table]))
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${table} (document, from_document)
            SELECT DISTINCT a.document, ${from} FROM ${ARRIVAL} AS a
            WHERE a.from_document = ${archive} AND a.came = 'unpacked' AND a.document <> ${from}`,
      );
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
/** The archives a file of these bytes lies in by itself, by the document it was held as or by what is kept of one that is
 *  gone. */
const archivesWith = (state: State, digest: Sha256Hex): readonly C.InformationId[] =>
  state
    .rows(
      sql`SELECT e.document FROM ${ENTRY} AS e JOIN ${DOCUMENT} AS d ON d.document = e.filed_as WHERE d.capture = ${digest}
          UNION SELECT document FROM ${ENTRY_GONE} WHERE digest = ${digest}
          UNION SELECT document FROM ${ENTRY_GONE_APART} WHERE digest = ${digest}`,
    )
    .map((row) => row.document as C.InformationId);
/** The archives that hold a file of these bytes, the outer ones too, with no sight applied. */
export function entriesHolding(state: State, digest: Sha256Hex): readonly C.InformationId[] {
  const found = new Set<C.InformationId>();
  const inside = new Set([digest]);
  // What is added while it is gone through is gone through too.
  for (const one of inside)
    for (const archive of archivesWith(state, one)) {
      const row = docRow(state, archive);
      if (row === null) continue;
      found.add(archive);
      if (row.capture !== null) inside.add(row.capture);
    }
  return [...found];
}
/** Keeps, in the transaction that removes a document and before any of it goes, that the archives it lies in hold its
 *  bytes yet; and, where it is an archive itself, those of its files, to which the outer ones lose their way with it. */
// canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
export function keepEntriesOf(
  tx: Transaction,
  state: State,
  { document, capture }: DocRow,
  confidential: boolean,
): void {
  if (capture === null) return;
  const outer = archivesWith(state, capture).filter((one) => one !== document);
  if (outer.length === 0) return;
  const digests = (statement: ReturnType<typeof sql>) => state.rows(statement).map((row) => row.digest as Sha256Hex);
  const own = digests(
    sql`SELECT DISTINCT d.capture AS digest FROM ${ENTRY} AS e JOIN ${DOCUMENT} AS d ON d.document = e.filed_as
        WHERE e.document = ${document} AND d.capture IS NOT NULL
        UNION SELECT digest FROM ${ENTRY_GONE} WHERE document = ${document}`,
  );
  const apart = digests(sql`SELECT digest FROM ${ENTRY_GONE_APART} WHERE document = ${document}`);
  for (const archive of outer) {
    for (const digest of new Set([capture, ...own]))
      insert(tx, confidential ? ENTRY_GONE_APART : ENTRY_GONE, { document: archive, digest }, "replace");
    for (const digest of apart) insert(tx, ENTRY_GONE_APART, { document: archive, digest }, "replace");
  }
}
