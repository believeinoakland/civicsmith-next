// A file for a lawyer as it goes out: its fingerprint is of exactly what was sent, and is kept before the last of it goes.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { test } from "node:test";
import { givenWhole } from "../src/lawyers-file.ts";

const PIECES = ["head", "about", "copies", "last page", "foot"];
/** Gives the pieces as a file, and answers what arrived, what of that before the fingerprint was kept, and how it ended. */
async function given(keeps: boolean, failsAfter = PIECES.length) {
  async function* pieces() {
    for (const [at, piece] of PIECES.entries()) {
      if (at === failsAfter) throw new Error("what stood in a locked copy");
      yield new TextEncoder().encode(piece);
    }
  }
  const arrived: string[] = [];
  const kept: { readonly fingerprint: string; readonly before: number }[] = [];
  const file = givenWhole(pieces(), (fingerprint) => {
    kept.push({ fingerprint, before: arrived.length });
    return keeps;
  });
  let ended = "whole";
  try {
    for await (const piece of file) arrived.push(new TextDecoder().decode(piece));
  } catch (error) {
    ended = String(error);
  }
  return { arrived, kept, ended };
}
const BROKE_OFF = "Error: app/plane: a lawyer's file broke off";

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
test("the last page goes only once the fingerprint of every byte is kept, and a file that can't keep one breaks off before it", async () => {
  const fingerprint = createHash("sha256").update(PIECES.join("")).digest("hex");
  assert.deepEqual(await given(true), { arrived: PIECES, kept: [{ fingerprint, before: 3 }], ended: "whole" });
  const unkept = await given(false);
  assert.deepEqual([unkept.arrived, unkept.ended], [PIECES.slice(0, 3), BROKE_OFF]);
});

// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
test("a file that fails on its way keeps no fingerprint, and says nothing of why", async () => {
  assert.deepEqual(await given(true, 4), { arrived: PIECES.slice(0, 2), kept: [], ended: BROKE_OFF });
});
