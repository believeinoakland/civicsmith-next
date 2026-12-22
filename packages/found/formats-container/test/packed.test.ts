// TAR, 7z and compressed files: the listing, the cut and every refusal. The archives come from the usual tools (kept in
// `support/packed-fixtures.ts`), from node:zlib, or from a writer that lets a test state any field.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { gzipSync, constants as z, crc32 as zcrc32, zstdCompressSync } from "node:zlib";
import {
  cutPacked,
  listPacked,
  type PackedArchive,
  type PackedCut,
  type PackedFormat,
  type PackedListing,
  type PackedOptions,
  type PackedRow,
  type Source,
} from "../contract.ts";
import {
  archiveDirectoryMax,
  archiveEntriesMax,
  archiveNameMax,
  archiveTotalMax,
  windowInline,
} from "./support/limits.ts";
import {
  arm64Program,
  letter,
  long,
  longName,
  makeTar,
  pax,
  prose,
  tarEnd,
  tarEntry,
  tarHeader,
  x86Program,
} from "./support/packed.ts";
import { written } from "./support/packed-fixtures.ts";
import { concat, enc } from "./support/zip.ts";

const wrote = (name: string): Uint8Array => new Uint8Array(Buffer.from(written[name]!, "base64"));
const crcOf = (b: Uint8Array): number => zcrc32(b) >>> 0;
const proof = (b: Uint8Array): PackedCut => ({
  ok: true,
  sha256: createHash("sha256").update(b).digest("hex") as never,
  crc32: crcOf(b),
  size: b.length,
});
const no = (code: string, index?: number) => ({ ok: false, code, ...(index === undefined ? {} : { index }) });
const u32le = (v: number): Uint8Array => Uint8Array.of(v, v >>> 8, v >>> 16, v >>> 24);

async function listed(source: Source, format: PackedFormat, options?: PackedOptions): Promise<PackedListing> {
  const l = await listPacked(source, format, options);
  if (!l.ok) assert.fail(`not listed: ${JSON.stringify(l)}`);
  return l;
}

type Got = { readonly row: PackedRow; readonly bytes: Uint8Array; readonly done: PackedCut };
async function cutAll(source: Source, archive: PackedArchive, rows: readonly PackedRow[]): Promise<Got[]> {
  const out: Got[] = [];
  for await (const m of cutPacked(source, archive, rows)) {
    const parts: Uint8Array[] = [];
    for await (const c of m.chunks) parts.push(c);
    out.push({ row: m.row, bytes: concat(parts), done: await m.done });
  }
  return out;
}

const files = (l: PackedListing): PackedRow[] => l.entries.filter((r) => r.verdict === "ok");

async function assertHolds(source: Source, format: PackedFormat, want: Readonly<Record<string, Uint8Array>>) {
  const l = await listed(source, format);
  const got = await cutAll(source, l, files(l));
  assert.deepEqual(got.map((g) => g.row.name).sort(), Object.keys(want).sort());
  for (const g of got) {
    const bytes = want[g.row.name!]!;
    assert.deepEqual(g.done, proof(bytes), g.row.name!);
    assert.equal(Buffer.compare(g.bytes, bytes), 0, g.row.name!);
  }
  return l;
}

/** One compressed file, whose only entry must hold `want`. */
async function assertUnpacks(bytes: Uint8Array, format: PackedFormat, want: Uint8Array, label: string) {
  const l = await listed(bytes, format);
  assert.equal(l.tar, false, label);
  assert.equal(l.count, 1, label);
  assert.equal(l.declaredTotal, want.length, label);
  const [got] = await cutAll(bytes, l, l.entries);
  assert.deepEqual(got!.done, proof(want), label);
  assert.equal(Buffer.compare(got!.bytes, want), 0, label);
}

/** A source that is asked for its bytes, `at` answering any range the test wants to be other than zeros. */
function ranged(size: number, at: (offset: number) => Uint8Array | null) {
  const reads: number[] = [];
  return {
    reads,
    source: {
      size,
      read(offset: number, length: number) {
        reads.push(length);
        const out = new Uint8Array(length);
        for (let p = offset - (offset % 512); p < offset + length; p += 512) {
          const block = at(p);
          if (block)
            for (let i = 0; i < 512; i++)
              if (p + i >= offset && p + i < offset + length) out[p + i - offset] = block[i] ?? 0;
        }
        return out;
      },
    },
  };
}
const overBytes = (bytes: Uint8Array) => ranged(bytes.length, (p) => bytes.subarray(p, p + 512));

// ---- one compressed file ----

// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
test("a single compressed file is listed as the one file it holds, and cut whole, however it was compressed", async () => {
  const contents: [string, Uint8Array][] = [
    ["letter.gz", letter],
    ["letter.bz2", letter],
    ["letter.xz", letter],
    ["x86.xz", x86Program()],
    ["arm64.xz", arm64Program()],
    ["long.bz2", long],
    ["long.xz", long],
    ["long-delta.xz", long],
    ["long-blocks.xz", long],
  ];
  const formats: Record<string, PackedFormat> = { gz: "gzip", bz2: "bzip2", xz: "xz" };
  for (const [name, want] of contents) await assertUnpacks(wrote(name), formats[name.split(".")[1]!]!, want, name);

  const noise = new Uint8Array(createHash("shake256", { outputLength: 200_000 }).update("noise").digest());
  for (const want of [new Uint8Array(0), enc("x"), letter, noise, prose(400_000), long]) {
    for (const level of [0, 1, 9])
      await assertUnpacks(gzipSync(want, { level }), "gzip", want, `gzip -${level} ${want.length}`);
    await assertUnpacks(gzipSync(want, { strategy: z.Z_FIXED }), "gzip", want, `gzip fixed ${want.length}`);
    for (const level of [-5, 1, 3, 19]) {
      const params = { [z.ZSTD_c_compressionLevel]: level, [z.ZSTD_c_checksumFlag]: 1, [z.ZSTD_c_windowLog]: 17 };
      await assertUnpacks(zstdCompressSync(want, { params }), "zstd", want, `zstd ${level} ${want.length}`);
    }
  }
});

