// What a copy's things are called, and by what a Worker is known to be a copy's.
import assert from "node:assert/strict";
import { test } from "node:test";
import { SHORT_NAME_MOST, shortNameFault } from "../contract.ts";
import { LOCK, type Marks, marksOf, nameOf, tagsOf } from "../src/cloudflare/names.ts";

// canon:hcz2z9 — No install overwrites another instance's fleet
// canon:ye16js — No instance shares another's file stores
test("no short name is one that something of another copy has", () => {
  for (const good of ["harbor", "harbor-watch", "agent", "harbor-agents", "a".repeat(SHORT_NAME_MOST)])
    assert.equal(shortNameFault(good), null, good);
  for (const bad of ["", "Harbor", "harbor_watch", "-harbor", "harbor--watch", "harbor watch", LOCK])
    assert.equal(shortNameFault(bad), "malformed", bad);
  assert.equal(shortNameFault("a".repeat(SHORT_NAME_MOST + 1)), "over");
  for (const taken of ["harbor-agent", "harbor-archive-worker", "harbor-captured", "harbor-ai", "harbor-installing"])
    assert.equal(shortNameFault(taken), "ending", taken);
  assert.equal(nameOf("a".repeat(SHORT_NAME_MOST), "archive-worker").length, 63);
});

// canon:hcz2z9 — No install overwrites another instance's fleet
test("a Worker is a copy's by its marks and its name together, and by neither alone", () => {
  const agent: Marks = { copy: "harbor", part: "agent", release: "1.2.3", finished: null };
  assert.deepEqual(marksOf("harbor-agent", ["cf:service=x", ...tagsOf(agent)]), agent);
  const main: Marks = { copy: "harbor", part: "main", release: "1.2.3", finished: "a-digest" };
  assert.deepEqual(marksOf("harbor", tagsOf(main)), main);
  assert.equal(marksOf("harbor-agent", ["cf:service=x"]), null);
  assert.equal(marksOf("another", tagsOf(agent)), null);
  assert.equal(marksOf("harbor-agent", ["civicsmith:copy=harbor", "civicsmith:part=something"]), null);
});
