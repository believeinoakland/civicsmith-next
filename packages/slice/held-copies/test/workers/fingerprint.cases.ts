// The fingerprint of each file that was given out, which a member reads to the lawyer.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, value } from "@civicsmith/world";
import { agreeToLockedCopies, askForLockedCopies, gaveWhole, openTakings, stopLockedCopies } from "../../contract.ts";
import { heldCopiesOf, lockOf, partFor, placed, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "each download has its part and its own fingerprint, kept once and read by both, and one that wasn't finished has none":
    async (state, env) => {
      const w = world(state, env);
      const hold = await placed(w, MINE);
      const reason = "Our lawyer needs them.";
      const { taking } = (await w.done("ann", askForLockedCopies, { hold, reason })).taking;
      await w.done("eve", agreeToLockedCopies, { taking, lock: await lockOf(w) });
      w.clock.advance(DAY);
      const [first, second] = [value(await partFor(w, "ann", taking)), value(await partFor(w, "ann", taking))];
      assert.notEqual(first.download, second.download);

      const held = heldCopiesOf(w);
      const keep = (download: string, fingerprint: string) => {
        const kept = gaveWhole(held, { download, fingerprint });
        return kept.ok ? "kept" : kept.code;
      };
      const [one, other] = [sha256("one file"), sha256("another")];
      assert.deepEqual(
        [keep(second.download, one.toUpperCase()), keep("held-copies.none", one)],
        ["fingerprint_malformed", "download_unknown"],
      );
      assert.deepEqual([keep(second.download, one), keep(second.download, other)], ["kept", "fingerprint_kept"]);
      // Eve can't see the hold, and isn't told which part it was: by that she could tell how much is locked.
      for (const [who, part] of [
        ["ann", 1],
        ["eve", null],
      ] as const) {
        const [seen] = (await w.done(who, openTakings, {})).takings;
        assert.deepEqual(
          seen?.downloads.map((each) => [each.by, each.part, each.fingerprint]),
          [
            ["ann", part, null],
            ["ann", part, one],
          ],
        );
      }

      // Stopped once the last page was made and before its bytes went: the file has no fingerprint, and isn't ended.
      await w.done("eve", stopLockedCopies, { taking });
      assert.equal(keep(first.download, other), "taking_over");
    },
});
