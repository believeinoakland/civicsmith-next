// 7z: packed streams first and a directory last, itself usually compressed. A folder is a run of files compressed as
// one, through a small graph of coders whose inputs are packed streams or other coders' outputs; its files are cut from
// its one output in order, each against its own CRC-32.

import { crc32, u32, u64 } from "../bytes.ts";
import { archiveDirectoryMax, archiveNameMax, archiveTotalMax, type Ranged } from "../zip.ts";
import { bunzip2, bunzip2Bytes } from "./bzip2.ts";
import { undoArm64, undoBcj2, undoDelta, undoX86 } from "./filters.ts";
import { inflate, inflateSpace } from "./inflate.ts";
import { dictionaryOf, probabilityBytes, unlzma, unlzma2 } from "./lzma.ts";
import { type Found, membersMax } from "./row.ts";
import { Ambiguous, type ByteStream, exactly, Fault, FileRange, Input, Over } from "./stream.ts";
import { Window, windowSize } from "./window.ts";

export const magic = [0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c] as const;
const startSize = 32;
const codersMax = 32;
// The inputs of one folder's coders together, as the format's own tools hold them.
const inputsMax = 64;
// The coders, and the packed streams, of an archive as large as any read: the most a file's folder is given by any
// tool, for as many files as are listed. A directory unpacks from almost nothing, so its counts cost nothing to state.
const partsMax = 8 * membersMax;

// ---- the directory's fields ----

class Fields {
  readonly #b: Uint8Array;
  #at = 0;
  constructor(b: Uint8Array) {
    this.#b = b;
  }
  get left(): number {
    return this.#b.length - this.#at;
  }
  bytes(length: number): Uint8Array {
    if (!(length <= this.left)) throw new Fault("corrupt");
    this.#at += length;
    return this.#b.subarray(this.#at - length, this.#at);
  }
  byte(): number {
    return this.bytes(1)[0]!;
  }
  /** A number whose first byte's leading ones say how many bytes follow. */
  number(): number {
    const first = this.byte();
    let value = 0;
    for (let i = 0, mask = 0x80; i < 8; i++, mask >>= 1) {
      if ((first & mask) === 0) {
        value += (first & (mask - 1)) * 2 ** (8 * i);
        break;
      }
      value += this.byte() * 2 ** (8 * i);
    }
    if (!Number.isSafeInteger(value)) throw new Fault("corrupt");
    return value;
  }
  /** A count of things that each take a byte or more of what is left. */
  count(): number {
    const n = this.number();
    if (n > this.left) throw new Fault("corrupt");
    return n;
  }
  flags(count: number): boolean[] {
    const b = this.bytes(Math.ceil(count / 8));
    return Array.from({ length: count }, (_, i) => (b[i >> 3]! & (0x80 >> (i & 7))) !== 0);
  }
  /** As `flags`, after a byte that may say all are set. */
  some(count: number): boolean[] {
    return this.byte() === 0 ? this.flags(count) : new Array<boolean>(count).fill(true);
  }
  crcs(count: number): (number | null)[] {
    return this.some(count).map((set) => (set ? u32(this.bytes(4), 0) : null));
  }
  is(id: number): void {
    if (this.number() !== id) throw new Fault("corrupt");
  }
  /** Data the directory says lies in another stream of its own, which no known tool writes. */
  notElsewhere(): void {
    if (this.byte() !== 0) throw new Fault("unsupported");
  }
}

type Coder = {
  readonly method: string;
  readonly properties: Uint8Array;
  readonly firstIn: number;
  readonly ins: number;
};
type Packed = { readonly start: number; readonly size: number };
type Folder = {
  readonly coders: readonly Coder[];
  /** For each input, the output it takes, or the packed stream. */
  readonly bound: ReadonlyMap<number, number>;
  readonly packed: ReadonlyMap<number, Packed>;
  readonly sizes: readonly number[];
  readonly main: number;
  readonly crc: number | null;
};
type FolderShape = Pick<Folder, "coders" | "bound" | "main"> & { readonly packedIns: readonly number[] };

