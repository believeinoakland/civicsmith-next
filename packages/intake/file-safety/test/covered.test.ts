// Whether the bytes of a compound file (.doc, .xls) are all its own: made here, since no other case makes one.
import assert from "node:assert/strict";
import { test } from "node:test";
import { unaccountedIn } from "../src/covered.ts";

const SECTOR = 512;
/** A compound file's header, its table and so many sectors, of which the table says that `used` are in use; and what
 *  follows. */
function compound(used: number, sectors: number, after: Uint8Array = new Uint8Array()) {
  const bytes = new Uint8Array((2 + sectors) * SECTOR + after.length);
  const view = new DataView(bytes.buffer);
  bytes.set([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  view.setUint16(30, 9, true);
  view.setUint32(44, 1, true);
  view.setUint32(76, 0, true);
  for (let i = 0; i < SECTOR / 4; i += 1) view.setUint32(SECTOR + i * 4, i <= used ? 0xfffffffe : 0xffffffff, true);
  bytes.set(after, bytes.length - after.length);
  return { size: bytes.length, read: async (at: number, length: number) => bytes.subarray(at, at + length) };
}
const program = new Uint8Array(600).fill(0x4d);

// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
test("bytes after the last sector that a compound file uses are no part of it, but for zeros", async () => {
  assert.equal(await unaccountedIn(compound(3, 3)), null);
  assert.equal(await unaccountedIn(compound(1, 3)), null);
  assert.equal(await unaccountedIn(compound(3, 3, program)), "joined-bytes");
  assert.equal(await unaccountedIn(compound(1, 3, program)), "joined-bytes");
});
