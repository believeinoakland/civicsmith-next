// A VBA project writer for the tests: an MS-CFB compound file (version 3, 512-byte sectors, small streams in the mini
// stream), a `dir` stream of MS-OVBA 2.3.4.2 records, and each module's source compressed by MS-OVBA 2.4.1.3's
// algorithm. Written from the two specifications, independent of the package under test. Deterministic.
import { Out } from "./zip.ts";

const endOfChain = 0xfffffffe;
const freeSect = 0xffffffff;
const fatSect = 0xfffffffd;
const noStream = 0xffffffff;

const utf16 = (s: string): Uint8Array => {
  const b = new Uint8Array(s.length * 2);
  for (let i = 0; i < s.length; i++) {
    b[2 * i] = s.charCodeAt(i) & 255;
    b[2 * i + 1] = s.charCodeAt(i) >> 8;
  }
  return b;
};
export const latin1 = (s: string): Uint8Array => Uint8Array.from(s, (c) => c.charCodeAt(0));
const pad = (b: Uint8Array, unit: number): Uint8Array => {
  const out = new Uint8Array(Math.ceil(b.length / unit) * unit);
  out.set(b);
  return out;
};

/** A CompressedContainer over `data`: each 4,096-byte chunk compressed with the longest match the copy token's split
 * allows; a full chunk that would not shrink is written raw, as Office does. `literalOnly` writes no copy token. */
export function ovbaCompress(data: Uint8Array, { literalOnly = false } = {}): Uint8Array {
  const out = new Out().u8(0x01);
  for (let start = 0; start < data.length; start += 4096) {
    const end = Math.min(start + 4096, data.length);
    const body = new Out();
    let p = start;
    while (p < end) {
      const tokens = new Out();
      let flags = 0;
      for (let bit = 0; bit < 8 && p < end; bit++) {
        const difference = p - start;
        let bitCount = 4;
        while (1 << bitCount < difference) bitCount++;
        const maxLength = (0xffff >>> bitCount) + 3;
        let best = 0;
        let bestOffset = 0;
        if (!literalOnly) {
          for (let c = p - 1; c >= start; c--) {
            let len = 0;
            while (len < maxLength && p + len < end && data[c + len] === data[p + len]) len++;
            if (len > best) {
              best = len;
              bestOffset = p - c;
            }
          }
        }
        if (best >= 3) {
          tokens.u16(((bestOffset - 1) << (16 - bitCount)) | (best - 3));
          flags |= 1 << bit;
          p += best;
        } else {
          tokens.u8(data[p++]!);
        }
      }
      body.u8(flags).bytes(tokens.done());
    }
    const compressed = body.done();
    if (end - start === 4096 && compressed.length + 2 > 4098) out.u16(0x3fff).bytes(data.subarray(start, end));
    else out.u16(0xb000 | (compressed.length + 2 - 3)).bytes(compressed);
  }
  return out.done();
}

type Tree = { [name: string]: Uint8Array | Tree };
type Node = { name: string; type: number; data?: Uint8Array; children: number[]; start?: number };

/** An MS-CFB file holding `tree` (a Uint8Array is a stream, an object a storage), with where its FAT and directory lie,
 * so a test can break a chain. */
