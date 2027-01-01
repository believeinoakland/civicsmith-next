// A sentence of a page together with the one behind it, for whoever shows one that the next may take back.

import assert from "node:assert/strict";
import { test } from "node:test";
import { withNext } from "../contract.ts";

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a sentence comes with the next one in the page's own words, and alone where it is the last or isn't there", () => {
  const page = "The board met. The city paid the vendor.\nIt was reversed.";
  assert.deepEqual(
    ["The city paid the vendor.", "It was reversed.", "The city paid."].map((one) => withNext(page, one)),
    ["The city paid the vendor.\nIt was reversed.", null, null],
  );
});