/** `spare` is told how many coders the folder has, and refuses more than the archive may still have. */
function readFolder(f: Fields, spare: (coders: number) => void): FolderShape {
  const count = f.number();
  if (count === 0 || count > codersMax) throw new Fault("corrupt");
  const coders: Coder[] = [];
  let ins = 0;
  spare(count);
  for (let i = 0; i < count; i++) {
    const head = f.byte();
    if (head & 0xc0) throw new Fault("unsupported");
    const method = Array.from(f.bytes(head & 15), (x) => x.toString(16).padStart(2, "0")).join("");
    const own = head & 0x10 ? f.number() : 1;
    // A coder of several outputs was dropped from the format before it was in use.
    if (head & 0x10 && f.number() !== 1) throw new Fault("unsupported");
    if (own === 0 || ins + own > inputsMax) throw new Fault("corrupt");
    coders.push({ method, firstIn: ins, ins: own, properties: head & 0x20 ? f.bytes(f.number()) : new Uint8Array(0) });
    ins += own;
  }
  const bound = new Map<number, number>();
  const taken = new Set<number>();
  for (let i = 0; i < count - 1; i++) {
    const to = f.number();
    const from = f.number();
    if (to >= ins || from >= count || bound.has(to) || taken.has(from)) throw new Fault("corrupt");
    bound.set(to, from);
    taken.add(from);
  }
  const packedCount = ins - bound.size;
  if (packedCount < 1) throw new Fault("corrupt");
  const free = Array.from({ length: ins }, (_, i) => i).filter((i) => !bound.has(i));
  const packedIns = packedCount === 1 ? free : free.map(() => f.number());
  if (new Set(packedIns).size !== packedCount || packedIns.some((i) => !free.includes(i))) throw new Fault("corrupt");
  const main = coders.findIndex((_, i) => !taken.has(i));
  // Every output but one is taken once, so a coder the main one does not lead to stands in a ring of its own.
  const reached = new Set<number>();
  const reach = (i: number): void => {
    if (reached.has(i)) throw new Fault("corrupt");
    reached.add(i);
    const c = coders[i]!;
    for (let k = c.firstIn; k < c.firstIn + c.ins; k++) {
      const from = bound.get(k);
      if (from !== undefined) reach(from);
    }
  };
  reach(main);
  if (reached.size !== count) throw new Fault("corrupt");
  return { coders, bound, main, packedIns };
}

type Streams = {
  readonly folders: readonly Folder[];
  readonly files: readonly { folder: number; size: number; crc: number | null }[];
};

// The packed streams, the folders over them and the files each folder's output is cut into.
function readStreams(f: Fields, packedEnd: number): Streams {
  const packed: Packed[] = [];
  const folders: Folder[] = [];
  let id = f.number();
  if (id === 6) {
    let start = startSize + f.number();
    const count = f.count();
    if (count > partsMax) throw new Over("limit.archive.members", membersMax);
    for (id = f.number(); id !== 0; id = f.number()) {
      if (id === 9 && packed.length === 0) {
        for (let i = 0; i < count; i++) {
          const size = f.number();
          packed.push({ start, size });
          start += size;
        }
        if (start > packedEnd) throw new Fault("corrupt");
      } else if (id === 10) f.crcs(count);
      else throw new Fault("corrupt");
    }
    if (packed.length !== count) throw new Fault("corrupt");
    id = f.number();
  }
  if (id === 7) {
    f.is(11);
    const count = f.count();
    if (count > membersMax) throw new Over("limit.archive.members", membersMax);
    f.notElsewhere();
    let coders = 0;
    const spare = (more: number): void => {
      coders += more;
      if (coders > partsMax) throw new Over("limit.archive.members", membersMax);
    };
    const shapes = Array.from({ length: count }, () => readFolder(f, spare));
    f.is(12);
    const sizes = shapes.map((s) => s.coders.map(() => f.number()));
    let crcs: (number | null)[] = new Array<null>(count).fill(null);
    for (id = f.number(); id !== 0; id = f.number()) {
      if (id !== 10) throw new Fault("corrupt");
      crcs = f.crcs(count);
    }
    let next = 0;
    shapes.forEach(({ packedIns, ...shape }, i) => {
      const own = new Map<number, Packed>();
      for (const k of packedIns) {
        const p = packed[next++];
        if (!p) throw new Fault("corrupt");
        own.set(k, p);
      }
      folders.push({ ...shape, packed: own, sizes: sizes[i]!, crc: crcs[i]! });
    });
    id = f.number();
  }
  let counts = folders.map(() => 1);
  const files: { folder: number; size: number; crc: number | null }[] = [];
  const whole = (i: number): number => folders[i]!.sizes[folders[i]!.main]!;
  let crcsRead = false;
  let isCut = false;
  const cut = (stated: boolean): void => {
    if (isCut) return;
    isCut = true;
    if (counts.reduce((a, b) => a + b, 0) > membersMax) throw new Over("limit.archive.members", membersMax);
    counts.forEach((n, i) => {
      let left = whole(i);
      for (let k = 0; k < n; k++) {
        const last = k === n - 1;
        if (!last && !stated) throw new Fault("corrupt");
        const size = last ? left : f.number();
        left -= size;
        if (left < 0) throw new Fault("corrupt");
        files.push({ folder: i, size, crc: n === 1 ? folders[i]!.crc : null });
      }
    });
  };
  if (id === 8) {
    for (id = f.number(); id !== 0; id = f.number()) {
      if (id === 13 && !isCut) counts = counts.map(() => f.number());
      else if (id === 9 && !isCut) cut(true);
      else if (id === 10 && !crcsRead) {
        cut(false);
        crcsRead = true;
        const without = files.filter((x) => x.crc === null);
        f.crcs(without.length).forEach((crc, i) => {
          without[i]!.crc = crc;
        });
      } else throw new Fault("corrupt");
    }
    id = f.number();
  }
  cut(false);
  if (id !== 0) throw new Fault("corrupt");
  return { folders, files };
}