export function makeCfb(tree: Tree): { bytes: Uint8Array; fatOffset: number; dirSector: number; entries: string[] } {
  const entries: Node[] = [{ name: "Root Entry", type: 5, children: [] }];
  const add = (obj: Tree, parent: number): void => {
    for (const [name, v] of Object.entries(obj)) {
      const e: Node =
        v instanceof Uint8Array ? { name, type: 2, data: v, children: [] } : { name, type: 1, children: [] };
      entries.push(e);
      entries[parent]!.children.push(entries.length - 1);
      if (!(v instanceof Uint8Array)) add(v, entries.length - 1);
    }
  };
  add(tree, 0);
  const streams = entries.filter((e) => e.type === 2) as (Node & { data: Uint8Array })[];

  // The mini stream: every stream under 4,096 bytes, in 64-byte mini sectors.
  const miniFat: number[] = [];
  const miniStream = new Out();
  for (const e of streams.filter((s) => s.data.length > 0 && s.data.length < 4096)) {
    const n = Math.ceil(e.data.length / 64);
    const start = miniFat.length;
    e.start = start;
    for (let k = 0; k < n; k++) miniFat.push(k < n - 1 ? start + k + 1 : endOfChain);
    miniStream.bytes(pad(e.data, 64));
  }
  const miniBytes = miniStream.done();
  for (const e of streams) if (e.data.length === 0) e.start = endOfChain;

  // The regular sectors: FAT, directory, mini FAT, mini stream, big streams.
  const dirSecs = Math.ceil((entries.length * 128) / 512);
  const miniFatSecs = Math.ceil((miniFat.length * 4) / 512);
  const miniSecs = Math.ceil(miniBytes.length / 512);
  const big = streams.filter((s) => s.data.length >= 4096);
  const bigSecs = big.map((s) => Math.ceil(s.data.length / 512));
  const dataSecs = dirSecs + miniFatSecs + miniSecs + bigSecs.reduce((a, b) => a + b, 0);
  let fatSecs = 1;
  while (fatSecs * 128 < dataSecs + fatSecs) fatSecs++;
  if (fatSecs > 109) throw new Error("makeCfb: too large for a header-only DIFAT");
  const fat = new Uint32Array(fatSecs * 128).fill(freeSect);
  for (let i = 0; i < fatSecs; i++) fat[i] = fatSect;
  let next = fatSecs;
  const run = (n: number): number => {
    const start = n ? next : endOfChain;
    for (let k = 0; k < n; k++) fat[next + k] = k < n - 1 ? next + k + 1 : endOfChain;
    next += n;
    return start;
  };
  const dirStart = run(dirSecs);
  const miniFatStart = run(miniFatSecs);
  const miniStart = run(miniSecs);
  big.forEach((s, i) => {
    s.start = run(bigSecs[i]!);
  });

  // The directory: each storage's children chained by right siblings.
  const dir = new Out();
  entries.forEach((e, i) => {
    const name = new Uint8Array(64);
    name.set(utf16(e.name).subarray(0, 62));
    dir
      .bytes(name)
      .u16((Math.min(e.name.length, 31) + 1) * 2)
      .u8(e.type)
      .u8(1);
    const parentOf = entries.findIndex((p) => p.children.includes(i));
    const siblings = parentOf < 0 ? [] : entries[parentOf]!.children;
    const right = siblings[siblings.indexOf(i) + 1] ?? noStream;
    dir
      .u32(noStream)
      .u32(right)
      .u32(e.children[0] ?? noStream);
    dir.bytes(new Uint8Array(16)).u32(0).bytes(new Uint8Array(16));
    if (e.type === 5)
      dir
        .u32(miniBytes.length ? miniStart : endOfChain)
        .u32(miniBytes.length)
        .u32(0);
    else if (e.type === 2)
      dir
        .u32(e.start ?? endOfChain)
        .u32(e.data?.length ?? 0)
        .u32(0);
    else dir.u32(0).u32(0).u32(0);
  });
  for (let k = entries.length; k < dirSecs * 4; k++) {
    dir
      .bytes(new Uint8Array(64))
      .u16(0)
      .u8(0)
      .u8(0)
      .u32(noStream)
      .u32(noStream)
      .u32(noStream)
      .bytes(new Uint8Array(48));
  }

  const header = new Out();
  header.bytes(Uint8Array.of(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)).bytes(new Uint8Array(16));
  header.u16(0x3e).u16(3).u16(0xfffe).u16(9).u16(6).bytes(new Uint8Array(6));
  header.u32(0).u32(fatSecs).u32(dirStart).u32(0).u32(4096);
  header
    .u32(miniFat.length ? miniFatStart : endOfChain)
    .u32(miniFatSecs)
    .u32(endOfChain)
    .u32(0);
  for (let i = 0; i < 109; i++) header.u32(i < fatSecs ? i : freeSect);

  const fatBytes = new Out();
  for (const v of fat) fatBytes.u32(v);
  const miniFatBytes = new Out();
  for (const v of miniFat) miniFatBytes.u32(v);
  const file = new Out().bytes(header.done()).bytes(fatBytes.done()).bytes(pad(dir.done(), 512));
  file.bytes(pad(miniFatBytes.done(), 512)).bytes(pad(miniBytes, 512));
  for (const s of big) file.bytes(pad(s.data, 512));
  return { bytes: file.done(), fatOffset: 512, dirSector: dirStart, entries: entries.map((e) => e.name) };
}

const rec = (out: Out, id: number, data: Uint8Array): Out => out.u16(id).u32(data.length).bytes(data);
const u16le = (v: number): Uint8Array => Uint8Array.of(v & 255, v >> 8);
const u32le = (v: number): Uint8Array => {
  const b = new Uint8Array(4);
  new DataView(b.buffer).setUint32(0, v, true);
  return b;
};