test("a gzip file's row carries the name and time its header states, and a format that states none says none", async () => {
  const [gz] = (await listed(wrote("letter.gz"), "gzip")).entries;
  assert.deepEqual(gz, {
    index: 0,
    nameRaw: Buffer.from("letter.txt").toString("hex"),
    name: "letter.txt",
    nameEncoding: "utf-8",
    nameShared: 1,
    pathUnsafe: false,
    kind: "file",
    size: letter.length,
    crc32: crcOf(letter),
    modified: "2024-03-05T06:07:08.000Z",
    offset: 0,
    verdict: "ok",
  });
  const [xz] = (await listed(wrote("letter.xz"), "xz")).entries;
  assert.deepEqual([xz!.name, xz!.nameRaw, xz!.nameEncoding, xz!.modified], [null, "", null, null]);
});

test("compressed parts end to end are one content, as every tool reads them, and zeros after them are padding", async () => {
  const [a, b] = [letter.subarray(0, 2500), letter.subarray(2500)];
  const bz = wrote("letter.bz2");
  const xz = wrote("letter.xz");
  const aside = concat([Uint8Array.of(0x50, 0x2a, 0x4d, 0x18), u32le(3), enc("mine")]).subarray(0, 11);
  const twice = concat([letter, letter]);
  const pad = new Uint8Array(512);
  await assertUnpacks(concat([gzipSync(a), gzipSync(b)]), "gzip", letter, "gzip");
  await assertUnpacks(concat([bz, bz, pad]), "bzip2", twice, "bzip2");
  await assertUnpacks(concat([xz, pad, xz]), "xz", twice, "xz");
  await assertUnpacks(concat([zstdCompressSync(a), aside, zstdCompressSync(b)]), "zstd", letter, "zstd");
  await assertUnpacks(concat([gzipSync(letter), pad]), "gzip", letter, "gzip padded");
});

test("compressed zeros are a file of zeros, though a TAR of no entries is no more than that", async () => {
  const zeros = new Uint8Array(10_240);
  assert.deepEqual((await listed(zeros, "tar")).count, 0);
  await assertUnpacks(gzipSync(zeros), "gzip", zeros, "zeros");
});

test("a great many empty parts are read as fast as their bytes, not each at the cost of a new window or table", async () => {
  // The memory made is counted rather than the time it takes, which turns on the machine.
  const times = (part: Uint8Array, n: number) => concat(Array.from({ length: n }, () => part));
  const nothing = new Uint8Array(0);
  const frame = Uint8Array.of(0x28, 0xb5, 0x2f, 0xfd, 0, 10 << 3, 1, 0, 0);
  // Four blocks of the fixed code in five bytes: each says it is not the last, that it is fixed, and that it ends.
  const fixed = Uint8Array.of(0x02, 0x08, 0x20, 0x80, 0x00);
  const head = Uint8Array.of(0x1f, 0x8b, 8, 0, 0, 0, 0, 0, 0, 3);
  const blocks = concat([head, times(fixed, 200_000), Uint8Array.of(3, 0), new Uint8Array(8)]);
  const summed = (b: Uint8Array) => concat([b, u32le(crcOf(b))]);
  const flags = Uint8Array.of(0, 0);
  const block = concat([summed(Uint8Array.of(2, 0, 0x21, 1, 40, 0, 0, 0)), new Uint8Array(4)]);
  const index = summed(concat([Uint8Array.of(0, 0xa0, 0x9c, 0x01), times(Uint8Array.of(13, 0), 20_000)]));
  const footer = concat([u32le(index.length / 4 - 1), flags]);
  const row = concat([
    Uint8Array.of(0xfd, 0x37, 0x7a, 0x58, 0x5a, 0),
    ...[summed(flags), times(block, 20_000), index, u32le(crcOf(footer)), footer, enc("YZ")],
  ]);

  const made = async (bytes: Uint8Array, format: PackedFormat) => {
    const real = { Uint8Array: globalThis.Uint8Array, Uint16Array: globalThis.Uint16Array };
    let sum = 0;
    const counted = <T extends typeof Uint8Array | typeof Uint16Array>(kind: T): T =>
      new Proxy(kind, {
        construct(target, args, self) {
          if (typeof args[0] === "number") sum += args[0] * target.BYTES_PER_ELEMENT;
          return Reflect.construct(target, args, self) as object;
        },
      });
    Object.assign(globalThis, { Uint8Array: counted(real.Uint8Array), Uint16Array: counted(real.Uint16Array) });
    try {
      assert.equal((await listed(bytes, format)).declaredTotal, 0);
    } finally {
      Object.assign(globalThis, real);
    }
    return sum;
  };
  const cases: [string, Uint8Array, PackedFormat][] = [
    ["frames", times(frame, 20_000), "zstd"],
    ["members", times(gzipSync(nothing), 20_000), "gzip"],
    ["fixed blocks", blocks, "gzip"],
    ["blocks", row, "xz"],
  ];
  for (const [label, bytes, format] of cases) {
    const sum = await made(bytes, format);
    assert.ok(sum < 64 << 20, `${label}: ${sum}`);
  }
});

// ---- TAR ----

const folder = {
  "folder/letter.txt": letter,
  "folder/program.exe": x86Program(),
  "folder/empty.txt": new Uint8Array(0),
  [longName]: enc("named at length\n"),
};

// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
test("a compressed TAR is one archive: its files are listed with their names, times and kinds, and cut whole", async () => {
  for (const [name, format] of [
    ["gnu.tar.xz", "xz"],
    ["pax.tar.bz2", "bzip2"],
  ] as const) {
    const l = await assertHolds(wrote(name), format, folder);
    assert.equal(l.tar, true);
    assert.ok(
      l.entries.every((r) => r.modified === "2024-03-05T06:07:08.000Z"),
      name,
    );
    const other = Object.fromEntries(
      l.entries.filter((r) => r.verdict !== "ok").map((r) => [r.name, [r.kind, r.verdict]]),
    );
    assert.deepEqual(other, {
      "folder/": ["dir", "directory"],
      "folder/link": ["symlink", "symlink"],
      "folder/twin.txt": ["hard-link", "hard-link"],
      "folder/sparse.bin": ["file", "member-method-unsupported"],
    });
    assert.equal(l.entries.find((r) => r.name === "folder/sparse.bin")!.size, 1_048_579);
  }
});

