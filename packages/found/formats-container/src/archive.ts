// An archive is a capture, and each member that can be cut out unambiguously is a capture of its own. Everything here
// serves "unambiguously": the listing reads the archive as the most careful tool would, checks every local header
// against the central directory, and names anything two honest tools could read two ways; the cut proves each member
// by its size, its CRC-32 and the end of its deflate stream, hashing it as it passes. A name is the archive's claim,
// stated and never used as a path; a member is addressed by its index.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type {
  AmbiguityDetail,
  ArchiveListing,
  ArchiveRefusal,
  ArchiveRow,
  CorruptDetail,
  CutRefused,
  MemberCorrupt,
  MemberCut,
  NameEncoding,
  RowVerdict,
  Sha256Hex,
  Source,
  StructureCode,
} from "../contract.ts";
import { crcUpdate, sigCentral, sigDescriptor, sigEocd, sigLocal, sigZip64Locator, u16, u32, u64 } from "./bytes.ts";
import { hex } from "./images.ts";
import { decoder, digestStream, inflater } from "./platform.ts";
import {
  archiveDirectoryMax,
  archiveNameMax,
  archiveRatioMax,
  archiveTotalMax,
  type CentralValues,
  centralValues,
  endFields,
  memberMax,
  needsZip64,
  overLimit,
  parseEocd,
  type Ranged,
  sourceOf,
  Unreadable,
  zip64End,
  zip64Extra,
  zip64RecordOffset,
  zip64Sentinels,
} from "./zip.ts";

const archiveEntriesMax = boundOf("archive", "members");

// Code page 437's upper half, for names stored without the UTF-8 flag; the lower half is ASCII.
const cp437High =
  "ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐" +
  "└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00a0";

function cp437(bytes: Uint8Array): string {
  let s = "";
  for (const x of bytes) s += x < 0x80 ? String.fromCharCode(x) : cp437High[x - 0x80];
  return s;
}

const utf8Strict = decoder("utf-8", true);
const latin1 = decoder("latin1");
const sameBytes = (a: Uint8Array, b: Uint8Array): boolean => a.length === b.length && a.every((x, i) => x === b[i]);

// The stated MS-DOS date and time, with no zone; null when the fields name no real instant.
function dosTime(time: number, date: number): string | null {
  const y = 1980 + (date >>> 9);
  const mo = (date >>> 5) & 15;
  const d = date & 31;
  const h = time >>> 11;
  const mi = (time >>> 5) & 63;
  const s = (time & 31) * 2;
  const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mo - 1];
  if (!days || d < 1 || d > days || h > 23 || mi > 59 || s > 59) return null;
  const p = (n: number): string => String(n).padStart(2, "0");
  return `${y}-${p(mo)}-${p(d)}T${p(h)}:${p(mi)}:${p(s)}`;
}

// A name that could reach outside a directory if used as a path: a `..` segment, a leading `/` or `\`, a drive letter,
// a `\` or a NUL.
function pathUnsafe(name: string): boolean {
  return /^[/\\]/.test(name) || /^[A-Za-z]:/.test(name) || /[\\\0]/.test(name) || name.split(/[/\\]/).includes("..");
}

type Row = { -readonly [K in keyof ArchiveRow]: ArchiveRow[K] };

export async function listArchive(source: Source): Promise<ArchiveListing | ArchiveRefusal> {
  try {
    const src = sourceOf(source);
    if (!src) return { ok: false, code: "source-unreadable", entries: null };
    return await listFrom(src);
  } catch {
    return { ok: false, code: "source-unreadable", entries: null };
  }
}

const refusal = (code: StructureCode): ArchiveRefusal => ({ ok: false, code, entries: null });
const ambiguous = (detail: AmbiguityDetail, entries: ArchiveRow[] | null): ArchiveRefusal => ({
  ok: false,
  code: "archive-ambiguous",
  detail,
  entries,
});

type Record_ = {
  readonly nameBytes: Uint8Array;
  readonly values: CentralValues;
  readonly madeBy: number;
  readonly flags: number;
  readonly method: number;
  readonly time: number;
  readonly date: number;
  readonly crc: number;
  readonly external: number;
};

