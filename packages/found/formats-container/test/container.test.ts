// The container reader's services, each called on archives built in memory and checked against what it promises.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { deflateRawSync, crc32 as zcrc32 } from "node:zlib";
import * as C from "../contract.ts";
import { makeVbaProject } from "./support/cfb.ts";
import { containerFlavours, imageTypes } from "./support/flavours.ts";
import { archiveTotalMax, memberInline, memberMax, textBound } from "./support/limits.ts";
import { buildZip, contentTypes, MAIN, makeZip, odf, opc, prng, TYPES } from "./support/zip.ts";

const M: any = C;
const {
  hasZipMagic,
  normalizePartName,
  readContainer,
  crc32,
  readPart,
  declaredTextBytes,
  sizeGuard,
  contentTypesPart,
  odfMimetypePart,
  odfManifestPart,
  odfMimetypeMaxBytes,
  relsPartFor,
  parseRels,
  walkRels,
  corePropertiesPart,
  readCoreProperties,
  listArchive,
  streamMember,
  readVbaProject,
} = M;
// The flavour table and image types are the caller's; these tests pass a registry's.
const discriminate = (b: any, ct: any = null, flavours: any = containerFlavours): Promise<any> =>
  M.discriminate(b, flavours, ct);
const withContainerImages = (out: any, parts: any, dir: any): Promise<any> =>
  M.withContainerImages(out, parts, dir, imageTypes);
const CONTAINER_FLAVOURS: any[] = [...containerFlavours];
const enc = (s: any) => new TextEncoder().encode(s);
const dec = (b: any) => new TextDecoder().decode(b);
const sha256 = (b: any) => createHash("sha256").update(b).digest("hex");
const ODD = [undefined, null, 0, -1, 1.5, NaN, "", "PK\x03\x04", {}, [], Symbol("s"), () => 0, true];
const zipOf = (members: any, o?: any) => buildZip(members, o);

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("the ZIP signature is seen in exactly the first four bytes", () => {
  const magic = [0x50, 0x4b, 0x03, 0x04];
  assert.equal(hasZipMagic(new Uint8Array(magic)), true);
  assert.equal(hasZipMagic(new Uint8Array([...magic, 9, 9, 9])), true);
  assert.equal(hasZipMagic(new Uint8Array(magic).buffer), true);
  for (let n = 0; n < 4; n++) assert.equal(hasZipMagic(new Uint8Array(magic.slice(0, n))), false, `length ${n}`);
  for (let i = 0; i < 4; i++) {
    for (let v = 0; v < 256; v++) {
      if (v === magic[i]) continue;
      const b = new Uint8Array([...magic, 0]);
      b[i] = v;
      assert.equal(hasZipMagic(b), false, `byte ${i} = ${v}`);
    }
  }
  assert.equal(hasZipMagic(new Uint8Array([0x50, 0x4b, 0x01, 0x02])), false);
  assert.equal(hasZipMagic(new Uint8Array([0x50, 0x4b, 0x05, 0x06])), false);
  for (const x of ODD) assert.equal(hasZipMagic(x), false);
});

test("a part name loses every leading slash, and anything that is not a name reads as the empty one", () => {
  const cases = [
    ["/word/document.xml", "word/document.xml"],
    ["///a/b", "a/b"],
    ["a/b", "a/b"],
    ["a/", "a/"],
    ["a//b/", "a//b/"],
    ["/", ""],
    ["", ""],
    [null, ""],
    [undefined, ""],
    ["[Content_Types].xml", "[Content_Types].xml"],
    ["/[Content_Types].xml", "[Content_Types].xml"],
    [" /a", " /a"],
  ];
  for (const [i, o] of cases) assert.equal(normalizePartName(i), o, JSON.stringify(i));
  for (const x of [
    ...ODD,
    {
      toString() {
        throw new Error("x");
      },
    },
  ])
    assert.equal(typeof normalizePartName(x), "string");
});

test("the directory gives every record in its order, the first of each name, and the count", () => {
  const latin = new Uint8Array([0x63, 0x61, 0x66, 0xe9]); // "café" in Latin-1
  const utf = enc("café/ü.xml");
  const bytes = zipOf([
    { name: "a.xml", data: "alpha" },
    { name: "b.bin", data: "stored bytes", method: 0 },
    { name: "a.xml", data: "second a" },
    { name: "latin", nameBytes: latin, data: "l" },
    { name: "utf", nameBytes: utf, flags: 0x0800, data: "u" },
    { name: "utf-unflagged", nameBytes: utf, data: "v" },
  ]);
  const c = readContainer(bytes);
  assert.equal(c.ok, true);
  assert.equal(c.count, 6);
  assert.equal(c.entries.length, 6);
  assert.deepEqual(
    c.entries.map((e: any) => e.name),
    ["a.xml", "b.bin", "a.xml", "café", "café/ü.xml", "cafÃ©/Ã¼.xml"],
  );
  let off = 0;
  const datas = ["alpha", "stored bytes", "second a", "l", "u", "v"];
  const names: any[] = [enc("a.xml"), enc("b.bin"), enc("a.xml"), latin, utf, utf];
  c.entries.forEach((e: any, i: any) => {
    const data = enc(datas[i]);
    const comp = i === 1 ? data : deflateRawSync(data);
    assert.deepEqual(Object.keys(e).sort(), [
      "compressedSize",
      "crc32",
      "localHeaderOffset",
      "method",
      "name",
      "uncompressedSize",
    ]);
    assert.equal(e.method, i === 1 ? 0 : 8);
    assert.equal(e.crc32, zcrc32(data) >>> 0);
    assert.equal(e.uncompressedSize, data.length);
    assert.equal(e.compressedSize, comp.length);
    assert.equal(e.localHeaderOffset, off);
    off += 30 + names[i].length + comp.length;
  });
  assert.ok(c.byName instanceof Map);
  assert.equal(c.byName.size, 5);
  assert.equal(c.byName.get("a.xml"), c.entries[0]);
  for (const e of c.entries) assert.ok(c.byName.has(e.name));
  // an ArrayBuffer reads the same; an empty archive is a real zero
  assert.deepEqual(readContainer(bytes.buffer).entries, c.entries);
  const empty = readContainer(zipOf([]));
  assert.equal(empty.ok, true);
  assert.equal(empty.count, 0);
  assert.deepEqual(empty.entries, []);
  // the central directory, never local headers, is the authority on contents
  const lying = zipOf(
    [
      { name: "x", data: "x", local: { sig: 0 } },
      { name: "y", data: "y" },
    ],
    { cdOrder: [1] },
  );
  assert.deepEqual(
    readContainer(lying).entries.map((e: any) => e.name),
    ["y"],
  );
});

test("a ZIP whose structure cannot be read is refused by code", () => {
  const good = zipOf([{ name: "a", data: "a" }]);
  for (let n = 0; n < 22; n++)
    assert.deepEqual(readContainer(good.subarray(good.length - n)), { ok: false, code: "too-short-for-zip" });
  assert.deepEqual(readContainer(new Uint8Array(22)), { ok: false, code: "eocd-not-found" });
  // the EOCD window is the fixed 22 bytes plus up to 65,535 bytes of comment tail, and no further
  const within = new Uint8Array(good.length + 0xffff);
  within.set(good);
  assert.equal(readContainer(within).ok, true);
  const beyond = new Uint8Array(good.length + 0x10000);
  beyond.set(good);
  assert.deepEqual(readContainer(beyond), { ok: false, code: "eocd-not-found" });
  const commented = zipOf([{ name: "a", data: "a" }], { comment: "c".repeat(0xffff) });
  assert.equal(readContainer(commented).ok, true);
  // a ZIP64 sentinel with no well-formed locator and end record behind it is never read as its literal value
  for (const eocd of [
    { totalEntries: 0xffff, diskEntries: 0xffff },
    { cdSize: 0xffffffff },
    { cdOffset: 0xffffffff },
  ]) {
    assert.deepEqual(
      readContainer(zipOf([{ name: "a", data: "a" }], { eocd })),
      { ok: false, code: "zip64-record-invalid" },
      JSON.stringify(eocd),
    );
  }
  assert.deepEqual(
    readContainer(
      zipOf(
        [
          { name: "a", data: "a" },
          { name: "b", data: "b" },
        ],
        { eocd: { diskEntries: 1 } },
      ),
    ),
    { ok: false, code: "multi-disk-unsupported" },
  );
  const T = { ok: false, code: "central-directory-truncated" };
  // the declared directory runs past the EOCD
  assert.deepEqual(readContainer(zipOf([{ name: "a", data: "a" }], { eocd: { cdSize: 1000 } })), T);
  assert.deepEqual(readContainer(zipOf([{ name: "a", data: "a" }], { eocd: { cdOffset: 5000 } })), T);
  // a record's signature is missing
  assert.deepEqual(readContainer(zipOf([{ name: "a", data: "a", cd: { sig: 0x12345678 } }])), T);
  // a record is short: more entries declared than the directory holds
  assert.deepEqual(readContainer(zipOf([{ name: "a", data: "a" }], { eocd: { totalEntries: 2, diskEntries: 2 } })), T);
  // a record's name runs past the directory's declared end
  const one = zipOf([{ name: "abcdef", data: "a" }]);
  const cdSize = 46 + 6;
  assert.deepEqual(readContainer(zipOf([{ name: "abcdef", data: "a" }], { eocd: { cdSize: cdSize - 3 } })), T);
  assert.equal(readContainer(one).ok, true);
  for (const x of ODD) assert.equal(readContainer(x).ok, false);
});