// ---- a folder's coders ----

const copy = "00";
const lzma = "030101";
const lzma2 = "21";
const deflate = "040108";
const bzip2 = "040202";
const delta = "03";
const x86 = ["03030103", "04"];
const arm64 = "0a";
const bcj2 = "0303011b";
const aes = "06f10701";
const converters = [copy, ...x86, arm64];

const isEncrypted = (f: Folder): boolean => f.coders.some((c) => c.method === aes);

// Whether a coder is undone here with the settings it states. A converter may be told to count from another place than
// the content's start, which shifts every address; no tool does so.
function isCoderRead({ method, ins, properties: p }: Coder): boolean {
  if (method === bcj2) return ins === 4 && p.length === 0;
  if (ins !== 1) return false;
  if (method === lzma) return p.length === 5 && p[0]! < 225;
  if (method === lzma2) return p.length === 1 && p[0]! <= 40;
  if (method === delta) return p.length === 1;
  return p.length === 0 && (method === deflate || method === bzip2 || converters.includes(method));
}
const isRead = (f: Folder): boolean => f.coders.every(isCoderRead);

// Tables as large as every tool's own settings need are not counted, so a window of just the bound still fits it.
const tablesMax = 1 << 16;

/** The memory a coder that is read works in, but for a few small tables. */
function memoryOf({ method, properties: p }: Coder, size: number): number {
  if (method === lzma) {
    const tables = probabilityBytes(p[0]!);
    return windowSize(u32(p, 1), size) + (tables > tablesMax ? tables : 0);
  }
  if (method === lzma2) return windowSize(dictionaryOf(p[0]!), size);
  if (method === bzip2) return bunzip2Bytes(size);
  return method === deflate ? inflateSpace : 0;
}

// A folder's coders all work at once, so what they take is held to the bound together, before any of them starts.
function holdToMemory(f: Folder, allowed: number): void {
  const need = f.coders.reduce((sum, c, i) => sum + memoryOf(c, f.sizes[i]!), 0);
  if (need > allowed) throw new Fault("window", need);
}

/** What a folder's decompressors write between them, in full whatever little of it the last of them makes a file. The
 * converters write what they read, and are not counted again. */
const unpackedBy = (f: Folder): number =>
  f.coders.reduce(
    (sum, c, i) => sum + (c.method === bcj2 || converters.includes(c.method) || c.method === delta ? 0 : f.sizes[i]!),
    0,
  );

function outputOf(src: Ranged, f: Folder, i: number, allowed: number): ByteStream {
  const c = f.coders[i]!;
  const size = f.sizes[i]!;
  const inputs = Array.from({ length: c.ins }, (_, k): ByteStream => {
    const from = f.bound.get(c.firstIn + k);
    if (from !== undefined) return outputOf(src, f, from, allowed);
    const p = f.packed.get(c.firstIn + k)!;
    return new FileRange(src, p.start, p.size);
  });
  const only = inputs[0]!;
  const byte = c.properties[0];
  if (c.method === bcj2) {
    const [a, b, d, e] = inputs.map((x) => new Input(x)) as [Input, Input, Input, Input];
    return exactly(undoBcj2([a, b, d, e], size), size);
  }
  if (c.method === copy) return exactly(only, size);
  if (c.method === lzma) return exactly(unlzma(new Input(only), c.properties, size, allowed), size);
  if (c.method === lzma2 && byte !== undefined)
    return exactly(unlzma2(new Input(only), dictionaryOf(byte), size, new Window(allowed)), size);
  if (c.method === deflate) return exactly(inflate(new Input(only)), size);
  if (c.method === bzip2) return exactly(bunzip2(new Input(only), size), size);
  if (c.method === delta && byte !== undefined) return exactly(undoDelta(only, byte + 1), size);
  if (x86.includes(c.method)) return exactly(undoX86(only), size);
  if (c.method === arm64) return exactly(undoArm64(only), size);
  throw new Fault("unsupported");
}

