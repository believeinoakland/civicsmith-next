// What a member is told before they file a copy that their browser holds already, drawn from a made-up copy.
import assert from "node:assert/strict";
import test from "node:test";
import { actsIn, keysIn, type ScreenView } from "@civicsmith/ui-shell";
import { give } from "../src/give.ts";

// canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
test("what the site saw is told as what has happened, and the act is the one by which nothing leaves", () => {
  const copy = {
    offered: { address: "https://a.example/", title: null, name: "a", copy: "file", takenAt: "", bytes: 1, left: [] },
    address: { address: "https://a.example/", unprotected: false },
    bytes: new Uint8Array(1),
  };
  const view = give.draw({
    me: { member: "ana" },
    memory: { ...give.memory, shown: { at: "received", copy } },
    remember: () => {},
  } as unknown as ScreenView<Record<never, never>, typeof give.memory>);
  const keys: readonly string[] = keysIn(view);
  for (const key of ["site-saw-address", "site-saw-sign-in", "record-names-you"])
    assert.ok(keys.includes(`screen.give.${key}`), key);
  assert.deepEqual(actsIn(view), ["begin_held_copy"]);
});
