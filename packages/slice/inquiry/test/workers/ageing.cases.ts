import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { actsHeld } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SURFACED_WAITS_DAYS, takeUpQuestion, tieSubjects } from "../../contract.ts";
import { surfaced } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  "a surfaced question is deferred 30 days after the last act on it, by the system and with why, and can still be taken up":
    async (state, env) => {
      const w = await world(state, env);
      const left = await surfaced(w);
      const tied = await surfaced(w, undefined, "Who signed the lease?");
      await w.pass(DAY);
      const entity = await w.entity("body", "Port of Ellery");
      const tie = { question: tied, tie: [{ entity }], untie: [], reason: null, acknowledged: [] };
      await w.done("bo", tieSubjects, tie);
      const states = async () => [(await w.read("bo", left)).state, (await w.read("bo", tied)).state];
      await w.pass((SURFACED_WAITS_DAYS - 1) * DAY - 1000);
      assert.deepEqual(await states(), ["surfaced", "surfaced"]);
      await w.pass(2000);
      assert.deepEqual(await states(), ["deferred", "surfaced"]);
      const { aside } = await w.read("bo", left);
      assert.deepEqual([aside?.by, aside?.reason], [null, "no_member_acted"]);
      await w.pass(DAY);
      assert.deepEqual(await states(), ["deferred", "deferred"]);
      await w.done("bo", takeUpQuestion, { question: left, words: null, acknowledged: [] });
      await w.pass(2 * SURFACED_WAITS_DAYS * DAY);
      assert.equal((await w.read("bo", left)).state, "open");
    },

  // canon:z7fmf4 — A published finding cannot be set down
  "one that can't be deferred stays as it is, and the others are deferred all the same": async (state, env) => {
    const w = await world(state, env);
    const published = await surfaced(w);
    const other = await surfaced(w, undefined, "Who signed the lease?");
    await w.publish(published);
    await w.pass((SURFACED_WAITS_DAYS + 1) * DAY);
    assert.equal((await w.read("ann", published)).state, "surfaced");
    assert.equal((await w.read("ann", other)).state, "deferred");
    const lines = actsHeld(w.held, published, null, 10).map(({ did }) => did);
    assert.deepEqual(lines, ["surfaced"]);
  },
});