// ---- the archive ----

export type SevenZip = {
  readonly found: readonly Found[];
  /** For each entry the folder its bytes are cut from, or -1 where it has none. */
  readonly folderOf: readonly number[];
  /** The output of a folder, from its beginning. */
  open(folder: number): ByteStream;
};

const fileTime = (b: Uint8Array): number => (u64Rounded(b) - 116_444_736_000_000_000) / 10_000_000;
// A file time is counted in ten-millionths of a second, more than a number holds exactly; what is lost is under one
// ten-thousandth of a second.
const u64Rounded = (b: Uint8Array): number => u32(b, 4) * 0x100000000 + u32(b, 0);

// What a Unix mode calls a file or a folder, or where it says neither.
const ordinaryTypes = [0, 0o100000, 0o040000];

function readFiles(f: Fields, streams: Streams): Pick<SevenZip, "found" | "folderOf"> {
  const count = f.number();
  if (count > membersMax) throw new Over("limit.archive.members", membersMax);
  let empty = new Array<boolean>(count).fill(false);
  let empties = 0;
  let emptyFile: boolean[] = [];
  let anti: boolean[] = [];
  const names = new Array<Uint8Array | null>(count).fill(null);
  const times = new Array<number | null>(count).fill(null);
  const attributes = new Array<number>(count).fill(0);
  for (let id = f.number(); id !== 0; id = f.number()) {
    const p = new Fields(f.bytes(f.number()));
    if (id === 14) {
      empty = p.flags(count);
      empties = empty.filter(Boolean).length;
    } else if (id === 15) emptyFile = p.flags(empties);
    else if (id === 16) anti = p.flags(empties);
    else if (id === 17) {
      p.notElsewhere();
      const all = p.bytes(p.left);
      let at = 0;
      for (let i = 0; i < count; i++) {
        let end = at;
        while (end + 1 < all.length && (all[end] !== 0 || all[end + 1] !== 0)) end += 2;
        if (end + 1 >= all.length) throw new Fault("corrupt");
        if (end - at > archiveNameMax) throw new Over("limit.archive.name", archiveNameMax);
        names[i] = all.subarray(at, end);
        at = end + 2;
      }
      if (at !== all.length) throw new Fault("corrupt");
    } else if (id === 20) {
      const set = p.some(count);
      p.notElsewhere();
      for (let i = 0; i < count; i++) if (set[i]) times[i] = fileTime(p.bytes(8));
    } else if (id === 21) {
      const set = p.some(count);
      p.notElsewhere();
      for (let i = 0; i < count; i++) if (set[i]) attributes[i] = u32(p.bytes(4), 0);
    }
  }
  const found: Found[] = [];
  const folderOf: number[] = [];
  let next = 0;
  let nextEmpty = 0;
  let total = 0;
  let inFolder = 0;
  for (let i = 0; i < count; i++) {
    const a = attributes[i]!;
    // The high half is a Unix mode where the 0x8000 flag says so; 0x400 is a Windows link.
    const type = a & 0x8000 ? (a >>> 16) & 0o170000 : 0;
    const link = type === 0o120000 || (a & 0x400) !== 0;
    const other = link ? "symlink" : ordinaryTypes.includes(type) ? null : "special";
    const about = { name: names[i]!, encoding: "utf-16le", modified: times[i]! } as const;
    if (empty[i]) {
      const isFile = emptyFile[nextEmpty] ?? false;
      // An entry that says a file is to be deleted.
      const kind = anti[nextEmpty] ? "special" : (other ?? (isFile ? "file" : "dir"));
      nextEmpty++;
      found.push({
        ...about,
        kind,
        size: 0,
        crc32: kind === "file" ? 0 : null,
        encrypted: false,
        unread: false,
        offset: 0,
      });
      folderOf.push(-1);
      continue;
    }
    const s = streams.files[next];
    if (!s) throw new Fault("corrupt");
    if (next === 0 || streams.files[next - 1]!.folder !== s.folder) inFolder = 0;
    next++;
    const folder = streams.folders[s.folder]!;
    total += s.size;
    if (total > archiveTotalMax) throw new Over("limit.archive.unpacked_bytes", archiveTotalMax);
    found.push({
      ...about,
      kind: other ?? "file",
      size: other ? 0 : s.size,
      crc32: s.crc,
      encrypted: isEncrypted(folder),
      unread: !isRead(folder),
      offset: inFolder,
    });
    folderOf.push(s.folder);
    inFolder += s.size;
  }
  if (next !== streams.files.length) throw new Fault("corrupt");
  return { found, folderOf };
}

