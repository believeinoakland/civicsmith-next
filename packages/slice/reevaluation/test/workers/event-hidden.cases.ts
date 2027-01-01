// That the day of an event moved, by a paper that only some may see, under a finding that rests on what the event met: to
// whom it is a cause, and who is told that it was closed. Ann works in every project, Cy in the second alone, Bo in the
// first.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { chooseGoverning } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { CallerName } from "./callers.ts";
import { begin, saysOn } from "./met-duty.ts";
import { looksAgain, told } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a day that a paper moved is a cause, and closed, to whoever may see that paper, and to nobody else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, event } = await begin(w);
    const says = async (on: string, isHidden: boolean) => {
      await w.pass(DAY);
      const attestation = await saysOn(w, event, on, isHidden);
      await w.done("ann", chooseGoverning, { event, attestation, reason: "It was written later." });
      await w.settle();
    };
    const moved = async (who: CallerName) =>
      (await told(w, question, who)).codes.filter((why) => why === "date_moved").length > 0;
    const closed = async (who: CallerName) =>
      (await told(w, question, who)).closed.filter(({ cause }) => cause.why === "date_moved").length > 0;

    // Each day before the one on which the connection was derived, as of which the event had met the duty either way.
    await says("2026-12-18", true);
    assert.deepEqual([await moved("ann"), await moved("cy"), await moved("bo")], [true, true, false]);
    assert.deepEqual((await told(w, question, "bo")).codes, []);
    await looksAgain(w, question, "It was met all the same.");
    assert.deepEqual([await moved("ann"), await moved("bo")], [false, false]);
    assert.deepEqual([await closed("ann"), await closed("cy"), await closed("bo")], [true, true, false]);

    await says("2026-12-19", false);
    assert.equal(await moved("bo"), true);
  },
});
