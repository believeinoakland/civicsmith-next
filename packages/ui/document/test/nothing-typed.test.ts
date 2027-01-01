// Looking for something with nothing typed: the page says what to type, and asks nothing. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import { type Finds, finder } from "../src/picking.ts";

// canon:a91wgz — Document
test("a press with nothing typed says what to type, and asks for no theme and no document", () => {
  const drawn = (finds: Finds): readonly string[] =>
    keysIn(
      finder(
        { memory: { finds }, remember: () => {} },
        { name: "theme", label: "screen.document.find", found: { is: "waiting" }, offers: () => [] },
      ),
    );
  const needed = "screen.find.look-words-needed";
  const looked = (words: string): Finds => ({ for: "theme", words, chosen: null });
  assert.deepEqual(
    [null, looked(""), looked("pier")].map((finds) => drawn(finds).includes(needed)),
    [false, true, false],
  );
  const address = { subject: "INFO-1", within: null, secret: null };
  const asked = (finds: Finds) => document.asks(address, { ...document.memory, finds }, null, null, () => 0);
  assert.ok("themes" in asked(looked("pier")));
  for (const name of ["theme", "contradicts", "who"]) {
    const asks = asked({ for: name, words: "", chosen: null });
    assert.ok(!("themes" in asks) && !("found" in asks) && !("subjects" in asks), name);
  }
});
