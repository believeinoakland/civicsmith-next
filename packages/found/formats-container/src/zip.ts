import { boundOf, readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ByteInput,
  Container,
  ContainerEntry,
  ContainerLimitKey,
  MemberLimitKey,
  OverLimit,
  PartBytes,
  PartName,
  PartRefusal,
  PieceCut,
  PieceRefused,
  PieceUnbounded,
  RangeSource,
  Source,
  StructureUnreadable,
} from "../contract.ts";
import {
  crc32,
  crcUpdate,
  sigCentral,
  sigEocd,
  sigLocal,
  sigZip64Eocd,
  sigZip64Locator,
  toBytes,
  u16,
  u32,
  u64,
} from "./bytes.ts";
import { sniffBytes, sniffEncoding } from "./decode.ts";
import { type Decoder, decoder, inflater, pulledStream } from "./platform.ts";

export { crc32, toBytes };

// ---- names ----

export function hasZipMagic(bytes: ByteInput): boolean {
  const b = toBytes(bytes);
  return b.length >= 4 && u32(b, 0) === sigLocal;
}

export function normalizePartName(name: unknown): PartName {
  try {
    return String(name ?? "").replace(/^\/+/, "") as PartName;
  } catch {
    return "" as PartName;
  }
}

// ---- limits ----

export const officeEntriesMax = boundOf("office", "entries");
export const archiveDirectoryMax = boundOf("archive", "directory");
export const archiveNameMax = boundOf("archive", "name");
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// The published limits: only a member or an archive over them is refused.
export const memberMax = readBounds.archive.member_bytes.standard;
export const archiveTotalMax = readBounds.archive.unpacked_bytes.standard;
// The most of one member held whole in a Worker; a member above it and within `memberMax` is not read here, and the
// caller reads it in the background. Never a refusal.
export const memberInline = boundOf("archive", "member_bytes");
// Above deflate's possible 1,032:1, so a larger declared ratio is malformed rather than large.
export const archiveRatioMax = boundOf("archive", "ratio");
// The XML parts this package decodes itself are kilobytes in any real package; a huge one is refused unread.
export const structuralPartMax = boundOf("office", "structural_part_bytes");

export function overLimit<K extends OverLimit["key"]>(
  key: K,
  limit: number,
  extra: { readonly name?: PartName; readonly declared?: number } = {},
): OverLimit<K> {
  return { ok: false, code: "over-limit", ...extra, key, limit, final: true };
}

// ---- the container ----

// What a read container keeps beside its published shape: each entry's general-purpose flags, which decide
// encryption, and the declared total of every member, which each part read counts against.
const flagsKey = Symbol("flags");
const totalKey = Symbol("declaredTotal");
type Flagged = ContainerEntry & { readonly [flagsKey]?: number };
type Totalled = Container & { readonly [totalKey]?: number };

function entriesOf(container: unknown): readonly ContainerEntry[] {
  const entries = (container as { entries?: unknown } | null)?.entries;
  return Array.isArray(entries) ? (entries as ContainerEntry[]) : [];
}

export function findEntry(container: Container, want: PartName): ContainerEntry | undefined {
  const byName = (container as { byName?: unknown } | null)?.byName;
  return (
    (byName instanceof Map ? (byName.get(want) as ContainerEntry | undefined) : undefined) ??
    entriesOf(container).find((e) => normalizePartName(e?.name) === want)
  );
}

export function hasPart(container: Container, want: PartName): boolean {
  return findEntry(container, want) !== undefined;
}

function declaredTotal(container: Container): number {
  const known = (container as Totalled)[totalKey];
  if (known !== undefined) return known;
  let total = 0;
  for (const e of entriesOf(container)) total += e?.uncompressedSize;
  return total;
}

export const listEntries = entriesOf;

// A container's structures are read through a walk: a generator that yields the [offset, length] it needs next and is
// handed those bytes. One walk serves bytes held whole and a range source, so the two cannot drift.
type Walk<R> = Generator<readonly [number, number], R, Uint8Array>;

function runSync<R>(walk: Walk<R>, b: Uint8Array): R {
  let step = walk.next(new Uint8Array(0));
  while (!step.done) {
    const [at, length] = step.value;
    step = walk.next(b.subarray(at, at + length));
  }
  return step.value;
}

