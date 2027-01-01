// That what was recorded of an event was withdrawn as a mistake, under a finding that rests on what the event met: to whom it
// is a cause, and who is told that it was closed. Ann works in every project, Cy in the second alone, Bo in the first.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { CallerName } from "./callers.ts";
import { begin, saysOn } from "./met-duty.ts";
import { looksAgain, told } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "that something of an event was withdrawn is a cause, and closed, to whoever could see that, and to nobody else":
    async (state, env) => {
      const w = await world(state, env);
      const { question, event } = await begin(w);
      await saysOn(w, event, "2026-12-20", true);
      await w.settle();
      const withdrawn = async (who: CallerName) => (await told(w, question, who)).codes.includes("event_withdrawn");
      const closed = async (who: CallerName) =>
        (await told(w, question, who)).closed.some(({ cause }) => cause.why === "event_withdrawn");
      const all = async (of: typeof closed) => [await of("ann"), await of("cy"), await of("bo")];
      assert.deepEqual(await all(withdrawn), [false, false, false]);

      await w.pass(DAY);
      await w.done("bo", withdrawEvent, { event, reason: "The clerk was wrong." });
      await w.settle();
      assert.deepEqual(await all(withdrawn), [true, true, true]);
      await looksAgain(w, question, "A paper says so all the same.");
      assert.deepEqual(
        [await all(withdrawn), await all(closed)],
        [
          [false, false, false],
          [true, true, true],
        ],
      );

      // What the paper said is withdrawn too: he never saw it, and is told of the first alone.
      await w.pass(DAY);
      await w.done("ann", withdrawEvent, { event, reason: "The paper is of another visit." });
      await w.settle();
      assert.deepEqual(await all(withdrawn), [true, true, false]);
    },
});