test("a TAR's names are read in all three dialects, and none is trusted as a path", async () => {
  const cafe = Uint8Array.of(0x63, 0x61, 0x66, 0xe9);
  const l = await listed(
    makeTar([
      { name: "tail.txt", prefix: "a/b" },
      { name: "old.txt", magic: "", type: "\0" },
      { name: "old/", magic: "", type: "\0" },
      { name: "gnu.txt", magic: "ustar  \0", prefix: "\x01\x02" },
      { type: "L", data: "from the long name\0" },
      { name: "cut short" },
      pax({ path: "../é", mtime: "1.5" }),
      { name: "plain" },
      { name: cafe },
      { name: cafe },
      { name: "null", type: "3" },
      { type: "V", name: "a label" },
    ]),
    "tar",
  );
  assert.deepEqual(
    l.entries.map((r) => [r.name, r.nameEncoding, r.nameShared, r.pathUnsafe, r.verdict]),
    [
      ["a/b/tail.txt", "utf-8", 1, false, "ok"],
      ["old.txt", "utf-8", 1, false, "ok"],
      ["old/", "utf-8", 1, false, "directory"],
      ["gnu.txt", "utf-8", 1, false, "ok"],
      ["from the long name", "utf-8", 1, false, "ok"],
      ["../é", "utf-8", 1, true, "ok"],
      ["café", "windows-1252", 2, false, "ok"],
      ["café", "windows-1252", 2, false, "ok"],
      ["null", "utf-8", 1, false, "special"],
    ],
  );
  assert.equal(l.entries[5]!.modified, "1970-01-01T00:00:01.500Z");
  assert.equal(l.entries[6]!.nameRaw, "636166e9");
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a name with a stray byte is still read as UTF-8, one the format declares is, and a byte order mark stays in it", async () => {
  const german = "Straßenbahn-Übersicht-Größe";
  const stray = concat([enc(german), Uint8Array.of(0xe9)]);
  const cafe = Uint8Array.of(0x63, 0x61, 0x66, 0xe9);
  const record = (key: string, value: Uint8Array) => {
    const rest = concat([enc(` ${key}=`), value, enc("\n")]);
    return concat([enc(String(rest.length + 2)), rest]);
  };
  const l = await listed(
    makeTar([
      { name: stray },
      { type: "x", data: record("path", cafe) },
      {},
      { type: "x", data: concat([record("hdrcharset", enc("BINARY")), record("path", cafe)]) },
      {},
      { name: "\uFEFFa" },
    ]),
    "tar",
  );
  assert.deepEqual(
    l.entries.map((r) => [r.name, r.nameEncoding]),
    [
      [`${german}\uFFFD`, "utf-8"],
      ["caf\uFFFD", "utf-8"],
      ["café", "windows-1252"],
      ["\uFEFFa", "utf-8"],
    ],
  );
});

test("a TAR's size may stand in binary or in an extended header, and a global header holds for every file", async () => {
  const size = Uint8Array.of(0x80, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3);
  await assertHolds(
    makeTar([
      { name: "binary", data: "abc", raw: [[124, size]] },
      pax({ size: "3" }),
      { name: "blank", data: "abc", size: "\0" },
      pax({ comment: "of them all" }, "g"),
      { name: "after", data: letter },
    ]),
    "tar",
    { binary: enc("abc"), blank: enc("abc"), after: letter },
  );
});

test("an uncompressed TAR is listed without reading its files, and read in pieces of at most 1 MiB", async () => {
  const each = 700_000_000;
  const step = 512 + Math.ceil(each / 512) * 512;
  const { source, reads } = ranged(2 * step + 1024, (p) =>
    p === 0 || p === step ? tarHeader({ name: `f${p}`, size: each }) : null,
  );
  const l = await listed(source, "tar");
  assert.deepEqual([l.count, l.declaredTotal, l.entries[1]!.offset], [2, 2 * each, step + 512]);
  assert.ok(reads.reduce((a, b) => a + b, 0) < 100_000);

  const small = makeTar([{ name: "a" }, { name: "long", data: long }]);
  const whole = overBytes(small);
  const m = await listed(whole.source, "tar");
  let chunks = 0;
  for await (const member of cutPacked(whole.source, m, [m.entries[1]!])) {
    for await (const c of member.chunks) chunks = Math.max(chunks, c.length);
    assert.deepEqual(await member.done, proof(long));
  }
  assert.ok(chunks <= 1 << 20 && Math.max(...whole.reads) <= 1 << 20);
});

// ---- 7z ----

