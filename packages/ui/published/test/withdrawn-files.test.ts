// What stands beside the files of an edition that was withdrawn.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn } from "@civicsmith/ui-shell";
import { docketAddress, entryAddress } from "../src/addresses.ts";
import { filesOf } from "../src/checking.ts";

const CASE = "CASE-2026-0001-harbor-lease";
const files = (stamps: readonly object[]) =>
  filesOf({
    edition: { case: CASE, edition: 3, standing: { newest: null, withdrawn: stamps.length > 0, stamps } },
    caseFile: { archives: { state: "being_written" }, filesDeleted: [] },
  } as never);
const NOTE = "screen.published.complete-withdrawn";

// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
test("beside the complete edition it stands that the edition was withdrawn, when and by which entry, and only then", () => {
  const at = "2026-09-18T17:00:00.000Z";
  const view = files([{ is: "withdrawn", at, entry: 2, reason: "It doesn't name the rule." }]);
  const text = JSON.stringify(view);
  assert.ok(keysIn(view).some((key) => key === NOTE) && text.includes(at));
  assert.ok(text.includes(`"${entryAddress({ case: CASE, entry: 2 })}"`) && text.includes(`"${docketAddress(CASE)}"`));
  assert.ok(!keysIn(files([])).some((key) => key === NOTE));
});
