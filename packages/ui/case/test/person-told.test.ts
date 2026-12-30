// How the form for a person takes a choice between the name and a title.
import assert from "node:assert/strict";
import test from "node:test";
import type { Given } from "@civicsmith/ui-shell";
import { toldIn } from "../src/case-people.ts";

/** What a member gave in the form "ana": which way they chose, and the title they typed. */
const given = (chosen: string | null, title: string): Given => ({
  typed: (field) => (field === "ana-title" ? title : ""),
  chosen: (field) => (field === "ana-told" ? chosen : null),
  ticked: () => [],
  file: () => null,
  picked: () => [],
  reason: "",
  password: "",
});

// canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
test("a title typed with nothing chosen is asked about, and never dropped for the name", () => {
  const asked = { missing: "screen.case.person-told-needed" };
  assert.deepEqual(toldIn(given(null, "the clerk"), "ana", null), asked);
  assert.deepEqual(toldIn(given(null, "the clerk"), "ana", { is: "by_name" }), asked);

  // Whoever is told by title already stays so.
  const was = { is: "by_title", title: "the clerk" } as const;
  assert.deepEqual(toldIn(given(null, "the head clerk"), "ana", was), { is: "by_title", title: "the head clerk" });
  assert.deepEqual(toldIn(given(null, ""), "ana", was), { missing: "screen.case.person-title-needed" });

  assert.deepEqual(toldIn(given("by_both", "the clerk"), "ana", null), { is: "by_both", title: "the clerk" });
  assert.deepEqual(toldIn(given("by_name", "the clerk"), "ana", was), { is: "by_name" });
  assert.deepEqual(toldIn(given(null, ""), "ana", null), { is: "by_name" });
});
