// Taking the copy's files in ranges. A file is put in its store under its digest, which judges its bytes; one of more
// than a range goes up in parts, whose upload is kept between calls.
import { canonicalJson, type JsonValue, type Outcome, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  beginFile,
  completeFile,
  type FileStore,
  type FilesUnavailable,
  type FileUpload,
  parseFileUpload,
  putFile,
  putFilePart,
  sql,
  type UploadLost,
} from "@civicsmith/kernel-store";
import { type ExportedFiles, type FileAltered, fromBase64 } from "@civicsmith/slice-export";
import type { RangeOther, RestorationUnbegun, StepOther, Unlisted } from "../contract.ts";
import { storeOf } from "./begin.ts";
import { FILES_LISTED, RESTORE_RANGE_BYTES } from "./constants.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isPastCheck, openRun } from "./run.ts";
import type { Query, RestoreState } from "./state.ts";
import { FILES } from "./tables.ts";

type FileArgs = {
  readonly files: string;
  readonly sha256: string;
  readonly offset: number;
  readonly bytes: string;
};
type Wanted = {
  readonly files: ExportedFiles;
  readonly sha256: Sha256Hex;
  readonly size: number;
  readonly next: number;
  readonly upload: string | null;
  readonly held: boolean;
};

const wantedOf = (query: Query, files: string, sha256: string): Wanted | null => {
  const [row] = query(
    sql`SELECT size, next, upload, held FROM ${FILES} WHERE files = ${files} AND sha256 = ${sha256} AND holding = 'whole'`,
  );
  if (row === undefined) return null;
  return {
    files: files as ExportedFiles,
    sha256: sha256 as Sha256Hex,
    size: Number(row.size),
    next: Number(row.next),
    upload: row.upload as string | null,
    held: row.held === 1,
  };
};

/** How far a file has come once a range of it was taken: to an upload that goes on, or held whole. */
type Went = Outcome<FileUpload | "held", FileAltered | UploadLost | FilesUnavailable>;

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export async function giveFileRun(
  state: RestoreState,
  ctx: CallContext,
  { files, sha256, offset, bytes: text }: FileArgs,
): Promise<
  Outcome<
    { readonly next: number | null },
    RestorationUnbegun | StepOther | Unlisted | RangeOther | FileAltered | UploadLost | FilesUnavailable
  >
> {
  const opened = openRun(state.query);
  if (!opened.ok) return opened;
  const { step, fingerprint } = opened.value;
  if (step !== "copy" && !isPastCheck(step)) return refuse("step_other");
  const wanted = wantedOf(state.query, files, sha256);
  if (wanted === null) return refuse("unlisted");
  if (wanted.held) return accept({ next: null });
  const bytes = fromBase64(text);
  const isNext = offset === wanted.next && bytes?.length === Math.min(RESTORE_RANGE_BYTES, wanted.size - offset);
  if (!isNext || bytes === null) return refuse("range_other");
  // Kept before the bytes go, so that what a call broken off left in the store is known.
  if (offset === 0) {
    const noted = state.write(ctx, (_tx, query) => {
      query(sql`UPDATE ${FILES} SET given = 1 WHERE files = ${files} AND sha256 = ${sha256}`);
      return accept(true);
    });
    must(noted, "a file's row");
  }
  const went = await take(storeOf(state, wanted.files), wanted, bytes);
  if (!went.ok && went.code === "files_unavailable") return went;
  // The bytes went up between two reads of the file's row: where the row moved on meanwhile, what it says now stands.
  const isMoved = state.write(ctx, (_tx, query) => {
    const now = wantedOf(query, files, sha256);
    const run = openRun(query);
    if (now?.next !== offset || now.held || !run.ok || run.value.fingerprint !== fingerprint) return accept(true);
    const upload = went.ok && went.value !== "held" ? canonicalJson(went.value as unknown as JsonValue) : null;
    const next = went.ok ? offset + bytes.length : 0;
    query(
      sql`UPDATE ${FILES} SET next = ${next}, upload = ${upload}, held = ${went.ok && went.value === "held" ? 1 : 0} WHERE files = ${files} AND sha256 = ${sha256}`,
    );
    return accept(false);
  });
  if (must(isMoved, "a file's row")) {
    const now = wantedOf(state.query, files, sha256);
    return now === null ? refuse("unlisted") : accept({ next: now.held ? null : now.next });
  }
  if (!went.ok) return went;
  return accept({ next: went.value === "held" ? null : offset + bytes.length });
}

const alteredOr = <C extends string>(refused: { readonly ok: false; readonly code: C | "digest_mismatch" }) =>
  refused.code === "digest_mismatch" ? refuse("file_altered") : refuse(refused.code as Exclude<C, "digest_mismatch">);

async function take(store: FileStore, { sha256, size, next, upload }: Wanted, bytes: Uint8Array): Promise<Went> {
  if (size <= RESTORE_RANGE_BYTES) {
    const put = await putFile(store, sha256, bytes);
    return put.ok ? accept("held") : alteredOr(put);
  }
  let open: FileUpload;
  if (next === 0) {
    const begun = await beginFile(store, sha256);
    if (!begun.ok) return begun;
    if (begun.value === "held") return accept("held");
    open = begun.value;
  } else open = must(parseFileUpload(JSON.parse(upload ?? "null")), "an upload kept");
  const put = await putFilePart(store, open, bytes);
  if (!put.ok) {
    // Every range is of one size but the last, so only a file of more parts than a store takes is refused so.
    if (put.code === "part_malformed") throw new RangeError("restore: a file is larger than its store takes");
    return put.code === "upload_lost" ? refuse("upload_lost") : refuse("files_unavailable");
  }
  if (next + bytes.length < size) return accept(put.value);
  const completed = await completeFile(store, put.value);
  return completed.ok ? accept("held") : alteredOr(completed);
}

export function filesWantedRun(state: RestoreState): Outcome<
  {
    readonly files: readonly {
      readonly files: ExportedFiles;
      readonly sha256: Sha256Hex;
      readonly size: number;
      readonly next: number;
    }[];
  },
  RestorationUnbegun
> {
  const opened = openRun(state.query);
  if (!opened.ok) return opened;
  const rows = state.query(
    sql`SELECT files, sha256, size, next FROM ${FILES} WHERE holding = 'whole' AND held = 0 ORDER BY files, sha256 LIMIT ${FILES_LISTED}`,
  );
  return accept({
    files: rows.map((row) => ({
      files: row.files as ExportedFiles,
      sha256: row.sha256 as Sha256Hex,
      size: Number(row.size),
      next: Number(row.next),
    })),
  });
}
