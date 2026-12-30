// The one sentence that stands wherever no reason or other free words are there. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { called, explained, keysIn, setAside, written } from "../contract.ts";

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a reason nobody gave and one that isn't shown read the same, and one that is there as it was written", () => {
  for (const none of [null, "", " \n"])
    assert.deepEqual([explained(none), explained(none, "quoted")], [explained(null), explained(null)]);
  assert.deepEqual(keysIn(explained(null)), ["screen.shell.no-explanation"]);
  assert.deepEqual(explained("It counts repairs."), written("It counts repairs."));
  assert.deepEqual(explained("It counts repairs.", "quoted"), written("“It counts repairs.”"));
  const aside = (reason: string | null) =>
    setAside("x", [{ key: "1", words: called("One"), by: { who: called("ana"), at: "2026-03-03" }, reason }]);
  assert.deepEqual(aside(""), aside(null));
});
