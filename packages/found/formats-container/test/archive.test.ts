// The ZIP archive services: the validated listing, the verified cut and the limits. Info-ZIP's `unzip -t` and
// Python's `zipfile` are oracles where the host has them; every assertion also stands on its own.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { deflateRawSync, crc32 as zcrc32 } from "node:zlib";
import * as C from "../contract.ts";
import { archiveEntriesMax, archiveRatioMax, archiveTotalMax, memberMax } from "./support/limits.ts";
import { buildZip, makeZip, nestedZip, zipBomb } from "./support/zip.ts";

const { listArchive, streamMember }: any = C;
const enc = (s: any) => new TextEncoder().encode(s);
const sha256 = (b: any) => createHash("sha256").update(b).digest("hex");
const hex = (b: any) => Buffer.from(b).toString("hex");
const crcOf = (b: any) => zcrc32(b) >>> 0;
const DIR = mkdtempSync(join(tmpdir(), "formats-container-archive-"));
after(() => rmSync(DIR, { recursive: true, force: true }));
let fileNo = 0;
const onDisk = (bytes: any) => {
  const p = join(DIR, `a${fileNo++}.zip`);
  writeFileSync(p, bytes);
  return p;
};
const has = (cmd: any, args: any) => {
  try {
    return spawnSync(cmd, args, { encoding: "utf8" }).status === 0;
  } catch {
    return false;
  }
};
const HAVE_UNZIP = has("unzip", ["-v"]);
const HAVE_PYTHON = has("python3", ["-c", "import zipfile"]);

/* Python's zipfile over an archive: each entry's name, offset, method, CRC,
 * sizes, stated time and the SHA-256 of what it extracts. */
