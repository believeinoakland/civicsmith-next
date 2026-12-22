// What an XLS written to exhaust its reader makes it hold, and how long it takes: each file is small enough to be read,
// and says of itself, again and again, what a reader could keep.
import assert from "node:assert/strict";
import { test } from "node:test";
import { cat } from "./support/files.ts";
import { analysedWithin, readWithin } from "./support/small-heap.ts";
import * as X from "./support/xls.ts";

const { u16, u32, rec } = X;

const HEAP = 48;
/** A Worker's: what a workbook may hold at once, which is counted up to `limit.office.decoded_chars`, takes most of it. */
const WHOLE = 128;
const SIZE = 16 << 20;
/** Records again and again, up to the size of these files. */
const full = (records: Uint8Array): Uint8Array => X.repeated(records, Math.floor(SIZE / records.length));

/** What a document, its envelope and its cells come to in a small heap, each null or the code it is refused by; a
 * reading that holds too much ends its thread, and the test with it. */
async function came(bytes: Uint8Array, heap = HEAP): Promise<readonly (string | null)[]> {
  const [units, envelope, cells] = await Promise.all([
    readWithin(heap, { bytes, format: "xls" }),
    analysedWithin(heap, { bytes, envelope: true }),
    analysedWithin(heap, { bytes, sheet: "S" }),
  ]);
  return ["units" in units ? null : units.code, envelope?.code ?? null, cells?.code ?? null];
}

const sheet = (...records: readonly Uint8Array[]): Uint8Array => X.xls({ sheets: [{ name: "S", records }] });
const book = (...after: readonly Uint8Array[]): Uint8Array => X.xls({ sheets: [{ name: "S" }], after });
const damaged = "part-malformed";

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("what a sheet states again and again is held once, and what adds nothing is not held", async () => {
  const numbers = cat(...Array.from({ length: 200 }, () => cat(u16(0), u32(6))));
  // An array's formula of some 1,000 bytes that stands for 60,000 characters, and that no cell asks for.
  const long = "n".repeat(250);
  const name = rec(0x0018, u16(0), [0, long.length], u16(3, 0, 0), u32(0), X.chars(long), [0x1e], u16(1));
  const tokens = cat(X.repeated(Uint8Array.of(0x43, 1, 0, 0, 0), 240), X.repeated(Uint8Array.of(8), 239));
  const array = rec(0x0221, u16(0, 1), [3, 3], u16(0), u32(0), u16(tokens.length), tokens);
  const cases: readonly (readonly [string, Uint8Array, readonly (string | null)[]])[] = [
    [
      "cells",
      sheet(X.num(0, 0, 1), full(rec(0x00bd, u16(1, 0), numbers, u16(199)))),
      // The document gives the last of each and says so; a reading for analysis refuses.
      [null, damaged, damaged],
    ],
    ["hidden columns", sheet(full(rec(0x007d, u16(1, 2, 0, 0, 1, 0)))), [null, null, null]],
    ["empty charts", sheet(full(cat(X.bof(0x20), rec(0x1033), X.EOF))), [null, null, null]],
    ["styles", book(full(rec(0x00e0))), [null, null, null]],
    ["arrays", X.xls({ sheets: [{ name: "S", records: [full(array)] }], after: [name] }), [null, null, null]],
  ];
  for (const [what, bytes, expected] of cases) assert.deepEqual(await came(bytes), expected, what);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("links beyond what may be held refuse the workbook by the limit they are over", async () => {
  const over = ["over-limit", "over-limit", "over-limit"];
  const to = rec(0x01ae, u16(1), X.long("a"), X.long("b"));
  for (const [what, records] of [
    ["sheets", rec(0x0017, u16(1000), new Uint8Array(6000))],
    ["files", to],
  ] as const)
    assert.deepEqual(await came(book(to, full(records)), WHOLE), over, what);
});
