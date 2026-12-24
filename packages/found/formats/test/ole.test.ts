// The compound file both legacy readers stand on: every stream by range, and every damage refused by name.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readBounds } from "@civicsmith/found-runtime-limits";
import { type Ole, openOle, pathOf } from "../src/ole/index.ts";
import { codePageDecoder } from "../src/ole/text.ts";
import { losable, noise, served } from "./support/files.ts";
import { ole, patched } from "./support/ole.ts";

const opened = async (source: Parameters<typeof openOle>[0]): Promise<Ole> => {
  const file = await openOle(source);
  assert.ok(file.ok, file.ok ? "" : JSON.stringify(file));
  return file;
};
const read = async (file: Ole, path: string, from = 0, length = 1e9) => {
  const stream = file.find(path);
  assert.ok(stream, path);
  return file.read(stream, from, length);
};
const malformed = (part: string) => ({ ok: false, code: "part-malformed", part, detail: null });
const truncated = (part: string) => ({ ok: false, code: "part-unreadable", part, detail: "member-truncated" });

const BIG = noise(20_000);
const SMALL = noise(700, 3);
const TREE = {
  Big: BIG,
  Small: SMALL,
  Empty: new Uint8Array(0),
  Store: { "\u0001Note": noise(65, 9), Deep: { Last: noise(5000, 5) } },
};

// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
test("every stream of a compound file is read by range, whatever its sectors' size and order", async () => {
  for (const unit of [512, 4096] as const)
    for (const apart of [false, true]) {
      const { bytes } = ole(TREE, { unit, apart });
      for (const source of [bytes, served(bytes)]) {
        const file = await opened(source);
        assert.equal(file.partial, false);
        assert.deepEqual(await read(file, "Big"), BIG);
        assert.deepEqual(await read(file, "small"), SMALL);
        assert.deepEqual(await read(file, "Empty"), new Uint8Array(0));
        assert.deepEqual(await read(file, "Store/Deep/Last"), noise(5000, 5));
        for (const [from, length] of [
          [511, 2],
          [0, 1],
          [19_990, 50],
          [4095, 9000],
        ] as const)
          assert.deepEqual(await read(file, "Big", from, length), BIG.subarray(from, from + length));
        assert.deepEqual(await read(file, "Small", 60, 200), SMALL.subarray(60, 260));
        assert.deepEqual(await read(file, "Small", 700, 5), new Uint8Array(0));
        assert.equal(file.find("Store/None"), null);
        const note = file.find("STORE/\u0001note");
        assert.ok(note);
        assert.equal(pathOf(note), "Store/\u0001Note");
      }
    }
});

test("a large file is opened without being read whole, its table listed past its header", async () => {
  const { bytes } = ole({ Huge: new Uint8Array(9_000_000), Small: SMALL });
  const source = served(bytes);
  const file = await opened(source);
  assert.deepEqual(await read(file, "Small"), SMALL);
  assert.ok(source.asked.reduce((n, [, length]) => n + length, 0) < 1_000_000);
  assert.deepEqual(await read(file, "Huge", 8_999_990), new Uint8Array(10));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a damaged container is refused by the part that is damaged", async () => {
  const file = ole(TREE);
  const { bytes } = file;
  const long = ole({ Big: noise(80_000) }).bytes;
  const directory = file.entryAt("Root Entry");
  const sector = (at: number): number => at / 512 - 1;
  const cases: [string, Uint8Array, unknown][] = [
    ["no such file", noise(4000), { ok: false, code: "not-ole" }],
    ["a few bytes", bytes.subarray(0, 5), { ok: false, code: "not-ole" }],
    ["a header cut", bytes.subarray(0, 300), truncated("header")],
    ["a header alone", bytes.subarray(0, 512), truncated("directory")],
    ["an odd sector", patched(bytes, [0x1e, 0x0006_000a]), malformed("header")],
    ["a table past the end", bytes.subarray(0, 1024), truncated("allocation table")],
    [
      "a table listed twice",
      patched(long, [0x50, new DataView(long.buffer).getUint32(0x4c, true)]),
      malformed("allocation table"),
    ],
    ["a directory past the end", patched(bytes, [0x30, 60_000]), truncated("directory")],
    ["no directory", patched(bytes, [0x30, 0xfffffffe]), malformed("directory")],
    [
      "a directory that loops",
      patched(bytes, [file.fatAt(sector(directory)), sector(directory)]),
      malformed("directory"),
    ],
    ["a directory with no root", patched(bytes, [directory + 0x40, 0]), malformed("directory")],
  ];
  for (const [what, damaged, refusal] of cases) assert.deepEqual(await openOle(damaged), refusal, what);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a damaged stream is refused alone, and one whose sectors another takes with it", async () => {
  const file = ole({ A: noise(6000), B: noise(6000, 2), Small: SMALL, Other: noise(100) });
  const { bytes, fatAt, startOf, entryAt } = file;
  const [a, b] = [startOf("A"), startOf("B")];
  const cases: [string, Uint8Array, Record<string, unknown>][] = [
    ["a loop", patched(bytes, [fatAt(a + 1), a]), { A: malformed("A") }],
    ["an early end", patched(bytes, [fatAt(a + 1), 0xfffffffe]), { A: malformed("A") }],
    ["a sector past the end", patched(bytes, [fatAt(a + 1), 90_000]), { A: truncated("A") }],
    ["a size past the end", patched(bytes, [entryAt("A") + 0x78, 1e9]), { A: truncated("A") }],
    ["a sector of another's", patched(bytes, [fatAt(a + 1), b + 3]), { A: malformed("A"), B: malformed("B") }],
    ["a small one past its table", patched(bytes, [entryAt("Small") + 0x74, 5000]), { Small: truncated("Small") }],
    [
      "the small ones' own table",
      patched(bytes, [0x3c, 0xfffffffe]),
      { Small: malformed("Small"), Other: malformed("Other") },
    ],
  ];
  for (const [what, damaged, refused] of cases) {
    const read = await opened(damaged);
    for (const stream of read.root.children) {
      const answer = await read.read(stream, 0, 10);
      const wanted = refused[stream.name];
      if (wanted === undefined) assert.ok(answer instanceof Uint8Array, `${what}: ${stream.name}`);
      else assert.deepEqual(answer, wanted, `${what}: ${stream.name}`);
    }
  }
});

