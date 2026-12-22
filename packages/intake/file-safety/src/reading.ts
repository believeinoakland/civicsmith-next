// Reading a file that is in use, for the packages above: whether it is, its bytes by ranges, the file as a worker of the
// fleet is told of it, and a capture by its digest.
import type { StoredObject } from "@civicsmith/fleet-file-scanner";
import { type DocumentNotInUse, type FileAbsent, gradeOf } from "@civicsmith/intake-capture";
import type { Grade } from "@civicsmith/kernel-dimension";
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { type FilesUnavailable, type RangeMalformed, sql } from "@civicsmith/kernel-store";
import type {
  CaptureOver,
  CaptureUnknown,
  DocumentUnknown,
  FileNotInUse,
  FileSafety,
  FileUnknown,
  FileUse,
  HeldWhy,
  SafetyFeedPosition,
  UseChange,
} from "../contract.ts";
import { askedFile, type FileRow, fileOf, sees } from "./files.ts";
import { judged, useNow } from "./judge.ts";
import { accept, refuse } from "./outcome.ts";
import { digestOf, SafetyState } from "./state.ts";
import { CHANGE, FILE } from "./tables.ts";

export function useOf(
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
): Outcome<FileUse, DocumentUnknown | FileUnknown> {
  const state = SafetyState.of(safety);
  const found = askedFile(state, ctx, { document, file });
  return found.ok ? accept(useNow(state, found.value)) : found;
}

type InUse = Outcome<FileRow, DocumentUnknown | FileUnknown | FileNotInUse, { readonly why?: HeldWhy }>;

/** The file asked about, where the call may see it and it is in use. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function inUse(state: SafetyState, ctx: CallContext, document: string, file: string | null): InUse {
  const found = askedFile(state, ctx, { document, file });
  if (!found.ok) return found;
  const { why } = judged(state, found.value);
  return why === null ? found : refuse("file_not_in_use", { why });
}

export async function readForUse(
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
  range: { readonly offset: number; readonly length: number },
): Promise<
  Outcome<
    { readonly bytes: Uint8Array; readonly size: number },
    DocumentUnknown | FileUnknown | FileNotInUse | RangeMalformed | FileAbsent | FilesUnavailable,
    { readonly why?: HeldWhy }
  >
> {
  const state = SafetyState.of(safety);
  const found = inUse(state, ctx, document, file);
  if (!found.ok) return found;
  const { file: digest, bytes: size } = found.value;
  const read = await state.given.raw.read(digest, range.offset, range.length);
  return read.ok ? accept({ bytes: read.value, size }) : read;
}

export async function objectForUse(
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
): Promise<
  Outcome<
    StoredObject,
    DocumentUnknown | FileUnknown | FileNotInUse | FileAbsent | FilesUnavailable,
    { readonly why?: HeldWhy }
  >
> {
  const state = SafetyState.of(safety);
  const found = inUse(state, ctx, document, file);
  if (!found.ok) return found;
  const { file: digest, bytes } = found.value;
  const size = await state.given.raw.size(digest);
  if (!size.ok) return size;
  // It may have been withdrawn while the storage was asked.
  const still = inUse(state, ctx, document, file);
  return still.ok ? accept({ key: state.given.keyOf("captured", digest), bytes, digest }) : still;
}

type CaptureRead = Outcome<
  { readonly bytes: Uint8Array; readonly document: Id<string>; readonly grade: Grade },
  CaptureUnknown | DocumentNotInUse | CaptureOver | ForeignCode,
  OffendingItems & { readonly size?: number }
>;

export const captureReader = (safety: FileSafety) => {
  const state = SafetyState.of(safety);
  return async (ctx: CallContext, capture: Sha256Hex, maxBytes: number): Promise<CaptureRead> => {
    const rows = state
      .rows(sql`SELECT * FROM ${FILE} WHERE file = ${capture} AND is_a = 'document' ORDER BY arrived, file_no`)
      .map(fileOf)
      .filter(({ document }) => sees(state, ctx, document));
    const [first] = rows;
    if (first === undefined) return refuse("capture_unknown");
    const row = rows.find((one) => judged(state, one).why === null);
    if (row === undefined) {
      const { why } = judged(state, first);
      return refuse("document_not_in_use", {
        items: [first.document],
        ...(why === null ? {} : { heldFor: why }),
      }) as CaptureRead;
    }
    const note = gradeOf(state.given.capturing, ctx, row.document);
    if (!note.ok) return refuse("capture_unknown");
    const grade: Grade = { scale: "capture", letter: note.value.letter };
    if (maxBytes === 0) return accept({ bytes: new Uint8Array(), document: row.document, grade });
    if (row.bytes > maxBytes) return refuse("capture_over", { size: row.bytes }) as CaptureRead;
    const read = row.bytes === 0 ? accept(new Uint8Array()) : await state.given.raw.read(row.file, 0, row.bytes);
    if (!read.ok) return refuse(read.code as string as ForeignCode);
    return accept({ bytes: read.value, document: row.document, grade });
  };
};

/** The most changes one page of the feed holds. */
const CHANGES_MOST = 1000;

// canon:taa7n6 — A document held for a file safety verdict is neither extracted nor indexed until a clear verdict releases it
export function useChangesAfter(
  safety: FileSafety,
  after: SafetyFeedPosition | null,
  limit: number,
): { readonly changes: readonly UseChange[]; readonly next: SafetyFeedPosition | null } {
  const state = SafetyState.of(safety);
  const most = Number.isInteger(limit) && limit >= 1 ? Math.min(limit, CHANGES_MOST) : 1;
  const changes = state
    .rows(sql`SELECT * FROM ${CHANGE} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${most}`)
    .map((row): UseChange => {
      const what = {
        position: Number(row.position) as SafetyFeedPosition,
        document: String(row.document) as Id<string>,
        file: digestOf(row.file),
        own: Number(row.own) === 1,
        at: String(row.at) as UseChange["at"],
      };
      return row.now_use === "released"
        ? { ...what, use: "released" }
        : { ...what, use: "withdrawn", why: String(row.why) as HeldWhy };
    });
  return { changes, next: changes.at(-1)?.position ?? after };
}
