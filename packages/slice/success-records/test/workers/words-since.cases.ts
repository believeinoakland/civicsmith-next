// What a case is told once a cause went that was said after its position was taken, as while a copy was being composed.
import assert from "node:assert/strict";
import { expungeFromDeterminations, readDetermination, stateCause } from "@civicsmith/slice-determinations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world";
import { caseOf } from "./given.ts";
import { breach, day, event, says } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "that a cause went which was said after the position is told, and that nobody knows whether the text gives it":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { slot, of } = caseOf(w, its.found);
      const cause = { says: says("The clerk was away.") };
      const on = await event(w, day("2024-06-10"));
      const determination = await its.determined("noncompliant", on, its.findings, { cause });
      const words = [{ determination }];
      const before = slot.movedAfter(TIPS, { ...of, words }, null) ?? assert.fail("it can't be told");
      const later = { says: says("Nobody told the clerk."), shownBy: [{ piece: its.minutes }] };
      await w.done("ann", stateCause, { determination, cause: later, reason: says("We asked again.") });
      const stated = (await w.done("ann", readDetermination, { determination })).determination.cause?.says;
      await w.done("ann", expungeFromDeterminations, {
        what: [{ act: stated?.act ?? "" }],
        ground: { ground: "unlawful_to_hold" },
        reason: "It named a witness.",
      });
      const now = slot.movedAfter(TIPS, { ...of, words }, before.next) ?? assert.fail("it can't be told");
      assert.deepEqual([now.expunged, "gone" in now], [true, false]);
    },
});