async function runAsync<R>(walk: Walk<R>, src: Ranged): Promise<R> {
  let step = walk.next(new Uint8Array(0));
  while (!step.done) {
    const [at, length] = step.value;
    step = walk.next(await src.read(at, length));
  }
  return step.value;
}

// The end-of-central-directory record's fields.
export function parseEocd(b: Uint8Array, p: number) {
  return { diskEntries: u16(b, p + 8), totalEntries: u16(b, p + 10), cdSize: u32(b, p + 12), cdOffset: u32(b, p + 16) };
}
export type EndValues = ReturnType<typeof parseEocd>;
export const zip64Sentinels: EndValues = {
  diskEntries: 0xffff,
  totalEntries: 0xffff,
  cdSize: 0xffffffff,
  cdOffset: 0xffffffff,
};
export const endFields = ["diskEntries", "totalEntries", "cdSize", "cdOffset"] as const;
export const needsZip64 = (e: EndValues): boolean => endFields.some((k) => e[k] === zip64Sentinels[k]);

// The ZIP64 end record named by the locator before the EOCD, or null when either is absent, malformed or out of range:
// the locator must name disk 0 of at most one disk, and the record must end exactly where the locator starts.
export function zip64End(
  loc: Uint8Array | null,
  locOffset: number,
  rec: Uint8Array | null,
  recOffset: number,
): (EndValues & { readonly recordOffset: number }) | null {
  if (!loc || loc.length < 20 || u32(loc, 0) !== sigZip64Locator) return null;
  if (u32(loc, 4) !== 0 || u32(loc, 16) > 1 || u64(loc, 8) !== recOffset) return null;
  if (!rec || rec.length < 56 || u32(rec, 0) !== sigZip64Eocd) return null;
  const size = u64(rec, 4);
  if (!(size >= 44) || recOffset + 12 + size !== locOffset) return null;
  if (u32(rec, 16) !== 0 || u32(rec, 20) !== 0) return null;
  const z = {
    recordOffset: recOffset,
    diskEntries: u64(rec, 24),
    totalEntries: u64(rec, 32),
    cdSize: u64(rec, 40),
    cdOffset: u64(rec, 48),
  };
  return [z.diskEntries, z.totalEntries, z.cdSize, z.cdOffset].every(Number.isFinite) ? z : null;
}

export const zip64RecordOffset = (loc: Uint8Array | null): number =>
  loc && loc.length >= 20 && u32(loc, 0) === sigZip64Locator ? u64(loc, 8) : Number.NaN;

type Want = { uncompressed: boolean; compressed: boolean; offset?: boolean; disk?: boolean };
type Wide = { uncompressed?: number; compressed?: number; offset?: number };

// A record's ZIP64 extra field: the 64-bit values of exactly the fields its fixed record holds as sentinels, in the
// order uncompressed, compressed, offset, disk. Null when the field is absent, short or holds a value over 2^53.
export function zip64Extra(extra: Uint8Array, want: Want): Wide | null {
  for (let p = 0; p + 4 <= extra.length; ) {
    const id = u16(extra, p);
    const size = u16(extra, p + 2);
    if (p + 4 + size > extra.length) return null;
    if (id === 0x0001) {
      const out: Wide = {};
      let q = p + 4;
      const end = q + size;
      for (const k of ["uncompressed", "compressed", "offset"] as const) {
        if (!want[k]) continue;
        if (q + 8 > end) return null;
        const v = u64(extra, q);
        if (!Number.isFinite(v)) return null;
        out[k] = v;
        q += 8;
      }
      if (want.disk && q + 4 > end) return null;
      return out;
    }
    p += 4 + size;
  }
  return null;
}

export type CentralValues = { readonly compressed: number; readonly uncompressed: number; readonly offset: number };

// A record's sizes and offset: its 32-bit fields, or the ZIP64 extra field's where a field holds a sentinel.
export function centralValues(b: Uint8Array, p: number, extra: Uint8Array): CentralValues | null {
  const v = { compressed: u32(b, p + 20), uncompressed: u32(b, p + 24), offset: u32(b, p + 42) };
  const want = {
    uncompressed: v.uncompressed === 0xffffffff,
    compressed: v.compressed === 0xffffffff,
    offset: v.offset === 0xffffffff,
    disk: u16(b, p + 34) === 0xffff,
  };
  if (!want.uncompressed && !want.compressed && !want.offset && !want.disk) return v;
  const z = zip64Extra(extra, want);
  return z ? { ...v, ...z } : null;
}