test("ZIP64 values are read where a sentinel calls for them, and refused when they are missing", async () => {
  const data = enc("sixty-four ".repeat(500));
  const z = makeZip(
    [
      { name: "a.xml", data: "<a/>" },
      { name: "b.bin", data, zip64: true },
      { name: "c", data: "s", method: 0, zip64: true },
    ],
    { zip64: true },
  );
  const c = readContainer(z);
  assert.equal(c.ok, true);
  assert.equal(c.count, 3);
  const comp = deflateRawSync(data);
  assert.deepEqual(c.entries[1], {
    name: "b.bin",
    method: 8,
    crc32: zcrc32(data) >>> 0,
    compressedSize: comp.length,
    uncompressedSize: data.length,
    localHeaderOffset: 30 + 5 + deflateRawSync(enc("<a/>")).length,
  });
  assert.deepEqual([c.entries[2].compressedSize, c.entries[2].uncompressedSize], [1, 1]);
  assert.deepEqual(await readPart(z, c, "b.bin"), { ok: true, bytes: data });
  assert.deepEqual(await readPart(z, c, "c"), { ok: true, bytes: enc("s") });
  // the end record's values are used, not the EOCD's sentinels
  const many = makeZip(
    Array.from({ length: 70 }, (_: any, i: any) => ({ name: `${i}`, data: `${i}` })),
    { zip64: true },
  );
  assert.equal(readContainer(many).count, 70);
  // a directory record's sentinel whose value its 0x0001 extra field lacks
  for (const field of ["uncompressedSize", "compressedSize", "localOffset"]) {
    const bad = makeZip([{ name: "a", data: "a", central: { [field]: 0xffffffff } }]);
    assert.deepEqual(readContainer(bad), { ok: false, code: "zip64-record-invalid" }, field);
  }
  // the locator or end record absent, malformed or out of range
  const locAt = z.length - 22 - 20;
  const recAt = locAt - 56;
  for (const [at, value] of [
    [locAt, 0],
    [locAt + 8, recAt + 1],
    [locAt + 8, 0xfffffff0],
    [locAt + 4, 1],
    [locAt + 16, 3],
    [recAt, 0],
    [recAt + 4, 40],
    [recAt + 4, 48],
    [recAt + 16, 1],
    [recAt + 20, 1],
    [recAt + 44, 0x00400000],
  ] as [number, number][]) {
    const broken = z.slice();
    new DataView(broken.buffer).setUint32(at, value, true);
    assert.deepEqual(readContainer(broken), { ok: false, code: "zip64-record-invalid" }, `byte ${at} = ${value}`);
  }
  const lone = z.slice(z.length - 22);
  const noRoom = new Uint8Array(30);
  noRoom.set(lone, 8);
  assert.deepEqual(readContainer(noRoom), { ok: false, code: "zip64-record-invalid" });
  // its counts and directory bounds are then held to the directory's other refusals
  assert.deepEqual(
    readContainer(makeZip([{ name: "a", data: "a" }], { zip64: true, zip64Record: { diskEntries: 2 } })),
    { ok: false, code: "multi-disk-unsupported" },
  );
  assert.deepEqual(readContainer(makeZip([{ name: "a", data: "a" }], { zip64: true, zip64Record: { cdSize: 500 } })), {
    ok: false,
    code: "central-directory-truncated",
  });
  assert.deepEqual(
    readContainer(makeZip([{ name: "a", data: "a" }], { zip64: true, zip64Record: { entries: 2, diskEntries: 2 } })),
    { ok: false, code: "central-directory-truncated" },
  );
  // zip64-unsupported is no longer answered
  for (const b of [
    makeZip([{ name: "a", data: "a" }], { zip64: true }),
    makeZip([{ name: "a", data: "a" }], { eocd: { cdSize: 0xffffffff } }),
  ]) {
    assert.notEqual(readContainer(b).code, "zip64_unsupported");
  }
});

test("the CRC-32 is the ZIP polynomial's, unsigned", () => {
  assert.equal(crc32(new Uint8Array(0)), 0);
  assert.equal(crc32(enc("123456789")), 0xcbf43926);
  assert.equal(crc32(enc("The quick brown fox jumps over the lazy dog")), 0x414fa339);
  const r = prng(4);
  for (let n = 0; n <= 600; n++) {
    const b = new Uint8Array(n).map(() => Math.floor(r() * 256));
    const v = crc32(b);
    assert.equal(v, zcrc32(b) >>> 0, `length ${n}`);
    assert.ok(Number.isInteger(v) && v >= 0 && v < 2 ** 32);
    assert.equal(crc32(b), v);
  }
  const all = new Uint8Array(256).map((_: any, i: any) => i);
  assert.equal(crc32(all), zcrc32(all) >>> 0);
  for (const x of ODD) assert.equal(typeof crc32(x), "number");
});

test("a member is returned only once its length and CRC-32 are verified", async () => {
  const big = "x".repeat(70000) + "tail";
  const bytes = zipOf([
    { name: "d.xml", data: "<deflated/>" },
    { name: "s.txt", data: "stored", method: 0 },
    { name: "big.xml", data: big },
    { name: "empty", data: "" },
  ]);
  const c = readContainer(bytes);
  assert.deepEqual(await readPart(bytes, c, "d.xml"), { ok: true, bytes: enc("<deflated/>") });
  assert.deepEqual(await readPart(bytes, c, "/s.txt"), { ok: true, bytes: enc("stored") });
  assert.equal(dec((await readPart(bytes.buffer, c, "big.xml")).bytes), big);
  assert.deepEqual(await readPart(bytes, c, "empty"), { ok: true, bytes: new Uint8Array(0) });
  // falls back to a linear scan by normalized name when byName lacks it
  const scan = { ...c, byName: new Map() };
  assert.deepEqual(await readPart(bytes, scan, "/d.xml"), { ok: true, bytes: enc("<deflated/>") });
  const lead = zipOf([{ name: "/lead.xml", data: "L" }]);
  assert.deepEqual(await readPart(lead, readContainer(lead), "lead.xml"), { ok: true, bytes: enc("L") });
});

