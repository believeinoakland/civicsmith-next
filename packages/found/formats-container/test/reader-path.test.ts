// The reader path's limits, the ratio and encryption refusals, templates, the flavour of a file read by ranges, the one
// decode, the character-reference rule and the listing in one pass. Archives are built in memory with fixed seeds.
import assert from "node:assert/strict";
import { test } from "node:test";
import { deflateRawSync } from "node:zlib";
import * as C from "../contract.ts";
import { containerFlavours, imageTypes, ooxmlFlavours } from "./support/flavours.ts";
import {
  archiveDirectoryMax,
  archiveEntriesMax,
  archiveNameMax,
  archiveRatioMax,
  officeEntriesMax,
  structuralPartMax,
} from "./support/limits.ts";
import { buildZip, contentTypes, MAIN, makeZip, odf, opc, prng, TYPES } from "./support/zip.ts";

const M: any = C;
const {
  readContainer,
  readContainerByRanges,
  readPart,
  walkRels,
  readCoreProperties,
  parseRels,
  parseCoreProperties,
  listArchive,
  decodeText,
  readPartPieces,
  cutAfterTag,
  declaredTextBytes,
  sizeGuard,
} = M;
// The flavour table is the caller's; these tests pass a registry's.
const discriminate = (b: any, ct: any = null, flavours: any = containerFlavours): Promise<any> =>
  M.discriminate(b, flavours, ct);
// The content-type map is read only as discriminate reads it: a part that is not one is stated undetermined.
const parseContentTypes = async (xml: string): Promise<any> => {
  const d = await discriminate(buildZip([{ name: "[Content_Types].xml", data: xml }]));
  return d.code === "content-types-unparseable"
    ? { ok: false, code: d.code, ...(d.final ? { final: true } : {}) }
    : { ok: true };
};

const MIB = 1024 * 1024;
const enc = (s: any) => new TextEncoder().encode(s);
const withoutSignals = ({ signals, ...rest }: any) => rest;
const u16le = (s: any, bom: any = true) => {
  const b = new Uint8Array((s.length + (bom ? 1 : 0)) * 2);
  const v = new DataView(b.buffer);
  let at = 0;
  if (bom) {
    v.setUint16(0, 0xfeff, true);
    at = 2;
  }
  for (let i = 0; i < s.length; i++) v.setUint16(at + 2 * i, s.charCodeAt(i), true);
  return b;
};
const u16be = (s: any, bom: any = true) => {
  const b = new Uint8Array((s.length + (bom ? 1 : 0)) * 2);
  const v = new DataView(b.buffer);
  let at = 0;
  if (bom) {
    v.setUint16(0, 0xfeff, false);
    at = 2;
  }
  for (let i = 0; i < s.length; i++) v.setUint16(at + 2 * i, s.charCodeAt(i), false);
  return b;
};
const latin1 = (s: any) => Uint8Array.from(s, (c: any) => c.charCodeAt(0));
const CREDIT = '<cp:coreProperties xmlns:cp="x" xmlns:dc="y"><dc:creator>Zoë</dc:creator></cp:coreProperties>';

/* A range source over `bytes` that records every read. */
function ranged(bytes: Uint8Array, { fail = (_o: number, _n: number): boolean => false } = {}) {
  const reads: any[] = [];
  return {
    reads,
    source: {
      size: bytes.length,
      async read(offset: number, length: number) {
        reads.push([offset, length]);
        if (fail(offset, length)) throw new Error("gone");
        return bytes.slice(offset, offset + length);
      },
    },
  };
}

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a count, a directory or a name over its limit is refused by its code, final, before the directory is walked", () => {
  assert.equal(officeEntriesMax, 100000);
  assert.equal(archiveDirectoryMax, 16 * MIB);
  assert.equal(archiveNameMax, 4096);
  const one = [{ name: "a", data: "a" }];
  // the end record (ZIP64's, past 65,535) declares more entries than the limit: refused whatever the directory holds
  const n = officeEntriesMax + 1;
  assert.deepEqual(
    readContainer(makeZip([{ name: "a", data: "a" }], { zip64: true, zip64Record: { entries: n, diskEntries: n } })),
    { ok: false, code: "over-limit", key: "limit.office.entries", limit: officeEntriesMax, final: true },
  );
  // a directory declared larger than the limit
  assert.deepEqual(readContainer(buildZip(one, { eocd: { cdSize: archiveDirectoryMax + 1 } })), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.directory",
    limit: archiveDirectoryMax,
    final: true,
  });
  // at the directory limit exactly the refusal is the directory's own: the directory runs past the end record
  assert.deepEqual(readContainer(buildZip(one, { eocd: { cdSize: archiveDirectoryMax } })), {
    ok: false,
    code: "central-directory-truncated",
  });
  // a name over the limit, and at it
  const long = buildZip([{ name: "n".repeat(archiveNameMax + 1), data: "x" }]);
  assert.deepEqual(readContainer(long), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.name",
    limit: archiveNameMax,
    final: true,
  });
  const atName = readContainer(buildZip([{ name: "n".repeat(archiveNameMax), data: "x" }]));
  assert.equal(atName.ok, true);
  // the same entries really present: 100,000 are read, 100,001 are not
  const many = (count: any) =>
    makeZip(
      Array.from({ length: count }, (_: any, i: any) => ({ name: `e${i}`, data: "", method: 0 })),
      { zip64: true },
    );
  const atLimit = readContainer(many(officeEntriesMax));
  assert.equal(atLimit.ok, true);
  assert.equal(atLimit.count, officeEntriesMax);
  assert.deepEqual(readContainer(many(officeEntriesMax + 1)), {
    ok: false,
    code: "over-limit",
    key: "limit.office.entries",
    limit: officeEntriesMax,
    final: true,
  });
});

test("a limit the directory is refused on reaches the flavour answer with its figure", async () => {
  const z = buildZip([{ name: "n".repeat(archiveNameMax + 1), data: "x" }]);
  const r = await discriminate(z);
  assert.deepEqual(withoutSignals(r), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.name",
    limit: archiveNameMax,
    final: true,
  });
  const { source } = ranged(z);
  assert.deepEqual(await discriminate(source), r);
});

