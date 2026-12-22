// The packed archives read as one: what each format's own structures list, and the files cut out of it in one pass. A
// TAR inside a compressed file is seen through, since the two are one archive to whoever made it; an archive inside an
// archive is a file of it, which the caller opens in its turn.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type {
  PackedArchive,
  PackedCut,
  PackedCutCode,
  PackedFormat,
  PackedListing,
  PackedMember,
  PackedOptions,
  PackedOverInline,
  PackedRefusal,
  PackedRow,
  Source,
} from "../../contract.ts";
import { relay, sha256Hasher } from "../archive.ts";
import { archiveDirectoryMax, archiveTotalMax, overLimit, type Ranged, sourceOf, Unreadable } from "../zip.ts";
import { bunzip2 } from "./bzip2.ts";
import { Crc32 } from "./checks.ts";
import { type GzipSays, gunzip, gzipHeader } from "./gzip.ts";
import { type Found, isRowOf, membersMax, rowsOf } from "./row.ts";
import { readSevenZip, type SevenZip, magic as sevenZipMagic } from "./seven-zip.ts";
import { Ambiguous, type ByteStream, Fault, FileRange, Input, Over } from "./stream.ts";
import { blockSize, isHeader, tarEntries } from "./tar.ts";
import { unxz } from "./xz.ts";
import { unzstd } from "./zstd.ts";

type Compressed = Exclude<PackedFormat, "tar" | "seven-zip">;

const signatures: Readonly<Record<Exclude<PackedFormat, "tar">, readonly number[]>> = {
  gzip: [0x1f, 0x8b],
  bzip2: [0x42, 0x5a, 0x68],
  xz: [0xfd, 0x37, 0x7a, 0x58, 0x5a, 0x00],
  zstd: [0x28, 0xb5, 0x2f, 0xfd],
  "seven-zip": sevenZipMagic,
};

const windowAllowed = (options: PackedOptions | undefined): number =>
  options?.windowBytes ?? boundOf("archive", "window_bytes");

const overInline = (declared: number, bound: number): PackedOverInline => ({
  ok: false,
  code: "over-inline-bound",
  key: "limit.archive.window_bytes",
  bound,
  declared,
});

// ---- the listing ----

// Headers and padding come out of a compressed TAR beside its files, so what comes out is held to this and the files'
// own sizes to the published limit.
const streamMax = archiveTotalMax + archiveDirectoryMax + membersMax * 2 * blockSize;

function heldTo(from: ByteStream, max: number): ByteStream {
  let size = 0;
  return {
    async next() {
      const chunk = await from.next();
      size += chunk?.length ?? 0;
      if (size > max) throw new Over("limit.archive.unpacked_bytes", archiveTotalMax);
      return chunk;
    },
  };
}

async function opened(
  format: Compressed,
  input: Input,
  allowed: number,
): Promise<{ readonly says: GzipSays; readonly content: ByteStream }> {
  const nothing: GzipSays = { name: null, modified: null };
  if (format === "gzip") return { says: await gzipHeader(input), content: gunzip(input) };
  if (format === "bzip2") return { says: nothing, content: bunzip2(input) };
  if (format === "xz") return { says: nothing, content: unxz(input, allowed) };
  return { says: nothing, content: unzstd(input, allowed) };
}

async function all(entries: AsyncIterable<Found>): Promise<Found[]> {
  const found: Found[] = [];
  for await (const entry of entries) found.push(entry);
  return found;
}

/** The one file a compressed file holds that is not a TAR. */
const onlyFile = (says: GzipSays, size: number, crc32: number): Found => ({
  ...says,
  encoding: null,
  kind: "file",
  size,
  crc32,
  encrypted: false,
  unread: false,
  offset: 0,
});

const everything = (src: Ranged): Input => new Input(new FileRange(src, 0, src.size));

async function rowsIn(
  src: Ranged,
  format: PackedFormat,
  allowed: number,
): Promise<{ rows: PackedRow[]; tar: boolean }> {
  if (format === "seven-zip") return { rows: rowsOf((await readSevenZip(src, allowed)).found), tar: false };
  const input = everything(src);
  if (format === "tar") return { rows: rowsOf(await all(tarEntries(input))), tar: true };

  const { says, content } = await opened(format, input, allowed);
  const inner = new Input(heldTo(content, streamMax));
  // Only a header tells a TAR from a file, so zeros alone are a file of zeros, though a TAR of no entries may be such.
  const tar = (await inner.fill(blockSize)) && isHeader(inner.buf.subarray(inner.pos, inner.pos + blockSize));
  let rows: PackedRow[];
  if (tar) rows = rowsOf(await all(tarEntries(inner)));
  else {
    const crc = new Crc32();
    let size = 0;
    for (;;) {
      const chunk = await inner.some(1 << 20);
      if (chunk === null) break;
      crc.update(chunk);
      size += chunk.length;
      if (size > archiveTotalMax) throw new Over("limit.archive.unpacked_bytes", archiveTotalMax);
    }
    rows = rowsOf([onlyFile(says, size, crc.value)]);
  }
  // The content was read to its end, so every checksum over it has been met; what follows it belongs to nothing.
  if (!(await input.onlyZerosLeft())) throw new Ambiguous("data-after-end");
  return { rows, tar };
}