test("a 7z's folders, links and empty files are told apart, and its files cut whole whichever coder and filter it used", async () => {
  const l = await assertHolds(wrote("lzma2.7z"), "seven-zip", {
    ...folder,
    "folder/twin.txt": letter,
    "folder/sparse.bin": (() => {
      const b = new Uint8Array((1 << 20) + 3);
      b.set(enc("start"));
      b.set(enc("end"), 1 << 20);
      return b;
    })(),
  });
  assert.equal(l.tar, false);
  const kinds = l.entries.filter((r) => r.verdict !== "ok").map((r) => [r.name, r.kind, r.size, r.verdict]);
  assert.deepEqual(kinds, [
    ["folder", "dir", 0, "directory"],
    ["folder/link", "symlink", 0, "symlink"],
  ]);
  assert.ok(l.entries.every((r) => r.nameEncoding === "utf-16le" && r.modified === "2024-03-05T06:07:08.000Z"));

  const two = { "folder/letter.txt": letter, "folder/program.exe": x86Program() };
  // The tool followed the link it was given by name and stored what it points at as a file.
  const four = { ...two, "folder/empty.txt": new Uint8Array(0), "folder/link": enc("letter.txt") };
  for (const name of ["lzma", "bcj2", "bzip2", "deflate"]) await assertHolds(wrote(`${name}.7z`), "seven-zip", four);
  await assertHolds(wrote("mixed.7z"), "seven-zip", two);
  for (const name of ["copy", "delta"])
    await assertHolds(wrote(`${name}.7z`), "seven-zip", { "folder/letter.txt": letter });
});

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("a 7z's encrypted file and one of a coder not read here are listed with the reason, and refused unread", async () => {
  for (const [name, verdict] of [
    ["encrypted", "member-encrypted"],
    ["ppmd", "member-method-unsupported"],
  ] as const) {
    const l = await listed(wrote(`${name}.7z`), "seven-zip");
    assert.deepEqual(
      [l.entries[0]!.name, l.entries[0]!.size, l.entries[0]!.verdict],
      ["folder/letter.txt", 6000, verdict],
    );
    const [got] = await cutAll(wrote(`${name}.7z`), l, l.entries);
    assert.deepEqual([got!.done, got!.bytes.length], [{ ok: false, code: verdict, index: 0 }, 0]);
  }
});

/** A 7z whose directory is `fields`, stored as it is. */
function sevenZip(fields: readonly number[], packed: Uint8Array = new Uint8Array(0)): Uint8Array {
  const directory = Uint8Array.from(fields);
  return concat([sevenZipStart(packed.length, directory.length, crcOf(directory)), packed, directory]);
}
function sevenZipStart(offset: number, size: number, crc: number): Uint8Array {
  const start = concat([u32le(offset), u32le(0), u32le(size), u32le(0), u32le(crc)]);
  return concat([Uint8Array.of(0x37, 0x7a, 0xbc, 0xaf, 0x27, 0x1c, 0, 4), u32le(crcOf(start)), start]);
}

type TestCoder = readonly [id: readonly number[], properties?: readonly number[]];
const number7 = (v: number): number[] =>
  v < 0x80 ? [v] : [0xff, ...u32le(v % 2 ** 32), ...u32le(Math.floor(v / 2 ** 32))];
/** The directory's account of one folder over one packed stream: each coder reads the next one's output, so the first
 * writes the file. `sizes` are what each is said to write. */
function streams7(packed: number, coders: readonly TestCoder[], sizes: readonly number[]): number[] {
  const each = coders.flatMap(([id, p]) => [id.length | (p ? 0x20 : 0), ...id, ...(p ? [p.length, ...p] : [])]);
  const bound = coders.slice(1).flatMap((_, i) => [i, i + 1]);
  const of = [7, 11, 1, 0, coders.length, ...each, ...bound, 12, ...sizes.flatMap(number7), 0];
  return [6, 0, 1, 9, ...number7(packed), 0, ...of, 0];
}
/** A 7z of one file without a name, its attributes as given. */
const chained = (coders: readonly TestCoder[], sizes: readonly number[], packed: Uint8Array, attributes = 0) => {
  const about = attributes ? [21, 6, 1, 0, ...u32le(attributes)] : [];
  return sevenZip([1, 4, ...streams7(packed.length, coders, sizes), 5, 1, ...about, 0, 0], packed);
};
const coder7 = {
  copy: [[0]],
  lzma: [
    [3, 1, 1],
    [0x5d, 0, 0, 1, 0],
  ],
  deflate: [[4, 1, 8]],
  bzip2: [[4, 2, 2]],
} as const satisfies Record<string, TestCoder>;

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("a coder set in a way not read here is named unsupported, on the listing or where only its bytes say so", async () => {
  const hello = enc("hello");
  const set: TestCoder[] = [
    [[0x0a], [4, 0, 0, 0]],
    [[3]],
    [[4], [1]],
    [[0x21], [41]],
    [
      [3, 1, 1],
      [225, 0, 0, 1, 0],
    ],
  ];
  for (const coder of set) {
    const bytes = chained([coder], [5], hello);
    const l = await listed(bytes, "seven-zip");
    assert.equal(l.entries[0]!.verdict, "member-method-unsupported", JSON.stringify(coder));
  }
  // The bit after a bzip2 block's checksum says it was scrambled as the first versions did.
  const scrambled = wrote("letter.bz2");
  scrambled[14]! |= 0x80;
  const bytes = chained([coder7.bzip2], [letter.length], scrambled);
  const l = await listed(bytes, "seven-zip");
  assert.deepEqual((await cutAll(bytes, l, l.entries))[0]!.done, no("member-method-unsupported", 0));
});

test("a 7z's device, pipe and link are told from its files by the mode it states", async () => {
  const modes = [
    [0o100644, "file"],
    [0o020644, "special"],
    [0o060644, "special"],
    [0o010644, "special"],
    [0o120777, "symlink"],
  ] as const;
  for (const [mode, kind] of modes) {
    const attributes = (mode * 0x10000 + 0x8000) >>> 0;
    const l = await listed(chained([coder7.copy], [5], enc("hello"), attributes), "seven-zip");
    const [row] = l.entries;
    assert.deepEqual([row!.kind, row!.verdict], [kind, kind === "file" ? "ok" : kind], mode.toString(8));
  }
});

// ---- the cut ----

test("chosen rows are cut in the archive's order, from rows kept as text, whatever is left unread of each", async () => {
  for (const [name, format] of [
    ["lzma2.7z", "seven-zip"],
    ["gnu.tar.xz", "xz"],
  ] as const) {
    const bytes = wrote(name);
    const { source } = overBytes(bytes);
    const l = JSON.parse(JSON.stringify(await listed(source, format))) as PackedListing;
    const want = ["folder/program.exe", "folder/letter.txt", longName].map((n) => l.entries.find((r) => r.name === n)!);
    const done: Promise<PackedCut>[] = [];
    const order: (string | null)[] = [];
    for await (const m of cutPacked(source, l, want)) {
      order.push(m.row.name);
      done.push(m.done);
      // The first is never asked for its bytes, the second is left after a chunk, the third read to its end.
      if (order.length === 2) for await (const _ of m.chunks) break;
      if (order.length === 3) for await (const _ of m.chunks);
    }
    assert.deepEqual(order, [longName, "folder/letter.txt", "folder/program.exe"]);
    assert.deepEqual(await Promise.all(done), [folder[longName]!, letter, x86Program()].map(proof));
  }
});