test("an encrypted member is stated encrypted with its name, never as a failed inflation", async () => {
  for (const flags of [0x0001, 0x0040, 0x2000, 0x0001 | 0x0008]) {
    const z = buildZip([
      { name: "secret.xml", data: "payload", flags },
      { name: "plain.xml", data: "ok" },
    ]);
    const c = readContainer(z);
    assert.deepEqual(
      await readPart(z, c, "/secret.xml"),
      { ok: false, code: "member-encrypted", name: "secret.xml" },
      `flags ${flags}`,
    );
    assert.deepEqual(await readPart(z, c, "plain.xml"), { ok: true, bytes: enc("ok") });
  }
  // AES: method 99 in the directory
  const aes = buildZip([{ name: "a.xml", data: "payload", cd: { method: 99 } }]);
  assert.deepEqual(await readPart(aes, readContainer(aes), "a.xml"), {
    ok: false,
    code: "member-encrypted",
    name: "a.xml",
  });
  // the archive writer's encryption forms: the traditional, strong and AES forms
  for (const encrypted of ["traditional", "strong", "aes"] as const) {
    const z = makeZip([{ name: "e.xml", data: "payload", encrypted }]);
    assert.deepEqual(
      await readPart(z, readContainer(z), "e.xml"),
      { ok: false, code: "member-encrypted", name: "e.xml" },
      encrypted,
    );
  }
  // a flag that is not an encryption flag (bit 3, the data descriptor) does not refuse
  const desc = buildZip([{ name: "d.xml", data: "fine", flags: 0x0008 }]);
  assert.deepEqual(await readPart(desc, readContainer(desc), "d.xml"), { ok: true, bytes: enc("fine") });
  // an entry of a hand-made container that carries no flags is judged by its local header's
  const local = buildZip([{ name: "h.xml", data: "payload", flags: 0x0001, cd: { flags: 0 } }]);
  const handMade = readContainer(local);
  const bare = { ...handMade, entries: handMade.entries.map((e: any) => ({ ...e })), byName: new Map() };
  bare.byName = new Map(bare.entries.map((e: any) => [e.name, e]));
  assert.deepEqual(await readPart(local, bare, "h.xml"), { ok: false, code: "member-encrypted", name: "h.xml" });
  // every caller states it as any other readPart refusal
  const ct = buildZip([
    { name: "[Content_Types].xml", data: contentTypes({ "/word/document.xml": TYPES.docx }), flags: 1 },
    { name: "word/document.xml", data: "<d/>" },
  ]);
  const ctAnswer = await discriminate(ct);
  assert.deepEqual([ctAnswer.code, ctAnswer.cause], ["content-types-unreadable", "member-encrypted"]);
  const core = buildZip([{ name: "docProps/core.xml", data: CREDIT, flags: 1 }]);
  assert.deepEqual(await readCoreProperties(core, readContainer(core)), { ok: false, code: "member-encrypted" });
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a member declared beyond the ratio limit is refused before inflation, with its figures", async () => {
  const inflated: any[] = [];
  const RealDS = (globalThis as any).DecompressionStream;
  (globalThis as any).DecompressionStream = class extends RealDS {
    constructor(f: any) {
      inflated.push(f);
      super(f);
    }
  };
  try {
    const kernel = deflateRawSync(enc("x"));
    // declared one over the ratio's reach; at the reach exactly the member is read (and then judged by its size)
    const reach = kernel.length * archiveRatioMax;
    const over = buildZip([{ name: "a.xml", data: "x", cd: { usize: reach + 1 } }]);
    assert.deepEqual(await readPart(over, readContainer(over), "a.xml"), {
      ok: false,
      code: "over-limit",
      key: "limit.archive.ratio",
      name: "a.xml",
      declared: reach + 1,
      limit: archiveRatioMax,
      final: true,
    });
    assert.deepEqual(inflated, []);
    const at = buildZip([{ name: "a.xml", data: "x", cd: { usize: reach } }]);
    assert.equal((await readPart(at, readContainer(at), "a.xml")).code, "size-mismatch");
    // a zero compressed size with a non-zero declared one
    const zero = buildZip([{ name: "z.xml", data: "", method: 0, cd: { usize: 5 } }]);
    assert.equal((await readPart(zero, readContainer(zero), "z.xml")).key, "limit.archive.ratio");
    // empty and honest members are read; a stored member's ratio is 1
    const honest = buildZip([
      { name: "e", data: "" },
      { name: "s", data: "stored", method: 0 },
      { name: "r", data: "ab".repeat(5000) },
    ]);
    const c = readContainer(honest);
    assert.equal((await readPart(honest, c, "e")).ok, true);
    assert.equal((await readPart(honest, c, "s")).ok, true);
    assert.equal((await readPart(honest, c, "r")).ok, true);
  } finally {
    (globalThis as any).DecompressionStream = RealDS;
  }
  // every caller states it as any other readPart refusal
  const core = buildZip([{ name: "docProps/core.xml", data: CREDIT, cd: { usize: 1000000 } }]);
  assert.equal((await readCoreProperties(core, readContainer(core))).key, "limit.archive.ratio");
  const media = buildZip([{ name: "m/a.png", data: "x", cd: { usize: 1000000 } }]);
  const out = await M.withContainerImages(
    { ok: true },
    { ok: true, bytes: media, container: readContainer(media) },
    "m/",
    imageTypes,
  );
  assert.deepEqual(out.imagesWhy, {
    code: "media-part-unreadable",
    name: "m/a.png",
    cause: "over-limit",
    key: "limit.archive.ratio",
  });
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("the parts read as structure are refused over the structural bound before inflation, and read at it", async () => {
  const spaces = (head: any, tail: any, size: any) => head + " ".repeat(size - head.length - tail.length) + tail;
  const inflated: any[] = [];
  const RealDS = (globalThis as any).DecompressionStream;
  (globalThis as any).DecompressionStream = class extends RealDS {
    constructor(f: any) {
      inflated.push(f);
      super(f);
    }
  };
  try {
    const over = structuralPartMax + 1;
    const refusal = (name: any) => ({
      ok: false,
      code: "over-limit",
      key: "limit.office.structural_part_bytes",
      name,
      declared: over,
      limit: structuralPartMax,
      final: true,
    });
    // a 100 MiB-class .rels and a [Content_Types].xml of zeros, at a ratio the ratio check passes
    const zeros = new Uint8Array(over);
    const z = buildZip([
      { name: "[Content_Types].xml", data: zeros },
      { name: "_rels/.rels", data: zeros },
      { name: "docProps/core.xml", data: zeros },
      { name: "word/document.xml", data: "<d/>" },
    ]);
    const c = readContainer(z);
    const ctAnswer = await discriminate(z);
    assert.deepEqual(
      [ctAnswer.code, ctAnswer.cause, ctAnswer.key],
      ["content-types-unreadable", "over-limit", "limit.office.structural_part_bytes"],
    );
    assert.deepEqual((await walkRels(z, c)).undetermined, [
      { part: "_rels/.rels", code: "over-limit", key: "limit.office.structural_part_bytes" },
    ]);
    assert.deepEqual(await readCoreProperties(z, c), {
      ok: false,
      code: "over-limit",
      key: "limit.office.structural_part_bytes",
    });
    // readPart itself is not the structural reader: the member is a member
    assert.equal((await readPart(z, c, "docProps/core.xml")).ok, true);
    void refusal;
  } finally {
    (globalThis as any).DecompressionStream = RealDS;
  }
  // at the limit exactly, a part is read
  const at = buildZip([
    {
      name: "docProps/core.xml",
      data: spaces(
        '<cp:coreProperties xmlns:cp="x" xmlns:dc="y"><dc:creator>Ann</dc:creator>',
        "</cp:coreProperties>",
        structuralPartMax,
      ),
    },
  ]);
  assert.equal((await readCoreProperties(at, readContainer(at))).creator, "Ann");
  assert.ok(inflated.length >= 1);
});

const TEMPLATES: any[][] = [
  ["docx", "dotx", "application/vnd.openxmlformats-officedocument.wordprocessingml.template.main+xml"],
  ["pptx", "potx", "application/vnd.openxmlformats-officedocument.presentationml.template.main+xml"],
  ["pptx", "ppsx", "application/vnd.openxmlformats-officedocument.presentationml.slideshow.main+xml"],
];

// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
test("a template or a show is read as its twin, with its variant", async () => {
  for (const [twin, variant, type] of TEMPLATES) {
    const z = buildZip([
      { name: "[Content_Types].xml", data: contentTypes({ [`/${MAIN[twin]}`]: type }) },
      { name: MAIN[twin], data: "<m/>" },
    ]);
    const r = await discriminate(z);
    assert.deepEqual(
      withoutSignals(r),
      { ok: true, format: twin, variant, mainPart: MAIN[twin], confidence: "high" },
      variant,
    );
    assert.ok(r.signals.some((s: any) => s.includes(type)));
    const absent = buildZip([{ name: "[Content_Types].xml", data: contentTypes({ [`/${MAIN[twin]}`]: type }) }]);
    assert.deepEqual(withoutSignals(await discriminate(absent)), {
      ok: true,
      format: "undetermined",
      code: "declared-main-part-absent",
      flavourDeclared: twin,
    });
    assert.equal((await discriminate(z, null, ooxmlFlavours)).code, "opc-main-part-unrecognized");
  }
  for (const f of ["docx", "xlsx", "pptx"]) assert.equal((await discriminate(buildZip(opc(f)))).variant, null);
});

/* The five archives a range source must answer as the bytes do. */
function discriminateCases() {
  const stored = (name: any, size: any) => ({
    name,
    data: new Uint8Array(size).map((_: any, i: any) => (i * 7919) & 255),
    method: 0,
  });
  return {
    docx: buildZip(opc("docx")),
    "docx with a large picture": buildZip(opc("docx", [stored("word/media/big.bin", 3 * MIB)])),
    xlsx: buildZip(opc("xlsx")),
    pptx: buildZip(opc("pptx")),
    odt: buildZip(odf("odt")),
    "plain zip": buildZip([{ name: "a.txt", data: "a" }]),
    "opc, no flavour": buildZip([
      { name: "[Content_Types].xml", data: contentTypes({ "/x.xml": "application/x" }) },
      { name: "x.xml", data: "<x/>" },
    ]),
    "declared part absent": buildZip(opc("docx").filter((m: any) => m.name !== MAIN.docx)),
    "unparseable types": buildZip([{ name: "[Content_Types].xml", data: "nope" }]),
    "odf not first": buildZip(
      (() => {
        const m: any[] = odf("odt");
        m.unshift(m.splice(1, 1)[0]);
        return m;
      })(),
    ),
    "corrupt directory": buildZip([{ name: "a", data: "a" }], { eocd: { cdSize: 999 } }),
    "zip64 sentinel": buildZip([{ name: "a", data: "a" }], { eocd: { cdOffset: 0xffffffff } }),
    "not a zip": enc("%PDF-1.7 and more text than four bytes"),
    short: enc("PK"),
    empty: new Uint8Array(0),
    "comment tail": buildZip(opc("pptx"), { comment: "c".repeat(300) }),
  };
}

test("the flavour of a file read by ranges is the flavour of its bytes held whole", async () => {
  for (const [label, bytes] of Object.entries(discriminateCases())) {
    const whole = await discriminate(bytes);
    const { source } = ranged(bytes);
    assert.deepEqual(await discriminate(source), whole, label);
    assert.deepEqual(
      await discriminate(source, "application/zip"),
      await discriminate(bytes, "application/zip"),
      label,
    );
  }
});

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
test("a file of any size is judged from its end record, its directory and the parts they name", async () => {
  // a docx of 24 MiB + 1 byte whose size is pictures: the flavour is read, and almost nothing of it
  const pad = new Uint8Array(24 * MIB).map((_: any, i: any) => (i * 31 + (i >> 8)) & 255);
  const z = buildZip(opc("docx", [{ name: "word/media/huge.bin", data: pad, method: 0 }]));
  assert.ok(z.length > 24 * MIB);
  const { reads, source } = ranged(z);
  const r = await discriminate(source);
  assert.deepEqual(withoutSignals(r), {
    ok: true,
    format: "docx",
    variant: null,
    mainPart: "word/document.xml",
    confidence: "high",
  });
  const bytesRead = reads.reduce((n, [, length]) => n + length, 0);
  assert.ok(bytesRead < 256 * 1024, `read ${bytesRead} bytes of ${z.length}`);
  assert.ok(reads.every(([offset, length]) => offset + length <= z.length));
  // the same for a stored-first ODF and for an 8 MiB - 1 / 8 MiB + 1 file: no size changes the answer
  for (const size of [8 * MIB - 1, 8 * MIB + 1, 20 * MIB + 1]) {
    const big = buildZip(
      odf(
        "ods",
        [{ name: "Pictures/p.bin", data: new Uint8Array(size).fill(7), method: 0 }].length
          ? { extra: [{ name: "Pictures/p.bin", data: new Uint8Array(size).fill(7), method: 0 }] }
          : {},
      ),
    );
    const got = ranged(big);
    assert.equal((await discriminate(got.source)).format, "ods", `${size}`);
    assert.ok(got.reads.reduce((n, [, length]) => n + length, 0) < 256 * 1024);
  }
});

test("a range source that cannot be read is stated unreadable", async () => {
  const z = buildZip(opc("docx"));
  assert.deepEqual(withoutSignals(await discriminate(ranged(z, { fail: () => true }).source)), {
    ok: false,
    code: "source-unreadable",
  });
  assert.deepEqual(withoutSignals(await discriminate(ranged(z, { fail: (o: any) => o === 0 }).source)), {
    ok: false,
    code: "source-unreadable",
  });
  for (const size of [-1, 1.5, NaN, "9", undefined]) {
    assert.deepEqual(withoutSignals(await discriminate({ size, read: async () => z })), {
      ok: false,
      code: "source-unreadable",
    });
  }
  assert.deepEqual(withoutSignals(await discriminate({ size: z.length, read: async () => "not bytes" })), {
    ok: false,
    code: "source-unreadable",
  });
  // a part read through a range source answers as the bytes do
  const c = readContainer(z);
  assert.deepEqual(await readPart(ranged(z).source, c, "word/document.xml"), await readPart(z, c, "word/document.xml"));
  assert.equal(
    (await readPart(ranged(z, { fail: () => true }).source, c, "word/document.xml")).code,
    "source-unreadable",
  );
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a directory read by ranges is the one the whole file gives, and the members are not read for it", async () => {
  const members = [
    { name: "a.xml", data: "<a/>" },
    { name: "media/b.png", data: new Uint8Array(400_000).fill(7), method: 0 },
  ];
  for (const [shows, bytes] of [
    ["plain", makeZip(members)],
    ["with a comment", makeZip(members, { comment: "a comment" })],
    ["ZIP64", makeZip(members, { zip64: true })],
    ["ZIP64, its directory out of the file", makeZip(members, { zip64: true, zip64Record: { cdSize: 1e9 } })],
    ["a directory over its limit", makeZip(members, { eocd: { cdSize: archiveDirectoryMax + 1 } })],
    ["no end record", new Uint8Array(400_000).fill(7)],
    ["too short", enc("PK")],
  ] as [string, Uint8Array][]) {
    const { source, reads } = ranged(bytes);
    assert.deepEqual(await readContainerByRanges(source), readContainer(bytes), shows);
    assert.ok(reads.reduce((n, [, length]) => n + length, 0) < 70_000, shows);
  }
});

test("a file a range of which could not be read has no directory to give, at whichever read it fails", async () => {
  const bytes = makeZip([{ name: "a", data: "a" }], { zip64: true });
  // The window, the locator, the record and the directory.
  for (let fails = 0; fails < 4; fails++)
    for (const answer of [null, new Uint8Array(1)]) {
      let reads = 0;
      const read = async (offset: number, length: number) =>
        reads++ === fails ? answer : bytes.slice(offset, offset + length);
      assert.equal(await readContainerByRanges({ size: bytes.length, read }), null, `read ${fails}`);
    }
});

const CAFE = "Café résumé — naïve “quoted” €5 ÿ";

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("UTF-8 and UTF-16 are read with or without a mark, and the answer says what decided", () => {
  const plain = decodeText(enc(CAFE), { name: "t.txt" });
  assert.deepEqual(plain, {
    ok: true,
    text: CAFE,
    encoding: "utf-8",
    assumed: true,
    replaced: 0,
    replacedRatio: 0,
    disagree: [],
  });
  const bom = decodeText(new Uint8Array([0xef, 0xbb, 0xbf, ...enc(CAFE)]), { name: "t.txt" });
  assert.deepEqual(bom, {
    ok: true,
    text: CAFE,
    encoding: "utf-8",
    assumed: false,
    replaced: 0,
    replacedRatio: 0,
    disagree: [],
  });
  for (const [label, bytes, encoding] of [
    ["UTF-16LE BOM", u16le(CAFE), "utf-16le"],
    ["UTF-16BE BOM", u16be(CAFE), "utf-16be"],
  ] as any[][]) {
    assert.deepEqual(
      decodeText(bytes, { name: "t.txt" }),
      { ok: true, text: CAFE, encoding, assumed: false, replaced: 0, replacedRatio: 0, disagree: [] },
      label,
    );
  }
  // without a mark: text laid out as UTF-16 is read as UTF-16
  const ascii = "plain ascii text of a UTF-16 file, nothing else";
  assert.equal(decodeText(u16le(ascii, false), {}).text, ascii);
  assert.equal(decodeText(u16le(ascii, false), {}).encoding, "utf-16le");
  assert.equal(decodeText(u16be(ascii, false), {}).text, ascii);
  assert.equal(decodeText(u16be(ascii, false), {}).encoding, "utf-16be");
  for (const bytes of [u16le(ascii, false), u16be(ascii, false)])
    assert.ok(!decodeText(bytes, {}).text.includes("\u0000"));
  // empty is a real, assumed UTF-8 zero
  assert.deepEqual(decodeText(new Uint8Array(0), {}), {
    ok: true,
    text: "",
    encoding: "utf-8",
    assumed: true,
    replaced: 0,
    replacedRatio: 0,
    disagree: [],
  });
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("undeclared UTF-8 with a few stray bytes stays UTF-8, and Latin-1 is read as windows-1252", () => {
  const body = "L'œuvre de l'été: résumé, naïve, café, Zoë";
  const stray = (at: any, byte: any) => {
    const b = enc(body);
    return Uint8Array.from([...b.subarray(0, at), byte, ...b.subarray(at)]);
  };
  // one stray byte in the middle: UTF-8, assumed, one replacement, every other character true
  const mid = decodeText(stray(20, 0xff), { name: "u.txt" });
  assert.equal(mid.ok, true);
  assert.equal(mid.encoding, "utf-8");
  assert.equal(mid.assumed, true);
  assert.equal(mid.replaced, 1);
  assert.ok(mid.text.includes("œuvre") && mid.text.includes("résumé") && mid.text.includes("Zoë"));
  assert.equal(mid.text.replace("\ufffd", ""), body);
  // a character cut off at the end is one invalid run: still UTF-8
  const cut = Uint8Array.from([...enc(body), 0xc3]);
  const tail = decodeText(cut, {});
  assert.equal(tail.encoding, "utf-8");
  assert.equal(tail.assumed, true);
  assert.equal(tail.replaced, 1);
  assert.ok(tail.text.startsWith(body));
  // the boundary: exactly four valid sequences against one invalid byte is UTF-8; three is not
  const four = Uint8Array.from([...enc("éééé"), 0xff]);
  assert.equal(decodeText(four, {}).encoding, "utf-8");
  assert.equal(decodeText(Uint8Array.from([...enc("ééé"), 0xff]), {}).encoding, "windows-1252");
  // controls: real Latin-1 (no valid sequence), and one valid against one invalid, stay windows-1252
  const latin = decodeText(latin1("Caf\xe9 r\xe9sum\xe9 na\xefve"), {});
  assert.equal(latin.encoding, "windows-1252");
  assert.equal(latin.assumed, true);
  assert.equal(latin.replaced, 0);
  assert.equal(decodeText(Uint8Array.from([...enc("é"), 0xff]), {}).encoding, "windows-1252");
  // a declared encoding is unchanged
  assert.equal(decodeText(stray(20, 0xff), { declared: "windows-1252" }).encoding, "windows-1252");
  assert.equal(decodeText(stray(20, 0xff), { declared: "utf-8" }).encoding, "utf-8");
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("legacy charsets are read by declaration or detection", () => {
  const cp1252 = latin1("Caf\xe9 r\xe9sum\xe9 \x80 \x93q\x94");
  const detected = decodeText(cp1252, { name: "l.txt" });
  assert.equal(detected.ok, true);
  assert.equal(detected.text, "Café résumé € “q”");
  assert.deepEqual(
    [detected.encoding, detected.assumed, detected.replaced, detected.replacedRatio],
    ["windows-1252", true, 0, 0],
  );
  for (const declared of ["windows-1252", "WINDOWS-1252", "iso-8859-1", "latin1", "cp1252", "us-ascii"]) {
    const r = decodeText(cp1252, { declared, name: "l.txt" });
    assert.equal(r.text, "Café résumé € “q”", declared);
    assert.deepEqual([r.encoding, r.assumed], ["windows-1252", false], declared);
  }
  // ISO-8859-2: byte 0xB1 is ą, not the Latin-1 ±
  const latin2 = decodeText(Uint8Array.from([0x7a, 0xb1, 0x62]), { declared: "ISO-8859-2" });
  assert.deepEqual([latin2.text, latin2.encoding, latin2.assumed], ["ząb", "iso-8859-2", false]);
  const all = Uint8Array.from({ length: 256 }, (_: any, i: any) => i);
  for (const declared of ["windows-1252", "iso-8859-1", "iso-8859-2", "iso-8859-15"]) {
    const r = decodeText(all, { declared });
    assert.equal(r.ok, true, declared);
    assert.equal(r.replaced, 0, declared);
  }
  // a declared UTF-8 that the bytes are not: what cannot be decoded is counted, not hidden
  const bad = new Uint8Array([...enc("ab"), 0xff, ...enc("cd"), 0xc3]);
  const r = decodeText(bad, { declared: "utf-8" });
  assert.equal(r.text, "ab�cd�");
  assert.deepEqual([r.replaced, r.replacedRatio, r.assumed], [2, 2 / 6, false]);
  // characters, not UTF-16 units: an astral character counts once
  const astral = decodeText(enc("😀😀�"), {});
  assert.deepEqual([astral.replaced, astral.replacedRatio], [1, 1 / 3]);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("an encoding declared that cannot be decoded is refused with the source's name, never read as another", () => {
  for (const declared of [
    "shift_jis",
    "gb2312",
    "koi8-r",
    "klingon",
    "utf-32",
    "x-user-defined",
    "iso-8859-12",
    "windows-1259",
  ]) {
    assert.deepEqual(
      decodeText(enc("abc"), { declared, name: "page.html" }),
      { ok: false, code: "encoding-unsupported", name: "page.html" },
      declared,
    );
  }
  assert.deepEqual(decodeText(enc('<?xml version="1.0" encoding="Shift_JIS"?><a/>'), { kind: "xml", name: "p.xml" }), {
    ok: false,
    code: "encoding-unsupported",
    name: "p.xml",
  });
  assert.deepEqual(decodeText(enc('<meta charset="big5">'), { kind: "html", name: "p.html" }), {
    ok: false,
    code: "encoding-unsupported",
    name: "p.html",
  });
  assert.equal(decodeText(enc("abc"), { declared: "klingon" }).name, null);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("a mark wins over a declared encoding, which wins over the text's own", () => {
  const prolog = (label: any, body: any) => latin1(`<?xml version="1.0" encoding="${label}"?><a>${body}</a>`);
  assert.equal(decodeText(prolog("ISO-8859-1", "caf\xe9"), { kind: "xml" }).text.endsWith("café</a>"), true);
  assert.deepEqual(
    ((r: any) => [r.encoding, r.assumed])(decodeText(prolog("ISO-8859-1", "caf\xe9"), { kind: "xml" })),
    ["windows-1252", false],
  );
  assert.deepEqual(((r: any) => [r.encoding, r.assumed])(decodeText(prolog("UTF-8", "caf\xc3\xa9"), { kind: "xml" })), [
    "utf-8",
    false,
  ]);
  // another kind does not read the prolog
  assert.equal(decodeText(prolog("ISO-8859-1", "caf\xe9"), { kind: "text" }).assumed, true);
  const html = (head: any) => latin1(`<html><head>${head}</head><body>caf\xe9</body></html>`);
  assert.equal(decodeText(html("<meta charset=windows-1252>"), { kind: "html" }).text.includes("café"), true);
  assert.equal(
    decodeText(html('<meta http-equiv="Content-Type" content="text/html; charset=iso-8859-1">'), {
      kind: "html",
    }).text.includes("café"),
    true,
  );
  // the header wins over the meta (H5)
  const conflict = decodeText(html('<meta charset="utf-8">'), { kind: "html", declared: "windows-1252" });
  assert.equal(conflict.text.includes("café"), true);
  assert.deepEqual([conflict.encoding, conflict.assumed], ["windows-1252", false]);
  // a byte-order mark wins over a header
  const marked = decodeText(new Uint8Array([0xef, 0xbb, 0xbf, ...enc("café")]), { declared: "windows-1252" });
  assert.deepEqual([marked.text, marked.encoding], ["café", "utf-8"]);
  // UTF-16 named by a text that is plainly 8-bit is not UTF-16
  assert.equal(decodeText(prolog("UTF-16", "abc"), { kind: "xml" }).text.endsWith("abc</a>"), true);
  // a prolog in UTF-16 without a mark is found by its layout and is not assumed
  const u16xml = u16le('<?xml version="1.0" encoding="UTF-16"?><a>é</a>', false);
  const r = decodeText(u16xml, { kind: "xml" });
  assert.deepEqual([r.text.endsWith("<a>é</a>"), r.encoding, r.assumed], [true, "utf-16le", false]);
});

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
test("windows whose own encoding disagrees with the file's are listed", () => {
  const WINDOW = 65536;
  const line = (n: any) => `line ${n} café\n`;
  // a Latin-1 file with a stretch of UTF-8 in the middle window
  const parts: any[] = [];
  for (let i = 0; parts.join("").length < 3 * WINDOW; i++) parts.push(line(i));
  const latin = latin1(parts.join("").replaceAll("café", "caf\xe9"));
  const mixed = latin.slice();
  const utf8Window = enc("ÄÖÜ ".repeat(Math.floor(WINDOW / 7)) + "x".repeat(WINDOW % 7));
  assert.equal(utf8Window.length, WINDOW);
  mixed.set(utf8Window, WINDOW);
  const r = decodeText(mixed, { name: "m.txt" });
  assert.equal(r.encoding, "windows-1252");
  assert.deepEqual(r.disagree, [WINDOW]);
  assert.deepEqual(decodeText(latin, { name: "m.txt" }).disagree, []);
  // a UTF-8 file with a Latin-1 stretch is not valid UTF-8 as a whole: it is read as the legacy charset it is
  // declared UTF-8, the stretch is a disagreeing window
  const utf8 = enc(parts.join(""));
  const withLatin = utf8.slice();
  withLatin.set(latin1("caf\xe9 ".repeat(1000)), 2 * WINDOW + 50);
  const d = decodeText(withLatin, { declared: "utf-8" });
  assert.equal(d.encoding, "utf-8");
  assert.deepEqual(d.disagree, [2 * WINDOW]);
  assert.ok(d.replaced > 0);
  // a text of one piece, and UTF-16, have nothing to disagree
  assert.deepEqual(decodeText(utf8.subarray(0, 1000), {}).disagree, []);
  assert.deepEqual(decodeText(u16le(parts.join("")), {}).disagree, []);
});

test("decoding never throws and gives the same answer for the same bytes", () => {
  const bytes = enc(CAFE);
  const first = decodeText(bytes, { declared: "utf-8", name: "n", kind: "xml" });
  assert.deepEqual(decodeText(bytes.slice(), { declared: "utf-8", name: "n", kind: "xml" }), first);
  const ODD = [undefined, null, 0, -1, "", "PK", {}, [], Symbol("s"), () => 0, true, NaN];
  for (const x of ODD) {
    assert.doesNotThrow(() => decodeText(x, x));
    assert.doesNotThrow(() => decodeText(bytes, x));
    const r = decodeText(x, x);
    assert.equal(typeof r.ok, "boolean");
  }
  assert.equal(decodeText(bytes.buffer, undefined).text, CAFE);
  assert.equal(decodeText(Array.from(bytes), null).text, CAFE);
  assert.equal(decodeText(bytes, { declared: "" }).assumed, true);
});

test("every part read as structure is decoded by its own encoding", async () => {
  const types = contentTypes({ "/word/document.xml": TYPES.docx });
  const z = buildZip([
    { name: "[Content_Types].xml", data: u16le(types) },
    { name: "word/document.xml", data: "<d/>" },
    {
      name: "_rels/.rels",
      data: u16be(
        '<Relationships><Relationship Id="a" Target="https://x.example/" TargetMode="External"/></Relationships>',
      ),
    },
    { name: "docProps/core.xml", data: u16le(CREDIT) },
  ]);
  const c = readContainer(z);
  assert.equal((await discriminate(z)).format, "docx");
  assert.equal((await walkRels(z, c)).outbound.length, 1);
  assert.equal((await readCoreProperties(z, c)).creator, "Zoë");
  // the same parts in Latin-1 under their prolog
  const legacy = buildZip([
    {
      name: "docProps/core.xml",
      data: latin1(
        '<?xml version="1.0" encoding="ISO-8859-1"?><cp:coreProperties xmlns:cp="x" xmlns:dc="y"><dc:creator>Zo\xeb</dc:creator></cp:coreProperties>',
      ),
    },
    { name: "_rels/.rels", data: latin1('<?xml version="1.0" encoding="Shift_JIS"?><Relationships/>') },
  ]);
  const lc = readContainer(legacy);
  assert.equal((await readCoreProperties(legacy, lc)).creator, "Zoë");
  // a declaration it cannot decode is the part's own unparseable refusal
  assert.deepEqual((await walkRels(legacy, lc)).undetermined, [{ part: "_rels/.rels", code: "rels-unparseable" }]);
  // an ODF mimetype in UTF-16 is the media type it spells
  const odt = buildZip([
    { name: "mimetype", data: u16le(TYPES.odt, false), method: 0 },
    { name: "META-INF/manifest.xml", data: "<m/>" },
    { name: "content.xml", data: "<c/>" },
  ]);
  assert.equal((await discriminate(odt)).format, "odt");
});

const BAD_REFERENCES = [
  "&#x110000;",
  "&#99999999999;",
  "&#xD800;",
  "&#xDFFF;",
  "&#0;",
  "&#x0;",
  "&#12ab;",
  "&#;",
  "&#x;",
  "&#xZZ;",
  "&#65",
];

test("a character reference naming no character makes the part unparseable, final, and never makes a service throw", async () => {
  for (const bad of BAD_REFERENCES) {
    const core = `<cp:coreProperties xmlns:cp="x" xmlns:dc="y"><dc:creator>a${bad}b</dc:creator></cp:coreProperties>`;
    const rels = `<Relationships><Relationship Id="r" Target="https://x.example/p${bad}q" TargetMode="External"/></Relationships>`;
    const types = `<Types><Override PartName="/word/document.xml" ContentType="a${bad}b"/></Types>`;
    for (let call = 0; call < 2; call++) {
      assert.deepEqual(parseCoreProperties(core), { ok: false, code: "core-properties-unparseable", final: true }, bad);
      assert.deepEqual(parseRels(rels), { ok: false, code: "rels-unparseable", final: true }, bad);
      assert.deepEqual(
        await parseContentTypes(types),
        { ok: false, code: "content-types-unparseable", final: true },
        bad,
      );
    }
    const z = buildZip([
      { name: "[Content_Types].xml", data: types },
      { name: "_rels/.rels", data: rels },
      { name: "docProps/core.xml", data: core },
      { name: "word/document.xml", data: "<d/>" },
    ]);
    const c = readContainer(z);
    assert.deepEqual(
      await readCoreProperties(z, c),
      { ok: false, code: "core-properties-unparseable", final: true },
      bad,
    );
    assert.deepEqual(
      (await walkRels(z, c)).undetermined,
      [{ part: "_rels/.rels", code: "rels-unparseable", final: true }],
      bad,
    );
    assert.deepEqual(
      withoutSignals(await discriminate(z)),
      { ok: true, format: "undetermined", code: "content-types-unparseable", final: true },
      bad,
    );
  }
});

test("a lone surrogate is refused, and a reference to a character is decoded", async () => {
  for (const lone of ["\uD800", "\uDC00", "x\uD83Dy", "\uDE00\uD83D"]) {
    const xml = `<Relationships><Relationship Id="r" Target="https://x.example/${lone}" TargetMode="External"/></Relationships>`;
    assert.deepEqual(parseRels(xml), { ok: false, code: "rels-unparseable", final: true }, JSON.stringify(lone));
    // what subresources does with a target: it must not be able to throw
    assert.doesNotThrow(() => parseRels(xml));
  }
  // the references that name scalar values, in the forms XML allows (a lower-case x only), and a well-formed pair
  assert.deepEqual(
    parseCoreProperties(`<cp:coreProperties xmlns:cp="x"><dc:creator>&#X43;</dc:creator></cp:coreProperties>`),
    { ok: false, code: "core-properties-unparseable", final: true },
  );
  const ok = parseCoreProperties(
    `<cp:coreProperties xmlns:cp="x" xmlns:dc="y"><dc:creator>&#65;&#x42;&#x43;&#x1F600;&#x10FFFF;&#1;&amp;😀</dc:creator></cp:coreProperties>`,
  );
  assert.equal(ok.ok, true);
  assert.equal(ok.creator, "ABC😀\u{10FFFF}\u0001&😀");
  const rels = parseRels(
    `<Relationships><Relationship Id="r" Target="a&#x20;b" TargetMode="External"/></Relationships>`,
  );
  assert.equal(rels.relationships[0].target, "a b");
  // the old refusals are unchanged and are not final
  assert.deepEqual(parseRels("<nothing/>"), { ok: false, code: "rels-unparseable" });
  assert.deepEqual(parseCoreProperties("<nothing/>"), { ok: false, code: "core-properties-unparseable" });
  assert.deepEqual(await parseContentTypes("<nothing/>"), { ok: false, code: "content-types-unparseable" });
});

test("a part of unterminated tags is read in one pass", () => {
  const unterminated = `<Relationships>${'<Relationship Id="a" Target="'.repeat(40000)}`;
  const t0 = performance.now();
  const r = parseRels(unterminated);
  assert.equal(r.ok, true);
  assert.ok(performance.now() - t0 < 2000);
  const many = parseRels(`<Relationships>${'<Relationship Id="a" Target="b" '.repeat(20000)}`);
  assert.equal(many.ok, true);
});

/* The parts a source that fetches a file in parts of PART bytes would fetch: a read that falls in a part other than
 * the last one read costs a fetch. */
function fetches(reads: any, PART: any) {
  let last = -1,
    count = 0;
  for (const [offset, length] of reads) {
    for (let part = Math.floor(offset / PART); part <= Math.floor((offset + Math.max(length, 1) - 1) / PART); part++) {
      if (part !== last) {
        count++;
        last = part;
      }
    }
  }
  return count;
}

function entriesOf(count: any, size: any) {
  const r = prng(38);
  return Array.from({ length: count }, (_: any, i: any) => ({
    name: `member-${i}.bin`,
    data: Uint8Array.from({ length: size }, () => Math.floor(r() * 256)),
    method: 0,
  }));
}
const shuffled = (n: any, seed: any) => {
  const r = prng(seed);
  const order = Array.from({ length: n }, (_: any, i: any) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
};

test("a shuffled directory is listed with at most twice the reads of one in file order, and the same rows", async () => {
  const members: any[] = entriesOf(2000, 2048);
  const physical = buildZip(members);
  const order = shuffled(members.length, 38);
  const shuffledZip = buildZip(members, { cdOrder: order });
  const PART = 64 * 1024;
  const a = ranged(physical);
  const b = ranged(shuffledZip);
  const listA = await listArchive(a.source);
  const listB = await listArchive(b.source);
  assert.equal(listA.ok, true);
  assert.equal(listB.ok, true);
  assert.equal(
    fetches(b.reads, PART) <= 2 * fetches(a.reads, PART),
    true,
    `${fetches(b.reads, PART)} against ${fetches(a.reads, PART)}`,
  );
  // the local headers are read in the order they lie in the file
  const headerReads = b.reads.slice(3).map(([offset]) => offset); // after the end record, its locator and the directory
  assert.deepEqual(
    headerReads,
    headerReads.toSorted((x: any, y: any) => x - y),
  );
  // the listing's answer is unchanged: the rows are the directory's, in its order, equal to the whole-bytes answer
  assert.deepEqual(listB, await listArchive(shuffledZip));
  assert.deepEqual(
    listB.entries.map((r: any) => r.index),
    listB.entries.map((_: any, i: any) => i),
  );
  assert.deepEqual(
    listB.entries.map((r: any) => r.name),
    order.map((i: any) => members[i].name),
  );
  const byName = (list: any) => Object.fromEntries(list.entries.map(({ index, ...row }: any) => [row.name, row]));
  assert.deepEqual(byName(listB), byName(listA));
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("entries up to the limit are listed in any order, and one more refuses the archive whole", async () => {
  const members = entriesOf(archiveEntriesMax, 1024);
  const z = buildZip(members, { cdOrder: shuffled(members.length, 10000) });
  const { reads, source } = ranged(z);
  const listing = await listArchive(source);
  assert.equal(listing.ok, true);
  assert.equal(listing.count, archiveEntriesMax);
  assert.ok(listing.entries.every((r: any) => r.verdict === "ok"));
  assert.ok(fetches(reads, 1024 * 1024) <= 2 * (Math.ceil(z.length / (1024 * 1024)) + 2));
  const over = buildZip(entriesOf(archiveEntriesMax + 1, 1));
  assert.deepEqual(await listArchive(over), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.members",
    limit: archiveEntriesMax,
    final: true,
    entries: null,
  });
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("the listing refuses a directory or a name over its limit before reading the directory", async () => {
  const z = buildZip([{ name: "a", data: "a" }]);
  const { reads, source } = ranged(buildZip([{ name: "a", data: "a" }], { eocd: { cdSize: archiveDirectoryMax + 1 } }));
  assert.deepEqual(await listArchive(source), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.directory",
    limit: archiveDirectoryMax,
    final: true,
    entries: null,
  });
  assert.ok(reads.every(([, length]) => length < archiveDirectoryMax));
  assert.deepEqual(await listArchive(buildZip([{ name: "n".repeat(archiveNameMax + 1), data: "x" }])), {
    ok: false,
    code: "over-limit",
    key: "limit.archive.name",
    limit: archiveNameMax,
    final: true,
    entries: null,
  });
  assert.equal((await listArchive(buildZip([{ name: "n".repeat(archiveNameMax), data: "x" }]))).ok, true);
  assert.equal((await listArchive(z)).ok, true);
});

async function piecesOf(bytes: any, name: any) {
  const c = readContainer(bytes);
  const got: any[] = [];
  const r = await readPartPieces(bytes, c, name, cutAfterTag, (p: any) => got.push(p));
  return { r, text: got.join("") };
}

test("a member read in pieces is decoded by its own encoding", async () => {
  const body = '<a x="é€">' + "word ".repeat(300000) + "</a>";
  for (const [label, data] of [
    ["LE BOM", u16le(body)],
    ["BE BOM", u16be(body)],
    ["LE no BOM", u16le(body, false)],
    ["BE no BOM", u16be(body, false)],
    ["UTF-8 BOM", new Uint8Array([0xef, 0xbb, 0xbf, ...enc(body)])],
  ] as any[][]) {
    for (const method of [0, 8]) {
      const z = buildZip([{ name: "p.xml", data, method }]);
      const { r, text } = await piecesOf(z, "p.xml");
      assert.equal(r.ok, true, `${label} ${method}`);
      assert.equal(text, body, `${label} ${method}`);
    }
  }
  const legacyBody = "<a>" + "caf\xe9 ".repeat(100000) + "</a>";
  const legacy = buildZip([
    { name: "p.xml", data: latin1(`<?xml version="1.0" encoding="ISO-8859-1"?>${legacyBody}`) },
  ]);
  assert.equal((await piecesOf(legacy, "p.xml")).text.endsWith(legacyBody.replaceAll("\xe9", "é")), true);
  const sjis = buildZip([{ name: "p.xml", data: latin1('<?xml version="1.0" encoding="Shift_JIS"?><a>x</a>') }]);
  assert.deepEqual((await piecesOf(sjis, "p.xml")).r, { ok: false, code: "encoding-unsupported", name: "p.xml" });
  // a member shorter than the bytes read to find the encoding
  const tiny = buildZip([{ name: "p.xml", data: u16le("<a/>") }]);
  assert.equal((await piecesOf(tiny, "p.xml")).text, "<a/>");
  const empty = buildZip([{ name: "p.xml", data: "" }]);
  assert.deepEqual(await piecesOf(empty, "p.xml"), { r: { ok: true, size: 0 }, text: "" });
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("a container small on disk but large declared is large, and a directory that lies counts as large", () => {
  const declared = (name: any, n: any) => ({
    name,
    data: "x",
    local: { uncompressedSize: n },
    central: { uncompressedSize: n },
  });
  const kinds = {
    xlsx: [declared("xl/worksheets/sheet1.xml", 20 * MIB + 1)],
    docx: [declared("word/document.xml", 20 * MIB + 1)],
    pptx: [declared("ppt/slides/slide1.xml", 20 * MIB + 1)],
    odt: [declared("content.xml", 20 * MIB + 1)],
    zip: [declared("data/big.txt", 20 * MIB + 1)],
  };
  for (const [kind, members] of Object.entries(kinds)) {
    const z = makeZip(members);
    assert.ok(z.length < 3 * MIB, kind);
    const c = readContainer(z);
    const { total } = declaredTextBytes(c, (n: any) => /\.(xml|txt)$/.test(n));
    assert.equal(total, 20 * MIB + 1, kind);
    assert.equal(sizeGuard(total).ok, false, kind);
  }
  // a directory whose sizes are not numbers is never shown to be small
  const lying = {
    entries: [
      { name: "content.xml", uncompressedSize: NaN },
      { name: "a.xml", uncompressedSize: undefined },
    ],
    byName: new Map(),
  };
  assert.equal(sizeGuard(declaredTextBytes(lying, () => true).total).ok, false);
  assert.equal(M.textPlan(declaredTextBytes(lying, () => true).total).read, "none");
});