test("every refusal of a member read carries its code and the member's normalized name", async () => {
  const ok = zipOf([{ name: "a.xml", data: "hello" }]);
  const c = readContainer(ok);
  assert.deepEqual(await readPart(ok, c, "/nope.xml"), { ok: false, code: "part-absent", name: "nope.xml" });

  const offOut = zipOf([{ name: "a.xml", data: "hello", cd: { lhOffset: 100000 } }]);
  assert.deepEqual(await readPart(offOut, readContainer(offOut), "/a.xml"), {
    ok: false,
    code: "local-header-invalid",
    name: "a.xml",
  });
  const badSig = zipOf([{ name: "a.xml", data: "hello", local: { sig: 0x08074b50 } }]);
  assert.deepEqual(await readPart(badSig, readContainer(badSig), "a.xml"), {
    ok: false,
    code: "local-header-invalid",
    name: "a.xml",
  });
  const nearEnd = zipOf([{ name: "a.xml", data: "hello" }]);
  const cNear = readContainer(nearEnd);
  cNear.entries[0].localHeaderOffset = nearEnd.length - 29;
  assert.deepEqual(await readPart(nearEnd, { ...cNear, byName: new Map() }, "a.xml"), {
    ok: false,
    code: "local-header-invalid",
    name: "a.xml",
  });

  const trunc = zipOf([{ name: "a.xml", data: "hello", cd: { csize: 1 << 20 } }]);
  assert.deepEqual(await readPart(trunc, readContainer(trunc), "a.xml"), {
    ok: false,
    code: "member-truncated",
    name: "a.xml",
  });

  for (const method of [1, 9, 12, 14, 93]) {
    const m = zipOf([{ name: "a.xml", data: "hello", cd: { method } }]);
    assert.deepEqual(await readPart(m, readContainer(m), "a.xml"), {
      ok: false,
      code: "unsupported-compression-method",
      method,
      name: "a.xml",
    });
  }

  const junk = zipOf([{ name: "a.xml", data: "hello", compressed: new Uint8Array([0xff, 0xff, 0xff, 0xff]) }]);
  assert.deepEqual(await readPart(junk, readContainer(junk), "a.xml"), {
    ok: false,
    code: "inflate-failed",
    name: "a.xml",
  });
  // a deflate stream cut short is never returned as whole
  const full = deflateRawSync(enc("the whole member ".repeat(50)));
  const cut = zipOf([
    { name: "a.xml", data: "the whole member ".repeat(50), compressed: full.subarray(0, full.length - 4) },
  ]);
  const cutRead = await readPart(cut, readContainer(cut), "a.xml");
  assert.equal(cutRead.ok, false);
  assert.ok(["inflate-failed", "size-mismatch", "crc-mismatch"].includes(cutRead.code));

  const small = zipOf([{ name: "a.xml", data: "hello", cd: { usize: 3 } }]);
  assert.deepEqual(await readPart(small, readContainer(small), "a.xml"), {
    ok: false,
    code: "size-mismatch",
    name: "a.xml",
    expected: 3,
    got: 5,
  });
  const large = zipOf([{ name: "a.xml", data: "hello", cd: { usize: 9 } }]);
  assert.deepEqual(await readPart(large, readContainer(large), "a.xml"), {
    ok: false,
    code: "size-mismatch",
    name: "a.xml",
    expected: 9,
    got: 5,
  });
  const storedLarge = zipOf([{ name: "a.xml", data: "hello", method: 0, cd: { usize: 4 } }]);
  assert.deepEqual(await readPart(storedLarge, readContainer(storedLarge), "a.xml"), {
    ok: false,
    code: "size-mismatch",
    name: "a.xml",
    expected: 4,
    got: 5,
  });
  // a compression bomb declaring a small size is refused, never inflated to completion and returned
  const bomb = zipOf([{ name: "bomb", data: new Uint8Array(64 << 20), cd: { usize: 10 } }]);
  const bombRead = await readPart(bomb, readContainer(bomb), "bomb");
  assert.equal(bombRead.code, "size-mismatch");
  assert.equal(bombRead.expected, 10);
  assert.ok(bombRead.got > 10);

  for (const cd of [{ crc: 0 }, { crc: (zcrc32(enc("hello")) ^ 1) >>> 0 }]) {
    const m = zipOf([{ name: "a.xml", data: "hello", cd }]);
    assert.deepEqual(await readPart(m, readContainer(m), "a.xml"), { ok: false, code: "crc-mismatch", name: "a.xml" });
  }
  const storedCrc = zipOf([{ name: "a.xml", data: "hello", method: 0, cd: { crc: 1 } }]);
  assert.deepEqual(await readPart(storedCrc, readContainer(storedCrc), "a.xml"), {
    ok: false,
    code: "crc-mismatch",
    name: "a.xml",
  });

  for (const x of ODD) {
    const r = await readPart(x, x, x);
    assert.equal(r.ok, false);
    assert.equal(r.code, "part-absent");
  }
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a member is held to the member and file limits before anything is inflated, and every caller states the refusal", async () => {
  const declared = (name: string, n: number, data: any = "x") => ({
    name,
    data,
    local: { uncompressedSize: n },
    central: { uncompressedSize: n },
  });
  const inflated: any[] = [];
  const RealDS = globalThis.DecompressionStream;
  globalThis.DecompressionStream = class extends RealDS {
    constructor(f: any) {
      inflated.push(f);
      super(f);
    }
  };
  try {
    // one member over memberMax
    const big = makeZip([declared("big.xml", memberMax + 1), { name: "ok.xml", data: "fine" }]);
    const c = readContainer(big);
    assert.deepEqual(await readPart(big, c, "/big.xml"), {
      ok: false,
      code: "over-limit",
      key: "limit.archive.member_bytes",
      name: "big.xml",
      declared: memberMax + 1,
      limit: memberMax,
      final: true,
    });
    // the file's declared total over archiveTotalMax refuses every part, the small ones included
    for (const part of ["ok.xml", "big.xml"]) {
      const half = makeZip([
        declared("h1", archiveTotalMax / 2),
        declared("h2", archiveTotalMax / 2),
        { name: "d/", data: "", method: 0, local: { uncompressedSize: 1 }, central: { uncompressedSize: 1 } },
        { name: "ok.xml", data: "fine" },
      ]);
      const r = await readPart(half, readContainer(half), part);
      assert.deepEqual(
        r,
        part === "ok.xml"
          ? {
              ok: false,
              code: "over-limit",
              key: "limit.archive.unpacked_bytes",
              name: "ok.xml",
              declared: archiveTotalMax + 1 + 4,
              limit: archiveTotalMax,
              final: true,
            }
          : { ok: false, code: "part-absent", name: "big.xml" },
      );
    }
    assert.deepEqual(inflated, []);
  } finally {
    globalThis.DecompressionStream = RealDS;
  }
  // within the published limit but over what a Worker holds whole: left for the background, never refused
  const stored = "x".repeat(Math.ceil((memberInline + 1) / 1100));
  const held = makeZip([{ ...declared("held.xml", memberInline + 1, stored), method: 0 }]);
  assert.deepEqual(await readPart(held, readContainer(held), "held.xml"), {
    ok: false,
    code: "over-inline-bound",
    key: "limit.archive.member_bytes",
    bound: memberInline,
    name: "held.xml",
    declared: memberInline + 1,
  });
  assert.equal((await C.listArchive(held)).entries?.[0]?.verdict, "ok");
  // passed in pieces it is never held, so it is read, and found shorter than it states
  assert.deepEqual(await C.readPartPieces(held, readContainer(held), "held.xml", C.cutAfterTag, () => {}), {
    ok: false,
    code: "size-mismatch",
    name: "held.xml",
    expected: memberInline + 1,
    got: stored.length,
  });
  // at the limits exactly, a part is read
  const exact = makeZip([{ name: "a.xml", data: "a" }, declared("pad", archiveTotalMax - 1, "")]);
  assert.deepEqual(await readPart(exact, readContainer(exact), "a.xml"), { ok: true, bytes: enc("a") });
  // a size that is not a number is never under a limit
  const odd = {
    entries: [{ name: "a", uncompressedSize: NaN, method: 0, crc32: 0, compressedSize: 0, localHeaderOffset: 0 }],
    byName: new Map(),
  };
  const oddRead = await readPart(new Uint8Array(40), odd, "a");
  assert.deepEqual([oddRead.code, oddRead.key], ["over-limit", "limit.archive.member_bytes"]);

  // every caller states the refusal as it states any other readPart refusal
  const huge = (name: string, data: any = "x") => declared(name, memberMax + 1, data);
  const ct = makeZip([
    huge("[Content_Types].xml", contentTypes({ "/word/document.xml": TYPES.docx })),
    { name: "word/document.xml", data: "<d/>" },
  ]);
  const ctAnswer = await discriminate(ct);
  assert.deepEqual(
    [ctAnswer.code, ctAnswer.cause, ctAnswer.key],
    ["content-types-unreadable", "over-limit", "limit.archive.member_bytes"],
  );
  const odfBig = makeZip([
    { name: "mimetype", data: TYPES.odt, method: 0 },
    { name: "META-INF/manifest.xml", data: "<m/>" },
    { name: "content.xml", data: "<c/>" },
    declared("pad", archiveTotalMax),
  ]);
  const odfAnswer = await discriminate(odfBig);
  assert.deepEqual(
    [odfAnswer.code, odfAnswer.cause, odfAnswer.key],
    ["odf-mimetype-unreadable", "over-limit", "limit.archive.unpacked_bytes"],
  );
  const rels = makeZip([huge("_rels/.rels"), { name: "word/_rels/document.xml.rels", data: RELS() }]);
  assert.deepEqual((await walkRels(rels, readContainer(rels))).undetermined, [
    { part: "_rels/.rels", code: "over-limit", key: "limit.archive.member_bytes" },
    { part: "word/_rels/document.xml.rels", code: "over-limit", key: "limit.archive.unpacked_bytes" },
  ]);
  const core = makeZip([huge("docProps/core.xml")]);
  assert.deepEqual(await readCoreProperties(core, readContainer(core)), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.member_bytes",
  });
  const media = makeZip([{ name: "word/media/a.png", data: "png" }, declared("word/document.xml", archiveTotalMax)]);
  const out = await withContainerImages(
    { ok: true },
    { ok: true, bytes: media, container: readContainer(media) },
    "word/media/",
  );
  assert.deepEqual(out, {
    ok: true,
    images: null,
    imagesWhy: {
      code: "media-part-unreadable",
      name: "word/media/a.png",
      cause: "over-limit",
      key: "limit.archive.unpacked_bytes",
    },
  });
  const vba = makeZip([huge("word/vbaProject.bin", makeVbaProject({ modules: [] }).bytes)]);
  assert.deepEqual(await readVbaProject(vba, readContainer(vba), "word/vbaProject.bin"), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.member_bytes",
    part: "word/vbaProject.bin",
  });
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("the text a reader holds whole is bounded at 20 MiB declared", () => {
  assert.equal(textBound, 20 * 1024 * 1024);
  assert.equal(textBound, 20971520);
  assert.deepEqual(sizeGuard(20971520), { ok: true });
  assert.equal(sizeGuard(20971521).bound, 20971520);
});

test("the declared text is summed from the directory, before any inflation", () => {
  const bytes = zipOf([
    { name: "/word/document.xml", data: "abc", cd: { usize: 1000 } },
    { name: "word/media/i.png", data: "png", cd: { usize: 50000 } },
    { name: "word/footer1.xml", data: "abcdef" },
    { name: "docProps/core.xml", data: "", cd: { crc: 7 } },
  ]);
  const c = readContainer(bytes);
  const seen: any[] = [];
  const r = declaredTextBytes(c, (n: any) => {
    seen.push(n);
    return n.startsWith("word/") && n.endsWith(".xml");
  });
  assert.deepEqual(seen, ["word/document.xml", "word/media/i.png", "word/footer1.xml", "docProps/core.xml"]);
  assert.deepEqual(r, {
    total: 1006,
    parts: [
      { name: "word/document.xml", declared: 1000 },
      { name: "word/footer1.xml", declared: 6 },
    ],
  });
  assert.deepEqual(
    declaredTextBytes(c, () => false),
    { total: 0, parts: [] },
  );
  assert.deepEqual(declaredTextBytes(c, () => true).total, 51006);
  for (const x of ODD) {
    assert.deepEqual(
      declaredTextBytes(x, () => true),
      { total: 0, parts: [] },
    );
    if (typeof x !== "function") assert.deepEqual(declaredTextBytes(c, x), { total: 0, parts: [] });
  }
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a text over the bound is refused with its size, the bound and the bound's code, and a size that is not a number is never under it", () => {
  const refusal = (size: any, bound: any) => ({
    ok: false,
    text: "undetermined",
    code: "over-size-bound",
    size,
    bound,
    key: "limit.office.text_bytes",
    metric: "declared-uncompressed-text-part-bytes",
  });
  const B = textBound;
  for (const n of [0, 1, B - 1, B]) assert.deepEqual(sizeGuard(n), { ok: true });
  for (const n of [B + 1, B * 4, Number.MAX_SAFE_INTEGER, Infinity]) assert.deepEqual(sizeGuard(n), refusal(n, B));
  // a size that is not a number is never under the bound
  for (const n of [NaN, undefined, "x"]) assert.equal(sizeGuard(n).ok, false);
  for (const x of ODD) assert.doesNotThrow(() => sizeGuard(x));
});

