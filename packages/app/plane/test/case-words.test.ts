// What a tool gives of a published case as its own words, by which an answer may quote it.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { describeOp } from "@civicsmith/kernel-ops";
import { toolsGiven } from "../src/tools.ts";

const TOOLS = toolsGiven(
  {
    isHeld: () => true,
    workOf: () => null,
    goneLately: () => new Set(),
    limitAsGone: () => null,
    behindKey: () => [],
    holding: () => [],
  },
  () => "2027-01-02T12:00:00Z" as never,
);
const tool = (name: string) => {
  const found = TOOLS.find(({ op }) => describeOp(op as Parameters<typeof describeOp>[0]).name === name);
  assert.ok(found, name);
  return found;
};

const ID = "CASE-2026-aaaaaaaaaaaaaaaa/editions/2";
const FINDINGS = "The findings";
const PARTS = [
  { heading: FINDINGS, words: "- The lease was approved without a vote." },
  { heading: FINDINGS, words: "- The Board met once." },
];
const edition = (withdrawn: boolean, parts: readonly { heading: string; words: string }[] = PARTS): JsonValue => ({
  ...{ id: ID, title: "The harbor lease", parts },
  standing: { newest: null, withdrawn, stamps: [] },
});
const own = (answer: JsonValue) => tool("read_case_words").reads?.({ edition: null }, answer).own;

// canon:t5sg25 — A citation names an edition, and is never silently redirected
test("a case's words are its own by the edition read, each part a page by its heading, and none of one withdrawn", () => {
  assert.deepEqual(own(edition(false)), {
    document: ID,
    parts: PARTS.map(({ heading, words }) => ({ address: heading, words })),
  });
  assert.equal(own(edition(true)), null);
  assert.equal(own(edition(false, [])), null);
});

test("a plain question may read what the team has published, and no AI is given a case whole", () => {
  for (const name of ["list_cases", "read_case_words"])
    assert.deepEqual([...(tool(name).parts ?? [])].sort(), ["ask", "case_account", "extract"]);
  assert.ok(!TOOLS.some(({ op }) => describeOp(op as Parameters<typeof describeOp>[0]).name === "read_case"));
});