async function wholeFolder(src: Ranged, streams: Streams, allowed: number): Promise<Uint8Array> {
  const folder = streams.folders[0];
  if (streams.folders.length !== 1 || !folder) throw new Fault("corrupt");
  if (isEncrypted(folder)) throw new Fault("encrypted");
  if (!isRead(folder)) throw new Fault("unsupported");
  const size = folder.sizes[folder.main]!;
  if (unpackedBy(folder) > archiveDirectoryMax || size > archiveDirectoryMax)
    throw new Over("limit.archive.directory", archiveDirectoryMax);
  holdToMemory(folder, allowed);
  const input = new Input(outputOf(src, folder, folder.main, allowed));
  const b = await input.take(size);
  // Reading on proves the stream ended where it said.
  if (await input.fill(1)) throw new Fault("corrupt");
  if (folder.crc !== null && crc32(b) !== folder.crc) throw new Fault("corrupt");
  return b;
}

/** Reads the archive's directory; its files' folders are read as they are opened. */
export async function readSevenZip(src: Ranged, allowed: number): Promise<SevenZip> {
  if (src.size < startSize) throw new Fault("truncated");
  const start = await src.read(0, startSize);
  if (crc32(start.subarray(12, 32)) !== u32(start, 8)) throw new Fault("corrupt");
  const offset = u64(start, 12);
  const size = u64(start, 20);
  const end = startSize + offset + size;
  if (Number.isNaN(end)) throw new Fault("corrupt");
  if (end > src.size) throw new Fault("truncated");
  if (!(await new Input(new FileRange(src, end, src.size - end)).onlyZerosLeft()))
    throw new Ambiguous("data-after-end");
  let streams: Streams = { folders: [], files: [] };
  const open = (folder: number): ByteStream => {
    const f = streams.folders[folder]!;
    return outputOf(src, f, f.main, allowed);
  };
  if (size === 0) return { found: [], folderOf: [], open };
  if (size > archiveDirectoryMax) throw new Over("limit.archive.directory", archiveDirectoryMax);
  let b = await src.read(startSize + offset, size);
  if (crc32(b) !== u32(start, 28)) throw new Fault("corrupt");

  // The directory, or where a compressed one lies; one compressed twice over is read, one without end is not.
  for (let turn = 0; ; turn++) {
    const f = new Fields(b);
    const id = f.number();
    if (id === 0x17 && turn < 4) {
      b = await wholeFolder(src, readStreams(f, startSize + offset), allowed);
      continue;
    }
    if (id !== 1) throw new Fault("corrupt");
    let next = f.number();
    if (next === 2) {
      while (f.number() !== 0) f.bytes(f.number());
      next = f.number();
    }
    if (next === 3) throw new Fault("unsupported");
    if (next === 4) {
      streams = readStreams(f, startSize + offset);
      next = f.number();
    }
    let files: Pick<SevenZip, "found" | "folderOf"> = { found: [], folderOf: [] };
    if (next === 5) {
      files = readFiles(f, streams);
      next = f.number();
    } else if (streams.files.length > 0) throw new Fault("corrupt");
    if (next !== 0) throw new Fault("corrupt");
    const read = streams.folders.filter((folder) => !isEncrypted(folder) && isRead(folder));
    const unpacked = read.reduce((sum, folder) => sum + unpackedBy(folder), 0);
    if (unpacked > archiveTotalMax) throw new Over("limit.archive.unpacked_bytes", archiveTotalMax);
    for (const folder of read) holdToMemory(folder, allowed);
    return { ...files, open };
  }
}