// The macro-enabled rows: twin, variant, main content type.
const MACRO: any[][] = [
  ["docx", "docm", "application/vnd.ms-word.document.macroEnabled.main+xml"],
  ["docx", "dotm", "application/vnd.ms-word.template.macroEnabledTemplate.main+xml"],
  ["xlsx", "xlsm", "application/vnd.ms-excel.sheet.macroEnabled.main+xml"],
  ["xlsx", "xltm", "application/vnd.ms-excel.template.macroEnabled.main+xml"],
  ["xlsx", "xlam", "application/vnd.ms-excel.addin.macroEnabled.main+xml"],
  ["pptx", "pptm", "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml"],
  ["pptx", "potm", "application/vnd.ms-powerpoint.template.macroEnabled.main+xml"],
  ["pptx", "ppsm", "application/vnd.ms-powerpoint.slideshow.macroEnabled.main+xml"],
  ["pptx", "ppam", "application/vnd.ms-powerpoint.addin.macroEnabled.main+xml"],
];

// The template and show rows: twin, variant, main content type.
const TEMPLATES: any[][] = [
  ["docx", "dotx", "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml"],
  ["pptx", "potx", "application/vnd.openxmlformats-officedocument.presentationml.template.main+xml"],
  ["pptx", "ppsx", "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml"],
];

test("the content-type map, OpenDocument and core-properties parts are named as the formats name them", () => {
  assert.equal(contentTypesPart, "[Content_Types].xml");
});

// canon:y8r3mz — A format is known in one place, its registry entry
test("a flavour is read from the caller's table, and a row with no part map is OPC", async () => {
  const VSDX = "application/vnd.ms-visio.drawing.main+xml";
  const vsdx = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({ "/visio/document.xml": VSDX }) },
    { name: "visio/document.xml", data: "<v/>" },
  ]);
  const r = await discriminate(vsdx, null, [
    { flavour: "vsdx", mainContentType: VSDX, conventionalMainPart: "visio/document.xml" },
  ]);
  assert.equal(r.format, "vsdx");
  assert.equal(r.mainPart, "visio/document.xml");
  // the default table reads the same package as an unrecognised OPC package
  assert.equal((await discriminate(vsdx)).code, "opc-main-part-unrecognized");
});

const isSignals = (r: any) => Array.isArray(r.signals) && r.signals.every((s: any) => typeof s === "string");
const withoutSignals = ({ signals, ...rest }: any) => rest;

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("each flavour is told from the container's own parts", async () => {
  for (const f of ["docx", "xlsx", "pptx"]) {
    const r = await discriminate(zipOf(opc(f)));
    assert.deepEqual(withoutSignals(r), { ok: true, format: f, variant: null, mainPart: MAIN[f], confidence: "high" });
    assert.ok(isSignals(r));
  }
  for (const f of ["odt", "ods", "odp"]) {
    const r = await discriminate(zipOf(odf(f)));
    assert.deepEqual(withoutSignals(r), {
      ok: true,
      format: f,
      variant: null,
      mainPart: "content.xml",
      confidence: "high",
    });
    assert.ok(isSignals(r));
  }
  // mainPart is the declared part name, not the conventional one
  const moved = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({ "/word/doc2.xml": TYPES.docx }) },
    { name: "word/doc2.xml", data: "<d/>" },
  ]);
  assert.equal((await discriminate(moved)).mainPart, "word/doc2.xml");
  // declared by a Default extension on the conventional main part
  const byDefault = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({}, { xml: TYPES.xlsx }) },
    { name: "xl/workbook.xml", data: "<w/>" },
  ]);
  assert.deepEqual(withoutSignals(await discriminate(byDefault)), {
    ok: true,
    format: "xlsx",
    variant: null,
    mainPart: "xl/workbook.xml",
    confidence: "high",
  });
  const byDefaultUpper = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({}, { XML: TYPES.pptx }) },
    { name: "ppt/presentation.xml", data: "<p/>" },
  ]);
  assert.equal((await discriminate(byDefaultUpper)).format, "pptx");
});

// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
test("a macro-enabled file is read as its plain twin, with its variant", async () => {
  for (const [twin, variant, type] of MACRO) {
    const declared = zipOf([
      { name: "[Content_Types].xml", data: contentTypes({ [`/${MAIN[twin]}`]: type }) },
      { name: MAIN[twin], data: "<m/>" },
      { name: "word/vbaProject.bin", data: "v" },
    ]);
    const r = await discriminate(declared);
    assert.deepEqual(
      withoutSignals(r),
      { ok: true, format: twin, variant, mainPart: MAIN[twin], confidence: "high" },
      variant,
    );
    assert.ok(r.signals.some((s: any) => s.includes(type)));
    // by a Default extension on the twin's main part too, and with both halves required
    const byDefault = zipOf([
      { name: "[Content_Types].xml", data: contentTypes({}, { xml: type }) },
      { name: MAIN[twin], data: "<m/>" },
    ]);
    assert.equal((await discriminate(byDefault)).variant, variant);
    const absent = zipOf([{ name: "[Content_Types].xml", data: contentTypes({ [`/${MAIN[twin]}`]: type }) }]);
    assert.deepEqual(withoutSignals(await discriminate(absent)), {
      ok: true,
      format: "undetermined",
      code: "declared-main-part-absent",
      flavourDeclared: twin,
    });
    // a table without the macro rows does not recognise it
    assert.equal(
      (
        await discriminate(
          declared,
          null,
          CONTAINER_FLAVOURS.filter((f: any) => !f.variant),
        )
      ).code,
      "opc-main-part-unrecognized",
    );
  }
  // a caller row's variant is carried; a caller row with none answers null
  const VSDM = "application/vnd.ms-visio.drawing.macroEnabled.main+xml";
  const vsdm = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({ "/visio/document.xml": VSDM }) },
    { name: "visio/document.xml", data: "<v/>" },
  ]);
  assert.equal(
    (
      await discriminate(vsdm, null, [
        { flavour: "vsdx", variant: "vsdm", mainContentType: VSDM, conventionalMainPart: "visio/document.xml" },
      ])
    ).variant,
    "vsdm",
  );
  assert.equal(
    (
      await discriminate(vsdm, null, [
        { flavour: "vsdx", mainContentType: VSDM, conventionalMainPart: "visio/document.xml" },
      ])
    ).variant,
    null,
  );
});

// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
test("the declared type is recorded and never decides the flavour", async () => {
  const docx = zipOf(opc("docx"));
  const plain = zipOf([{ name: "a.txt", data: "a" }]);
  const base = await discriminate(docx);
  for (const ct of [TYPES.xlsx, "application/pdf", "application/zip", TYPES.docx]) {
    const r = await discriminate(docx, ct);
    assert.deepEqual(withoutSignals(r), withoutSignals(base));
    assert.ok(r.signals.some((s: any) => s.includes(ct)));
    const p = await discriminate(plain, ct);
    assert.deepEqual(withoutSignals(p), { ok: true, format: "zip" });
    assert.ok(p.signals.some((s: any) => s.includes(ct)));
    const n = await discriminate(enc("%PDF-1.7"), ct);
    assert.deepEqual(withoutSignals(n), { ok: false, code: "not-a-zip" });
  }
});