const utf8Name = decoder("utf-8");
const latin1 = decoder("latin1");

type ContainerAnswer = Container | StructureUnreadable | OverLimit<ContainerLimitKey>;

function* walkContainer(size: number): Walk<ContainerAnswer> {
  if (size < 22) return { ok: false, code: "too-short-for-zip" };

  // The EOCD is 22 bytes and a comment of up to 0xffff; its signature is sought back over exactly that window.
  const scanFloor = Math.max(0, size - 22 - 0xffff);
  const win = yield [scanFloor, size - scanFloor];
  let eocd = -1;
  for (let p = size - 22; p >= scanFloor; p--) {
    if (u32(win, p - scanFloor) === sigEocd) {
      eocd = p;
      break;
    }
  }
  if (eocd < 0) return { ok: false, code: "eocd-not-found" };

  let { diskEntries, totalEntries, cdSize, cdOffset } = parseEocd(win, eocd - scanFloor);
  let directoryEnd = eocd;

  // A sentinel sends the reader to the ZIP64 records; a sentinel without a well-formed pair is refused, never read as
  // the value it literally holds.
  if (needsZip64({ diskEntries, totalEntries, cdSize, cdOffset })) {
    const locAt = eocd - 20;
    const loc = locAt >= 0 ? yield [locAt, 20] : null;
    const recAt = zip64RecordOffset(loc);
    const z = Number.isFinite(recAt) && recAt + 56 <= locAt ? zip64End(loc, locAt, yield [recAt, 56], recAt) : null;
    if (!z) return { ok: false, code: "zip64-record-invalid" };
    ({ diskEntries, totalEntries, cdSize, cdOffset } = z);
    directoryEnd = z.recordOffset;
  }
  if (diskEntries !== totalEntries) return { ok: false, code: "multi-disk-unsupported" };
  // The declared count and directory are judged against their limits before a byte of the directory is read.
  if (totalEntries > officeEntriesMax) return overLimit("limit.office.entries", officeEntriesMax);
  if (cdSize > archiveDirectoryMax) return overLimit("limit.archive.directory", archiveDirectoryMax);
  if (cdOffset + cdSize > directoryEnd) return { ok: false, code: "central-directory-truncated" };

  const cd = yield [cdOffset, cdSize];
  const entries: ContainerEntry[] = [];
  const byName = new Map<string, ContainerEntry>();
  let total = 0;
  let p = 0;
  for (let i = 0; i < totalEntries; i++) {
    if (p + 46 > cd.length || u32(cd, p) !== sigCentral) return { ok: false, code: "central-directory-truncated" };
    const flags = u16(cd, p + 8);
    const method = u16(cd, p + 10);
    const crc = u32(cd, p + 16);
    const nameLen = u16(cd, p + 28);
    const extraLen = u16(cd, p + 30);
    const commentLen = u16(cd, p + 32);
    if (nameLen > archiveNameMax) return overLimit("limit.archive.name", archiveNameMax);
    if (p + 46 + nameLen + extraLen + commentLen > cd.length) return { ok: false, code: "central-directory-truncated" };
    const values = centralValues(cd, p, cd.subarray(p + 46 + nameLen, p + 46 + nameLen + extraLen));
    if (!values) return { ok: false, code: "zip64-record-invalid" };
    const nameBytes = cd.subarray(p + 46, p + 46 + nameLen);
    // Bit 11 declares UTF-8 names; otherwise the name is code page 437, which latin1 approximates here (office part
    // names are ASCII, where the two agree; the archive listing decodes code page 437 exactly).
    const name = flags & 0x0800 ? utf8Name.decode(nameBytes) : latin1.decode(nameBytes);
    const entry: ContainerEntry = {
      name,
      method,
      crc32: crc,
      compressedSize: values.compressed,
      uncompressedSize: values.uncompressed,
      localHeaderOffset: values.offset,
    };
    Object.defineProperty(entry, flagsKey, { value: flags, enumerable: false });
    entries.push(entry);
    total += values.uncompressed;
    if (!byName.has(name)) byName.set(name, entry);
    p += 46 + nameLen + extraLen + commentLen;
  }
  const container: Container = { ok: true, entries, byName, count: entries.length };
  Object.defineProperty(container, totalKey, { value: total, enumerable: false });
  return container;
}