async function listFrom(src: Ranged): Promise<ArchiveListing | ArchiveRefusal> {
  const { size } = src;
  if (size < 22) return refusal("too-short-for-zip");

  // The end record: an offset holding the signature whose comment length reaches exactly the archive's end. Two such
  // are two archives in one file, which tools resolve differently, so the file is not read as one.
  const winStart = Math.max(0, size - 22 - 0xffff);
  const win = await src.read(winStart, size - winStart);
  const candidates: number[] = [];
  for (let p = win.length - 22; p >= 0; p--) {
    if (u32(win, p) === sigEocd && p + 22 + u16(win, p + 20) === win.length) candidates.push(winStart + p);
  }
  const eocd = candidates[0];
  if (eocd === undefined) return refusal("eocd-not-found");
  if (candidates.length > 1) return ambiguous("several-eocd-candidates", null);
  const end = parseEocd(win, eocd - winStart);
  let { diskEntries, totalEntries, cdSize, cdOffset } = end;
  let directoryEnd = eocd;
  let zip64 = false;

  // ZIP64 is read whenever its locator stands before the EOCD, and required when the EOCD holds a sentinel; where both
  // records state a field, they must agree.
  const locAt = eocd - 20;
  const loc = locAt >= 0 ? await src.read(locAt, 20) : null;
  const hasLocator = !!loc && u32(loc, 0) === sigZip64Locator;
  if (needsZip64(end) || hasLocator) {
    const recAt = zip64RecordOffset(loc);
    const z =
      Number.isFinite(recAt) && recAt + 56 <= locAt ? zip64End(loc, locAt, await src.read(recAt, 56), recAt) : null;
    if (!z) return refusal("zip64-record-invalid");
    for (const k of endFields) {
      if (end[k] !== zip64Sentinels[k] && end[k] !== z[k]) return ambiguous("directory-disagrees-with-eocd", null);
    }
    ({ diskEntries, totalEntries, cdSize, cdOffset } = z);
    directoryEnd = z.recordOffset;
    zip64 = true;
  }
  if (diskEntries !== totalEntries) return refusal("multi-disk-unsupported");
  if (totalEntries > archiveEntriesMax)
    return { ...overLimit("limit.archive.members", archiveEntriesMax), entries: null };
  if (cdSize > archiveDirectoryMax)
    return { ...overLimit("limit.archive.directory", archiveDirectoryMax), entries: null };
  if (cdOffset + cdSize > directoryEnd) return refusal("central-directory-truncated");

  // The central directory is the sole authority.
  const cd = await src.read(cdOffset, cdSize);
  const records: Record_[] = [];
  let p = 0;
  for (let i = 0; i < totalEntries; i++) {
    if (p + 46 > cd.length || u32(cd, p) !== sigCentral) return refusal("central-directory-truncated");
    const nameLen = u16(cd, p + 28);
    const extraLen = u16(cd, p + 30);
    const commentLen = u16(cd, p + 32);
    if (nameLen > archiveNameMax) return { ...overLimit("limit.archive.name", archiveNameMax), entries: null };
    if (p + 46 + nameLen + extraLen + commentLen > cd.length) return refusal("central-directory-truncated");
    const nameBytes = cd.subarray(p + 46, p + 46 + nameLen);
    const values = centralValues(cd, p, cd.subarray(p + 46 + nameLen, p + 46 + nameLen + extraLen));
    if (!values) return refusal("zip64-record-invalid");
    records.push({
      nameBytes,
      values,
      madeBy: u16(cd, p + 4),
      flags: u16(cd, p + 8),
      method: u16(cd, p + 10),
      time: u16(cd, p + 12),
      date: u16(cd, p + 14),
      crc: u32(cd, p + 16),
      external: u32(cd, p + 38),
    });
    p += 46 + nameLen + extraLen + commentLen;
  }
  // The records must fill the declared directory exactly, and the directory must end where the end records begin:
  // bytes left between them are where a prefixed or concatenated archive shows itself, which other readers would
  // shift every offset by and this one would not.
  const directoryFilled = p === cd.length && cdOffset + cdSize === directoryEnd;

  // Local headers are read in the order they lie in the file, so a source fetching parts of a file reads each part
  // once; the rows keep the directory's order.
  const entries: Row[] = records.map((r, index) => rowOf(index, r));
  const ranges: [number, number][] = [];
  let outOfRange = false;
  const physical = entries.map((_, i) => i).sort((a, b) => entries[a]!.localOffset - entries[b]!.localOffset || a - b);
  for (const i of physical) {
    const row = entries[i]!;
    const local = await crossCheck(src, records[i]!, row, cdOffset);
    if (local.outOfRange) outOfRange = true;
    ranges.push(local.range);
    row.verdict = verdictOf(row, local.agrees);
    if (row.verdict === "over-limit") {
      const ratio = row.uncompressed <= memberMax;
      Object.assign(row, {
        key: ratio ? "limit.archive.ratio" : "limit.archive.member_bytes",
        limit: ratio ? archiveRatioMax : memberMax,
        final: true,
      });
    }
  }
  const shared = new Map<string, number>();
  for (const row of entries) shared.set(row.nameRaw, (shared.get(row.nameRaw) ?? 0) + 1);
  for (const row of entries) row.nameShared = shared.get(row.nameRaw) ?? 1;

  if (!directoryFilled) return ambiguous("directory-disagrees-with-eocd", entries);
  if (outOfRange) return ambiguous("entry-out-of-range", entries);
  ranges.sort((a, b) => a[0] - b[0]);
  for (let i = 1, reach = ranges[0]?.[1] ?? 0; i < ranges.length; i++) {
    const r = ranges[i]!;
    if (r[0] < reach) return ambiguous("entries-overlap", entries);
    reach = Math.max(reach, r[1]);
  }

  let declaredTotal = 0;
  for (const row of entries) if (row.kind === "file") declaredTotal += row.uncompressed;
  const listing: ArchiveListing = { ok: true, entries, count: entries.length, declaredTotal, zip64, verdict: "ok" };
  if (declaredTotal > archiveTotalMax) {
    return {
      ...listing,
      verdict: "over-limit",
      key: "limit.archive.unpacked_bytes",
      limit: archiveTotalMax,
      final: true,
    };
  }
  return listing;
}