test("a file's chunks are given once, and a caller that stops at one file still learns how its cut ended", async () => {
  const bytes = wrote("lzma2.7z");
  const l = await listed(bytes, "seven-zip");
  for await (const m of cutPacked(
    bytes,
    l,
    files(l).filter((r) => r.size === letter.length),
  )) {
    for await (const _ of m.chunks);
    let again = 0;
    for await (const _ of m.chunks) again++;
    assert.equal(again, 0);
    break;
  }
  let last: Promise<PackedCut> | null = null;
  for await (const m of cutPacked(
    bytes,
    l,
    files(l).filter((r) => r.size === letter.length),
  )) {
    last = m.done;
    break;
  }
  assert.deepEqual(await last, proof(letter));
});

test("a row that no listing gave, or is given twice, is refused, and the files beside it are still cut", async () => {
  for (const [bytes, format] of [
    [wrote("lzma2.7z"), "seven-zip"],
    [
      makeTar([
        { name: "a", data: "one" },
        { name: "b", data: letter },
      ]),
      "tar",
    ],
  ] as const) {
    const l = await listed(bytes, format);
    const good = l.entries.find((r) => r.size === letter.length)!;
    const invalid = { ok: false, code: "row-invalid", index: good.index };
    const twice = await cutAll(bytes, l, [good, good]);
    assert.deepEqual(
      twice.map((g) => g.done),
      [proof(letter), invalid],
    );
    const rows = [
      { ...good, size: -1 },
      { ...good, offset: 0.5 },
      { ...good, verdict: "fine" },
    ] as unknown as PackedRow[];
    assert.deepEqual(
      (await cutAll(bytes, l, rows)).map((g) => g.done),
      [invalid, invalid, invalid],
    );
    const [none] = await cutAll(bytes, l, [null as unknown as PackedRow]);
    assert.deepEqual(none!.done, { ok: false, code: "row-invalid", index: null });
  }
});

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
test("a row that is not as the archive states it is refused in every format, an empty file's too", async () => {
  const tar = makeTar([
    { name: "a", data: "hello" },
    { name: "none" },
    { name: "to", type: "2" },
    { name: "b", data: letter },
  ]);
  for (const [bytes, format] of [
    [wrote("lzma2.7z"), "seven-zip"],
    [tar, "tar"],
    [gzipSync(tar), "gzip"],
    [gzipSync(letter), "gzip"],
    [gzipSync(new Uint8Array(0)), "gzip"],
  ] as const) {
    const l = await listed(bytes, format);
    for (const good of files(l)) {
      const part = letter.subarray(0, 3);
      const strange: PackedRow[] = [
        { ...good, size: good.size + 1 },
        { ...good, offset: good.offset + 512 },
        { ...good, offset: 0, size: 3, crc32: crcOf(part) },
        { ...good, crc32: good.crc32 === null ? 1 : null },
        { ...good, nameRaw: "00" },
        { ...good, index: 99 },
      ];
      // Each alone, since a file is not cut again once it was found and began to be read.
      const got: Got[] = [];
      for (const row of strange) got.push(...(await cutAll(bytes, l, [row])));
      got.push(...(await cutAll(bytes, l, [good, good])));
      const at = (g: Got) => [g.row.index, g.done.ok ? "ok" : g.done.code];
      const code = (g: Got) => (g.done.ok ? "ok" : g.done.code);
      // How long a compressed file is shows only at its end, so a row that states too much finds it ended too soon.
      const wrong = got.slice(0, 5).filter((g) => !(l.count === 1 && !l.tar && g.row.size > good.size));
      assert.ok(
        wrong.every((g) => code(g) === "row-invalid"),
        `${format} ${JSON.stringify(got.map(at))}`,
      );
      assert.ok(got.slice(0, 5).every((g) => !g.done.ok));
      assert.deepEqual(got.slice(5).map(at), [
        [99, "row-invalid"],
        [good.index, "ok"],
        [good.index, "row-invalid"],
      ]);
    }
    const linked = l.entries.find((r) => r.verdict === "symlink");
    if (linked) assert.equal((await cutAll(bytes, l, [{ ...linked, verdict: "ok" }]))[0]!.done.ok, false);
  }
  const l = await listed(tar, "tar");
  assert.equal((await cutAll(enc("abc"), l, [l.entries[1]!]))[0]!.done.ok, false);
});

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("a damaged file in a 7z is told as corrupt, and the files compressed apart from it are cut", async () => {
  const stored = wrote("copy.7z");
  const l = await listed(stored, "seven-zip");
  stored[100]! ^= 1;
  assert.deepEqual((await cutAll(stored, l, l.entries))[0]!.done, {
    ok: false,
    code: "member-corrupt",
    detail: "crc-mismatch",
    index: 0,
  });

  const apart = wrote("lzma.7z");
  const m = await listed(apart, "seven-zip");
  // Each file is compressed by itself here; the first byte of a coded run is always 0.
  apart[32] = 1;
  const got = await cutAll(
    apart,
    m,
    files(m).filter((r) => r.size > 0),
  );
  const detail = { ok: false, code: "member-corrupt", detail: "decode-failed", index: got[0]!.row.index };
  assert.deepEqual(got[0]!.done, detail);
  assert.ok(got.length > 1 && got.slice(1).every((g) => g.done.ok));

  const solid = wrote("mixed.7z");
  const s = await listed(solid, "seven-zip");
  solid[32] = 1;
  assert.ok((await cutAll(solid, s, s.entries)).some((g) => !g.done.ok && g.done.code === "member-corrupt"));
});

