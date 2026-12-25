// The values authority checks where they enter, in plain Node: texts.
import assert from "node:assert/strict";
import { test } from "node:test";
import { remarkOf, stakeOf } from "../src/values.ts";

test("a text a member writes is counted in characters, shows something, and is whole in Unicode", () => {
  const tree = "\u{1f333}";
  assert.equal(remarkOf(` ${tree.repeat(2000)}\n`), tree.repeat(2000));
  assert.equal(stakeOf(tree.repeat(1000)), tree.repeat(1000));
  assert.equal(stakeOf(tree.repeat(1001)), null);
  for (const refused of ["", " \n", "\u200b", "half \ud83c", tree.repeat(2001), 7, null])
    assert.equal(remarkOf(refused), null, JSON.stringify(refused));
});