test("bytes that are not a ZIP, an unreadable ZIP and a plain ZIP are told apart", async () => {
  for (const b of [new Uint8Array(0), enc("PK"), enc("%PDF-1.4 ..."), new Uint8Array(100)]) {
    const r = await discriminate(b);
    assert.deepEqual(withoutSignals(r), { ok: false, code: "not-a-zip" });
    assert.ok(isSignals(r));
  }
  const cases = [
    [zipOf([{ name: "a", data: "a" }], { eocd: { cdSize: 999 } }), "central-directory-truncated"],
    [zipOf([{ name: "a", data: "a" }], { eocd: { cdOffset: 0xffffffff } }), "zip64-record-invalid"],
    [
      zipOf(
        [
          { name: "a", data: "a" },
          { name: "b", data: "b" },
        ],
        { eocd: { diskEntries: 1 } },
      ),
      "multi-disk-unsupported",
    ],
  ];
  for (const [b, code] of cases) {
    const r = await discriminate(b);
    assert.deepEqual(withoutSignals(r), { ok: false, code });
    assert.ok(isSignals(r));
  }
  const noEocd = zipOf([{ name: "a", data: "a" }]).subarray(0, 40);
  assert.equal((await discriminate(noEocd)).ok, false);
  for (const members of [
    [{ name: "a.txt", data: "a" }],
    [
      { name: "word/document.xml", data: "<d/>" },
      { name: "content.xml", data: "<c/>" },
      { name: "META-INF/manifest.xml", data: "<m/>" },
    ],
  ]) {
    const r = await discriminate(zipOf(members));
    assert.deepEqual(withoutSignals(r), { ok: true, format: "zip" });
    assert.ok(isSignals(r));
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an OPC package whose flavour cannot be told is stated undetermined, with the reason", async () => {
  const U = (code: string, extra = {}) => ({ ok: true, format: "undetermined", code, ...extra });
  const ctBadCrc = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({ "/word/document.xml": TYPES.docx }), cd: { crc: 1 } },
    { name: "word/document.xml", data: "<d/>" },
  ]);
  assert.deepEqual(
    withoutSignals(await discriminate(ctBadCrc)),
    U("content-types-unreadable", { cause: "crc-mismatch" }),
  );
  const ctBadMethod = zipOf([{ name: "[Content_Types].xml", data: "x", cd: { method: 12 } }]);
  assert.deepEqual(
    withoutSignals(await discriminate(ctBadMethod)),
    U("content-types-unreadable", { cause: "unsupported-compression-method" }),
  );
  for (const data of ["", "hello", "<Type/>", "<Overrides/>"]) {
    const r = await discriminate(
      zipOf([
        { name: "[Content_Types].xml", data },
        { name: "word/document.xml", data: "<d/>" },
      ]),
    );
    assert.deepEqual(withoutSignals(r), U("content-types-unparseable"), data);
  }
  const prefixed = zipOf([
    {
      name: "[Content_Types].xml",
      data: `<ct:Types xmlns:ct="x"><ct:Override PartName="/word/document.xml" ContentType="${TYPES.docx}"/></ct:Types>`,
    },
    { name: "word/document.xml", data: "<d/>" },
  ]);
  assert.equal((await discriminate(prefixed)).format, "docx");
  const unknown = zipOf([
    {
      name: "[Content_Types].xml",
      data: contentTypes({ "/x/main.xml": "application/x-other+xml" }, { xml: "application/xml" }),
    },
    { name: "x/main.xml", data: "<x/>" },
    { name: "word/document.xml", data: "<d/>" },
  ]);
  assert.deepEqual(withoutSignals(await discriminate(unknown)), U("opc-main-part-unrecognized"));
  for (const f of ["docx", "xlsx", "pptx"]) {
    const absent = zipOf(opc(f).filter((m: any) => m.name !== MAIN[f]));
    const r = await discriminate(absent);
    assert.deepEqual(withoutSignals(r), U("declared-main-part-absent", { flavourDeclared: f }));
    assert.ok(isSignals(r));
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("an OpenDocument package whose flavour cannot be told is stated undetermined, with the reason", async () => {
  const U = (code: string, extra = {}) => ({ ok: true, format: "undetermined", code, ...extra });
  // not first by central-directory index
  const second: any[] = odf("odt");
  second.unshift(second.splice(1, 1)[0]);
  assert.deepEqual(withoutSignals(await discriminate(zipOf(second))), U("odf-mimetype-not-first"));
  // first in the central directory but not first in the file
  const late = odf("odt");
  const lateMembers = [late[1], late[0], late[2]];
  const lateZip = zipOf(lateMembers, { cdOrder: [1, 0, 2] });
  assert.equal(readContainer(lateZip).entries[0].name, "mimetype");
  assert.deepEqual(withoutSignals(await discriminate(lateZip)), U("odf-mimetype-not-first"));
  // compressed
  const deflated = odf("ods");
  deflated[0] = { ...deflated[0], method: 8 };
  assert.deepEqual(withoutSignals(await discriminate(zipOf(deflated))), U("odf-mimetype-not-stored"));
  // oversized, measured by the declared size
  const over = odf("odp", { mimetype: "a".repeat(odfMimetypeMaxBytes + 1) });
  assert.deepEqual(withoutSignals(await discriminate(zipOf(over))), U("odf-mimetype-oversized"));
  const overDeclared = odf("odp");
  overDeclared[0] = { ...overDeclared[0], cd: { usize: 1 << 30 } };
  assert.deepEqual(withoutSignals(await discriminate(zipOf(overDeclared))), U("odf-mimetype-oversized"));
  const atBound = odf("odp", { mimetype: "a".repeat(odfMimetypeMaxBytes) });
  assert.deepEqual(withoutSignals(await discriminate(zipOf(atBound))), U("odf-mimetype-unrecognized"));
  // unreadable
  const badCrc = odf("odt");
  badCrc[0] = { ...badCrc[0], cd: { crc: 3 } };
  assert.deepEqual(
    withoutSignals(await discriminate(zipOf(badCrc))),
    U("odf-mimetype-unreadable", { cause: "crc-mismatch" }),
  );
  const truncated = odf("odt");
  truncated[0] = { ...truncated[0], cd: { usize: 5 } };
  assert.deepEqual(
    withoutSignals(await discriminate(zipOf(truncated))),
    U("odf-mimetype-unreadable", { cause: "size-mismatch" }),
  );
  // unrecognised: the exact, untrimmed value decides
  for (const v of [
    `${TYPES.odt}\n`,
    ` ${TYPES.odt}`,
    TYPES.odt.toUpperCase(),
    "application/epub+zip",
    "",
    "application/vnd.oasis.opendocument.graphics",
  ]) {
    assert.deepEqual(
      withoutSignals(await discriminate(zipOf(odf("odt", { mimetype: v })))),
      U("odf-mimetype-unrecognized"),
      JSON.stringify(v),
    );
  }
  for (const f of ["odt", "ods", "odp"]) {
    assert.deepEqual(
      withoutSignals(await discriminate(zipOf(odf(f, { manifest: false })))),
      U("odf-manifest-absent", { flavourDeclared: f }),
    );
    assert.deepEqual(
      withoutSignals(await discriminate(zipOf(odf(f, { content: false })))),
      U("declared-main-part-absent", { flavourDeclared: f }),
    );
  }
  // a caller table with no ODF rows never reads the mimetype member
  assert.equal(
    (
      await discriminate(
        zipOf(odf("odt")),
        null,
        CONTAINER_FLAVOURS.filter((f: any) => f.partMap === "opc"),
      )
    ).format,
    "zip",
  );
  // a table with only some ODF rows recognises only those
  assert.equal(
    (
      await discriminate(
        zipOf(odf("ods")),
        null,
        CONTAINER_FLAVOURS.filter((f: any) => f.flavour === "odt"),
      )
    ).code,
    "odf-mimetype-unrecognized",
  );
});

// canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
test("a ZIP whose manifest names an OpenDocument type but which has no mimetype member is undetermined", async () => {
  const manifest = (rootType: string | null, prefix = "manifest") =>
    `<${prefix}:manifest xmlns:${prefix}="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0">` +
    (rootType === null ? "" : `<${prefix}:file-entry ${prefix}:full-path="/" ${prefix}:media-type="${rootType}"/>`) +
    `<${prefix}:file-entry ${prefix}:full-path="content.xml" ${prefix}:media-type="text/xml"/></${prefix}:manifest>`;
  const noMime = (data: string) =>
    zipOf([
      { name: "META-INF/manifest.xml", data },
      { name: "content.xml", data: "<x/>" },
    ]);
  for (const f of ["odt", "ods", "odp"]) {
    for (const prefix of ["manifest", "m"]) {
      const r = await discriminate(noMime(manifest(TYPES[f], prefix)));
      assert.deepEqual(withoutSignals(r), {
        ok: true,
        format: "undetermined",
        code: "odf-mimetype-absent",
        flavourDeclared: f,
      });
      assert.ok(r.signals.includes("odf:mimetype:absent"));
    }
  }
  // a manifest naming no root type, a type outside the table, or a type for a member only, claims nothing known
  for (const data of [
    manifest(null),
    manifest("application/x-other"),
    `<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="${TYPES.odt}"/></manifest:manifest>`,
    "not a manifest",
  ]) {
    assert.deepEqual(withoutSignals(await discriminate(noMime(data))), { ok: true, format: "zip" }, data);
  }
  // a caller table with no ODF rows never reads the manifest
  assert.equal(
    (
      await discriminate(
        noMime(manifest(TYPES.odt)),
        null,
        CONTAINER_FLAVOURS.filter((f: any) => f.partMap === "opc"),
      )
    ).format,
    "zip",
  );
  // a package with its mimetype member is judged by it, whatever its manifest says
  const odt = odf("odt");
  odt[1] = { ...odt[1], data: manifest(TYPES.ods) };
  assert.equal((await discriminate(zipOf(odt))).format, "odt");
});

test("telling the flavour never throws, whatever it is given", async () => {
  const docx = zipOf(opc("docx"));
  for (const x of ODD) {
    const r = await discriminate(x, x, x);
    assert.equal(typeof r.ok, "boolean");
    assert.ok(isSignals(r));
    const d = await discriminate(docx, null, x);
    assert.ok(isSignals(d));
    if (x !== undefined) assert.notEqual(d.format, "docx");
  }
  assert.equal((await discriminate(docx.buffer)).format, "docx");
  assert.equal((await discriminate(docx, null, [null, 5, "x", CONTAINER_FLAVOURS[0]])).format, "docx");
});

test("a container carrying both declarations is read as OPC", async () => {
  const both = zipOf([...odf("odt"), ...opc("docx")]);
  const r = await discriminate(both);
  assert.deepEqual(withoutSignals(r), {
    ok: true,
    format: "docx",
    variant: null,
    mainPart: "word/document.xml",
    confidence: "high",
  });
  assert.ok(!r.signals.some((s: any) => s.startsWith("odf:")));
  for (const [ct, code] of [
    ["garbage", "content-types-unparseable"],
    [contentTypes({ "/x.xml": "application/x" }), "opc-main-part-unrecognized"],
  ]) {
    const b = zipOf([...odf("odt"), { name: "[Content_Types].xml", data: ct }]);
    const u = await discriminate(b);
    assert.equal(u.format, "undetermined");
    assert.equal(u.code, code);
    assert.ok(!u.signals.some((s: any) => s.startsWith("odf:")));
  }
});

test("OPC rows are tried in the caller's order, an override before a default", async () => {
  const both = zipOf([
    {
      name: "[Content_Types].xml",
      data: contentTypes({ "/xl/workbook.xml": TYPES.xlsx, "/word/document.xml": TYPES.docx }),
    },
    { name: "word/document.xml", data: "<d/>" },
    { name: "xl/workbook.xml", data: "<w/>" },
  ]);
  assert.equal((await discriminate(both)).format, "docx");
  const [docx, xlsx, pptx] = CONTAINER_FLAVOURS;
  assert.equal((await discriminate(both, null, [xlsx, docx])).format, "xlsx");
  assert.equal((await discriminate(both, null, [pptx, xlsx, docx])).format, "xlsx");
  // the first declared row wins even when its part is absent: no fall-through to a later row
  const firstAbsent = zipOf([
    {
      name: "[Content_Types].xml",
      data: contentTypes({ "/word/document.xml": TYPES.docx, "/xl/workbook.xml": TYPES.xlsx }),
    },
    { name: "xl/workbook.xml", data: "<w/>" },
  ]);
  assert.deepEqual(withoutSignals(await discriminate(firstAbsent)), {
    ok: true,
    format: "undetermined",
    code: "declared-main-part-absent",
    flavourDeclared: "docx",
  });
  assert.equal((await discriminate(firstAbsent, null, [xlsx, docx])).format, "xlsx");
  // an Override naming the type is preferred to a Default on the conventional part
  const overrideAndDefault = zipOf([
    { name: "[Content_Types].xml", data: contentTypes({ "/word/other.xml": TYPES.docx }, { xml: TYPES.docx }) },
    { name: "word/other.xml", data: "<o/>" },
    { name: "word/document.xml", data: "<d/>" },
  ]);
  assert.equal((await discriminate(overrideAndDefault)).mainPart, "word/other.xml");
  // an Override on the conventional part with another type overrides its Default
  const overridden = zipOf([
    {
      name: "[Content_Types].xml",
      data: contentTypes({ "/word/document.xml": "application/xml" }, { xml: TYPES.docx }),
    },
    { name: "word/document.xml", data: "<d/>" },
  ]);
  assert.equal((await discriminate(overridden)).code, "opc-main-part-unrecognized");
});

test("OpenDocument's parts are named, and its mimetype member is bounded at 128 bytes", () => {
  assert.equal(odfMimetypePart, "mimetype");
  assert.equal(odfManifestPart, "META-INF/manifest.xml");
  assert.equal(odfMimetypeMaxBytes, 128);
});

test("a part's relationships part is the conventional one", () => {
  for (const x of [undefined, null, ""]) assert.equal(relsPartFor(x), "_rels/.rels");
  assert.equal(relsPartFor(), "_rels/.rels");
  assert.equal(relsPartFor("word/document.xml"), "word/_rels/document.xml.rels");
  assert.equal(relsPartFor("a/b/c.xml"), "a/b/_rels/c.xml.rels");
  assert.equal(relsPartFor("document.xml"), "_rels/document.xml.rels");
  assert.equal(relsPartFor("ppt/slides/slide1.xml"), "ppt/slides/_rels/slide1.xml.rels");
});

const REL = (a: any) =>
  `<Relationship ${Object.entries(a)
    .map(([k, v]) => `${k}="${v}"`)
    .join(" ")}/>`;
const RELS = (...rs: any[]) =>
  `<?xml version="1.0"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rs.join("")}</Relationships>`;

// canon:m378h9 — No macro in a workbook is run, and no external link is followed
test("every relationship with a target is read, and an external one is outbound", () => {
  for (const x of [...ODD, "", "<Relationship Target='a'/>", "<Rels/>"])
    assert.deepEqual(parseRels(x), { ok: false, code: "rels-unparseable" });
  assert.deepEqual(parseRels(RELS()), { ok: true, relationships: [], outbound: [] });
  const xml = RELS(
    REL({ Id: "rId1", Type: "t/image", Target: "media/i.png" }),
    REL({ Id: "rId2", Type: "t/hyperlink", Target: "https://example.org/a?b=1", TargetMode: "External" }),
    REL({ Id: "rId3", Type: "t/x", Target: "x.xml", TargetMode: "Internal" }),
    REL({ Id: "rId4", Type: "t/none" }),
    REL({ Target: "bare.xml" }),
    REL({ Id: "rId6", Target: "mailto:x@example.org", TargetMode: "External" }),
  );
  const r = parseRels(xml);
  const rels = [
    { id: "rId1", type: "t/image", target: "media/i.png", targetMode: null, external: false },
    { id: "rId2", type: "t/hyperlink", target: "https://example.org/a?b=1", targetMode: "External", external: true },
    { id: "rId3", type: "t/x", target: "x.xml", targetMode: "Internal", external: false },
    { id: null, type: null, target: "bare.xml", targetMode: null, external: false },
    { id: "rId6", type: null, target: "mailto:x@example.org", targetMode: "External", external: true },
  ];
  assert.deepEqual(r, { ok: true, relationships: rels, outbound: [rels[1], rels[4]] });
  // any namespace prefix on the root and elements
  const pre = `<pr:Relationships xmlns:pr="x"><pr:Relationship Id="a" Target="t" TargetMode="External"/></pr:Relationships>`;
  assert.deepEqual(parseRels(pre).outbound, [
    { id: "a", type: null, target: "t", targetMode: "External", external: true },
  ]);
});

test("every relationships part is read at any depth, and one that cannot be read is listed, never dropped", async () => {
  const bytes = zipOf([
    { name: "_rels/.rels", data: RELS(REL({ Id: "r1", Target: "word/document.xml" })) },
    { name: "word/document.xml", data: "<d/>" },
    {
      name: "word/_rels/document.xml.rels",
      data: RELS(
        REL({ Id: "h1", Target: "https://a.example/", TargetMode: "External" }),
        REL({ Id: "i1", Target: "media/x.png" }),
      ),
    },
    { name: "word/_rels/bad.xml.rels", data: RELS(), cd: { crc: 9 } },
    { name: "a/b/c/_rels/deep.xml.rels", data: RELS(REL({ Id: "d1", Target: "file:///x", TargetMode: "External" })) },
    { name: "word/_rels/junk.xml.rels", data: "not xml" },
    { name: "foo_rels/x.rels", data: RELS(REL({ Id: "no", Target: "no", TargetMode: "External" })) },
    { name: "_rels/nested/x.rels", data: RELS(REL({ Id: "no", Target: "no", TargetMode: "External" })) },
    { name: "_rels/x.xml", data: RELS() },
    { name: "/ppt/_rels/presentation.xml.rels", data: RELS() },
  ]);
  const r = await walkRels(bytes, readContainer(bytes));
  assert.deepEqual(r, {
    ok: true,
    byPart: [
      {
        part: "_rels/.rels",
        relationships: [{ id: "r1", type: null, target: "word/document.xml", targetMode: null, external: false }],
        outbound: [],
      },
      {
        part: "word/_rels/document.xml.rels",
        relationships: [
          { id: "h1", type: null, target: "https://a.example/", targetMode: "External", external: true },
          { id: "i1", type: null, target: "media/x.png", targetMode: null, external: false },
        ],
        outbound: [{ id: "h1", type: null, target: "https://a.example/", targetMode: "External", external: true }],
      },
      {
        part: "a/b/c/_rels/deep.xml.rels",
        relationships: [{ id: "d1", type: null, target: "file:///x", targetMode: "External", external: true }],
        outbound: [{ id: "d1", type: null, target: "file:///x", targetMode: "External", external: true }],
      },
      { part: "ppt/_rels/presentation.xml.rels", relationships: [], outbound: [] },
    ],
    outbound: [
      {
        part: "word/_rels/document.xml.rels",
        id: "h1",
        type: null,
        target: "https://a.example/",
        targetMode: "External",
        external: true,
      },
      {
        part: "a/b/c/_rels/deep.xml.rels",
        id: "d1",
        type: null,
        target: "file:///x",
        targetMode: "External",
        external: true,
      },
    ],
    undetermined: [
      { part: "word/_rels/bad.xml.rels", code: "crc-mismatch" },
      { part: "word/_rels/junk.xml.rels", code: "rels-unparseable" },
    ],
  });
  assert.deepEqual(
    await walkRels(zipOf([{ name: "a", data: "a" }]), readContainer(zipOf([{ name: "a", data: "a" }]))),
    { ok: true, byPart: [], outbound: [], undetermined: [] },
  );
  for (const x of ODD) assert.deepEqual(await walkRels(x, x), { ok: true, byPart: [], outbound: [], undetermined: [] });
});

test("the core-properties part is docProps/core.xml", () => {
  assert.equal(corePropertiesPart, "docProps/core.xml");
});

const CORE = (inner: any) =>
  `<?xml version="1.0"?><cp:coreProperties xmlns:cp="c" xmlns:dc="d" xmlns:dcterms="t">${inner}</cp:coreProperties>`;
const coreOf = async (data: any, extra = {}) => {
  const b = zipOf([{ name: "docProps/core.xml", data, ...extra }]);
  return readCoreProperties(b, readContainer(b));
};

// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
test("core properties are read as the file carries them, an absent one apart from an unreadable one", async () => {
  const none = zipOf([{ name: "a", data: "a" }]);
  assert.deepEqual(await readCoreProperties(none, readContainer(none)), { ok: false, code: "part-absent" });
  assert.deepEqual(await coreOf(CORE(""), { cd: { crc: 1 } }), { ok: false, code: "crc-mismatch" });
  assert.deepEqual(await coreOf(CORE(""), { cd: { method: 6 } }), {
    ok: false,
    code: "unsupported-compression-method",
  });
  for (const d of ["", "<properties/>", "<dc:creator>x</dc:creator>"])
    assert.deepEqual(await coreOf(d), { ok: false, code: "core-properties-unparseable" });
  const full = await coreOf(
    CORE(
      `<dc:title>Budget &amp; &#x41;&#66; &lt;draft&gt;</dc:title><dc:creator>A. Clerk</dc:creator>` +
        `<cp:lastModifiedBy>B &quot;Editor&quot; &apos;x&apos;</cp:lastModifiedBy><cp:revision>42</cp:revision>` +
        `<dcterms:created xsi:type="dcterms:W3CDTF">2024-01-02T03:04:05Z</dcterms:created>` +
        `<dcterms:modified xsi:type="dcterms:W3CDTF">2024-02-03T04:05:06Z</dcterms:modified>`,
    ),
  );
  assert.deepEqual(full, {
    ok: true,
    creator: "A. Clerk",
    lastModifiedBy: `B "Editor" 'x'`,
    revision: "42",
    revisionNumber: 42,
    created: "2024-01-02T03:04:05Z",
    modified: "2024-02-03T04:05:06Z",
    title: "Budget & AB <draft>",
  });
  const empty = await coreOf(CORE(""));
  assert.deepEqual(empty, {
    ok: true,
    creator: null,
    lastModifiedBy: null,
    revision: null,
    revisionNumber: null,
    created: null,
    modified: null,
    title: null,
  });
  const selfClosing = await coreOf(
    CORE(
      `<dc:creator/><cp:lastModifiedBy /><cp:revision/><dcterms:created xsi:type="x"/><dcterms:modified/><dc:title/>`,
    ),
  );
  assert.deepEqual(selfClosing, empty);
  // an element present and empty is its own (empty) text, not absence
  assert.equal((await coreOf(CORE(`<dc:creator></dc:creator>`))).creator, "");
  for (const [rev, n] of [
    [" 7 ", 7],
    ["0", 0],
    ["007", 7],
    ["12a", null],
    ["1.5", null],
    ["-3", null],
    ["", null],
    ["\n 13\t", 13],
  ]) {
    const r = await coreOf(CORE(`<cp:revision>${rev}</cp:revision>`));
    assert.equal(r.revision, rev);
    assert.equal(r.revisionNumber, n, JSON.stringify(rev));
  }
  // any namespace prefix, or none
  const bare = await coreOf(`<coreProperties><creator>X</creator><title>T</title></coreProperties>`);
  assert.equal(bare.creator, "X");
  assert.equal(bare.title, "T");
  for (const x of ODD) assert.deepEqual(await readCoreProperties(x, x), { ok: false, code: "part-absent" });
});

const MIME: Record<string, any> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  jpe: "image/jpeg",
  gif: "image/gif",
  bmp: "image/bmp",
  tif: "image/tiff",
  tiff: "image/tiff",
  svg: "image/svg+xml",
  webp: "image/webp",
  emf: "image/emf",
  wmf: "image/wmf",
  emz: "image/x-emz",
  wmz: "image/x-wmz",
};
const partsOf = (bytes: any) => ({ ok: true, bytes, container: readContainer(bytes) });