// ---- archives read two ways ----

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("an archive two tools could read two ways is refused whole, saying how", async () => {
  const is = async (bytes: Uint8Array, format: PackedFormat, detail: string) =>
    assert.deepEqual(
      await listPacked(bytes, format),
      { ok: false, code: "archive-ambiguous", detail },
      `${format} ${detail}`,
    );
  const after = enc("more");
  await is(concat([gzipSync(letter), after]), "gzip", "data-after-end");
  await is(concat([wrote("letter.bz2"), after]), "bzip2", "data-after-end");
  await is(concat([wrote("letter.xz"), after]), "xz", "data-after-end");
  await is(concat([zstdCompressSync(letter), after]), "zstd", "data-after-end");
  await is(concat([wrote("lzma.7z"), after]), "seven-zip", "data-after-end");
  const one = makeTar([{ name: "a", data: "a" }]);
  await is(concat([one, one]), "tar", "data-after-end");
  await is(gzipSync(concat([one, one])), "gzip", "data-after-end");
  await is(makeTar([pax({ size: "1024" }), { name: "a", data: "x" }]), "tar", "sizes-disagree");
  for (const type of ["1", "2", "3", "5", "6", "V"])
    await is(makeTar([{ name: "a", type, data: "x" }]), "tar", "entry-carries-data");
});

// ---- refusals ----

// canon:8ghvb1 — Undetermined is a first-class answer
test("a file that does not begin as its format does is not the format", async () => {
  for (const format of ["tar", "seven-zip", "gzip", "bzip2", "xz", "zstd"] as const)
    for (const bytes of [new Uint8Array(0), enc("PK"), letter])
      assert.deepEqual(await listPacked(bytes, format), no("not-the-format"));
  assert.deepEqual(await listPacked(wrote("letter.gz"), "rar" as PackedFormat), no("not-the-format"));
});

test("an archive cut short anywhere is never listed", async () => {
  const tar = makeTar(
    [
      { name: "a", data: "abc" },
      { name: "b", data: letter },
    ],
    new Uint8Array(512),
  );
  const kinds: [Uint8Array, PackedFormat][] = [
    [tar, "tar"],
    [wrote("letter.gz"), "gzip"],
    [wrote("letter.bz2"), "bzip2"],
    [wrote("letter.xz"), "xz"],
    [zstdCompressSync(letter), "zstd"],
    [wrote("lzma2.7z"), "seven-zip"],
  ];
  for (const [bytes, format] of kinds) {
    assert.equal((await listPacked(bytes, format)).ok, true, format);
    for (let length = 600; length < bytes.length; length += 97)
      assert.deepEqual(
        await listPacked(bytes.subarray(0, length), format),
        no("archive-truncated"),
        `${format} ${length}`,
      );
    assert.deepEqual(await listPacked(bytes.subarray(0, bytes.length - 1), format), no("archive-truncated"), format);
  }
});

test("content that does not meet a checksum over it is corrupt", async () => {
  const spoil = async (bytes: Uint8Array, format: PackedFormat, at: number) => {
    const b = bytes.slice();
    b[at < 0 ? b.length + at : at]! ^= 1;
    assert.deepEqual(await listPacked(b, format), no("archive-corrupt"), `${format} at ${at}`);
  };
  const gz = gzipSync(letter);
  await spoil(gz, "gzip", -8);
  await spoil(gz, "gzip", -4);
  // The last bytes of a bzip2 file hold the check over all its blocks; the 11th begins its first block's.
  await spoil(wrote("letter.bz2"), "bzip2", 10);
  await spoil(wrote("letter.bz2"), "bzip2", -3);
  // An XZ file's flags, its index and its footer.
  await spoil(wrote("letter.xz"), "xz", 8);
  await spoil(wrote("letter.xz"), "xz", -20);
  await spoil(wrote("letter.xz"), "xz", -8);
  const zst = zstdCompressSync(letter, { params: { [z.ZSTD_c_checksumFlag]: 1 } });
  await spoil(zst, "zstd", -1);
  await spoil(wrote("lzma2.7z"), "seven-zip", 13);
  await spoil(wrote("lzma2.7z"), "seven-zip", -1);
  await spoil(makeTar([{ name: "a" }, { name: "b" }]), "tar", 512);
  assert.deepEqual(await listPacked(makeTar([{ name: "a", size: "99999999999\0" }]), "tar"), no("archive-corrupt"));
  const records = { type: "x", data: "9 path=a\n" };
  assert.deepEqual(await listPacked(makeTar([{ ...records, data: "19 path=a\n" }, {}]), "tar"), no("archive-corrupt"));
  assert.equal((await listed(makeTar([records, {}]), "tar")).entries[0]!.name, "a");
});

// Bytes from end to end of small archives: a reader that missed a check would answer other bytes as whole.
test("no single changed byte makes a file come out whole and different", async () => {
  const kinds: [Uint8Array, PackedFormat][] = [
    [gzipSync(letter), "gzip"],
    [wrote("letter.bz2"), "bzip2"],
    [wrote("letter.xz"), "xz"],
    [wrote("x86.xz"), "xz"],
    [zstdCompressSync(letter, { params: { [z.ZSTD_c_checksumFlag]: 1 } }), "zstd"],
    [wrote("bcj2.7z"), "seven-zip"],
  ];
  const whole = new Set(
    [letter, x86Program(), enc("letter.txt"), new Uint8Array(0)].map((b) => JSON.stringify(proof(b))),
  );
  for (const [bytes, format] of kinds) {
    for (let at = 0; at < bytes.length; at += 3) {
      const b = bytes.slice();
      b[at]! ^= 1 << (at % 8);
      const l = await listPacked(b, format, { windowBytes: 1 << 20 });
      if (l.ok)
        for (const g of await cutAll(b, l, files(l)))
          if (g.done.ok) assert.ok(whole.has(JSON.stringify(g.done)), `${format} ${at}`);
    }
  }
});

