// A draft whose published edition was withdrawn, wherever the project's drafts are shown.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { keysIn } from "@civicsmith/ui-shell";
import { standsAs, whichDraft } from "../src/case-drafts.ts";

const MARK = codeWord("public-docket", "withdrawn");
const stands = { as: "published", case: "CASE-2026-0001-harbor-lease", edition: 3 };
const draft = (over: object = {}) => ({ draft: "DRFT-1", title: "The lease", stands, aside: false, ...over });
const page = (one: object) => {
  const view = { address: { subject: "PROJ-1", within: "DRFT-1" }, go: () => {}, readings: {} };
  return keysIn(whichDraft(view as never, one as never));
};

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("a draft whose edition was withdrawn says so in the list and at the head of its pages, and any other doesn't", () => {
  assert.ok(keysIn(standsAs(draft({ withdrawn: true }) as never)).includes(MARK));
  assert.ok(!keysIn(standsAs(draft() as never)).includes(MARK));
  const withdrawn = page(draft({ withdrawn: true }));
  assert.ok(withdrawn.includes(MARK) && withdrawn.includes("screen.case.withdrawn-says"));
  assert.ok(!page(draft()).includes("screen.case.withdrawn-says"));
});