async function matches(src: Ranged, format: PackedFormat): Promise<boolean> {
  if (format === "tar") {
    if (src.size < blockSize) return false;
    const b = await src.read(0, blockSize);
    return isHeader(b) || b.every((x) => x === 0);
  }
  const signature = signatures[format];
  if (signature === undefined || src.size < signature.length) return false;
  const b = await src.read(0, signature.length);
  return signature.every((x, i) => b[i] === x);
}

const refusals = {
  truncated: "archive-truncated",
  corrupt: "archive-corrupt",
  unsupported: "archive-method-unsupported",
  encrypted: "archive-encrypted",
  volumes: "multi-disk-unsupported",
} as const;

export async function listPacked(
  source: Source,
  format: PackedFormat,
  options?: PackedOptions,
): Promise<PackedListing | PackedRefusal> {
  const allowed = windowAllowed(options);
  try {
    const src = sourceOf(source);
    if (!src) return { ok: false, code: "source-unreadable" };
    if (!(await matches(src, format))) return { ok: false, code: "not-the-format" };
    const { rows, tar } = await rowsIn(src, format, allowed);
    let declaredTotal = 0;
    for (const row of rows) declaredTotal += row.size;
    return { ok: true, format, tar, entries: rows, count: rows.length, declaredTotal };
  } catch (e) {
    if (e instanceof Unreadable) return { ok: false, code: "source-unreadable" };
    if (e instanceof Over) return overLimit(e.key, e.limit);
    if (e instanceof Ambiguous) return { ok: false, code: "archive-ambiguous", detail: e.detail };
    if (!(e instanceof Fault)) throw e;
    if (e.code === "window") return overInline(e.size, allowed);
    return { ok: false, code: refusals[e.code] };
  }
}

// ---- the cut ----

// Where the wanted files' bytes are read from, in the archive's order. `at` answers the input that holds a row's bytes,
// standing where they begin, or null where the row is none a listing of this archive gives. `ended`, asked once the
// bytes are read, answers whether the file ends there, where only that shows it.
interface Contents {
  at(row: PackedRow): Promise<Input | null>;
  ended?(): Promise<boolean>;
}

function contentsOf(src: Ranged, { format, tar }: PackedArchive, allowed: number): Contents {
  if (format === "seven-zip") return new FromSevenZip(src, allowed);
  if (format === "tar") return new FromTar(async () => everything(src));
  const open = () => opened(format, everything(src), allowed);
  return tar ? new FromTar(async () => new Input((await open()).content)) : new FromOneFile(open);
}