function rowOf(index: number, r: Record_): Row {
  let name: string | null;
  let nameEncoding: NameEncoding;
  if (r.flags & 0x0800) {
    try {
      name = utf8Strict.decode(r.nameBytes);
      nameEncoding = "utf-8";
    } catch {
      name = null;
      nameEncoding = "utf-8-invalid";
    }
  } else {
    name = cp437(r.nameBytes);
    nameEncoding = "cp437";
  }
  const asStated = name ?? latin1.decode(r.nameBytes);
  const unixType = r.madeBy >>> 8 === 3 ? (r.external >>> 16) & 0o170000 : 0;
  const last = r.nameBytes[r.nameBytes.length - 1];
  return {
    index,
    nameRaw: hex(r.nameBytes),
    name,
    nameEncoding,
    nameShared: 1,
    pathUnsafe: pathUnsafe(asStated),
    method: r.method,
    flags: r.flags,
    crc32: r.crc,
    compressed: r.values.compressed,
    uncompressed: r.values.uncompressed,
    localOffset: r.values.offset,
    dataOffset: null,
    dosTime: dosTime(r.time, r.date),
    kind: last === 0x2f ? "dir" : unixType === 0o120000 ? "symlink" : "file",
    encrypted: (r.flags & 0x2041) !== 0 || r.method === 99,
    verdict: "ok",
  };
}

