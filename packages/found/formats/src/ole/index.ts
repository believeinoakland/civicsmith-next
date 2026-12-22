// The compound file (OLE, MS-CFB): the container office programs wrote before 2007, a small file system of storages and
// streams. A file is opened by its header, its allocation table and its directory, read by ranges and never whole; a
// stream is then read by range, by the sectors its chain names.
//
// Every chain is walked once as the file opens, and a sector is taken by the one stream that names it. So a chain that
// loops, leaves the file, ends early or runs into another stream's is known before any stream is read, each stream's
// damage is its own, and the work is held to the file's size whatever the file says of itself.

import { crc32, type Source } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefused, OverLimit, PartRefused } from "../../contract.ts";
import { decoder } from "../platform.ts";
import { type FileSource, fileOf, sourceUnreadable } from "../source.ts";

/** The bytes a compound file begins with. */
export const OLE_SIGNATURE: readonly number[] = Object.freeze([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);

/** A storage or a stream. `damage` says why a stream cannot be read, `null` for one that can. */
export interface OleEntry {
  readonly name: string;
  readonly kind: "storage" | "stream";
  readonly parent: OleEntry | null;
  readonly children: readonly OleEntry[];
  /** A stream's bytes; 0 for a storage. */
  readonly size: number;
  readonly damage: OleDamage | null;
}

/** Why a stream cannot be read: it runs past the end of the file, or its chain of sectors is none. */
export type OleDamage = "truncated" | "malformed";

/** A compound file opened. */
export interface Ole {
  readonly ok: true;
  readonly root: OleEntry;
  /** Whether the directory's own links are broken, so that storages or streams may be missing from it. */
  readonly partial: boolean;
  /** A checksum of the header and the directory, which tells one file from another of its size. */
  readonly mark: number;
  /** The entry at a path of names from the root, `/` between them, whatever their case; `null` for none. */
  find(path: string): OleEntry | null;
  /** The bytes of a stream at `offset`, cut at the stream's end. */
  read(stream: OleEntry, offset: number, length: number): Promise<Uint8Array | PartRefused | DocumentRefused>;
}

/** Why a file cannot be opened as a compound file: its bytes begin as no such file, or the part named (`header`,
 * `allocation table`, `directory`) is damaged. */
export type OleRefusal = { readonly ok: false; readonly code: "not-ole" } | PartRefused | OverLimit | DocumentRefused;

/** An entry's path from the root, as the container's parts are named. */
export function pathOf(entry: OleEntry): string {
  const names: string[] = [];
  for (let at: OleEntry | null = entry; at !== null && at.parent !== null; at = at.parent) names.push(at.name);
  return names.reverse().join("/");
}

const HEADER_BYTES = 512;
const ENTRY_BYTES = 128;
const MINI_BYTES = 64;
/** A stream shorter than this is kept in the mini stream. */
const MINI_CUTOFF = 4096;
const HEADER_FAT = 109;
const NO_ENTRY = 0xffffffff;
/** The highest number of a sector; those above it are marks. */
const MAX_SECTOR = 0xfffffffa;

const viewOf = (b: Uint8Array): DataView => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** A damaged part of the container itself, or a stream, as a refusal. */
const damaged = (part: string, damage: OleDamage): PartRefused =>
  damage === "truncated"
    ? { ok: false, code: "part-unreadable", part, detail: "member-truncated" }
    : { ok: false, code: "part-malformed", part, detail: null };

// Small reads go through windows kept, so a table whose sectors stand apart is not asked for a sector at a time.
const WINDOW = 128 * 1024;
const WINDOWS = 16;

class Windows {
  private readonly file: FileSource;
  private readonly kept = new Map<number, Uint8Array>();
  constructor(file: FileSource) {
    this.file = file;
  }
  /** The bytes at `offset`, all of them, or null when the source did not give them. */
  async read(offset: number, length: number): Promise<Uint8Array | null> {
    if (length > WINDOW || this.file.source instanceof Uint8Array) return this.file.read(offset, length);
    const first = Math.floor(offset / WINDOW);
    const window = await this.window(first);
    if (window === null) return null;
    const from = offset - first * WINDOW;
    if (from + length <= WINDOW) return window.subarray(from, from + length);
    const after = await this.window(first + 1);
    if (after === null) return null;
    const out = new Uint8Array(length);
    const head = window.subarray(from);
    out.set(head);
    out.set(after.subarray(0, length - head.length), head.length);
    return out;
  }
  private async window(n: number): Promise<Uint8Array | null> {
    const known = this.kept.get(n);
    if (known !== undefined) {
      this.kept.delete(n);
      this.kept.set(n, known);
      return known;
    }
    const bytes = await this.file.read(n * WINDOW, WINDOW);
    if (bytes === null) return null;
    if (this.kept.size === WINDOWS)
      for (const oldest of this.kept.keys()) {
        this.kept.delete(oldest);
        break;
      }
    this.kept.set(n, bytes);
    return bytes;
  }
}

/** Consecutive sectors of a chain: the first's number, and how many. */
type Run = { readonly first: number; count: number };
type Chain = { readonly runs: readonly Run[]; damage: OleDamage | null };

/** What takes the sectors of one space (the file's, or the mini stream's), each once. */
class Sectors {
  readonly count: number;
  private readonly owner: Int32Array;
  private readonly chains: Chain[] = [];
  constructor(count: number) {
    this.count = count;
    this.owner = new Int32Array(count);
  }
  /** Walks a chain for as many sectors as its content needs. One that meets another's sectors damages both, since
   * nothing says whose they are. */
  walk(table: Uint32Array, start: number, need: number): Chain {
    const runs: Run[] = [];
    const chain: Chain = { runs, damage: null };
    const id = this.chains.push(chain);
    let at = start;
    let run: Run | null = null;
    for (let n = 0; n < need; n++) {
      if (at >= this.count || at >= table.length) {
        chain.damage = at < MAX_SECTOR ? "truncated" : "malformed";
        break;
      }
      const taken = this.owner[at] ?? 0;
      if (taken !== 0) {
        chain.damage = "malformed";
        const other = this.chains[taken - 1];
        if (other !== undefined) other.damage = "malformed";
        break;
      }
      this.owner[at] = id;
      if (run !== null && run.first + run.count === at) run.count++;
      else {
        run = { first: at, count: 1 };
        runs.push(run);
      }
      at = table[at] ?? NO_ENTRY;
    }
    return chain;
  }
  /** Takes one sector that no chain names; false where it is not in the file or is taken. */
  take(at: number): boolean {
    if (at >= this.count || this.owner[at] !== 0) return false;
    this.owner[at] = this.chains.push({ runs: [], damage: null });
    return true;
  }
}

type Reader = (offset: number, length: number) => Promise<Uint8Array | null>;

/** Reads the content of a chain by ranges. `at` gives the bytes at an offset of the space its sectors are in. */
async function readRuns(
  runs: readonly Run[],
  unit: number,
  place: (sector: number) => number,
  at: Reader,
  offset: number,
  length: number,
): Promise<Uint8Array | null> {
  let out: Uint8Array | null = null;
  let done = 0;
  let start = 0;
  for (const { first, count } of runs) {
    const end = start + count * unit;
    if (end > offset + done) {
      const inside = offset + done - start;
      const take = Math.min(length - done, end - (offset + done));
      const bytes = await at(place(first) + inside, take);
      if (bytes === null || bytes.length < take) return null;
      if (done === 0 && take === length) return bytes;
      out ??= new Uint8Array(length);
      out.set(bytes, done);
      done += take;
      if (done === length) return out;
    }
    start = end;
  }
  return out ?? new Uint8Array(0);
}

type Known = { -readonly [K in keyof OleEntry]: OleEntry[K] } & {
  readonly children: OleEntry[];
  readonly start: number;
  readonly left: number;
  readonly right: number;
  readonly child: number;
  /** Where a stream's bytes are: its chain, and whether it is of the mini stream's sectors. */
  chain: Chain | null;
  mini: boolean;
};

/** A file that is one stream of a compound file by itself, as the programs before compound files wrote it, given as a
 * compound file that holds that stream alone under `name`. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export async function bareOle(source: Source, name: string): Promise<Ole | DocumentRefused> {
  const file = fileOf(source);
  const head = await file?.read(0, HEADER_BYTES);
  if (file === null || head == null) return sourceUnreadable;
  const children: OleEntry[] = [];
  const root: OleEntry = { name: "", kind: "storage", parent: null, children, size: 0, damage: null };
  const stream: OleEntry = { name, kind: "stream", parent: root, children: [], size: file.size, damage: null };
  children.push(stream);
  return {
    ok: true,
    root,
    partial: false,
    mark: crc32(head),
    find: (path) => (path.toUpperCase() === name.toUpperCase() ? stream : null),
    read: async (_, offset, length) => {
      const want = Math.max(0, Math.min(length, file.size - offset));
      const got = await file.read(offset, want);
      return got === null || got.length < want ? sourceUnreadable : got;
    },
  };
}

/** Opens a compound file. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export async function openOle(source: Source): Promise<Ole | OleRefusal> {
  const file = fileOf(source);
  if (file === null) return sourceUnreadable;
  const header = await file.read(0, HEADER_BYTES);
  if (header === null) return sourceUnreadable;
  if (header.length < 8 || OLE_SIGNATURE.some((x, i) => header[i] !== x)) return { ok: false, code: "not-ole" };
  if (header.length < HEADER_BYTES) return damaged("header", "truncated");
  const h = viewOf(header);
  const shift = h.getUint16(0x1e, true);
  const sound =
    h.getUint16(0x1c, true) === 0xfffe &&
    (shift === 9 || shift === 12) &&
    h.getUint16(0x20, true) === 6 &&
    h.getUint32(0x38, true) === MINI_CUTOFF;
  if (!sound) return damaged("header", "malformed");
  const unit = 1 << shift;
  const windows = new Windows(file);
  const place = (sector: number): number => (sector + 1) * unit;
  /** Whether the file holds every byte of a chain's content, its last sector's too. */
  const holds = ({ runs }: Chain, size: number): boolean => {
    const last = runs.at(-1);
    return last === undefined || place(last.first + last.count - 1) + (((size - 1) % unit) + 1) <= file.size;
  };
  // The last sector of a file may be cut where its content ends.
  const count = Math.max(0, Math.ceil((file.size - unit) / unit));
  const sectors = new Sectors(count);

  const wholeSector = async (s: number): Promise<Uint8Array | "lost" | null> => {
    if (place(s) + unit > file.size) return null;
    return (await windows.read(place(s), unit)) ?? "lost";
  };

  // ---- the allocation table: which sector follows each ----

  const perSector = unit / 4;
  const stated = h.getUint32(0x2c, true);
  // Those that would describe sectors past the end of the file are not needed, whatever number is stated.
  const tables = Math.min(stated, Math.ceil(count / perSector));
  const fat = new Uint32Array(tables * perSector).fill(NO_ENTRY);
  const list: number[] = [];
  for (let i = 0; i < Math.min(tables, HEADER_FAT); i++) list.push(h.getUint32(0x4c + 4 * i, true));
  for (let next = h.getUint32(0x44, true); list.length < tables; ) {
    const sector = sectors.take(next) ? await wholeSector(next) : null;
    if (sector === "lost") return sourceUnreadable;
    if (sector === null)
      return damaged("allocation table", next >= count && next < MAX_SECTOR ? "truncated" : "malformed");
    const v = viewOf(sector);
    for (let i = 0; i < perSector - 1 && list.length < tables; i++) list.push(v.getUint32(4 * i, true));
    next = v.getUint32(unit - 4, true);
  }
  for (const [n, s] of list.entries()) {
    const sector = sectors.take(s) ? await wholeSector(s) : null;
    if (sector === "lost") return sourceUnreadable;
    if (sector === null) return damaged("allocation table", s >= count && s < MAX_SECTOR ? "truncated" : "malformed");
    const v = viewOf(sector);
    for (let i = 0; i < perSector; i++) fat[n * perSector + i] = v.getUint32(4 * i, true);
  }

  // ---- the directory ----

  const bound = readBounds.office.entries;
  // The directory's length is stated nowhere: its chain is followed to its end, within what the limit lets it hold.
  let long = 0;
  for (let s = h.getUint32(0x30, true); s < fat.length && long * (unit / ENTRY_BYTES) <= bound.standard; long++)
    s = fat[s] ?? NO_ENTRY;
  const directory = sectors.walk(fat, h.getUint32(0x30, true), Math.max(1, long));
  if (directory.damage !== null) return damaged("directory", directory.damage);
  if (long * (unit / ENTRY_BYTES) > bound.standard)
    return { ok: false, code: "over-limit", key: bound.key, limit: bound.standard, size: null };
  if (!holds(directory, long * unit)) return damaged("directory", "truncated");
  const at: Reader = (offset, length) => windows.read(offset, length);
  const bytes = await readRuns(directory.runs, unit, place, at, 0, long * unit);
  if (bytes === null) return sourceUnreadable;
  const entries = entriesOf(bytes, unit);
  const root = entries[0];
  if (root === undefined || root === null) return damaged("directory", "malformed");
  const partial = !link(entries);

  // ---- where each stream's bytes are ----

  const rooted = root.size === 0 ? null : sectors.walk(fat, root.start, Math.ceil(root.size / unit));
  const minis = root.size > file.size ? 0 : Math.ceil(root.size / MINI_BYTES);
  const miniTable = sectors.walk(fat, h.getUint32(0x3c, true), Math.ceil((minis * 4) / unit));
  let miniDamage: OleDamage | null = rooted?.damage ?? miniTable.damage;
  let miniFat = new Uint32Array(0);
  if (miniDamage === null && minis > 0) {
    const raw = await readRuns(miniTable.runs, unit, place, at, 0, minis * 4);
    // A table that ends within the file's last sector gives less than it should.
    if (raw === null) {
      if (!holds(miniTable, minis * 4)) miniDamage = "truncated";
      else return sourceUnreadable;
    } else {
      const v = viewOf(raw);
      miniFat = Uint32Array.from({ length: minis }, (_, i) => v.getUint32(4 * i, true));
    }
  }
  const inMini = new Sectors(minis);
  for (const e of entries) {
    // An entry no storage holds is no stream of the file.
    if (e === null || e.kind !== "stream" || e.parent === null || e.size === 0) continue;
    e.mini = e.size < MINI_CUTOFF;
    if (e.size > file.size) e.damage = "truncated";
    else if (e.mini && miniDamage !== null) e.damage = miniDamage;
    else
      e.chain = e.mini
        ? inMini.walk(miniFat, e.start, Math.ceil(e.size / MINI_BYTES))
        : sectors.walk(fat, e.start, Math.ceil(e.size / unit));
  }
  // A chain may prove damaged by one walked after it.
  const lost = rooted?.damage ?? miniTable.damage ?? miniDamage;
  for (const e of entries) {
    if (e === null || e.chain === null) continue;
    e.damage = (e.mini ? lost : null) ?? e.chain.damage;
    if (e.damage === null && !e.mini && !holds(e.chain, e.size)) e.damage = "truncated";
  }

  const find = (path: string): OleEntry | null => {
    let found: OleEntry | null = root;
    for (const name of path.split("/")) {
      const want = name.toUpperCase();
      found = found?.children.find((c) => c.name.toUpperCase() === want) ?? null;
    }
    return found;
  };

  const miniStream: Reader = (offset, length) => readRuns(rooted?.runs ?? [], unit, place, at, offset, length);
  const read: Ole["read"] = async (stream, offset, length) => {
    const known = stream as Known;
    if (known.damage !== null) return damaged(pathOf(stream), known.damage);
    const want = Math.min(length, known.size - offset);
    if (known.chain === null || !(want > 0)) return new Uint8Array(0);
    const { runs } = known.chain;
    const got = known.mini
      ? await readRuns(runs, MINI_BYTES, (s) => s * MINI_BYTES, miniStream, offset, want)
      : await readRuns(runs, unit, place, at, offset, want);
    if (got !== null && got.length === want) return got;
    // The mini stream's own last sector may be cut short of a stream in it; else the source did not answer.
    return known.mini && rooted !== null && !holds(rooted, root.size)
      ? damaged(pathOf(stream), "truncated")
      : sourceUnreadable;
  };

  const marked = new Uint8Array(header.length + bytes.length);
  marked.set(header);
  marked.set(bytes, header.length);
  return { ok: true, root, partial, mark: crc32(marked), find, read };
}