// The headers are read again on the way, as the listing read them, so each row is held against its own.
class FromTar implements Contents {
  readonly #open: () => Promise<Input>;
  #opened: Promise<{ readonly input: Input; readonly entries: AsyncIterator<Found, void> }> | null = null;
  #entry: Found | null = null;
  #index = -1;
  // Headers that failed once are over; asked again, they say why.
  #failure: { readonly why: unknown } | null = null;
  constructor(open: () => Promise<Input>) {
    this.#open = open;
  }
  async at(row: PackedRow): Promise<Input | null> {
    this.#opened ??= this.#open().then((input) => ({ input, entries: tarEntries(input) }));
    const { input, entries } = await this.#opened;
    if (this.#failure) throw this.#failure.why;
    while (this.#index < row.index) {
      try {
        this.#entry = (await entries.next()).value ?? null;
      } catch (why) {
        this.#failure = { why };
        throw why;
      }
      if (this.#entry === null) return null;
      this.#index++;
    }
    return this.#entry && this.#index === row.index && isRowOf(row, this.#entry) ? input : null;
  }
}

class FromOneFile implements Contents {
  readonly #open: () => ReturnType<typeof opened>;
  #input: Input | null = null;
  constructor(open: () => ReturnType<typeof opened>) {
    this.#open = open;
  }
  async at(row: PackedRow): Promise<Input | null> {
    if (row.index !== 0 || row.crc32 === null) return null;
    const { says, content } = await this.#open();
    // The file's size and checksum are known only once it is read, and are held to the row's then.
    if (!isRowOf(row, onlyFile(says, row.size, row.crc32))) return null;
    this.#input = new Input(content);
    return this.#input;
  }
  async ended(): Promise<boolean> {
    return !(await this.#input?.fill(1));
  }
}

class FromSevenZip implements Contents {
  readonly #open: () => Promise<SevenZip>;
  #archive: Promise<SevenZip> | null = null;
  #folder = -1;
  #input: Input | null = null;
  constructor(src: Ranged, allowed: number) {
    this.#open = () => readSevenZip(src, allowed);
  }
  async at(row: PackedRow): Promise<Input | null> {
    this.#archive ??= this.#open();
    const archive = await this.#archive;
    const found = archive.found[row.index];
    const folder = archive.folderOf[row.index];
    if (!found || folder === undefined || !isRowOf(row, found)) return null;
    // An empty file has no bytes to be anywhere.
    if (row.size === 0) return new Input({ next: async () => null });
    if (folder !== this.#folder || this.#input === null) {
      this.#folder = folder;
      this.#input = new Input(archive.open(folder));
    }
    // The rows come in the archive's order, so none lies behind.
    await this.#input.skip(row.offset - this.#input.at);
    return this.#input;
  }
}

const refused = (code: PackedCutCode, index: number | null): PackedCut => ({ ok: false, code, index });

const verdicts: readonly Exclude<PackedRow["verdict"], "ok">[] = [
  "directory",
  "symlink",
  "hard-link",
  "special",
  "member-encrypted",
  "member-method-unsupported",
];

const isSize = (x: unknown): boolean => Number.isSafeInteger(x) && (x as number) >= 0;

// A row as a caller gives it back, which may have been kept and read again meanwhile.
function refusalOf(row: PackedRow): PackedCut | null {
  const r = row as Partial<PackedRow> | null | undefined;
  const index = isSize(r?.index) ? (r?.index as number) : null;
  const verdict: unknown = r?.verdict;
  if (verdict !== "ok") return refused(verdicts.find((v) => v === verdict) ?? "row-invalid", index);
  const whole = index !== null && isSize(r?.size) && isSize(r?.offset) && (r?.crc32 === null || isSize(r?.crc32));
  return whole ? null : refused("row-invalid", index);
}

async function* cut(contents: Contents, row: PackedRow, allowed: number): AsyncGenerator<Uint8Array, PackedCut, void> {
  const { index, size } = row;
  const crc = new Crc32();
  const sha = sha256Hasher();
  try {
    const input = await contents.at(row);
    if (input === null) return refused("row-invalid", index);
    for (let left = size; left > 0; ) {
      const chunk = (await input.some(Math.min(left, 1 << 20)))?.slice();
      if (!chunk) throw new Fault("truncated");
      left -= chunk.length;
      crc.update(chunk);
      await sha.update(chunk);
      yield chunk;
    }
    if (contents.ended && !(await contents.ended())) return refused("row-invalid", index);
  } catch (e) {
    if (e instanceof Unreadable) return refused("source-unreadable", index);
    // Some methods say only as they are read that they are used in a way this package does not undo.
    if (e instanceof Fault && e.code === "unsupported") return refused("member-method-unsupported", index);
    if (e instanceof Fault && e.code === "window") return { ...overInline(e.size, allowed), index };
    if (!(e instanceof Fault || e instanceof Over || e instanceof Ambiguous)) throw e;
    return { ok: false, code: "member-corrupt", detail: "decode-failed", index };
  }
  if (row.crc32 !== null && row.crc32 !== crc.value)
    return { ok: false, code: "member-corrupt", detail: "crc-mismatch", index };
  return { ok: true, sha256: await sha.finish(), crc32: crc.value, size };
}

const none = async function* (): AsyncGenerator<Uint8Array, void, void> {};

export async function* cutPacked(
  source: Source,
  archive: PackedArchive,
  rows: readonly PackedRow[],
  options?: PackedOptions,
): AsyncGenerator<PackedMember, void, void> {
  const allowed = windowAllowed(options);
  const src = sourceOf(source);
  const contents = src && contentsOf(src, archive, allowed);
  const inOrder = [...rows].sort((a, b) => (a?.index ?? -1) - (b?.index ?? -1));
  // The last row that was this archive's, which is not cut again.
  let cutBefore = -1;
  for (const row of inOrder) {
    const twice = row?.index === cutBefore ? refused("row-invalid", cutBefore) : null;
    const early = refusalOf(row) ?? twice ?? (contents ? null : refused("source-unreadable", row.index));
    if (early || !contents) {
      yield { row, chunks: none(), done: Promise.resolve(early ?? refused("source-unreadable", row.index)) };
      continue;
    }
    let settle: (answer: PackedCut) => void = () => {};
    const done = new Promise<PackedCut>((resolve) => {
      settle = resolve;
    });
    const relayed = relay(cut(contents, row, allowed), settle, refused("source-unreadable", row.index));
    let started = false;
    const chunks: AsyncIterable<Uint8Array> = {
      [Symbol.asyncIterator]() {
        if (started) return none();
        started = true;
        return relayed;
      },
    };
    try {
      yield { row, chunks, done };
    } finally {
      // What the caller left unread is read here, so the next file begins where it lies and `done` is settled.
      await relayed.next();
      await relayed.return();
    }
    const ending = await done;
    if (ending.ok || ending.code !== "row-invalid") cutBefore = row.index;
  }
}