// The local header, and under bit 3 the data descriptor, against the central directory: whether they agree, the
// entry's byte range, and whether any of it runs past the archive's end or into the directory. Reads only structures.
async function crossCheck(
  src: Ranged,
  r: Record_,
  row: Row,
  cdOffset: number,
): Promise<{ agrees: boolean; outOfRange: boolean; range: [number, number] }> {
  const lo = row.localOffset;
  if (lo + 30 > cdOffset) return { agrees: false, outOfRange: true, range: [lo, lo + 30] };
  const lh = await src.read(lo, 30);
  if (u32(lh, 0) !== sigLocal) return { agrees: false, outOfRange: false, range: [lo, lo + 30] };
  const nameLen = u16(lh, 26);
  const extraLen = u16(lh, 28);
  const dataOffset = lo + 30 + nameLen + extraLen;
  if (dataOffset > cdOffset) return { agrees: false, outOfRange: true, range: [lo, dataOffset] };
  row.dataOffset = dataOffset;
  const ne = await src.read(lo + 30, nameLen + extraLen);
  const localZip64 = zip64Extra(ne.subarray(nameLen), { uncompressed: true, compressed: true });
  let agrees = sameBytes(ne.subarray(0, nameLen), r.nameBytes) && u16(lh, 6) === r.flags && u16(lh, 8) === r.method;
  let end = dataOffset + row.compressed;
  if (end > cdOffset) return { agrees, outOfRange: true, range: [lo, end] };

  if (r.flags & 0x0008) {
    // The descriptor follows the data: an optional signature, the CRC-32, then both sizes, eight bytes each when the
    // local header carries ZIP64.
    const width = localZip64 ? 8 : 4;
    const avail = Math.min(4 + 4 + 2 * width, cdOffset - end);
    const d = await src.read(end, avail);
    const signed = avail >= 4 && u32(d, 0) === sigDescriptor;
    const length = (signed ? 4 : 0) + 4 + 2 * width;
    if (length > avail) return { agrees, outOfRange: true, range: [lo, end + length] };
    const q = signed ? 4 : 0;
    const read = (at: number): number => (width === 8 ? u64(d, at) : u32(d, at));
    agrees =
      agrees && u32(d, q) === row.crc32 && read(q + 4) === row.compressed && read(q + 4 + width) === row.uncompressed;
    end += length;
  } else {
    let compressed = u32(lh, 18);
    let uncompressed = u32(lh, 22);
    if (compressed === 0xffffffff || uncompressed === 0xffffffff) {
      if (!localZip64) agrees = false;
      else {
        compressed = localZip64.compressed ?? Number.NaN;
        uncompressed = localZip64.uncompressed ?? Number.NaN;
      }
    }
    agrees = agrees && u32(lh, 14) === row.crc32 && compressed === row.compressed && uncompressed === row.uncompressed;
  }
  return { agrees, outOfRange: false, range: [lo, end] };
}

// The first verdict that applies; a symbolic link is named, never followed.
// canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
function verdictOf(row: Row, agrees: boolean): RowVerdict {
  if (row.kind === "dir") return "directory";
  if (row.kind === "symlink") return "symlink";
  if (row.encrypted) return "member-encrypted";
  if (row.method !== 0 && row.method !== 8) return "member-method-unsupported";
  if (!agrees) return "member-ambiguous";
  if (row.uncompressed > memberMax) return "over-limit";
  if (row.uncompressed > row.compressed * archiveRatioMax) return "over-limit";
  return "ok";
}

// ---- SHA-256, streamed ----

// The platform's digest takes a whole buffer, and a member may be far larger than a Worker holds, so the cut hashes
// as the bytes pass: through the host's `DigestStream` where it has one, else through the FIPS 180-4 compression
// function below.
const shaK = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98,
  0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
  0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8,
  0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
  0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819,
  0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
  0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7,
  0xc67178f2,
]);

type Hasher = { update(u8: Uint8Array): void | Promise<void>; finish(): Promise<Sha256Hex> };