test("an answer is returned unchanged when no container was read", async () => {
  const out = { ok: true, text: "t" };
  const bytes = zipOf([{ name: "word/media/a.png", data: "png" }]);
  for (const o of [null, undefined, false, { ok: false, code: "x" }])
    assert.equal(await withContainerImages(o, partsOf(bytes), "word/media/"), o);
  for (const p of [null, undefined, { ok: false }, { ok: true, bytes }])
    assert.equal(await withContainerImages(out, p, "word/media/"), out);
  assert.equal(await withContainerImages(Promise.resolve(out), null, "word/media/"), out);
});

// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
test("every image under the media directory is listed by its content, in directory order", async () => {
  const exts = Object.keys(MIME);
  const members = [
    { name: "word/media/", data: "" },
    { name: "word/media/sub/", data: "" },
    ...exts.map((e: any, i: any) => ({
      name: `word/media/img${i}.${e}`,
      data: `bytes of ${e} ${i}`,
      method: i % 2 ? 0 : 8,
    })),
    { name: "word/media/clip.wav", data: "audio" },
    { name: "word/media/noext", data: "n" },
    { name: "word/media.png", data: "outside" },
    { name: "word/other/x.png", data: "outside" },
    { name: "/word/media/sub/deep.PNG", data: "deep" },
  ];
  const bytes = zipOf(members);
  const base = { ok: true, text: "body", extra: [1] };
  for (const dir of ["word/media/", "/word/media/"]) {
    const r = await withContainerImages(Promise.resolve(base), partsOf(bytes), dir);
    const want = [
      ...exts.map((e: any, i: any) => ({ data: `bytes of ${e} ${i}`, mime: MIME[e], name: `img${i}.${e}` })),
      { data: "deep", mime: "image/png", name: "deep.PNG" },
    ].map(({ data, mime, name }) => {
      const part = sha256(enc(data));
      return { kind: "image", ref: `image ${part.slice(0, 12)}`, part, mime, name };
    });
    assert.deepEqual(r, { ...base, images: want });
  }
  // a directory that exists and holds no image is a real zero
  const noImages = zipOf([
    { name: "ppt/media/", data: "" },
    { name: "ppt/media/a.mp4", data: "v" },
  ]);
  assert.deepEqual(await withContainerImages(base, partsOf(noImages), "ppt/media/"), { ...base, images: [] });
  assert.deepEqual(await withContainerImages(base, partsOf(noImages), "Pictures/"), { ...base, images: [] });
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("the image list is whole or null with the reason, never partial", async () => {
  const base = { ok: true, text: "body" };
  const B = textBound;
  const over = zipOf([
    { name: "m/a.png", data: "a", cd: { usize: B } },
    { name: "m/b.jpg", data: "b", cd: { usize: 1 } },
    { name: "m/c.wav", data: "c", cd: { usize: B } },
  ]);
  assert.deepEqual(await withContainerImages(base, partsOf(over), "m/"), {
    ...base,
    images: null,
    imagesWhy: { code: "media-over-size-bound", size: B + 1, bound: B },
  });
  const at = zipOf([{ name: "m/a.png", data: "a", cd: { usize: B } }]);
  assert.deepEqual((await withContainerImages(base, partsOf(at), "m/")).imagesWhy, {
    code: "media-part-unreadable",
    name: "m/a.png",
    cause: "over-limit",
    key: "limit.archive.ratio",
  });
  const unreadable = zipOf([
    { name: "m/a.png", data: "a" },
    { name: "m/b.gif", data: "b", cd: { crc: 5 } },
    { name: "m/c.png", data: "c" },
  ]);
  assert.deepEqual(await withContainerImages(base, partsOf(unreadable), "m/"), {
    ...base,
    images: null,
    imagesWhy: { code: "media-part-unreadable", name: "m/b.gif", cause: "crc-mismatch" },
  });
  for (const x of ODD) await assert.doesNotReject(withContainerImages(base, { ok: true, bytes: x, container: x }, x));
});

// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
test("an image's reference is derived from its digest alone", async () => {
  const r = prng(21);
  const members: any[] = Array.from({ length: 40 }, (_: any, i: any) => ({
    name: `Pictures/p${i}.png`,
    data: new Uint8Array(1 + i * 37).map(() => Math.floor(r() * 256)),
  }));
  const bytes = zipOf(members);
  const { images } = await withContainerImages({ ok: true }, partsOf(bytes), "Pictures/");
  assert.equal(images.length, 40);
  images.forEach((img: any, i: any) => {
    assert.equal(img.part, sha256(members[i].data));
    assert.match(img.part, /^[0-9a-f]{64}$/);
    assert.equal(img.ref, `image ${img.part.slice(0, 12)}`);
  });
});

/** Every service called once on the given archive. */
async function callAll(bytes: any) {
  const c = readContainer(bytes);
  const parts = c.ok ? c.entries.map((e: any) => e.name) : [];
  return {
    magic: hasZipMagic(bytes),
    crc: crc32(bytes),
    norm: normalizePartName("/a/b"),
    c,
    reads: await Promise.all(parts.map((n: any) => readPart(bytes, c, n))),
    text: c.ok ? declaredTextBytes(c, (n: any) => n.endsWith(".xml")) : null,
    guard: sizeGuard(12345),
    d: await discriminate(bytes, "application/octet-stream"),
    relsFor: relsPartFor("word/document.xml"),
    rels: parseRels(RELS(REL({ Target: "x" }))),
    walk: c.ok ? await walkRels(bytes, c) : null,
    core: c.ok ? await readCoreProperties(bytes, c) : null,
    images: await withContainerImages({ ok: true }, { ok: true, bytes, container: c.ok ? c : null }, "word/media/"),
    vba: c.ok ? await readVbaProject(bytes, c, "word/vbaProject.bin") : null,
    list: await listArchive(bytes),
    cuts: await cutEvery(bytes),
  };
}
/* Every row listArchive answers, cut: its done answer and the bytes' length and CRC-32. */
async function cutEvery(bytes: any) {
  const l = await listArchive(bytes);
  const out: any[] = [];
  for (const row of l.entries ?? []) {
    const { chunks, done } = streamMember(bytes, row);
    let length = 0,
      crc = 0;
    const parts: any[] = [];
    for await (const ch of chunks) {
      length += ch.length;
      parts.push(ch);
    }
    if (parts.length) crc = zcrc32(Buffer.concat(parts)) >>> 0;
    out.push({ done: await done, length, crc });
  }
  return out;
}
const richDocx = () =>
  zipOf(
    opc("docx", [
      {
        name: "word/_rels/document.xml.rels",
        data: RELS(REL({ Id: "h", Target: "https://x.example/", TargetMode: "External" })),
      },
      { name: "docProps/core.xml", data: CORE("<dc:creator>c</dc:creator><cp:revision>3</cp:revision>") },
      { name: "word/media/image1.png", data: "\x89PNG fake" },
      {
        name: "word/vbaProject.bin",
        data: makeVbaProject({ modules: [{ name: "M", source: "Sub AutoOpen()\r\nShell 1\r\nEnd Sub" }] }).bytes,
      },
    ]),
  );

// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
test("nothing reads a clock, the network or randomness, and the same inputs give the same answers", async () => {
  const touched: any[] = [];
  const G: any = globalThis;
  const saved = {
    fetch: G.fetch,
    Date: G.Date,
    perf: G.performance,
    random: Math.random,
    caches: G.caches,
    WebSocket: G.WebSocket,
  };
  const spy = (label: any, fn: any) =>
    function (this: any, ...a: any[]) {
      touched.push(label);
      return fn?.apply(this, a);
    };
  const SpyDate = new Proxy(saved.Date, {
    construct(t: any, a: any[]) {
      touched.push("new Date");
      return new t(...a);
    },
    apply(t: any, _s: any, a: any[]) {
      touched.push("Date()");
      return t(...a);
    },
    get(t: any, k: any) {
      if (k === "now") return spy("Date.now", t.now);
      return t[k];
    },
  });
  const bytes = [richDocx(), zipOf(odf("ods")), zipOf([{ name: "a", data: "a" }]), enc("not a zip")];
  let first: any[] = [];
  let second: any[] = [];
  try {
    G.fetch = spy("fetch", undefined);
    G.Date = SpyDate;
    Object.defineProperty(globalThis, "performance", {
      value: { now: spy("performance.now", () => 0) },
      configurable: true,
      writable: true,
    });
    Math.random = spy("Math.random", saved.random);
    G.caches = new Proxy(
      {},
      {
        get(_, k) {
          touched.push(`caches.${String(k)}`);
          return undefined;
        },
      },
    );
    G.WebSocket = spy("WebSocket", undefined);
    first = await Promise.all(bytes.map(callAll));
    second = await Promise.all(bytes.map((b: any) => callAll(b.slice())));
  } finally {
    G.fetch = saved.fetch;
    G.Date = saved.Date;
    Math.random = saved.random;
    Object.defineProperty(globalThis, "performance", { value: saved.perf, configurable: true, writable: true });
    if (saved.caches === undefined) delete G.caches;
    else G.caches = saved.caches;
    if (saved.WebSocket === undefined) delete G.WebSocket;
    else G.WebSocket = saved.WebSocket;
  }
  assert.deepEqual(touched, []);
  assert.deepEqual(second, first);
  assert.equal(first[0].d.format, "docx");
  assert.equal(first[0].images.images.length, 1);
  assert.deepEqual(first[0].vba.autoRun, ["AutoOpen"]);
  assert.equal(first[0].list.count, 7);
  assert.ok(first[0].cuts.every((x: any) => x.done.ok));
  // a range source's read is the caller's: given the same bytes, the same answer
  const z = richDocx();
  const rs = { size: z.length, read: async (o: any, n: any) => z.slice(o, o + n) };
  assert.deepEqual(await listArchive(rs), first[0].list);
});

// canon:cbrvsx — Office and OpenDocument containers
test("inflation and hashing are the host's own, with no outside dependency", async () => {
  const formats: any[] = [];
  const digests: any[] = [];
  const RealDS = globalThis.DecompressionStream;
  const realDigest = crypto.subtle.digest;
  globalThis.DecompressionStream = class extends RealDS {
    constructor(f: any) {
      formats.push(f);
      super(f);
    }
  };
  crypto.subtle.digest = function (alg: any, data: any) {
    digests.push(alg);
    return realDigest.call(this, alg, data);
  };
  try {
    const bytes = zipOf([{ name: "m/a.png", data: "deflated image" }]);
    const c = readContainer(bytes);
    assert.deepEqual(await readPart(bytes, c, "m/a.png"), { ok: true, bytes: enc("deflated image") });
    const r = await withContainerImages({ ok: true }, { ok: true, bytes, container: c }, "m/");
    assert.equal(r.images[0].part, sha256(enc("deflated image")));
    // the cut inflates through the same primitive; its streamed digest equals crypto.subtle.digest's
    const row = (await listArchive(bytes)).entries[0];
    const { chunks, done } = streamMember(bytes, row);
    for await (const ch of chunks) void ch;
    assert.equal((await done).sha256, sha256(enc("deflated image")));
  } finally {
    globalThis.DecompressionStream = RealDS;
    crypto.subtle.digest = realDigest;
  }
  assert.ok(formats.length >= 3 && formats.every((f: any) => f === "deflate-raw"));
  assert.deepEqual(digests, ["SHA-256"]);
});

test("the directory alone states size, CRC and method; a local header only locates the bytes", async () => {
  const lying = zipOf([
    { name: "a.xml", data: "deflated truth", local: { method: 0, crc: 0, csize: 0, usize: 0 } },
    { name: "b.txt", data: "stored truth", method: 0, local: { method: 8, crc: 123, csize: 1, usize: 99999 } },
    { name: "c.xml", data: "flags", local: { flags: 0x08, crc: 0, csize: 0, usize: 0 } },
  ]);
  const c = readContainer(lying);
  assert.deepEqual(
    c.entries.map((e: any) => [e.method, e.uncompressedSize]),
    [
      [8, 14],
      [0, 12],
      [8, 5],
    ],
  );
  assert.deepEqual(await readPart(lying, c, "a.xml"), { ok: true, bytes: enc("deflated truth") });
  assert.deepEqual(await readPart(lying, c, "b.txt"), { ok: true, bytes: enc("stored truth") });
  assert.deepEqual(await readPart(lying, c, "c.xml"), { ok: true, bytes: enc("flags") });
  // a local header telling the truth does not rescue a central directory that disagrees with the bytes
  const cdWrong = zipOf([
    { name: "a", data: "hello", cd: { crc: 77 } },
    { name: "b", data: "hello", cd: { usize: 4 } },
    { name: "c", data: "hello", cd: { method: 0 } },
  ]);
  const cw = readContainer(cdWrong);
  assert.equal((await readPart(cdWrong, cw, "a")).code, "crc-mismatch");
  assert.equal((await readPart(cdWrong, cw, "b")).code, "size-mismatch");
  assert.equal((await readPart(cdWrong, cw, "c")).ok, false);
  // declared sizes for the size guard come from the central directory too
  assert.equal(declaredTextBytes(c, () => true).total, 14 + 12 + 5);
});

test("malformed and hostile bytes are refused, never read into structure and never thrown on", async () => {
  const seeds = [richDocx(), zipOf(odf("odt")), zipOf(opc("xlsx")), zipOf([{ name: "a", data: "a" }])];
  const r = prng(25);
  let cases = 0;
  for (const seed of seeds) {
    for (let k = 0; k < 150; k++) {
      let b = seed.slice();
      const kind = k % 5;
      if (kind === 0)
        for (let j = 0; j < 1 + Math.floor(r() * 8); j++) b[Math.floor(r() * b.length)]! ^= 1 << Math.floor(r() * 8);
      else if (kind === 1) b = b.subarray(0, Math.floor(r() * b.length));
      else if (kind === 2) b = b.subarray(Math.floor(r() * b.length));
      else if (kind === 3) {
        const at = Math.floor(r() * b.length);
        const ins = new Uint8Array(1 + Math.floor(r() * 16)).map(() => Math.floor(r() * 256));
        b = new Uint8Array([...b.subarray(0, at), ...ins, ...b.subarray(at)]);
      } else
        for (let j = 0; j < 4; j++) {
          const at = Math.floor(r() * (b.length - 4));
          new DataView(b.buffer, b.byteOffset).setUint32(at, [0xffffffff, 0, 0x7fffffff, b.length][j]!, true);
        }
      cases++;
      const all = await callAll(b);
      for (const res of [all.c, all.d, ...all.reads, all.core].filter(Boolean)) {
        assert.equal(typeof res.ok, "boolean");
        if (!res.ok) assert.equal(typeof res.code, "string");
      }
      if (all.c.ok) {
        all.c.entries.forEach((e: any, i: any) => {
          const rd = all.reads[i];
          if (rd.ok && all.c.byName.get(e.name) === e) {
            assert.equal(rd.bytes.length, e.uncompressedSize);
            assert.equal(zcrc32(rd.bytes) >>> 0, e.crc32);
          }
        });
        assert.equal(all.walk.ok, true);
      } else {
        assert.ok(["undetermined", undefined].includes(all.d.format) || all.d.ok === false);
        assert.ok(!["docx", "xlsx", "pptx", "odt", "ods", "odp"].includes(all.d.format));
      }
      if (all.d.ok && all.d.format === "undetermined") assert.equal(typeof all.d.code, "string");
      assert.equal(typeof all.list.ok, "boolean");
      if (!all.list.ok) assert.equal(typeof all.list.code, "string");
      for (const [i, x] of all.cuts.entries()) {
        if (!x.done.ok) {
          assert.equal(typeof x.done.code, "string");
          continue;
        }
        const row = all.list.entries[i];
        assert.equal(row.verdict, "ok");
        assert.deepEqual(
          [x.length, x.crc, x.done.size, x.done.crc32],
          [row.uncompressed, row.crc32, row.uncompressed, row.crc32],
        );
      }
      if (all.vba && !all.vba.ok) assert.equal(typeof all.vba.code, "string");
      if (all.images.images === null) assert.equal(typeof all.images.imagesWhy.code, "string");
    }
  }
  assert.equal(cases, 600);
  // random bytes carrying the magic
  for (let k = 0; k < 200; k++) {
    const b = new Uint8Array(4 + Math.floor(r() * 300)).map(() => Math.floor(r() * 256));
    b.set([0x50, 0x4b, 0x03, 0x04]);
    const d = await discriminate(b);
    assert.ok(!["docx", "xlsx", "pptx", "odt", "ods", "odp"].includes(d.format));
  }
});