function pythonList(bytes: any) {
  const script = `
import sys, json, zipfile, hashlib
z = zipfile.ZipFile(sys.argv[1])
print(json.dumps([dict(name=i.filename, offset=i.header_offset, method=i.compress_type, crc=i.CRC,
  compressed=i.compress_size, uncompressed=i.file_size, time="%04d-%02d-%02dT%02d:%02d:%02d" % i.date_time,
  sha=hashlib.sha256(z.read(i)).hexdigest()) for i in z.infolist()]))`;
  const r = spawnSync("python3", ["-c", script, onDisk(bytes)], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(r.stdout);
}
const unzipT = (bytes: any) => spawnSync("unzip", ["-tqq", onDisk(bytes)], { encoding: "utf8" }).status;

/* A range source over `bytes` that records every read. */
type Pick = (offset: number, length: number) => boolean;
function ranged(bytes: Uint8Array, { fail = (() => false) as Pick, short = (() => false) as Pick } = {}) {
  const reads: [number, number][] = [];
  return {
    reads,
    source: {
      size: bytes.length,
      async read(offset: number, length: number) {
        reads.push([offset, length]);
        if (fail(offset, length)) throw new Error("gone");
        return bytes.slice(offset, offset + (short(offset, length) ? length - 1 : length));
      },
    },
  };
}

/* The byte offset of central-directory record `index`, read from the EOCD. */
function centralAt(z: any, index: any) {
  const v = new DataView(z.buffer, z.byteOffset);
  let eocd = z.length - 22;
  while (v.getUint32(eocd, true) !== 0x06054b50) eocd--;
  let p = v.getUint32(eocd + 16, true);
  for (let i = 0; i < index; i++)
    p += 46 + v.getUint16(p + 28, true) + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  return p;
}
/* Made on Unix (version made by 3.x) with these mode bits as its external attributes. */
function asUnix(z: any, index: any, mode: any) {
  const out = z.slice();
  const v = new DataView(out.buffer);
  const p = centralAt(out, index);
  v.setUint8(p + 5, 3);
  v.setUint32(p + 38, (mode << 16) >>> 0, true);
  return out;
}
async function cutAll(source: any, row: any) {
  const { chunks, done } = streamMember(source, row);
  const parts = [];
  for await (const c of chunks) parts.push(c);
  return { bytes: Buffer.concat(parts), result: await done };
}

test("the listing gives one row per directory entry, every field as the archive states it", async () => {
  const big = new Uint8Array(200000).map((_: any, i: any) => (i * 31) & 255);
  const entries: any[] = [
    {
      name: "a.txt",
      data: "alpha alpha alpha",
      dosDate: (44 << 9) | (2 << 5) | 29,
      dosTime: (23 << 11) | (59 << 5) | 29,
    },
    { name: "dir/", data: "", method: 0 },
    { name: "dir/b.bin", data: big },
    { name: "stored.txt", data: "stored", method: 0, dosDate: (45 << 9) | (2 << 5) | 29 },
    { name: "café/ü.txt", data: "utf8 name" },
    { name: Uint8Array.of(0x80, 0x41, 0xe1, 0xff), data: "cp437", utf8: false },
    { name: "a.txt", data: "second a", dosDate: 0, dosTime: 0 },
    { name: "../up", data: "u" },
    { name: "/abs", data: "u" },
    { name: "\\back", data: "u" },
    { name: "C:/drive", data: "u" },
    { name: "x\\y", data: "u" },
    { name: "n\0ul", data: "u" },
    { name: "ok/../x", data: "u" },
    { name: "fine/..x/y", data: "u" },
    { name: "desc.txt", data: "descriptor", dataDescriptor: true, dosTime: (12 << 11) | (60 << 5) },
    { name: "link", data: "target", method: 0 },
    { name: "plainmode", data: "p", method: 0 },
  ];
  const z = asUnix(asUnix(makeZip(entries), 16, 0o120777), 17, 0o100644);
  const l = await listArchive(z);
  assert.equal(l.ok, true);
  assert.equal(l.count, entries.length);
  assert.equal(l.zip64, false);
  assert.equal(l.verdict, "ok");
  const keys = [
    "index",
    "nameRaw",
    "name",
    "nameEncoding",
    "nameShared",
    "pathUnsafe",
    "method",
    "flags",
    "crc32",
    "compressed",
    "uncompressed",
    "localOffset",
    "dataOffset",
    "dosTime",
    "kind",
    "encrypted",
    "verdict",
  ];
  let offset = 0;
  l.entries.forEach((row: any, i: any) => {
    const e = entries[i];
    const nameBytes = typeof e.name === "string" ? enc(e.name) : e.name;
    const data = typeof e.data === "string" ? enc(e.data) : e.data;
    const comp = (e.method ?? 8) === 8 ? deflateRawSync(data) : data;
    assert.deepEqual(Object.keys(row), keys, `row ${i}`);
    assert.equal(row.index, i);
    assert.equal(row.nameRaw, hex(nameBytes));
    assert.equal(row.method, e.method ?? 8);
    assert.equal(row.crc32, crcOf(data));
    assert.equal(row.compressed, comp.length);
    assert.equal(row.uncompressed, data.length);
    assert.equal(row.localOffset, offset);
    assert.equal(row.dataOffset, offset + 30 + nameBytes.length);
    assert.equal(row.encrypted, false);
    offset += 30 + nameBytes.length + comp.length + (e.dataDescriptor ? 16 : 0);
  });
  const rows = l.entries;
  assert.deepEqual(
    rows.map((r: any) => r.name),
    [
      "a.txt",
      "dir/",
      "dir/b.bin",
      "stored.txt",
      "café/ü.txt",
      "ÇAß\u00a0",
      "a.txt",
      "../up",
      "/abs",
      "\\back",
      "C:/drive",
      "x\\y",
      "n\0ul",
      "ok/../x",
      "fine/..x/y",
      "desc.txt",
      "link",
      "plainmode",
    ],
  );
  assert.deepEqual(
    rows.map((r: any) => r.nameEncoding),
    rows.map((_: any, i: any) => (i === 4 ? "utf-8" : "cp437")),
  );
  assert.deepEqual(
    rows.map((r: any) => r.nameShared),
    rows.map((_: any, i: any) => (i === 0 || i === 6 ? 2 : 1)),
  );
  assert.deepEqual(
    rows.map((r: any) => r.pathUnsafe),
    rows.map((_: any, i: any) => i >= 7 && i <= 13),
  );
  assert.deepEqual(
    rows.map((r: any) => r.kind),
    rows.map((_: any, i: any) => (i === 1 ? "dir" : i === 16 ? "symlink" : "file")),
  );
  assert.deepEqual(
    rows.map((r: any) => r.flags),
    rows.map((_: any, i: any) => (i === 4 ? 0x0800 : i === 15 ? 0x0008 : 0)),
  );
  // the stated MS-DOS time, no zone; null when the fields name no real instant
  assert.equal(rows[0].dosTime, "2024-02-29T23:59:58");
  assert.equal(rows[2].dosTime, "1980-01-01T00:00:00");
  assert.equal(rows[3].dosTime, null); // 2025-02-29
  assert.equal(rows[6].dosTime, null); // month 0
  assert.equal(rows[15].dosTime, null); // minute 60
  assert.deepEqual(
    rows.map((r: any) => r.verdict),
    rows.map((_: any, i: any) => (i === 1 ? "directory" : i === 16 ? "symlink" : "ok")),
  );
  // declaredTotal sums the files' declared sizes only
  assert.equal(
    l.declaredTotal,
    rows.filter((r: any) => r.kind === "file").reduce((a: any, r: any) => a + r.uncompressed, 0),
  );

  // the oracles read the same archive the same way (names, offsets, methods, CRCs, sizes, times, bytes)
  const plain = makeZip(
    entries
      .filter((e: any) => typeof e.name === "string" && !e.name.includes("\0"))
      .map((e: any) => ({ ...e, dosDate: undefined, dosTime: undefined })),
  );
  const pl = await listArchive(plain);
  if (HAVE_UNZIP) assert.equal(unzipT(plain), 0);
  if (HAVE_PYTHON) {
    const py = pythonList(plain);
    assert.deepEqual(
      pl.entries.map((r: any) => ({
        name: r.name,
        offset: r.localOffset,
        method: r.method,
        crc: r.crc32,
        compressed: r.compressed,
        uncompressed: r.uncompressed,
        time: r.dosTime,
      })),
      py.map(({ sha, ...rest }: any) => rest),
    );
    for (const [i, row] of pl.entries.entries()) {
      if (row.verdict !== "ok") continue;
      assert.equal((await cutAll(plain, row)).result.sha256, py[i].sha);
    }
    // a CP437 name reads as Python's cp437 codec reads it, every high byte
    const all = makeZip([
      { name: Uint8Array.from({ length: 128 }, (_: any, i: any) => 0x80 + i), data: "x", utf8: false },
    ]);
    assert.equal((await listArchive(all)).entries[0].name, pythonList(all)[0].name);
  }
});

test("the listing states names it cannot decode, encryption, ZIP64 values and the files' declared total", async () => {
  // a UTF-8 flag over bytes that are not UTF-8: no name, stated as such
  const bad = await listArchive(makeZip([{ name: Uint8Array.of(0x66, 0xff, 0x2e, 0x2e), data: "x", utf8: true }]));
  assert.equal(bad.entries[0].name, null);
  assert.equal(bad.entries[0].nameEncoding, "utf-8-invalid");
  assert.equal(bad.entries[0].nameRaw, "66ff2e2e");
  const badUnsafe = await listArchive(
    makeZip([{ name: Uint8Array.of(0x2e, 0x2e, 0x2f, 0xff), data: "x", utf8: true }]),
  );
  assert.equal(badUnsafe.entries[0].pathUnsafe, true);
  // encrypted when bit 0, 6 or 13 is set, or the method is 99
  for (const kind of ["traditional", "strong", "aes", "directory"] as const) {
    const row = (await listArchive(makeZip([{ name: "e", data: "secret", encrypted: kind }]))).entries[0];
    assert.equal(row.encrypted, true, kind);
    assert.equal(row.method, kind === "aes" ? 99 : 8);
  }
  // ZIP64: the 64-bit values are read, and zip64 says the end record was
  const data = enc("z".repeat(5000));
  const z = makeZip(
    [
      { name: "a", data: "one", method: 0 },
      { name: "b", data, zip64: true },
      { name: "c", data: "three", dataDescriptor: true, zip64: true },
    ],
    { zip64: true },
  );
  const l = await listArchive(z);
  assert.equal(l.ok, true);
  assert.equal(l.zip64, true);
  assert.deepEqual(
    l.entries.map((r: any) => [r.uncompressed, r.verdict]),
    [
      [3, "ok"],
      [5000, "ok"],
      [5, "ok"],
    ],
  );
  assert.equal(l.entries[1].compressed, deflateRawSync(data).length);
  assert.equal(l.entries[1].localOffset, 30 + 1 + 3);
  if (HAVE_PYTHON)
    assert.deepEqual(
      l.entries.map((r: any) => r.localOffset),
      pythonList(z).map((p: any) => p.offset),
    );
  // archiveTotalMax: listed in full, verdict and figure stated, no member cut
  const over = Math.floor(archiveTotalMax / 2) + 1;
  const huge = (name: any) => ({
    name,
    data: "x",
    local: { uncompressedSize: over },
    central: { uncompressedSize: over },
  });
  const t = await listArchive(makeZip([huge("h1"), huge("h2")]));
  assert.equal(t.ok, true);
  assert.equal(t.verdict, "over-limit");
  assert.equal(t.key, "limit.archive.unpacked_bytes");
  assert.equal(t.limit, archiveTotalMax);
  assert.equal(t.declaredTotal, 2 * over);
  assert.equal(t.count, 2);
  const at = await listArchive(
    makeZip([
      {
        name: "d/",
        data: "",
        method: 0,
        local: { uncompressedSize: archiveTotalMax + 1 },
        central: { uncompressedSize: archiveTotalMax + 1 },
      },
    ]),
  );
  assert.equal(at.declaredTotal, 0); // a directory's size is not a file's
  assert.equal(at.verdict, "ok");
});

test("a listing by ranges reads only the structures and answers as the bytes held whole do", async () => {
  const archives = [
    makeZip([
      { name: "big", data: new Uint8Array(300000).map((_: any, i: any) => (i * 7919) & 255), method: 0 },
      { name: "x", data: "y".repeat(90000) },
    ]),
    makeZip(
      [
        { name: "a", data: "x".repeat(50000) },
        { name: "b", data: "stored", method: 0 },
        { name: "c", data: "desc", dataDescriptor: true },
      ],
      { comment: "c".repeat(300) },
    ),
    makeZip([{ name: "z", data: "zip64 data", zip64: true }], { zip64: true }),
    makeZip([
      { name: "a", data: "1" },
      { name: "b", data: "2", local: { crc32: 7 } },
    ]),
    zipBomb({ kernel: 4096, entries: 3 }),
    makeZip([{ name: "a", data: "a" }], { secondEocd: true }),
    makeZip([]),
  ];
  for (const z of archives) {
    const whole = await listArchive(z);
    const { reads, source } = ranged(z);
    assert.deepEqual(await listArchive(source), whole);
    /* The first read is the end-record window, scanned whole for a
       second candidate; every other read is a structure, never member data. */
    const window = Math.max(0, z.length - 22 - 0xffff);
    assert.deepEqual(reads[0], [window, z.length - window]);
    for (const row of whole.entries ?? []) {
      if (row.dataOffset === null || row.compressed === 0) continue;
      const lo = row.dataOffset,
        hi = row.dataOffset + row.compressed;
      for (const [o, n] of reads.slice(1))
        assert.ok(o + n <= lo || o >= hi, `read [${o}, ${o + n}) touches the data of entry ${row.index}`);
    }
  }
  const z = archives[0]!;
  // a rejected read, a short read, a source with no usable size
  assert.deepEqual(await listArchive(ranged(z, { fail: () => true }).source), {
    ok: false,
    code: "source-unreadable",
    entries: null,
  });
  assert.deepEqual(await listArchive(ranged(z, { short: (o: any) => o < 100 }).source), {
    ok: false,
    code: "source-unreadable",
    entries: null,
  });
  for (const size of [-1, 1.5, NaN, "9", undefined]) {
    assert.deepEqual(await listArchive({ size, read: async () => z }), {
      ok: false,
      code: "source-unreadable",
      entries: null,
    });
  }
  assert.deepEqual(await listArchive({ size: z.length, read: async () => "not bytes" }), {
    ok: false,
    code: "source-unreadable",
    entries: null,
  });
  // an ArrayBuffer and a typed view are bytes too; a longer answer is cut to the length asked
  assert.deepEqual(await listArchive(z.buffer), await listArchive(z));
  assert.deepEqual(
    await listArchive({ size: z.length, read: async (o: any, n: any) => z.slice(o, o + n + 5).buffer }),
    await listArchive(z),
  );
  for (const x of [undefined, null, 0, "PK", {}, [], Symbol("s"), () => 0]) {
    const r = await listArchive(x);
    assert.equal(r.ok, false);
    assert.equal(r.entries, null);
    assert.equal(typeof r.code, "string");
  }
});

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("an archive whose structure cannot be read is refused by code, with no rows", async () => {
  const R = (code: string, extra = {}) => ({ ok: false, code, ...extra, entries: null });
  const good = makeZip([
    { name: "a", data: "a" },
    { name: "b", data: "b" },
  ]);
  for (let n = 0; n < 22; n++) assert.deepEqual(await listArchive(good.subarray(0, n)), R("too-short-for-zip"));
  assert.deepEqual(await listArchive(new Uint8Array(100)), R("eocd-not-found"));
  // a comment length that does not reach exactly the archive's end is no candidate
  const tail = new Uint8Array(good.length + 3);
  tail.set(good);
  assert.deepEqual(await listArchive(tail), R("eocd-not-found"));
  assert.deepEqual(await listArchive(good.subarray(0, good.length - 1)), R("eocd-not-found"));
  const beyond = makeZip([{ name: "a", data: "a" }], { comment: "c".repeat(0xffff) });
  assert.equal((await listArchive(beyond)).ok, true);
  // ZIP64: a sentinel with no locator, a locator naming no end record, a record out of place, a CD sentinel with no value
  assert.deepEqual(
    await listArchive(makeZip([{ name: "a", data: "a" }], { eocd: { cdOffset: 0xffffffff } })),
    R("zip64-record-invalid"),
  );
  assert.deepEqual(
    await listArchive(makeZip([{ name: "a", data: "a" }], { eocd: { entries: 0xffff, diskEntries: 0xffff } })),
    R("zip64-record-invalid"),
  );
  const z64 = makeZip([{ name: "a", data: "a" }], { zip64: true });
  const locAt = z64.length - 22 - 20;
  for (const [at, value] of [
    [locAt + 8, 1],
    [locAt + 4, 1],
    [locAt + 16, 2],
    [locAt - 56, 0],
    [locAt - 56 + 4, 45],
  ] as [number, number][]) {
    const broken = z64.slice();
    new DataView(broken.buffer).setUint32(at, value, true);
    assert.deepEqual(await listArchive(broken), R("zip64-record-invalid"), `byte ${at}`);
  }
  const cdSentinel = makeZip([
    { name: "a", data: "a", central: { uncompressedSize: 0xffffffff }, local: { uncompressedSize: 0xffffffff } },
  ]);
  assert.deepEqual(await listArchive(cdSentinel), R("zip64-record-invalid"));
  assert.deepEqual(
    await listArchive(
      makeZip(
        [
          { name: "a", data: "a" },
          { name: "b", data: "b" },
        ],
        { eocd: { diskEntries: 1 } },
      ),
    ),
    R("multi-disk-unsupported"),
  );
  assert.deepEqual(
    await listArchive(makeZip([{ name: "a", data: "a" }], { eocd: { cdSize: 1000 } })),
    R("central-directory-truncated"),
  );
  assert.deepEqual(
    await listArchive(makeZip([{ name: "a", data: "a" }], { eocd: { entries: 3, diskEntries: 3 } })),
    R("central-directory-truncated"),
  );
  const cdLen = 46 + 1;
  assert.deepEqual(
    await listArchive(
      makeZip(
        [
          { name: "a", data: "a" },
          { name: "b", data: "b" },
        ],
        { eocd: { cdSize: cdLen + 46 } },
      ),
    ),
    R("central-directory-truncated"),
  );
  assert.deepEqual(
    await listArchive(makeZip([{ name: "a", data: "a" }], { eocd: { cdOffset: 1 } })),
    R("central-directory-truncated"),
  );
  // a prefixed archive: its directory is not where the end record says
  assert.deepEqual(
    await listArchive(new Uint8Array([...new Uint8Array(10), ...good])),
    R("central-directory-truncated"),
  );
  const sigless = good.slice();
  new DataView(sigless.buffer).setUint32(centralAt(sigless, 1), 0, true);
  assert.deepEqual(await listArchive(sigless), R("central-directory-truncated"));
  // more entries declared than the limit: refused before the directory is walked
  const many = makeZip([{ name: "a", data: "a" }], {
    eocd: { entries: archiveEntriesMax + 1, diskEntries: archiveEntriesMax + 1, cdSize: 0 },
  });
  assert.deepEqual(
    await listArchive(many),
    R("over-limit", { key: "limit.archive.members", limit: archiveEntriesMax, final: true }),
  );
  const exactly = makeZip(
    Array.from({ length: archiveEntriesMax }, (_: any, i: any) => ({ name: `${i}`, data: "", method: 0 })),
  );
  const ex = await listArchive(exactly);
  assert.equal(ex.ok, true);
  assert.equal(ex.count, archiveEntriesMax);
});

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("an archive two tools could read two ways is refused as ambiguous, with the way it is", async () => {
  const A = (detail: any) => ({ ok: false, code: "archive-ambiguous", detail });
  const pick = ({ ok, code, detail }: any) => ({ ok, code, detail });
  // several-eocd-candidates: two end records each reaching the end exactly
  const two = await listArchive(makeZip([{ name: "a", data: "a" }], { secondEocd: true }));
  assert.deepEqual(two, { ...A("several-eocd-candidates"), entries: null });
  // directory-disagrees-with-eocd: fewer records declared than the directory holds (walked; rows given)
  const fewer = await listArchive(
    makeZip(
      [
        { name: "a", data: "a" },
        { name: "b", data: "b" },
      ],
      { eocd: { entries: 1, diskEntries: 1 } },
    ),
  );
  assert.deepEqual(pick(fewer), A("directory-disagrees-with-eocd"));
  assert.equal(fewer.entries.length, 1);
  assert.equal(fewer.entries[0].verdict, "ok");
  // ... the ZIP64 end record and the EOCD state different counts, sizes or offsets (not walked)
  for (const eocd of [{ entries: 2, diskEntries: 2 }, { cdSize: 48 }, { cdOffset: 5 }]) {
    const d = await listArchive(makeZip([{ name: "a", data: "a" }], { zip64: true, eocd }));
    assert.deepEqual(d, { ...A("directory-disagrees-with-eocd"), entries: null }, JSON.stringify(eocd));
  }
  // ... bytes between the directory and its end record (a prefixed or concatenated archive)
  const gap = buildZip([{ name: "a", data: "a" }], { afterCd: new Uint8Array(4) });
  const gapped = await listArchive(gap);
  assert.deepEqual(pick(gapped), A("directory-disagrees-with-eocd"));
  assert.deepEqual(
    gapped.entries.map((r: any) => [r.name, r.verdict]),
    [["a", "ok"]],
  );
  // entry-out-of-range: a local header, data or data descriptor past the archive or into the directory
  for (const spec of [
    { central: { localOffset: 10000 } },
    { central: { compressedSize: 500 }, local: { compressedSize: 500 } },
    { dataDescriptor: true, descriptor: { compressedSize: 500 }, central: { compressedSize: 500 } },
  ]) {
    const r = await listArchive(makeZip([{ name: "a", data: "hello", ...spec }]));
    assert.deepEqual(pick(r), A("entry-out-of-range"), JSON.stringify(spec));
    assert.equal(r.entries.length, 1);
  }
  // entries-overlap: two entries' ranges intersect (the overlapping bomb, a shared local header, a header inside data)
  for (const z of [
    zipBomb({ kernel: 1 << 16, entries: 4 }),
    makeZip([
      { name: "a", data: "aaaa" },
      { name: "b", sameDataAs: 0 },
    ]),
    makeZip([
      { name: "a", data: "x".repeat(100), method: 0 },
      { name: "b", data: "b", central: { localOffset: 40 } },
    ]),
  ]) {
    const r = await listArchive(z);
    assert.deepEqual(pick(r), A("entries-overlap"));
    assert.ok(Array.isArray(r.entries) && r.entries.length >= 2);
  }
  // adjacent entries do not overlap
  assert.equal(
    (
      await listArchive(
        makeZip([
          { name: "a", data: "a" },
          { name: "b", data: "b" },
        ]),
      )
    ).ok,
    true,
  );
});

// canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
test("each row's verdict is the first that applies, and a duplicate or unsafe name changes none", async () => {
  const one = async (e: any, opts?: any) => (await listArchive(makeZip([e], opts))).entries[0].verdict;
  assert.equal(await one({ name: "d/", data: "", method: 0 }), "directory");
  assert.equal(await one({ name: "d/", data: "x", encrypted: "traditional", method: 12 }), "directory");
  assert.equal(
    (await listArchive(asUnix(makeZip([{ name: "l", data: "t", encrypted: "aes" }]), 0, 0o120777))).entries[0].verdict,
    "symlink",
  );
  for (const kind of ["traditional", "strong", "aes", "directory"]) {
    assert.equal(await one({ name: "e", data: "x", encrypted: kind, method: 12 }), "member-encrypted", kind);
  }
  for (const method of [1, 9, 12, 14, 93, 95]) {
    assert.equal(
      await one({ name: "m", data: "x", method, local: { crc32: 0 } }),
      "member-method-unsupported",
      `method ${method}`,
    );
  }
  // member-ambiguous: the local header disagrees on the name bytes, the method or the flags ...
  for (const local of [
    { name: "b" },
    { name: "A" },
    { method: 0 },
    { flags: 0x0800 },
    { flags: 0x0002 },
    { crc32: 1 },
    { compressedSize: 1 },
    { uncompressedSize: 99 },
  ]) {
    assert.equal(await one({ name: "a", data: "hello", local }), "member-ambiguous", JSON.stringify(local));
  }
  // ... a central-directory value the local header does not repeat
  for (const central of [{ crc32: 5 }, { uncompressedSize: 4 }, { compressedSize: 3 }]) {
    assert.equal(await one({ name: "a", data: "hello", central }), "member-ambiguous", JSON.stringify(central));
  }
  // ... read through the local header's own ZIP64 field where it carries sentinels
  assert.equal(await one({ name: "a", data: "hello", zip64: true }, { zip64: true }), "ok");
  assert.equal(await one({ name: "a", data: "hello", local: { compressedSize: 0xffffffff } }), "member-ambiguous");
  assert.equal(
    await one({ name: "a", data: "hello", local: { uncompressedSize: 0xffffffff, compressedSize: 0xffffffff } }),
    "member-ambiguous",
  );
  // ... with bit 3, the descriptor (signed or not, 32- or 64-bit) must agree; the local header's zeros are not compared
  assert.equal(await one({ name: "a", data: "hello", dataDescriptor: true }), "ok");
  assert.equal(await one({ name: "a", data: "hello", dataDescriptor: true, descriptor: { signature: false } }), "ok");
  assert.equal(await one({ name: "a", data: "hello", dataDescriptor: true, zip64: true }, { zip64: true }), "ok");
  assert.equal(await one({ name: "a", data: "hello", dataDescriptor: true, local: { crc32: 3 } }), "ok");
  for (const descriptor of [{ crc32: 1 }, { compressedSize: 1 }, { uncompressedSize: 1 }]) {
    assert.equal(
      await one({ name: "a", data: "hello", dataDescriptor: true, descriptor }),
      "member-ambiguous",
      JSON.stringify(descriptor),
    );
  }
  const noHeader = makeZip([
    { name: "a", data: "a".repeat(40), method: 0 },
    { name: "b", data: "b", central: { localOffset: 31 } },
  ]);
  assert.equal((await listArchive(noHeader)).entries[1].verdict, "member-ambiguous");
  // memberMax, then archiveRatioMax (a zero compressed size with data declared included)
  const declared = (n: number, extra = {}) => ({
    name: "big",
    data: "x",
    local: { uncompressedSize: n, ...extra },
    central: { uncompressedSize: n, ...extra },
  });
  const mm = (await listArchive(makeZip([declared(memberMax + 1)]))).entries[0];
  assert.deepEqual([mm.verdict, mm.key, mm.limit], ["over-limit", "limit.archive.member_bytes", memberMax]);
  const xc = deflateRawSync(enc("x")).length;
  const atRatio = (await listArchive(makeZip([declared(xc * archiveRatioMax)]))).entries[0];
  assert.equal(atRatio.verdict, "ok");
  const ratio = (await listArchive(makeZip([declared(xc * archiveRatioMax + 1)]))).entries[0];
  assert.deepEqual([ratio.verdict, ratio.key, ratio.limit], ["over-limit", "limit.archive.ratio", archiveRatioMax]);
  const zero = (
    await listArchive(
      makeZip([{ name: "z", data: "", method: 0, local: { uncompressedSize: 1 }, central: { uncompressedSize: 1 } }]),
    )
  ).entries[0];
  assert.deepEqual([zero.verdict, zero.key], ["over-limit", "limit.archive.ratio"]);
  assert.equal(await one({ name: "empty", data: "", method: 0 }), "ok");
  // a duplicate or unsafe name is addressed by index and keeps its verdict
  const dup = await listArchive(
    makeZip([
      { name: "../x", data: "1" },
      { name: "../x", data: "2" },
    ]),
  );
  assert.deepEqual(
    dup.entries.map((r: any) => [r.nameShared, r.pathUnsafe, r.verdict]),
    [
      [2, true, "ok"],
      [2, true, "ok"],
    ],
  );
  // only "ok" rows carry no limit; a limit row names its figure
  for (const row of dup.entries) assert.equal("limit" in row, false);
});

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
test("a cut yields each sound member whole, proved by its size, CRC-32 and SHA-256", async () => {
  const big = new Uint8Array((3 << 20) + 17).map((_: any, i: any) => (i * 7 + (i >> 9)) & 255);
  const inner = nestedZip({ depth: 2, fanout: 2, leaf: enc("leaf") });
  const z = makeZip(
    [
      { name: "deflated", data: big },
      { name: "stored", data: big.subarray(0, (1 << 20) + 5), method: 0 },
      { name: "empty", data: "" },
      { name: "empty-stored", data: "", method: 0 },
      { name: "desc", data: "described", dataDescriptor: true },
      { name: "z64", data: "sixty-four", zip64: true, dataDescriptor: true },
      { name: "inner.zip", data: inner },
    ],
    { zip64: true },
  );
  const l = await listArchive(z);
  const datas: any[] = [
    big,
    big.subarray(0, (1 << 20) + 5),
    new Uint8Array(0),
    new Uint8Array(0),
    enc("described"),
    enc("sixty-four"),
    inner,
  ];
  for (const row of l.entries) {
    const want = datas[row.index];
    for (const source of [z, ranged(z).source]) {
      const { bytes, result } = await cutAll(source, row);
      assert.deepEqual(new Uint8Array(bytes), want, `entry ${row.index}`);
      assert.deepEqual(result, { ok: true, sha256: sha256(want), crc32: crcOf(want), size: want.length });
    }
  }
  // a nested archive cut out is itself listed and cut
  const innerRow = l.entries[6];
  const innerBytes = new Uint8Array((await cutAll(z, innerRow)).bytes);
  const il = await listArchive(innerBytes);
  assert.equal(il.count, 2);
  const leafList = await listArchive(new Uint8Array((await cutAll(innerBytes, il.entries[0])).bytes));
  assert.equal((await cutAll(innerBytes, il.entries[0])).result.ok, true);
  assert.deepEqual(
    new Uint8Array(
      (await cutAll(new Uint8Array((await cutAll(innerBytes, il.entries[0])).bytes), leafList.entries[1])).bytes,
    ),
    enc("leaf"),
  );
  // a range source is read only inside the member's data, one bounded window at a time, in order
  const { reads, source } = ranged(z);
  await cutAll(source, l.entries[0]);
  let at = l.entries[0].dataOffset;
  for (const [o, n] of reads) {
    assert.equal(o, at);
    assert.ok(n <= 1 << 20);
    at += n;
  }
  assert.equal(at, l.entries[0].dataOffset + l.entries[0].compressed);
  // the oracle extracts the same bytes
  if (HAVE_PYTHON) {
    const plain = makeZip([
      { name: "deflated", data: big },
      { name: "stored", data: "s", method: 0 },
    ]);
    const py = pythonList(plain);
    for (const row of (await listArchive(plain)).entries)
      assert.equal((await cutAll(plain, row)).result.sha256, py[row.index].sha);
  }
});

// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
test("a member whose row is not sound is refused by its verdict, and nothing is read", async () => {
  const z = makeZip([
    { name: "d/", data: "", method: 0 },
    { name: "e", data: "x", encrypted: "traditional" },
    { name: "m", data: "x", method: 12 },
    { name: "a", data: "x", local: { crc32: 1 } },
    {
      name: "big",
      data: "x",
      local: { uncompressedSize: memberMax + 1 },
      central: { uncompressedSize: memberMax + 1 },
    },
    { name: "r", data: "x", local: { uncompressedSize: 100000 }, central: { uncompressedSize: 100000 } },
  ]);
  const l = await listArchive(z);
  const wants: any[] = [
    ["directory"],
    ["member-encrypted"],
    ["member-method-unsupported"],
    ["member-ambiguous"],
    ["over-limit", memberMax, "limit.archive.member_bytes"],
    ["over-limit", archiveRatioMax, "limit.archive.ratio"],
  ];
  for (const row of l.entries) {
    const { reads, source } = ranged(z);
    const { bytes, result } = await cutAll(source, row);
    const [code, limit, key] = wants[row.index];
    assert.deepEqual(result, { ok: false, code, index: row.index, ...(limit ? { key, limit, final: true } : {}) });
    assert.equal(bytes.length, 0);
    assert.deepEqual(reads, []);
  }
  const sym = (await listArchive(asUnix(makeZip([{ name: "l", data: "t" }]), 0, 0o120777))).entries[0];
  assert.deepEqual((await cutAll(z, sym)).result, { ok: false, code: "symlink", index: 0 });
  // a row that is not one of the listing's is refused, never thrown on
  for (const row of [
    undefined,
    null,
    5,
    "row",
    {},
    { verdict: "ok" },
    { ...l.entries[3], verdict: "ok", method: 12 },
    { ...l.entries[3], verdict: "ok", dataOffset: -1 },
  ]) {
    const { chunks, done } = streamMember(z, row);
    const r = await done;
    assert.equal(r.ok, false);
    assert.equal(typeof r.code, "string");
    for await (const c of chunks) assert.fail(`yielded ${c.length} bytes`);
  }
});

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
test("a cut that is not the member is stated corrupt by how, a failed source is stated, and done never rejects", async () => {
  const corrupt = async (z: any, i: any = 0) => (await cutAll(z, (await listArchive(z)).entries[i])).result;
  const C = (detail: any) => ({ ok: false, code: "member-corrupt", detail, index: 0 });
  const data = enc("the member's true bytes ".repeat(40));
  const lie = (fields: any) => makeZip([{ name: "a", data, local: fields, central: fields }]);
  const lieStored = (fields: any) => makeZip([{ name: "a", data, method: 0, local: fields, central: fields }]);
  // over-declared-size: inflation stops at the declared size + 1, never run to its end
  assert.deepEqual(await corrupt(lie({ uncompressedSize: 10 })), C("over-declared-size"));
  assert.deepEqual(
    await corrupt(lieStored({ uncompressedSize: 10, compressedSize: data.length })),
    C("over-declared-size"),
  );
  const G: any = globalThis;
  const RealDS = G.DecompressionStream;
  let produced = 0;
  G.DecompressionStream = class extends RealDS {
    constructor(f: string) {
      super(f);
      const counted = Object.getOwnPropertyDescriptor(RealDS.prototype, "readable")
        ?.get?.call(this)
        .pipeThrough(
          new G.TransformStream({
            transform(c: Uint8Array, ctl: any) {
              produced += c.length;
              ctl.enqueue(c);
            },
          }),
        );
      Object.defineProperty(this, "readable", { value: counted });
    }
  };
  try {
    const bomb = makeZip([
      {
        name: "bomb",
        data: new Uint8Array(256 << 20),
        local: { uncompressedSize: 1000 },
        central: { uncompressedSize: 1000 },
      },
    ]);
    const row = (await listArchive(bomb)).entries[0];
    row.verdict = "ok"; // past the ratio limit by design: the cut's own guard is what is tested
    assert.deepEqual((await cutAll(bomb, row)).result, C("over-declared-size"));
    assert.ok(produced < 16 << 20, `inflated ${produced} bytes`);
  } finally {
    G.DecompressionStream = RealDS;
  }
  // size-mismatch: the output ends short of the declared size
  assert.deepEqual(await corrupt(lie({ uncompressedSize: data.length + 1 })), C("size-mismatch"));
  assert.deepEqual(await corrupt(lieStored({ uncompressedSize: data.length + 1 })), C("size-mismatch"));
  // crc-mismatch
  assert.deepEqual(await corrupt(lie({ crc32: 1 })), C("crc-mismatch"));
  assert.deepEqual(await corrupt(lieStored({ crc32: 1 })), C("crc-mismatch"));
  // inflate-failed: data that is not deflate, or a deflate stream cut short
  const junk = makeZip([{ name: "a", data }]);
  const jl = await listArchive(junk);
  const smashed = junk.slice();
  smashed.fill(0xff, jl.entries[0].dataOffset, jl.entries[0].dataOffset + 3);
  assert.deepEqual((await cutAll(smashed, jl.entries[0])).result, C("inflate-failed"));
  const full = deflateRawSync(data);
  const short = buildZip([{ name: "a", data, compressed: full.subarray(0, full.length >> 1) }]);
  assert.deepEqual(await corrupt(short), C("inflate-failed"));
  // stream-end-mismatch: the whole member comes out, but the deflate stream has no final block
  const noFinal = buildZip([
    { name: "a", data: "abc", compressed: Uint8Array.of(0x00, 0x03, 0x00, 0xfc, 0xff, 0x61, 0x62, 0x63) },
  ]);
  assert.deepEqual(await corrupt(noFinal), C("stream-end-mismatch"));
  // source-unreadable: a read that fails part-way, for stored and deflated data
  const big = makeZip([
    { name: "a", data: new Uint8Array(3 << 20).map((_: any, i: any) => i & 255) },
    { name: "s", data: new Uint8Array(3 << 20), method: 0 },
  ]);
  for (const row of (await listArchive(big)).entries) {
    const src = ranged(big, { fail: (o: any) => o >= row.dataOffset + (row.method === 0 ? 1 << 20 : 0) }).source;
    assert.deepEqual((await cutAll(src, row)).result, { ok: false, code: "source-unreadable", index: row.index });
    const shortSrc = ranged(big, { short: (o: any) => o >= row.dataOffset + (row.method === 0 ? 1 << 20 : 0) }).source;
    assert.deepEqual((await cutAll(shortSrc, row)).result, { ok: false, code: "source-unreadable", index: row.index });
  }
  assert.deepEqual(
    (await cutAll({ size: -1, read: async () => new Uint8Array(0) }, (await listArchive(big)).entries[0])).result,
    { ok: false, code: "source-unreadable", index: 0 },
  );
  // a consumer that stops early: the rest is read and verified, unyielded, and done still answers
  const row = (await listArchive(big)).entries[0];
  const { chunks, done } = streamMember(big, row);
  for await (const c of chunks) {
    assert.ok(c.length > 0);
    break;
  }
  assert.deepEqual(await done, {
    ok: true,
    sha256: sha256(new Uint8Array(3 << 20).map((_: any, i: any) => i & 255)),
    crc32: row.crc32,
    size: 3 << 20,
  });
  // chunks can be iterated once
  const again = streamMember(big, row);
  let first = 0,
    second = 0;
  for await (const c of again.chunks) first += c.length;
  for await (const c of again.chunks) second += c.length;
  assert.deepEqual([first, second], [3 << 20, 0]);
  assert.equal((await again.done).ok, true);
  // a source that is not one: the cut is refused, never thrown
  for (const x of [undefined, null, 0, "PK", {}])
    assert.deepEqual((await cutAll(x, row)).result, { ok: false, code: "source-unreadable", index: 0 });
});

test("the streamed SHA-256 is the host's own where it has one, and the same digest either way", async () => {
  const z = makeZip([
    { name: "a", data: new Uint8Array(70000).map((_: any, i: any) => (i * 13) & 255) },
    { name: "e", data: "" },
  ]);
  const rows = (await listArchive(z)).entries;
  const plain = await Promise.all(rows.map(async (r: any) => (await cutAll(z, r)).result));
  const used: string[] = [];
  const G: any = globalThis;
  const had = Object.getOwnPropertyDescriptor(G.crypto, "DigestStream");
  G.crypto.DigestStream = class extends G.WritableStream {
    digest: Promise<ArrayBuffer>;
    constructor(alg: string) {
      const h = createHash(alg.toLowerCase().replace("-", ""));
      let finish: (b: ArrayBuffer) => void = () => {};
      const digest = new Promise<ArrayBuffer>((r) => {
        finish = r;
      });
      super({
        write(c: Uint8Array) {
          h.update(c);
        },
        close() {
          finish(new Uint8Array(h.digest()).buffer);
        },
      });
      used.push(alg);
      this.digest = digest;
    }
  };
  try {
    const host = await Promise.all(rows.map(async (r: any) => (await cutAll(z, r)).result));
    assert.deepEqual(host, plain);
  } finally {
    if (had) Object.defineProperty(G.crypto, "DigestStream", had);
    else delete G.crypto.DigestStream;
  }
  assert.deepEqual(used, ["SHA-256", "SHA-256"]);
  // the package's own SHA-256 against the host's one-shot digest, across block boundaries
  for (const n of [0, 1, 55, 56, 63, 64, 65, 119, 120, 128, 1000, 65537]) {
    const data = new Uint8Array(n).map((_: any, i: any) => (i * 101 + 7) & 255);
    const one = makeZip([{ name: "x", data, method: 0 }]);
    const r = (await listArchive(one)).entries[0];
    const got = (await cutAll(ranged(one).source, r)).result.sha256;
    assert.equal(got, Buffer.from(await G.crypto.subtle.digest("SHA-256", data)).toString("hex"), `length ${n}`);
  }
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a refusal on a limit names the limit's code and carries its figure, final: the listing, its rows and the cut", async () => {
  const entriesMax = await listArchive(makeZip([], { eocd: { entries: 10001, diskEntries: 10001 } }));
  assert.deepEqual(
    [entriesMax.code, entriesMax.key, entriesMax.limit, entriesMax.final],
    ["over-limit", "limit.archive.members", archiveEntriesMax, true],
  );
  const half = archiveTotalMax / 2;
  const sized = (n: number) =>
    Array.from({ length: n }, (_: any, i: number) => ({
      name: `${i}`,
      data: "x",
      method: 0,
      local: { uncompressedSize: half },
      central: { uncompressedSize: half },
    }));
  const total = await listArchive(makeZip(sized(3)));
  assert.deepEqual(
    [total.verdict, total.key, total.limit, total.final],
    ["over-limit", "limit.archive.unpacked_bytes", archiveTotalMax, true],
  );
  const exact = await listArchive(makeZip(sized(2)));
  assert.equal(exact.declaredTotal, archiveTotalMax);
  assert.equal(exact.verdict, "ok");
  assert.equal("limit" in exact, false);
  assert.equal("final" in exact, false);
  for (const row of total.entries)
    assert.deepEqual(
      [row.verdict, row.key, row.limit, row.final],
      ["over-limit", "limit.archive.ratio", archiveRatioMax, true],
    );
  assert.deepEqual((await cutAll(makeZip([]), total.entries[0])).result, {
    ok: false,
    code: "over-limit",
    index: 0,
    key: "limit.archive.ratio",
    limit: archiveRatioMax,
    final: true,
  });
});

// Node 22's inflater ignores bytes after the end of a deflate stream, where Workers' and later Node's refuse them;
// on a host that ignores them the cut cannot see them, and the case is skipped rather than weakened.
const ignoresTrailing = await (async () => {
  const G: any = globalThis;
  const ds = new G.DecompressionStream("deflate-raw");
  const w = ds.writable.getWriter();
  const r = ds.readable.getReader();
  w.write(new Uint8Array([...deflateRawSync(Buffer.from("x")), 1, 2, 3])).catch(() => {});
  w.close().catch(() => {});
  try {
    while (!(await r.read()).done);
    return true;
  } catch {
    return false;
  }
})();

// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
test("a cut whose deflate stream runs on past the member's data is stated corrupt, though every byte came out whole", {
  skip: ignoresTrailing ? "this host's inflater ignores bytes after a deflate stream's end" : false,
}, async () => {
  const data = new TextEncoder().encode("the member's true bytes ".repeat(40));
  const full = deflateRawSync(data);
  const trailing = buildZip([{ name: "a", data, compressed: new Uint8Array([...full, 1, 2, 3]) }]);
  const row = (await listArchive(trailing)).entries[0];
  assert.equal(row.verdict, "ok");
  assert.deepEqual((await cutAll(trailing, row)).result, {
    ok: false,
    code: "member-corrupt",
    detail: "stream-end-mismatch",
    index: 0,
  });
});
