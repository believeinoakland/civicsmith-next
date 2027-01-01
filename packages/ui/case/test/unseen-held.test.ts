// What a copy holds and no page of it shows, as it is listed to whoever sends it out.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { CopyHolds, UnseenInCopy } from "@civicsmith/slice-renditions";
import { keysIn } from "@civicsmith/ui-shell";
import { holdsSaid } from "../src/unseen-held.ts";

const held = (read: CopyHolds["read"]) => {
  const value = { document: "INFO-1", copy: "c0", read } as unknown as CopyHolds;
  const view = holdsSaid({ is: "read", value });
  return { keys: keysIn(view) as readonly string[], text: JSON.stringify(view) };
};
const sheet: UnseenInCopy = {
  ...{
    what: "hidden_sheet" as const,
    at: null,
    called: "Stakes",
    many: null,
    first: null,
    says: "He lives at 4 Mast Lane",
  },
  found: [{ what: "home_address" as const, words: "4 Mast Lane" }],
  more: false,
};

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
// canon:8ghvb1 — Undetermined is a first-class answer
test("each thing is listed with its words, and nothing is said to be found only where nothing is untold either", () => {
  const listed = held({ format: "docx", holds: [sheet], untold: [] });
  assert.ok(listed.text.includes("Stakes") && listed.keys.includes("screen.case.holds-home"));
  const none = (read: CopyHolds["read"]) => held(read).keys.includes("screen.case.holds-none");
  assert.equal(none({ format: "docx", holds: [], untold: [] }), true);
  const untold = held({
    format: "docx",
    holds: [],
    untold: [{ why: "letters", at: { kind: "pdf-page", ref: "page 3", page: 2 } }],
  });
  assert.ok(untold.keys.includes("screen.case.holds-untold") && untold.keys.includes("screen.case.holds-page"));
  assert.equal(untold.keys.includes("screen.case.holds-none"), false);
  assert.ok(held(null).keys.includes("screen.case.holds-unread") && !none(null));
});