/** The directory's entries by their numbers, null for one that is none. The first is the root, or the directory is no
 * directory. */
function entriesOf(bytes: Uint8Array, unit: number): (Known | null)[] {
  const names = decoder("utf-16le");
  const v = viewOf(bytes);
  const entries: (Known | null)[] = [];
  for (let at = 0; at + ENTRY_BYTES <= bytes.length; at += ENTRY_BYTES) {
    const type = v.getUint8(at + 0x42);
    if (type !== (at === 0 ? 5 : type === 1 ? 1 : 2)) {
      entries.push(null);
      if (at === 0) return entries;
      continue;
    }
    const length = Math.min(64, v.getUint16(at + 0x40, true));
    const low = v.getUint32(at + 0x78, true);
    // Files of 512-byte sectors may leave rubbish in the upper half of a size.
    const size = unit === 512 ? low : v.getUint32(at + 0x7c, true) * 0x100000000 + low;
    entries.push({
      name: names?.decode(bytes.subarray(at, at + Math.max(0, length - 2))) ?? "",
      kind: type === 2 ? "stream" : "storage",
      parent: null,
      children: [],
      size: type === 1 ? 0 : size,
      damage: null,
      left: v.getUint32(at + 0x44, true),
      right: v.getUint32(at + 0x48, true),
      child: v.getUint32(at + 0x4c, true),
      start: v.getUint32(at + 0x74, true),
      chain: null,
      mini: false,
    });
  }
  return entries;
}

/** Gives each storage its children, in the directory's order, and says whether every link led to an entry of its own. */
function link(entries: readonly (Known | null)[]): boolean {
  let sound = true;
  const placed = new Set<number>([0]);
  const storages = [0];
  for (let n = storages.pop(); n !== undefined; n = storages.pop()) {
    const storage = entries[n];
    if (storage === undefined || storage === null) continue;
    const found: number[] = [];
    const open = [storage.child];
    for (let i = open.pop(); i !== undefined; i = open.pop()) {
      if (i === NO_ENTRY) continue;
      const entry = entries[i];
      if (entry === undefined || entry === null || placed.has(i)) {
        sound = false;
        continue;
      }
      placed.add(i);
      found.push(i);
      open.push(entry.left, entry.right);
    }
    for (const i of found.sort((a, b) => a - b)) {
      const entry = entries[i];
      if (entry === undefined || entry === null) continue;
      entry.parent = storage;
      storage.children.push(entry);
      if (entry.kind === "storage") storages.push(i);
    }
  }
  return sound;
}