function sha256Js(): Hasher {
  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  const block = new Uint8Array(64);
  let filled = 0;
  let length = 0;
  const rotr = (x: number, n: number): number => (x >>> n) | (x << (32 - n));
  const compress = (m: Uint8Array, at: number): void => {
    for (let t = 0; t < 16; t++)
      w[t] = (m[at + 4 * t]! << 24) | (m[at + 4 * t + 1]! << 16) | (m[at + 4 * t + 2]! << 8) | m[at + 4 * t + 3]!;
    for (let t = 16; t < 64; t++) {
      const a = w[t - 15]!;
      const b = w[t - 2]!;
      w[t] =
        (w[t - 16]! + (rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3)) + w[t - 7]! + (rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10))) |
        0;
    }
    let [a, b, c, d, e, f, g, hh] = h as unknown as number[] as [
      number,
      number,
      number,
      number,
      number,
      number,
      number,
      number,
    ];
    for (let t = 0; t < 64; t++) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + shaK[t]! + w[t]!) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) | 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) | 0;
    }
    h[0]! += a;
    h[1]! += b;
    h[2]! += c;
    h[3]! += d;
    h[4]! += e;
    h[5]! += f;
    h[6]! += g;
    h[7]! += hh;
  };
  return {
    update(u8) {
      length += u8.length;
      let i = 0;
      if (filled) {
        const take = Math.min(64 - filled, u8.length);
        block.set(u8.subarray(0, take), filled);
        filled += take;
        i = take;
        if (filled < 64) return;
        compress(block, 0);
        filled = 0;
      }
      for (; i + 64 <= u8.length; i += 64) compress(u8, i);
      block.set(u8.subarray(i), 0);
      filled = u8.length - i;
    },
    async finish() {
      const bits = length * 8;
      const tail = new Uint8Array(filled < 56 ? 64 : 128);
      tail.set(block.subarray(0, filled));
      tail[filled] = 0x80;
      const v = new DataView(tail.buffer);
      v.setUint32(tail.length - 8, Math.floor(bits / 0x100000000));
      v.setUint32(tail.length - 4, bits >>> 0);
      for (let at = 0; at < tail.length; at += 64) compress(tail, at);
      return Array.from(h, (x) => x.toString(16).padStart(8, "0")).join("") as Sha256Hex;
    },
  };
}

function sha256Stream(): Hasher {
  const stream = digestStream();
  if (!stream) return sha256Js();
  const writer = stream.getWriter();
  return {
    update: (u8) => writer.write(u8.slice()),
    async finish() {
      await writer.close();
      return hex(new Uint8Array(await stream.digest)) as Sha256Hex;
    },
  };
}

// ---- the cut ----

type CutAnswer = MemberCut | CutRefused | MemberCorrupt;

const refusedVerdicts: readonly Exclude<RowVerdict, "ok">[] = [
  "directory",
  "symlink",
  "member-encrypted",
  "member-method-unsupported",
  "member-ambiguous",
  "over-limit",
];

export function streamMember(
  source: Source,
  row: ArchiveRow,
): { readonly chunks: AsyncIterable<Uint8Array>; readonly done: Promise<CutAnswer> } {
  let settle: (answer: CutAnswer) => void = () => {};
  const done = new Promise<CutAnswer>((resolve) => {
    settle = resolve;
  });
  const r = row as Partial<ArchiveRow> | null | undefined;
  const index = typeof r === "object" && r !== null && Number.isSafeInteger(r.index) ? (r.index as number) : null;
  const valid =
    typeof r === "object" &&
    r !== null &&
    Number.isSafeInteger(r.index) &&
    Number.isSafeInteger(r.dataOffset) &&
    (r.dataOffset as number) >= 0 &&
    Number.isSafeInteger(r.compressed) &&
    (r.compressed as number) >= 0 &&
    Number.isSafeInteger(r.uncompressed) &&
    (r.uncompressed as number) >= 0 &&
    Number.isInteger(r.crc32) &&
    (r.method === 0 || r.method === 8);
  let early: CutRefused | null = null;
  const verdict: unknown = typeof r === "object" && r !== null ? r.verdict : undefined;
  if (verdict !== "ok") {
    const known = refusedVerdicts.find((v) => v === verdict);
    early = { ok: false, code: known ?? "row-invalid", index };
    if (verdict === "over-limit" && r?.key !== undefined && r.limit !== undefined)
      early = { ...early, key: r.key, limit: r.limit, final: true };
  } else if (!valid) {
    early = { ok: false, code: "row-invalid", index };
  }
  if (early) settle(early);

  let started = false;
  const chunks: AsyncIterable<Uint8Array> = {
    [Symbol.asyncIterator]() {
      if (started || early) return (async function* () {})();
      started = true;
      return relay(cut(source, row), settle, row.index);
    },
  };
  return { chunks, done };
}

