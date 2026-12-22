// Handing files over in ranges, and listing those the rows taken name.
import { type Outcome, parseSha256, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type FileStore, type FilesUnavailable, fileSize, readFile, sql } from "@civicsmith/kernel-store";
import type {
  ChangedSince,
  ExportEnded,
  ExportedFiles,
  ExportUnknown,
  FileHolding,
  FileRange,
  FileUnnamed,
  PositionUnknown,
  RangeOutOfOrder,
} from "../contract.ts";
import { toBase64 } from "./base64.ts";
import { FILE_RANGE_BYTES, FILES_LISTED } from "./constants.ts";
import { accept, refuse } from "./outcome.ts";
import { dropManifest, markRemoved, openRun, partAs, partOf, partsTaken, type Run, shapeOf } from "./run.ts";
import { SCOPES } from "./shapes.ts";
import { type ExportState, positionOf, positionText, type Query } from "./state.ts";
import { FILES, NAMES, WHOLES } from "./tables.ts";
import { tally } from "./take.ts";

/** How a file not held whole is held: in the parts its latest listing states, or not at all. */
export function heldApart(query: Query, id: string, files: ExportedFiles, sha256: string): FileHolding {
  if (files !== "captured") return "absent";
  const [listed] = query(
    sql`SELECT parts FROM ${WHOLES} WHERE export = ${id} AND sha256 = ${sha256} ORDER BY listing DESC LIMIT 1`,
  );
  return listed !== undefined && Number(listed.parts) > 0 ? "in_parts" : "absent";
}

type Asked = { readonly export: string; readonly files: string; readonly sha256: string; readonly offset: number };
type Named = {
  readonly run: Run;
  readonly files: ExportedFiles;
  readonly sha256: Sha256Hex;
  readonly next: number;
  readonly done: boolean;
  readonly handed: boolean;
  readonly size: number | null;
};

// The file asked, where a row taken names it and the offset is one it may be asked at.
function namedAt(
  state: ExportState,
  query: Query,
  { export: id, files, sha256, offset }: Asked,
): Outcome<Named, ExportUnknown | ExportEnded | FileUnnamed | RangeOutOfOrder> {
  const opened = openRun(state, query, id);
  if (!opened.ok) return opened;
  const digest = parseSha256(sha256);
  const [row] = digest.ok
    ? query(
        sql`SELECT next, done, handed, size FROM ${FILES} WHERE export = ${id} AND files = ${files} AND sha256 = ${sha256} AND named = 1`,
      )
    : [];
  if (row === undefined || !digest.ok) return refuse("file_unnamed");
  const next = Number(row.next);
  const done = row.done === 1;
  const isTaken = offset === 0 || (offset < next && offset % FILE_RANGE_BYTES === 0);
  if (!isTaken && (done || offset !== next)) return refuse("range_out_of_order");
  const size = row.size === null ? null : Number(row.size);
  return accept({
    run: opened.value,
    files: files as ExportedFiles,
    sha256: digest.value,
    next,
    done,
    handed: row.handed === 1,
    size,
  });
}

