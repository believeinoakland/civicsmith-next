// A letter of thanks for a breach that a later act put right, once a member withdrew that act's event as recorded by
// mistake: it isn't said that the office only promised, for nobody showed that.
import assert from "node:assert/strict";
import { readDetermination } from "@civicsmith/slice-determinations";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { PART } from "@civicsmith/world/stated-cases";
import { followedLater, oneOfEach } from "@civicsmith/world-actions/cases";
import { opened, shown, world } from "./world.ts";

export const Cases = casesObject({
  // canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
  // canon:c3fsvd — Cure
  "a letter of thanks says nothing of what it is for once the event of the act that put the breach right was withdrawn":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const later = await followedLater(w, one);
      const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
      const action = await opened(w, one.office, { kind: "recognition_letter" as never, rests });
      const followed = { determination: later, norm: one.norm, portion: null, part: PART };
      assert.deepEqual((await shown(w, action)).thanksFor, { is: "compliant", norms: [followed] });

      const { act } = (await w.done("ann", readDetermination, { determination: later })).determination;
      await w.pass(SECOND);
      await w.done("ann", withdrawEvent, {
        event: act.event ?? assert.fail("no event"),
        reason: "It was never done.",
      });
      const { curedBy } = (await w.done("ann", readDetermination, { determination: one.determination })).determination;
      assert.deepEqual(
        curedBy.map(({ stands, because }) => [stands, because]),
        [[false, "event_withdrawn"]],
      );
      assert.equal((await shown(w, action)).thanksFor, null);
    },
});
