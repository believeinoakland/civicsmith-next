// Mending a file in place.

import assert from "node:assert/strict";
import { test } from "node:test";
import { repaired, TAIL_ROOM } from "../src/repair.ts";

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("a cut file is mended in the bytes it was loaded in, with no second copy of it", async () => {
  const cut = new TextEncoder().encode(
    "%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n" +
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0",
  );
  const bytes = new Uint8Array(cut.length + TAIL_ROOM);
  bytes.set(cut);
  assert.equal(await repaired(bytes, cut.length), bytes);
  const tail = new TextDecoder().decode(bytes.subarray(cut.length));
  assert.match(tail, /trailer\n<< \/Root 1 0 R >>\n%%EOF\n$/);
});