export function readContainer(bytes: ByteInput): ContainerAnswer {
  const b = toBytes(bytes);
  return runSync(walkContainer(b.length), b);
}

export function readContainerFrom(src: Ranged): Promise<ContainerAnswer> {
  return runAsync(walkContainer(src.size), src);
}

// ---- range sources ----

/** A source read by ranges, bytes held whole included. A failed read throws `Unreadable`. */
export interface Ranged {
  readonly size: number;
  read(offset: number, length: number): Promise<Uint8Array>;
}

export class Unreadable extends Error {}

export function isRangeSource(x: unknown): x is RangeSource {
  return (
    !!x &&
    typeof x === "object" &&
    typeof (x as { read?: unknown }).read === "function" &&
    !ArrayBuffer.isView(x) &&
    !(x instanceof ArrayBuffer)
  );
}

// A range source's answer must hold `length` bytes; fewer, a rejection or an answer that is not bytes is `Unreadable`.
export function sourceOf(source: unknown): Ranged | null {
  if (!isRangeSource(source)) {
    const b = toBytes(source);
    return { size: b.length, read: async (offset, length) => b.subarray(offset, offset + length) };
  }
  const size = source.size;
  if (!Number.isSafeInteger(size) || size < 0) return null;
  return {
    size,
    async read(offset, length) {
      if (length === 0) return new Uint8Array(0);
      let got: unknown;
      try {
        got = await source.read(offset, length);
      } catch {
        throw new Unreadable();
      }
      if (got instanceof ArrayBuffer) got = new Uint8Array(got);
      else if (ArrayBuffer.isView(got) && !(got instanceof Uint8Array))
        got = new Uint8Array(got.buffer, got.byteOffset, got.byteLength);
      if (!(got instanceof Uint8Array) || got.length < length) throw new Unreadable();
      return got.length === length ? got : got.subarray(0, length);
    },
  };
}

// ---- members ----

type Located = { readonly ok: true; readonly entry: ContainerEntry; readonly raw: Uint8Array };

/** How a member is read: held whole; held whole and then as text, under the structural bound; or passed in pieces. */
type Reading = "whole" | "structural" | "pieces";

// A member's compressed bytes: the caps first, judged on the directory's declared sizes before anything is read
// (a size that is not a number is never under a limit), then its local header. A member passed in pieces is never held,
// so what a Worker holds whole does not bound it.
function* locate(size: number, container: Container, want: PartName, reading: Reading): Walk<Located | PartRefusal> {
  const entry = findEntry(container, want);
  if (!entry) return { ok: false, code: "part-absent", name: want };
  const declared = entry.uncompressedSize;
  const name = { name: want };
  if (!(declared <= memberMax)) return overLimit("limit.archive.member_bytes", memberMax, { ...name, declared });
  const total = declaredTotal(container);
  if (!(total <= archiveTotalMax))
    return overLimit("limit.archive.unpacked_bytes", archiveTotalMax, { ...name, declared: total });
  // A declared size beyond the ratio's reach of the compressed one is malformed, a zero compressed size included.
  if (!(declared <= entry.compressedSize * archiveRatioMax))
    return overLimit("limit.archive.ratio", archiveRatioMax, { ...name, declared });
  if (reading === "structural" && !(declared <= structuralPartMax))
    return overLimit<MemberLimitKey>("limit.office.structural_part_bytes", structuralPartMax, { ...name, declared });
  if (reading !== "pieces" && declared > memberInline)
    return {
      ok: false,
      code: "over-inline-bound",
      key: "limit.archive.member_bytes",
      bound: memberInline,
      ...name,
      declared,
    };

  const lh = entry.localHeaderOffset;
  if (!(lh + 30 <= size)) return { ok: false, code: "local-header-invalid", name: want };
  const head = yield [lh, 30];
  if (u32(head, 0) !== sigLocal) return { ok: false, code: "local-header-invalid", name: want };
  const dataStart = lh + 30 + u16(head, 26) + u16(head, 28);
  if (!(dataStart + entry.compressedSize <= size)) return { ok: false, code: "member-truncated", name: want };
  // ZipCrypto (bits 0, 6, 13) and AES (method 99) are encrypted. The directory's flags decide; an entry without them
  // (a container assembled by a caller) is judged by its local header's.
  const flags = (entry as Flagged)[flagsKey] ?? u16(head, 6);
  if ((flags & 0x2041) !== 0 || entry.method === 99) return { ok: false, code: "member-encrypted", name: want };
  if (entry.method !== 0 && entry.method !== 8)
    return { ok: false, code: "unsupported-compression-method", method: entry.method, name: want };
  const raw = yield [dataStart, entry.compressedSize];
  return { ok: true, entry, raw };
}