test("a stream cut by the end of the file is refused, and one whose last sector is only not filled is read", async () => {
  const data = noise(4100);
  const { bytes, startOf, fatAt } = ole({ A: data });
  // The four bytes of its last sector are moved to the end of the file.
  const moved = new Uint8Array(bytes.length + 4);
  moved.set(bytes);
  moved.set(data.subarray(4096), bytes.length);
  const sector = bytes.length / 512 - 1;
  const file = patched(moved, [fatAt(startOf("A") + 7), sector], [fatAt(sector), 0xfffffffe]);
  assert.deepEqual(await read(await opened(file), "A"), data);
  assert.deepEqual(await read(await opened(file.subarray(0, -1)), "A", 0, 10), truncated("A"));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a directory whose links are broken says that entries may be missing", async () => {
  const file = ole(TREE);
  const broken = await opened(patched(file.bytes, [file.entryAt("Small") + 0x48, 900]));
  assert.equal(broken.partial, true);
  assert.deepEqual(await read(broken, "Big"), BIG);
  const looped = await opened(patched(file.bytes, [file.entryAt("Small") + 0x48, 1]));
  assert.equal(looped.partial, true);
});

// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
test("a directory of more entries than an office file may hold is refused with the limit", async () => {
  const { standard, key } = readBounds.office.entries;
  const file = ole({ A: new Uint8Array(0) });
  const sectors = Math.ceil((standard + 1) / 4) + 1;
  const tables = Math.ceil((sectors * 2) / 128);
  assert.ok(tables > 109);
  // The directory is the largest stream of a file like any other, so one is taken for it.
  const big = ole({ A: new Uint8Array(sectors * 512) });
  const bytes = patched(big.bytes, [0x30, big.startOf("A")]);
  bytes.set(
    file.bytes.subarray(file.entryAt("Root Entry"), file.entryAt("Root Entry") + 128),
    (big.startOf("A") + 1) * 512,
  );
  assert.deepEqual(await openOle(bytes), { ok: false, code: "over-limit", key, limit: standard, size: null });
});

test("a source that does not give its bytes is unreadable, whenever it fails", async () => {
  const { bytes } = ole(TREE);
  const lost = { ok: false, code: "source-unreadable", detail: null };
  const source = losable(bytes);
  const file = await opened(source);
  source.lost = true;
  // What stood in a window already read may still be given; a file longer than one is asked for again.
  assert.deepEqual(await openOle(source), lost);
  const long = losable(ole({ Huge: noise(3_000_000) }).bytes);
  const open = await opened(long);
  long.lost = true;
  assert.deepEqual(await read(open, "Huge"), lost);
  assert.ok(file.ok);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("the code pages of DOS are read by their tables, and a byte that is no character in one is said to be none", () => {
  const read = (page: number, ...bytes: number[]): string => codePageDecoder(page).decode(Uint8Array.from(bytes));
  assert.equal(read(437, 0x43, 0x82, 0xc4, 0xff), "Cé─\u00a0");
  assert.equal(read(850, 0x9d, 0xd5) + read(858, 0x9d, 0xd5), "ØıØ€");
  assert.equal(read(852, 0x88, 0xf3), "łˇ");
  assert.equal(read(855, 0xa0, 0xe0), "аЯ");
  assert.equal(read(862, 0x80, 0x9a), "את");
  assert.equal(read(857, 0x98, 0xd5, 0x61), "İ\ufffda");
  // The platform's own.
  assert.equal(read(866, 0x80), "А");
  assert.throws(() => codePageDecoder(857, true).decode(Uint8Array.of(0xd5)));
  assert.equal(codePageDecoder(857, true).decode(Uint8Array.of(0x98)), "İ");
});