// Yields what `inner` yields; when it ends or the consumer stops, drains the rest unyielded and settles with its
// answer. Should `inner` ever throw, the cut is stated unread rather than left unsettled.
async function* relay(
  inner: AsyncGenerator<Uint8Array, CutAnswer, void>,
  settle: (answer: CutAnswer) => void,
  index: number,
): AsyncGenerator<Uint8Array, void, void> {
  const unread: CutRefused = { ok: false, code: "source-unreadable", index };
  let result: CutAnswer | null = null;
  try {
    for (;;) {
      const step = await inner.next();
      if (step.done) {
        result = step.value ?? unread;
        break;
      }
      yield step.value;
    }
  } catch {
    result = unread;
  } finally {
    try {
      while (!result) {
        const step = await inner.next();
        if (step.done) result = step.value ?? unread;
      }
    } catch {
      result = unread;
    }
    settle(result);
  }
}

const cutWindow = 1 << 20;

async function* cut(source: Source, row: ArchiveRow): AsyncGenerator<Uint8Array, CutAnswer, void> {
  const corrupt = (detail: CorruptDetail): MemberCorrupt => ({
    ok: false,
    code: "member-corrupt",
    detail,
    index: row.index,
  });
  const unreadable: CutRefused = { ok: false, code: "source-unreadable", index: row.index };
  const src = sourceOf(source);
  if (!src) return unreadable;
  const declared = row.uncompressed;
  const dataOffset = row.dataOffset ?? 0;
  let crc = 0xffffffff;
  let size = 0;
  const sha = sha256Stream();
  const take = async (u8: Uint8Array): Promise<void> => {
    crc = crcUpdate(crc, u8);
    size += u8.length;
    await sha.update(u8);
  };
  async function* windows(): AsyncGenerator<Uint8Array, void, void> {
    for (let off = 0; off < row.compressed; off += cutWindow) {
      const at = dataOffset + off;
      const length = Math.min(cutWindow, row.compressed - off);
      if (at + length > (src as Ranged).size) throw new Unreadable();
      yield await (src as Ranged).read(at, length);
    }
  }
  const finish = async (): Promise<CutAnswer> => {
    if (size !== declared) return corrupt("size-mismatch");
    if ((crc ^ 0xffffffff) >>> 0 !== row.crc32) return corrupt("crc-mismatch");
    return { ok: true, sha256: await sha.finish(), crc32: row.crc32, size };
  };

  if (row.method === 0) {
    try {
      for await (const w of windows()) {
        if (size + w.length > declared) return corrupt("over-declared-size");
        const piece = w.slice();
        await take(piece);
        yield piece;
      }
    } catch {
      return unreadable;
    }
    return finish();
  }

  // Deflate: windows are written into the inflater while its output is read, so one window and one output chunk are
  // held at a time. An inflater error after the whole declared member came out whole means the deflate stream did not
  // end exactly at the data's end (trailing bytes, or no final block); before that, the stream failed.
  let ds: ReturnType<typeof inflater>;
  try {
    ds = inflater();
  } catch {
    return corrupt("inflate-failed");
  }
  const writer = ds.writable.getWriter();
  const reader = ds.readable.getReader();
  let sourceFailed = false;
  let fedAll = false;
  const feeding = (async () => {
    try {
      for await (const w of windows()) await writer.write(w);
      await writer.close();
      fedAll = true;
    } catch (e) {
      if (e instanceof Unreadable) sourceFailed = true;
      writer.abort().catch(() => {});
    }
  })();
  let inflateError = false;
  try {
    for (;;) {
      const r = await reader.read();
      if (r.done) break;
      if (size + r.value.length > declared) {
        reader.cancel().catch(() => {});
        await feeding;
        return corrupt("over-declared-size");
      }
      await take(r.value);
      yield r.value;
    }
  } catch {
    inflateError = true;
  }
  await feeding;
  if (sourceFailed) return unreadable;
  if (inflateError || !fedAll) {
    const whole = size === declared && (crc ^ 0xffffffff) >>> 0 === row.crc32;
    return corrupt(whole ? "stream-end-mismatch" : "inflate-failed");
  }
  return finish();
}