async function locatePart(
  source: Source,
  container: Container,
  want: PartName,
  reading: Reading,
): Promise<Located | PartRefusal> {
  if (!isRangeSource(source)) {
    const b = toBytes(source);
    return runSync(locate(b.length, container, want, reading), b);
  }
  const src = sourceOf(source);
  if (!src) return { ok: false, code: "source-unreadable", name: want };
  try {
    return await runAsync(locate(src.size, container, want, reading), src);
  } catch {
    return { ok: false, code: "source-unreadable", name: want };
  }
}

/** No byte of deflate comes to more than this many. */
const DEFLATE_MOST = 1032;

// Inflates at most `limit + 1` bytes: output past the declared size is already a mismatch, so a compression bomb is
// stopped there rather than run to its end. Null when the deflate stream did not complete.
async function inflateRaw(u8: Uint8Array, limit: number): Promise<{ bytes: Uint8Array } | { over: number } | null> {
  try {
    let fed = false;
    const reader = pulledStream(() => {
      if (fed) return null;
      fed = true;
      return u8;
    })
      .pipeThrough(inflater())
      .getReader();
    // Written where it stays, so that a large part isn't held twice.
    // What it declares is the file's word: no more is made than its bytes can come to.
    const bytes = new Uint8Array(Math.min(limit, u8.length * DEFLATE_MOST));
    let total = 0;
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      if (total + r.value.length > limit) {
        reader.cancel().catch(() => {});
        return { over: total + r.value.length };
      }
      bytes.set(r.value, total);
      total += r.value.length;
    }
    return { bytes: bytes.subarray(0, total) };
  } catch {
    return null;
  }
}

export function readPart(source: Source, container: Container, name: string): Promise<PartBytes | PartRefusal> {
  return readPartOf(source, container, name, false);
}

/** `readPart`, with `structural` for a part this package decodes to text itself, held to the structural bound. */
export async function readPartOf(
  source: Source,
  container: Container,
  name: string,
  structural: boolean,
): Promise<PartBytes | PartRefusal> {
  const want = normalizePartName(name);
  const found = await locatePart(source, container, want, structural ? "structural" : "whole");
  if (!found.ok) return found;
  const { entry, raw } = found;
  let out: Uint8Array;
  if (entry.method === 0) {
    out = raw.slice();
  } else {
    const got = await inflateRaw(raw, entry.uncompressedSize);
    if (got === null) return { ok: false, code: "inflate-failed", name: want };
    if ("over" in got)
      return { ok: false, code: "size-mismatch", name: want, expected: entry.uncompressedSize, got: got.over };
    out = got.bytes;
  }
  if (out.length !== entry.uncompressedSize)
    return { ok: false, code: "size-mismatch", name: want, expected: entry.uncompressedSize, got: out.length };
  if (crc32(out) !== entry.crc32) return { ok: false, code: "crc-mismatch", name: want };
  return { ok: true, bytes: out };
}

// ---- members read in pieces ----

// A piece is cut at about this many characters when a cut point exists; the most a reader carries waiting for one is
// the piece bound.
const pieceChars = 1 << 20;
const pieceMaxChars = boundOf("office", "piece_chars");
// The window the stored or deflated bytes are fed through.
const inflateWindow = 1 << 20;

type PiecesAnswer = { readonly ok: true; readonly size: number } | PartRefusal | PieceRefused | PieceUnbounded;