/** Whether a page that stands names a file: one not since replaced, of a table whose rows still travel under the class
 *  and key it was taken under, and that has lost no row since. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:xvmk0h — A source's records are exempt from purge and never leak
function isNamedStill(state: ExportState, query: Query, { run, files, sha256 }: Named): boolean {
  const rows = query(
    sql`SELECT DISTINCT part FROM ${NAMES} WHERE export = ${run.export} AND files = ${files} AND sha256 = ${sha256} AND old = 0`,
  );
  const naming = new Set(rows.map((row) => String(row.part)));
  const taken = partsTaken(query, run.export);
  return state.allStated().some((table) => {
    if (table.carried !== "rows" || !naming.has(partOf(table))) return false;
    const part = partAs(taken, partOf(table), shapeOf(table));
    return part.pages > 0 && !part.stale;
  });
}

// The range as the file store holds it now; `null` for a file not held whole.
async function rangeAt(
  store: FileStore,
  sha256: Sha256Hex,
  offset: number,
): Promise<Outcome<{ readonly bytes: Uint8Array; readonly size: number } | null, FilesUnavailable>> {
  const read = await readFile(store, sha256, { offset, length: FILE_RANGE_BYTES });
  if (read.ok) return read;
  if (read.code === "files_unavailable") return refuse(read.code);
  if (read.code === "file_absent") return accept(null);
  // A range is refused at the end of a file with no bytes, which is held whole.
  const size = await fileSize(store, sha256);
  if (size.ok && size.value === 0) return accept({ bytes: new Uint8Array(), size: 0 });
  return size.ok || size.code === "files_unavailable" ? refuse("files_unavailable") : accept(null);
}

// The bytes are read between two transactions: what was so of the file before is asked again after, since the export
// may have moved on meanwhile.
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:ftnt87 — A large file's bytes are not checked for existence at the write
export async function takeFileRun(
  state: ExportState,
  ctx: CallContext,
  args: Asked,
): Promise<
  Outcome<FileRange, ExportUnknown | ExportEnded | FileUnnamed | RangeOutOfOrder | FilesUnavailable | ChangedSince>
> {
  const before = namedAt(state, state.query, args);
  if (!before.ok) return before;
  const { files, sha256 } = before.value;
  const { offset } = args;
  const read = await rangeAt(files === "captured" ? state.start.captured : state.start.published, sha256, offset);
  if (!read.ok) return read;
  const range = read.value;
  return state.write(ctx, (_tx, query) => {
    const asked = namedAt(state, query, args);
    if (!asked.ok) return asked;
    const { run, next: was, done, handed, size } = asked.value;
    markRemoved(state, query, run, SCOPES);
    if (!isNamedStill(state, query, asked.value))
      return refuse(run.completed === null ? "file_unnamed" : "changed_since");
    const end = range === null ? 0 : offset + range.bytes.length;
    const next = range === null || end >= range.size ? null : end;
    const holding = range === null ? heldApart(query, run.export, files, sha256) : "whole";
    const isKept = done ? size === (range?.size ?? null) : range !== null && size === range.size;
    if (run.completed !== null && !isKept) return refuse("changed_since");
    // A range asked again moves nothing on; a file found held otherwise is taken anew from what was found.
    const reachedTo = isKept ? Math.max(was, end) : end;
    const isDone = isKept && done ? true : next === null;
    if (!isKept || isDone !== done) dropManifest(query, run);
    query(
      sql`UPDATE ${FILES} SET handed = ${handed || range !== null ? 1 : 0}, next = ${reachedTo}, done = ${isDone ? 1 : 0}, size = ${range?.size ?? null} WHERE export = ${run.export} AND files = ${files} AND sha256 = ${sha256}`,
    );
    tally(state, query, run.export, { files: range !== null && !handed ? 1 : 0 });
    return accept({ holding, size: range?.size ?? null, bytes: toBase64(range?.bytes ?? new Uint8Array()), next });
  });
}

type Listed = {
  readonly files: readonly {
    readonly files: ExportedFiles;
    readonly sha256: Sha256Hex;
    readonly next: number | null;
    readonly removed: boolean;
  }[];
  readonly after: string | null;
};

type Place = readonly [files: string, sha256: string];
const START: Place = ["", ""];

// The file a position names, or `null` where it names none.
function placeOf(position: string | null): Place | null {
  const [files = "", sha256 = "", ...more] = position?.split(":") ?? [];
  const isFile = (files === "captured" || files === "published") && parseSha256(sha256).ok;
  return isFile && more.length === 0 ? [files, sha256] : null;
}

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export function exportFilesRun(
  state: ExportState,
  args: { readonly export: string; readonly after: string | null },
): Outcome<Listed, ExportUnknown | ExportEnded | PositionUnknown> {
  const opened = openRun(state, state.query, args.export);
  if (!opened.ok) return opened;
  const list = ["export_files", args.export];
  const from = args.after === null ? START : placeOf(positionOf(list, args.after));
  if (from === null) return refuse("position_unknown");
  const [files, sha256] = from;
  const rows = state.query(
    sql`SELECT files, sha256, named, next, done FROM ${FILES} WHERE export = ${args.export} AND (files, sha256) > (${files}, ${sha256}) ORDER BY files, sha256 LIMIT ${FILES_LISTED + 1}`,
  );
  const page = rows.slice(0, FILES_LISTED);
  const last = page.at(-1);
  return accept({
    files: page.map((row) => ({
      files: row.files as ExportedFiles,
      sha256: row.sha256 as Sha256Hex,
      next: row.done === 1 || row.named === 0 ? null : Number(row.next),
      removed: row.named === 0,
    })),
    after: rows.length > page.length && last !== undefined ? positionText(list, `${last.files}:${last.sha256}`) : null,
  });
}
