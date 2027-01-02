// Where a removal leads that was refused since a litigation hold covers the document. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { RefusalCame } from "@civicsmith/ui-shell";
import { document } from "../src/document.ts";
import { AT, BROUGHT, drawn, type Options, yes } from "./drawing.ts";

const LIMITED = { ...BROUGHT, limitedTo: ["PROJ-1", "PROJ-2"] };
const hold = { hold: "HOLD-1", on: { project: "PROJ-1" }, by: "bea", at: AT };
const ABSENT = { is: "refused", refusal: { code: "project_absent" }, op: null } as const;
const held = (each: readonly object[]) =>
  drawn(LIMITED, { memory: { isHeldBack: true }, readings: { holdsOn: yes({ given: LIMITED, each }) } });
const ON = "screen.document.holds-on";

// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a removal refused for a hold leads to those that the reader sees on its projects, and tells of no other", () => {
  const one = yes({ items: [hold], next: null, unseen: [] });
  const both = held([one, ABSENT]);
  assert.ok(both.keys.includes(ON) && both.keys.includes("screen.document.hold-by"));
  assert.ok(both.text.includes("/app/litigation-hold/HOLD-1") && both.text.includes("bea"));
  // A project that the reader doesn't see reads as one without a hold.
  const none = held([ABSENT]);
  assert.deepEqual(none.keys, held([yes({ items: [], next: null, unseen: [] })]).keys);
  assert.ok(!none.keys.includes(ON));

  const { acts, kept } = drawn(LIMITED);
  const { refused } = acts.get("expunge_document") as Options & { readonly refused: (came: RefusalCame) => void };
  refused({ code: "hold_in_place" } as RefusalCame);
  refused({ code: "ground_incomplete" } as RefusalCame);
  assert.deepEqual(kept, [{ isHeldBack: true }, { isHeldBack: false }]);
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("the holds are asked for only once a removal was refused for one", () => {
  const asks = (isHeldBack: boolean) =>
    document.asks(
      { subject: "INFO-1", within: null, secret: null },
      { ...document.memory, isHeldBack },
      null,
      null,
      () => 0,
    );
  assert.deepEqual(["holdsOn" in asks(false), "holdsOn" in asks(true)], [false, true]);
});
