// Files held outside the record, in a bucket, each under the digest of its bytes. The bucket checks the bytes of a file
// put whole against its digest. It cannot for a file put in parts, so the digest is taken here over the parts in order,
// and the whole takes its key only once it matches: nothing is ever readable under a digest that is not its own.
import {
  type Outcome,
  parseSha256,
  parseSha256Snapshot,
  type Refused,
  type Sha256Hex,
  sha256,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type {
  BindingUnusable,
  CourtOrder,
  DigestMismatch,
  FileAbsent,
  FileHeld,
  FileKind,
  FileStore,
  FileStored,
  FilesStand,
  FilesUnavailable,
  FileUpload,
  GroundIncomplete,
  PackageName,
  PartMalformed,
  RangeMalformed,
  StoreName,
  UnlawfulToHold,
  UploadLost,
  UploadMalformed,
} from "../contract.ts";
import { groundComplete } from "./expunge.ts";
import { packageFolder, parsePackageName, parseStoreName } from "./names.ts";
import { accept, refuse } from "./outcome.ts";

// ---- the bucket as the runtime gives it, typed by shape alone ----

type BucketObject = { readonly size: number };
type BucketPart = { readonly partNumber: number; readonly etag: string };
type BucketUpload = {
  readonly uploadId: string;
  uploadPart(partNumber: number, bytes: Uint8Array): Promise<BucketPart>;
  complete(parts: readonly BucketPart[]): Promise<BucketObject>;
  abort(): Promise<void>;
};
type Bucket = {
  head(key: string): Promise<BucketObject | null>;
  get(
    key: string,
    options: { readonly range: { readonly offset: number; readonly length: number } },
  ): Promise<(BucketObject & { arrayBuffer(): Promise<ArrayBuffer> }) | null>;
  put(key: string, bytes: Uint8Array, options: { readonly sha256: string }): Promise<unknown>;
  delete(key: string): Promise<void>;
  createMultipartUpload(key: string): Promise<BucketUpload>;
  resumeMultipartUpload(key: string, uploadId: string): BucketUpload;
};

const BUCKET_ACTS = ["head", "get", "put", "delete", "createMultipartUpload", "resumeMultipartUpload"] as const;

function asBucket(binding: unknown): Bucket | null {
  if (typeof binding !== "object" || binding === null) return null;
  const candidate = binding as Record<string, unknown>;
  return BUCKET_ACTS.every((act) => typeof candidate[act] === "function") ? (binding as Bucket) : null;
}

// The bucket's own codes for the failures told apart from an unreachable bucket; it ends its message with the code in
// parentheses.
const NO_SUCH_UPLOAD = 10024;
const INVALID_PART = 10025;
const BAD_DIGEST = 10037;

function bucketCodeOf(error: unknown): number | null {
  const found = /\((\d+)\)\s*$/.exec(error instanceof Error ? error.message : "");
  return found === null ? null : Number(found[1]);
}

const uploadRefusal = (error: unknown): Refused<UploadLost | FilesUnavailable> => {
  const code = bucketCodeOf(error);
  return refuse(code === NO_SUCH_UPLOAD || code === INVALID_PART ? "upload_lost" : "files_unavailable");
};

// ---- the store ----

const KINDS: ReadonlySet<unknown> = new Set<FileKind>(["captured", "published", "derived", "imported"]);

// Throws unless the derived files, and those alone, are named with the package that keeps them.
function assertKept(kind: FileKind, keeper: PackageName | null): void {
  if (!KINDS.has(kind)) throw new TypeError("a file's kind is unknown");
  if (kind === "derived" ? !parsePackageName(keeper).ok : keeper !== null)
    throw new TypeError("a derived file, and no other, is kept by a package");
}

class FilesState {
  readonly #brand = true;
  readonly bucket: Bucket;
  readonly name: StoreName;
  readonly kind: FileKind;
  readonly keeper: PackageName | null;

  constructor(bucket: Bucket, name: StoreName, kind: FileKind, keeper: PackageName | null) {
    this.bucket = bucket;
    this.name = name;
    this.kind = kind;
    this.keeper = keeper;
    Object.freeze(this);
  }

  static of(value: FileStore): FilesState {
    if (typeof value !== "object" || value === null || !(#brand in value)) throw new TypeError("not a file store");
    return value as unknown as FilesState;
  }
}

// The bucket a file store reads and writes, and the key a digest has in it.
function opened(files: FileStore, digest: Sha256Hex): { readonly bucket: Bucket; readonly key: string } {
  const state = FilesState.of(files);
  return { bucket: state.bucket, key: fileKey(state.name, state.kind, digest, state.keeper) };
}

// canon:t2p8sy — A binding names the instance being installed, never a name fixed in a file
// canon:ye16js — No instance shares another's file stores
export function fileKey(name: StoreName, kind: FileKind, digest: Sha256Hex, keeper: PackageName | null = null): string {
  if (!parseStoreName(name).ok) throw new TypeError("a file's key names no store");
  assertKept(kind, keeper);
  if (!parseSha256(digest).ok) throw new TypeError("a file's key names no digest");
  return keeper === null ? `${name}/${kind}/${digest}` : `${name}/${kind}/${packageFolder(keeper)}/${digest}`;
}

export function openFiles(
  binding: unknown,
  name: StoreName,
  kind: FileKind,
  keeper: PackageName | null = null,
): Outcome<FileStore, BindingUnusable> {
  if (!parseStoreName(name).ok) throw new TypeError("a file store has a team's name");
  assertKept(kind, keeper);
  const bucket = asBucket(binding);
  if (bucket === null) return refuse("binding_unusable");
  return accept(new FilesState(bucket, name, kind, keeper) as unknown as FileStore);
}

export const fileKindOf = (files: FileStore): FileKind => FilesState.of(files).kind;

export const fileKeeperOf = (files: FileStore): PackageName | null => FilesState.of(files).keeper;

// ---- putting ----

export async function putFile(
  files: FileStore,
  digest: Sha256Hex,
  bytes: Uint8Array,
): Promise<Outcome<FileStored | FileHeld, DigestMismatch | FilesUnavailable>> {
  const { bucket, key } = opened(files, digest);
  try {
    // The bucket checks only bytes it stores, so those of a file already held are checked here.
    if ((await bucket.head(key)) !== null) return sha256(bytes) === digest ? accept("held") : refuse("digest_mismatch");
    await bucket.put(key, bytes, { sha256: digest });
    return accept("stored");
  } catch (error) {
    return refuse(bucketCodeOf(error) === BAD_DIGEST ? "digest_mismatch" : "files_unavailable");
  }
}

// The bucket's rule for a file in parts: parts of one size, at least 5 MiB, the last alone smaller, 10,000 at most.
export const FILE_PART_MIN = 5 * 1024 * 1024;
const PARTS_MAX = 10_000;

export async function beginFile(
  files: FileStore,
  digest: Sha256Hex,
): Promise<Outcome<FileUpload | FileHeld, FilesUnavailable>> {
  const { bucket, key } = opened(files, digest);
  try {
    if ((await bucket.head(key)) !== null) return accept("held");
    const { uploadId } = await bucket.createMultipartUpload(key);
    return accept(uploadOf({ digest, size: 0, parts: [], hash: startSha256().snapshot(), upload: uploadId }));
  } catch {
    return refuse("files_unavailable");
  }
}

const uploadOf = (fields: Pick<FileUpload, "digest" | "size" | "parts" | "hash" | "upload">): FileUpload =>
  Object.freeze({ ...fields, parts: Object.freeze([...fields.parts]) }) as FileUpload;

// Whether a part of this size may follow the parts put: each before it was a full part, so only the last may be short.
function follows(parts: FileUpload["parts"], size: number): boolean {
  if (size === 0 || parts.length >= PARTS_MAX) return false;
  const first = parts[0]?.size;
  if (first === undefined) return true;
  return first >= FILE_PART_MIN && parts.at(-1)?.size === first && size <= first;
}

export function parseFileUpload(value: unknown): Outcome<FileUpload, UploadMalformed> {
  if (typeof value !== "object" || value === null) return refuse("upload_malformed");
  const { digest, size, parts, hash, upload } = value as Record<string, unknown>;
  const named = parseSha256(digest);
  const snapshot = parseSha256Snapshot(hash);
  if (!named.ok || !snapshot.ok || typeof upload !== "string" || upload === "" || !Array.isArray(parts)) {
    return refuse("upload_malformed");
  }
  const read: { size: number; tag: string }[] = [];
  let total = 0;
  for (const part of parts as readonly ({ readonly size?: unknown; readonly tag?: unknown } | null)[]) {
    const partSize = part?.size;
    const tag = part?.tag;
    if (typeof partSize !== "number" || !Number.isSafeInteger(partSize) || partSize < 0 || typeof tag !== "string") {
      return refuse("upload_malformed");
    }
    if (!follows(read, partSize)) return refuse("upload_malformed");
    read.push({ size: partSize, tag });
    total += partSize;
  }
  if (size !== total) return refuse("upload_malformed");
  // A snapshot does not say how many bytes it covers, save that an empty stream has one spelling.
  if ((snapshot.value === startSha256().snapshot()) !== (total === 0)) return refuse("upload_malformed");
  return accept(uploadOf({ digest: named.value, size: total, parts: read, hash: snapshot.value, upload }));
}

export async function putFilePart(
  files: FileStore,
  upload: FileUpload,
  bytes: Uint8Array,
): Promise<Outcome<FileUpload, PartMalformed | UploadLost | FilesUnavailable>> {
  const { bucket, key } = opened(files, upload.digest);
  if (!follows(upload.parts, bytes.byteLength)) return refuse("part_malformed");
  // The digest is taken before the bytes are handed on, while they are certainly the caller's own.
  const hash = startSha256(upload.hash).update(bytes).snapshot();
  try {
    const part = await bucket.resumeMultipartUpload(key, upload.upload).uploadPart(upload.parts.length + 1, bytes);
    return accept(
      uploadOf({
        digest: upload.digest,
        size: upload.size + bytes.byteLength,
        parts: [...upload.parts, { size: bytes.byteLength, tag: part.etag }],
        hash,
        upload: upload.upload,
      }),
    );
  } catch (error) {
    return uploadRefusal(error);
  }
}

export async function completeFile(
  files: FileStore,
  upload: FileUpload,
): Promise<Outcome<FileStored | FileHeld, DigestMismatch | UploadLost | FilesUnavailable>> {
  const { bucket, key } = opened(files, upload.digest);
  if (upload.parts.length === 0 || startSha256(upload.hash).digest() !== upload.digest) {
    // The mismatch is told only once the upload is dropped: a caller told of it has nothing left to abandon.
    const abandoned = await abandonFile(files, upload);
    return abandoned.ok ? refuse("digest_mismatch") : abandoned;
  }
  try {
    const parts = upload.parts.map((part, i) => ({ partNumber: i + 1, etag: part.tag }));
    await bucket.resumeMultipartUpload(key, upload.upload).complete(parts);
    return accept("stored");
  } catch (error) {
    // An upload completed by a call whose answer was lost is gone, and its file is held.
    return (await hasFile(files, upload.digest)) === true ? accept("held") : uploadRefusal(error);
  }
}

export async function abandonFile(files: FileStore, upload: FileUpload): Promise<Outcome<true, FilesUnavailable>> {
  const { bucket, key } = opened(files, upload.digest);
  try {
    await bucket.resumeMultipartUpload(key, upload.upload).abort();
    return accept(true);
  } catch (error) {
    return bucketCodeOf(error) === NO_SUCH_UPLOAD ? accept(true) : refuse("files_unavailable");
  }
}

// ---- reading ----

export async function hasFile(files: FileStore, digest: Sha256Hex): Promise<boolean | null> {
  const size = await fileSize(files, digest);
  return size.ok ? true : size.code === "file_absent" ? false : null;
}

export async function fileSize(
  files: FileStore,
  digest: Sha256Hex,
): Promise<Outcome<number, FileAbsent | FilesUnavailable>> {
  const { bucket, key } = opened(files, digest);
  try {
    const held = await bucket.head(key);
    return held === null ? refuse("file_absent") : accept(held.size);
  } catch {
    return refuse("files_unavailable");
  }
}

export async function readFile(
  files: FileStore,
  digest: Sha256Hex,
  range: { readonly offset: number; readonly length: number },
): Promise<
  Outcome<{ readonly bytes: Uint8Array; readonly size: number }, FileAbsent | RangeMalformed | FilesUnavailable>
> {
  const { bucket, key } = opened(files, digest);
  const { offset, length } = range;
  if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(length) || length < 1) {
    return refuse("range_malformed");
  }
  try {
    const held = await bucket.get(key, { range: { offset, length } });
    if (held === null) return refuse("file_absent");
    const bytes = new Uint8Array(await held.arrayBuffer());
    if (offset >= held.size) return refuse("range_malformed");
    // A read cut short is no answer: the caller would take the missing end for the file's.
    if (bytes.byteLength !== Math.min(length, held.size - offset)) return refuse("files_unavailable");
    return accept({ bytes, size: held.size });
  } catch {
    // The bucket fails a range that begins past the file's end as it fails any other read, so the size tells them
    // apart.
    const size = await fileSize(files, digest);
    if (!size.ok) return size;
    return refuse(offset >= size.value ? "range_malformed" : "files_unavailable");
  }
}

// ---- removing ----

async function removed(files: FileStore, digest: Sha256Hex): Promise<Outcome<boolean, FilesUnavailable>> {
  const { bucket, key } = opened(files, digest);
  try {
    const held = (await bucket.head(key)) !== null;
    if (held) await bucket.delete(key);
    return accept(held);
  } catch {
    return refuse("files_unavailable");
  }
}

// canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
export const deleteFile = async (
  files: FileStore,
  digest: Sha256Hex,
): Promise<Outcome<boolean, FilesStand | FilesUnavailable>> =>
  FilesState.of(files).kind === "published" ? refuse("files_stand") : removed(files, digest);

// canon:2fvj3r — Expunging
export async function deleteUnnamedFile(
  files: FileStore,
  digest: Sha256Hex,
): Promise<Outcome<boolean, FilesUnavailable>> {
  if (FilesState.of(files).kind !== "published") throw new TypeError("only a published file is deleted as unnamed");
  return removed(files, digest);
}

// canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
// canon:mtb4xp — A published edition is deleted whole only where a court order names the whole edition, and a later edition can say why
export async function deletePublishedFile(
  files: FileStore,
  digest: Sha256Hex,
  ground: UnlawfulToHold | CourtOrder,
): Promise<Outcome<boolean, GroundIncomplete | FilesUnavailable>> {
  if (FilesState.of(files).kind !== "published") throw new TypeError("only a published file is deleted for a ground");
  return groundComplete(ground) ? removed(files, digest) : refuse("ground_incomplete");
}