export async function readPartPieces(
  source: Source,
  container: Container,
  name: string,
  cut: PieceCut,
  onPiece: (piece: string) => unknown,
): Promise<PiecesAnswer> {
  const want = normalizePartName(name);
  const found = await locatePart(source, container, want, "pieces");
  if (!found.ok) return found;
  const { entry, raw } = found;
  const declared = entry.uncompressedSize;

  let textDecoder: Decoder | null = null;
  let head: Uint8Array[] = [];
  let headLen = 0;
  let crc = 0xffffffff;
  let size = 0;
  let buf = "";
  let failure: PiecesAnswer | null = null;

  // A promise the caller returns is awaited before the next piece is made, so a reader can yield between pieces.
  const give = async (piece: string): Promise<boolean> => {
    try {
      await onPiece(piece);
      return true;
    } catch {
      failure = { ok: false, code: "reader-failed", name: want };
      return false;
    }
  };
  const text = async (chunk: Uint8Array): Promise<boolean> => {
    buf += (textDecoder as Decoder).decode(chunk, { stream: true });
    while (buf.length >= pieceChars) {
      const at = cut(buf);
      if (!(at > 0)) {
        if (buf.length > pieceMaxChars) {
          failure = { ok: false, code: "piece-unbounded", name: want, size: declared, final: true };
          return false;
        }
        break;
      }
      const piece = buf.slice(0, at);
      buf = buf.slice(at);
      if (!(await give(piece))) return false;
    }
    return true;
  };
  // The encoding is read once, from the member's first bytes; the text itself is not judged, since it is never held.
  const open = async (): Promise<boolean> => {
    const all = new Uint8Array(headLen);
    let at = 0;
    for (const c of head) {
      all.set(c, at);
      at += c.length;
    }
    head = [];
    const seen = sniffEncoding(all, { declared: null, kind: "xml", detect: false });
    if (!seen.ok) {
      failure = { ok: false, code: "encoding-unsupported", name: want };
      return false;
    }
    textDecoder = decoder(seen.encoding);
    return await text(all);
  };
  const take = async (chunk: Uint8Array): Promise<boolean> => {
    size += chunk.length;
    if (size > declared) {
      failure = { ok: false, code: "size-mismatch", name: want, expected: declared, got: size };
      return false;
    }
    crc = crcUpdate(crc, chunk);
    if (textDecoder) return await text(chunk);
    head.push(chunk);
    headLen += chunk.length;
    return headLen >= sniffBytes ? await open() : true;
  };

  try {
    if (entry.method === 0) {
      for (let at = 0; at < raw.length; at += inflateWindow) {
        if (!(await take(raw.subarray(at, at + inflateWindow)))) break;
      }
    } else {
      let at = 0;
      const reader = pulledStream(() => {
        if (at >= raw.length) return null;
        const w = raw.subarray(at, at + inflateWindow);
        at += inflateWindow;
        return w;
      })
        .pipeThrough(inflater())
        .getReader();
      try {
        for (;;) {
          const r = await reader.read();
          if (r.done) break;
          if (!(await take(r.value))) {
            reader.cancel().catch(() => {});
            break;
          }
        }
      } catch {
        return failure ?? { ok: false, code: "inflate-failed", name: want };
      }
    }
    if (failure) return failure;
    if (!textDecoder && headLen && !(await open())) return failure ?? { ok: false, code: "reader-failed", name: want };
    if (textDecoder) buf += (textDecoder as Decoder).decode();
    if (buf.length && !(await give(buf))) return failure ?? { ok: false, code: "reader-failed", name: want };
  } catch {
    return failure ?? { ok: false, code: "reader-failed", name: want };
  }
  if (size !== declared) return { ok: false, code: "size-mismatch", name: want, expected: declared, got: size };
  if ((crc ^ 0xffffffff) >>> 0 !== entry.crc32) return { ok: false, code: "crc-mismatch", name: want };
  return { ok: true, size };
}

export { runAsync, runSync };

/** The limit a member was refused on, as a field to spread, or nothing. */
export function keyOf(r: PartRefusal): { readonly key?: MemberLimitKey } {
  return r.code === "over-limit" ? { key: r.key } : {};
}
