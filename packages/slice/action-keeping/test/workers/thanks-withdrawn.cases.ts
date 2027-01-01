// A letter of thanks for a breach that a later act put right, or that the office undid, once a member withdrew the event of
// that as recorded by mistake: it isn't said that the office only promised, for nobody showed that.
import assert from "node:assert/strict";
import { readDetermination } from "@civicsmith/slice-determinations";
import { eventsConcerning, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { PART } from "@civicsmith/world/stated-cases";
import { timeOf } from "@civicsmith/world/substrate-time";
import { followedLater, oneOfEach, undone } from "@civicsmith/world-actions/cases";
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

  // canon:kcwkwe — Recognition is an action, resting on a compliant determination, a success record, or a cure by which the office undid the act
  // canon:c3fsvd — Cure
  "nor once the event was withdrawn by which the letter that undid the act was the office's own": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    await undone(w, one);
    const rests = [{ on: { determination: one.determination }, as: "rests_on" }] as const;
    const action = await opened(w, one.office, { kind: "recognition_letter" as never, rests });
    assert.equal((await shown(w, action)).thanksFor?.is, "undone");

    const days = { from: "2026-08-04", to: null };
    const read = eventsConcerning(timeOf(w), await w.as("ann"), one.office as never, ["termination"], 100, days);
    const letter = (read.ok ? read.value.events : []).at(-1) ?? assert.fail("the letter tells of an event");
    await w.pass(SECOND);
    await w.done("ann", withdrawEvent, { event: letter.id, reason: "The office never wrote it." });
    const { curedBy } = (await w.done("ann", readDetermination, { determination: one.determination })).determination;
    assert.deepEqual(
      curedBy.map(({ stands, because }) => [stands, because]),
      [[false, "not_the_office"]],
    );
    assert.equal((await shown(w, action)).thanksFor, null);
  },
});