test("a method, a check or a dictionary this package has not is unsupported, an encrypted directory encrypted, and a volume of several refused", async () => {
  const gz = gzipSync(letter);
  gz[2] = 7;
  assert.deepEqual(await listPacked(gz, "gzip"), no("archive-method-unsupported"));
  // A frame that names a dictionary by one byte.
  const named = Uint8Array.of(0x28, 0xb5, 0x2f, 0xfd, 0x21, 7, 0, 1, 0, 0);
  assert.deepEqual(await listPacked(named, "zstd"), no("archive-method-unsupported"));
  const flags = Uint8Array.of(0, 2);
  const check = concat([
    wrote("letter.xz").subarray(0, 6),
    flags,
    u32le(crcOf(flags)),
    wrote("letter.xz").subarray(12),
  ]);
  assert.deepEqual(await listPacked(check, "xz"), no("archive-method-unsupported"));
  assert.deepEqual(await listPacked(wrote("names-encrypted.7z"), "seven-zip"), no("archive-encrypted"));
  assert.deepEqual(
    await listPacked(makeTar([{ name: "a", type: "M", data: "x" }]), "tar"),
    no("multi-disk-unsupported"),
  );
});

test("a source that cannot be read says so, of the listing and of each file", async () => {
  const bytes = makeTar([
    { name: "a", data: letter },
    { name: "b", data: letter },
  ]);
  const l = await listed(bytes, "tar");
  const bad: Source[] = [
    { size: -1, read: () => new Uint8Array(0) },
    { size: bytes.length, read: () => Promise.reject(new Error("gone")) },
    { size: bytes.length, read: () => new Uint8Array(1) },
  ];
  for (const source of bad) {
    assert.deepEqual(await listPacked(source, "tar"), no("source-unreadable"));
    const got = await cutAll(source, l, l.entries);
    assert.deepEqual(
      got.map((g) => g.done),
      [0, 1].map((index) => ({ ok: false, code: "source-unreadable", index })),
    );
  }
});

// ---- limits ----

const over = (key: string, limit: number) => ({ ok: false, code: "over-limit", key, limit, final: true });

// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("an archive that unpacks to more than the published limit is refused, and one at it is listed", async () => {
  const refused = over("limit.archive.unpacked_bytes", archiveTotalMax);
  const half = archiveTotalMax / 2;
  const step = 512 + half;
  for (const more of [0, 1]) {
    const size = 2 * step + 512 * more + 1024;
    const { source } = ranged(size, (p) =>
      p === 0 ? tarHeader({ size: half }) : p === step ? tarHeader({ size: half + more }) : null,
    );
    const l = await listPacked(source, "tar");
    if (more) assert.deepEqual(l, refused);
    else assert.ok(l.ok && l.declaredTotal === archiveTotalMax);
    // Compressed, the header alone settles it: nothing past the limit is unpacked.
    const inside = concat([tarHeader({ size: archiveTotalMax + 1 }), new Uint8Array(512)]);
    if (more) assert.deepEqual(await listPacked(gzipSync(inside), "gzip"), refused);

    // One stored file: its packed size and unpacked size are both what the directory says.
    const bytes = [0, 0, 0, 0x80].map((b, i) => (i === 0 ? more : b));
    const stated = [0xf0, ...bytes];
    const directory = [1, 4, 6, 0, 1, 9, ...stated, 0, 7, 11, 1, 0, 1, 1, 0, 12, ...stated, 0, 0, 5, 1, 0, 0];
    const total = archiveTotalMax + more;
    const start = concat([sevenZipStart(0, directory.length, crcOf(Uint8Array.from(directory)))]);
    start.set(u32le(total), 12);
    start.set(u32le(crcOf(start.subarray(12, 32))), 8);
    const seven = {
      size: 32 + total + directory.length,
      read: (offset: number, length: number) => {
        const out = new Uint8Array(length);
        if (offset < 32) out.set(start.subarray(offset, offset + length));
        else if (offset >= 32 + total) out.set(directory.slice(offset - 32 - total, offset - 32 - total + length));
        return out;
      },
    };
    const s = await listPacked(seven, "seven-zip");
    if (more) assert.deepEqual(s, refused);
    else assert.ok(s.ok && s.entries[0]!.size === archiveTotalMax && s.entries[0]!.name === null);
  }
});

// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
test("what a 7z's coders unpack on the way to a small file is held to the limits of what is unpacked", async () => {
  const { copy, deflate, lzma } = coder7;
  const total = archiveTotalMax;
  const wide = { windowBytes: total };
  const listing = (coders: readonly TestCoder[], sizes: readonly number[]) =>
    listPacked(chained(coders, sizes, enc("x")), "seven-zip", wide);
  const refused = over("limit.archive.unpacked_bytes", total);
  assert.equal((await listing([deflate, lzma], [5, total - 5])).ok, true);
  assert.deepEqual(await listing([deflate, lzma], [5, total - 4]), refused);
  assert.deepEqual(await listing([deflate, lzma, lzma], [5, total / 2, total / 2]), refused);
  // A converter writes what it read, which is not counted again.
  assert.equal((await listing([copy, lzma], [total, total])).ok, true);

  const directory = [0x17, ...streams7(1, [deflate, lzma], [5, archiveDirectoryMax])];
  assert.deepEqual(
    await listPacked(sevenZip(directory, enc("x")), "seven-zip"),
    over("limit.archive.directory", archiveDirectoryMax),
  );
});

test("a compressed file or TAR whose content alone passes the unpacked limit is refused as it does", async () => {
  // Zstandard's blocks of one byte repeated: four bytes for each 128 KiB.
  const zeros = (blocks: number, last: Uint8Array) => {
    const out = new Uint8Array(blocks * 4);
    for (let i = 0; i < out.length; i += 4) out.set([2, 0, 0x10, 0], i);
    return concat([Uint8Array.of(0x28, 0xb5, 0x2f, 0xfd, 0, 7 << 3), out, last]);
  };
  const refused = over("limit.archive.unpacked_bytes", archiveTotalMax);
  const blocks = archiveTotalMax / (1 << 17);
  assert.deepEqual(await listPacked(zeros(blocks, Uint8Array.of(11, 0, 0, 0)), "zstd"), refused);
  // An entry of a kind not known holds no file, so its size counts to no total; what comes out is stopped all the same.
  const header = zstdCompressSync(tarHeader({ type: "Z", size: 4 * archiveTotalMax }));
  assert.deepEqual(await listPacked(concat([header, zeros(blocks + 1024, Uint8Array.of(1, 0, 0))]), "zstd"), refused);
});