export type ModuleSpec = {
  name: string;
  source?: string | Uint8Array;
  stream?: string | null;
  cache?: Uint8Array;
  document?: boolean;
  unicodeName?: boolean;
  offset?: number | null;
};

/** The decompressed `dir` stream for a project and its modules, every record a real project carries, a reference
 * included. */
export function vbaDir({
  project = "VBAProject",
  codePage = 1252,
  modules = [],
}: {
  project?: string;
  codePage?: number;
  modules?: ModuleSpec[];
}): Uint8Array {
  const d = new Out();
  rec(d, 0x0001, u32le(1));
  rec(d, 0x004a, u32le(3));
  rec(d, 0x0002, u32le(0x409));
  rec(d, 0x0014, u32le(0x409));
  rec(d, 0x0003, u16le(codePage));
  rec(d, 0x0004, latin1(project));
  rec(d, 0x0005, new Uint8Array(0));
  rec(d, 0x0040, new Uint8Array(0));
  rec(d, 0x0006, new Uint8Array(0));
  rec(d, 0x003d, new Uint8Array(0));
  rec(d, 0x0007, u32le(0));
  rec(d, 0x0008, u32le(0));
  // PROJECTVERSION: a size field of 4, then six bytes.
  d.u16(0x0009).u32(4).u32(0x5a5a5a5a).u16(17);
  rec(d, 0x000c, new Uint8Array(0));
  rec(d, 0x003c, new Uint8Array(0));
  const libid = latin1("*\\G{000204EF-0000-0000-C000-000000000046}#4.2#9#C:\\VBE7.DLL#Visual Basic For Applications");
  rec(d, 0x0016, latin1("VBA"));
  rec(d, 0x003e, utf16("VBA"));
  d.u16(0x000d)
    .u32(4 + libid.length + 6)
    .u32(libid.length)
    .bytes(libid)
    .u32(0)
    .u16(0);
  rec(d, 0x000f, u16le(modules.length));
  rec(d, 0x0013, u16le(0xffff));
  for (const m of modules) {
    rec(d, 0x0019, latin1(m.name));
    if (m.unicodeName !== false) rec(d, 0x0047, utf16(m.name));
    if (m.stream !== null) {
      rec(d, 0x001a, latin1(m.stream ?? m.name));
      rec(d, 0x0032, utf16(m.stream ?? m.name));
    }
    rec(d, 0x001c, new Uint8Array(0));
    rec(d, 0x0048, new Uint8Array(0));
    if (m.offset !== null) rec(d, 0x0031, u32le(m.offset ?? m.cache?.length ?? 0));
    rec(d, 0x001e, u32le(0));
    rec(d, 0x002c, u16le(0xffff));
    rec(d, m.document ? 0x0022 : 0x0021, new Uint8Array(0));
    rec(d, 0x002b, new Uint8Array(0));
  }
  d.u16(0x0010).u32(0);
  return d.done();
}

/** A whole `vbaProject.bin`. `cache` is a module's performance cache before its compressed source (its length is the
 * module's offset); `dir` replaces the compressed dir stream; `streams` replaces or adds VBA-storage streams. */
export function makeVbaProject({
  project,
  codePage,
  modules = [],
  dir,
  streams = {},
  extra = {},
}: {
  project?: string;
  codePage?: number;
  modules?: ModuleSpec[];
  dir?: Uint8Array;
  streams?: Record<string, Uint8Array | undefined>;
  extra?: Tree;
} = {}): ReturnType<typeof makeCfb> {
  const vba: Record<string, Uint8Array | undefined> = {
    _VBA_PROJECT: Uint8Array.of(0xcc, 0x61, 0xff, 0xff, 0x00, 0x00, 0x00),
    dir:
      dir ??
      ovbaCompress(
        vbaDir({
          ...(project !== undefined ? { project } : {}),
          ...(codePage !== undefined ? { codePage } : {}),
          modules,
        }),
      ),
  };
  for (const m of modules) {
    if (m.stream === null) continue;
    const cache = m.cache ?? new Uint8Array(0);
    const src = typeof m.source === "string" ? latin1(m.source) : (m.source ?? new Uint8Array(0));
    vba[m.stream ?? m.name] = new Out().bytes(cache).bytes(ovbaCompress(src)).done();
  }
  Object.assign(vba, streams);
  const kept: Tree = {};
  for (const [k, v] of Object.entries(vba)) if (v !== undefined) kept[k] = v;
  return makeCfb({ PROJECT: latin1(`ID="{00000000-0000-0000-0000-000000000000}"\r\n`), VBA: kept, ...extra });
}
