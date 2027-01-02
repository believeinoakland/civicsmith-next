// Whom a removal is told to of a document that was limited: whoever has joined one of its projects, and nobody who only
// reads them, as an administrator does.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext, Sight } from "@civicsmith/kernel-ops";
import { sawRemoved } from "../src/items.ts";

const OPEN = "PROJ-2026-aaaaaaaaaaaaaaaa" as Id<string>;
const OWN = "PROJ-2026-bbbbbbbbbbbbbbbb" as Id<string>;

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:cpep47 — Administrators and the founder see every discoverable project in full
test("a removal is told of a limited document to who joined one of its projects, and not to who only reads it", () => {
  const sight: Sight = { projects: [OPEN, OWN], skeleton: [], administers: true };
  const told = (one: Sight) =>
    [null, [OPEN], [OPEN, OWN]].map((limited) => sawRemoved({ sight: one } as CallContext, limited));
  assert.deepEqual(told(sight), [true, true, true]);
  assert.deepEqual(told({ ...sight, readsOnly: [OPEN] }), [true, false, true]);
  assert.deepEqual(told({ ...sight, projects: "all" }), [true, true, true]);
});
