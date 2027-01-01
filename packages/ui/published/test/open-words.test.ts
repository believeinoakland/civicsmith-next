// What a published case says of words that a rule leaves open, set apart as the team's.
import assert from "node:assert/strict";
import test from "node:test";
import type { OpenWords } from "@civicsmith/slice-case-document";
import { keysIn } from "@civicsmith/ui-shell";
import { openShown } from "../src/rules.ts";

const NONE = { findings: null, chain: null, materials: null };
const shownBy = [{ to: "finding", finding: "lease" }] as const;
const told = (is: OpenWords["says"][number]["is"]) => ({ is, says: "It waited.", shownBy });
const keys = (over: Partial<OpenWords>) =>
  keysIn(openShown(NONE, { words: ["promptly"], says: [], unsettledOn: null, ...over })).filter((key) =>
    key.startsWith("screen.published.rule-open"),
  );
const at = (...names: readonly string[]) => names.map((name) => `screen.published.rule-open${name}`);

// canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
test("what the office did stands beside how it reads the words, and that this isn't told is said", () => {
  const says = [told("bore"), told("office_reads"), told("did"), told("can_be_read")];
  assert.deepEqual(
    keys({ says, unsettledOn: "2026-08-30" }),
    at("", "-whose", "-can_be_read", "-did", "-office_reads", "-bore", "-unsettled"),
  );
  assert.deepEqual(keys({ says: [told("gained")] }), at("", "-whose", "-gained", "-no_reading"));
});