test("an archive of more entries, a larger directory or a longer name than allowed is refused with the limit", async () => {
  const members = over("limit.archive.members", archiveEntriesMax);
  const entry = tarEntry({ name: "a" });
  const many = (n: number) => concat([...Array.from({ length: n }, () => entry), tarEnd]);
  assert.equal((await listed(many(archiveEntriesMax), "tar")).count, archiveEntriesMax);
  assert.deepEqual(await listPacked(many(archiveEntriesMax + 1), "tar"), members);
  const count = archiveEntriesMax + 1;
  assert.deepEqual(await listPacked(sevenZip([1, 5, 0x80 | (count >> 8), count & 0xff, 0, 0]), "seven-zip"), members);

  // Packed streams and coders that are no file's count too: a compressed directory states millions of them for nothing.
  const packed = 8 * archiveEntriesMax + 1;
  const empties = [1, 4, 6, 0, ...number7(packed), 9, ...new Uint8Array(packed), 0, 0, 0];
  assert.deepEqual(await listPacked(sevenZip(empties), "seven-zip"), members);
  const folder32 = [32, ...new Uint8Array(32), ...Array.from({ length: 31 }, (_, i) => [i, i + 1]).flat()];
  const folders = Array.from({ length: packed >> 5 }, () => folder32).flat();
  const coders = [1, 4, 7, 11, ...number7((packed >> 5) + 1), 0, ...folders, ...folder32];
  assert.deepEqual(await listPacked(sevenZip(coders), "seven-zip"), members);

  const directory = over("limit.archive.directory", archiveDirectoryMax);
  const huge = {
    size: 32 + archiveDirectoryMax + 1,
    read: (offset: number, length: number) =>
      sevenZipStart(0, archiveDirectoryMax + 1, 0).slice(offset, offset + length),
  };
  assert.deepEqual(await listPacked(huge, "seven-zip"), directory);
  assert.deepEqual(await listPacked(makeTar([{ type: "g", size: archiveDirectoryMax + 1 }]), "tar"), directory);

  // A name one header gives to every entry is held for each of them.
  const long = 4000;
  const shared = (n: number) =>
    makeTar([pax({ path: "n".repeat(long) }, "g"), ...Array.from({ length: n }, () => ({ name: "a" }))]);
  const most = Math.floor(archiveDirectoryMax / long) - 1;
  assert.equal((await listed(shared(most), "tar")).count, most);
  assert.deepEqual(await listPacked(shared(most + 1), "tar"), directory);

  const name = over("limit.archive.name", archiveNameMax);
  const named = (length: number) => makeTar([{ type: "L", data: "n".repeat(length) }, {}]);
  assert.equal((await listed(named(archiveNameMax), "tar")).entries[0]!.name!.length, archiveNameMax);
  assert.deepEqual(await listPacked(named(archiveNameMax + 1), "tar"), name);
  const gz = gzipSync(letter);
  gz[3] = 8;
  const withName = (n: number) => concat([gz.subarray(0, 10), enc("n".repeat(n)), Uint8Array.of(0), gz.subarray(10)]);
  assert.equal((await listed(withName(archiveNameMax), "gzip")).entries[0]!.name!.length, archiveNameMax);
  assert.deepEqual(await listPacked(withName(archiveNameMax + 1), "gzip"), name);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("an archive that needs a larger window than allowed is left for where there is more memory, never refused", async () => {
  const left = (bound: number, declared: number) => ({
    ok: false,
    code: "over-inline-bound",
    key: "limit.archive.window_bytes",
    bound,
    declared,
  });
  // A dictionary of 8 MiB, of which the content uses under 5 MB.
  const bytes = wrote("long.xz");
  assert.deepEqual(await listPacked(bytes, "xz", { windowBytes: 1 << 20 }), left(1 << 20, 8 << 20));
  const l = await listed(bytes, "xz");
  for await (const m of cutPacked(bytes, l, l.entries, { windowBytes: 1 << 20 })) {
    for await (const _ of m.chunks);
    assert.deepEqual(await m.done, { ...left(1 << 20, 8 << 20), index: 0 });
  }
  const seven = wrote("lzma2.7z");
  const answer = await listPacked(seven, "seven-zip", { windowBytes: 1 << 20 });
  assert.ok(!answer.ok && answer.code === "over-inline-bound" && answer.declared > 1 << 20);
  assert.equal((await listPacked(seven, "seven-zip", { windowBytes: 2 << 20 })).ok, true);
  assert.equal(windowInline, 32 << 20);

  // Every coder of a folder works at once, so blocks and large tables count beside dictionaries.
  const { bzip2 } = coder7;
  const nested = (n: number, size: number) =>
    listPacked(
      chained(
        Array.from({ length: n }, () => bzip2),
        Array.from({ length: n }, () => size),
        enc("x"),
      ),
      "seven-zip",
    );
  assert.equal((await nested(2, 1 << 20)).ok, true);
  assert.equal((await nested(31, 5)).ok, true);
  const many = await nested(3, 1 << 20);
  assert.ok(!many.ok && many.code === "over-inline-bound" && many.declared > windowInline);
  const tables: TestCoder = [
    [3, 1, 1],
    [44, 0, 0, 1, 0],
  ];
  const six = await listPacked(chained(new Array(6).fill(tables), new Array(6).fill(5), enc("x")), "seven-zip");
  assert.ok(!six.ok && six.code === "over-inline-bound");

  // A frame may call for a window far larger than its content, which costs only what the content does.
  const params = { [z.ZSTD_c_windowLog]: 27, [z.ZSTD_c_contentSizeFlag]: 0 };
  const wide = zstdCompressSync(letter, { params });
  wide[5] = (27 - 10) << 3;
  await assertUnpacks(wide, "zstd", letter, "wide window");
});
