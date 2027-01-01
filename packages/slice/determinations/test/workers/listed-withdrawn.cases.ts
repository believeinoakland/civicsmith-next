// What the list tells of a determination once its act's event was withdrawn, as recorded by mistake: that it was.
import assert from "node:assert/strict";
import { bringEventBack, withdrawEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { determinations } from "../../contract.ts";
import { begun, determined } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:c8rw4e — The member corrects a wrong match going forward, with notice
  "the list says that an act's event was withdrawn, and no more once it is brought back": async (state, env) => {
    const w = world(state, env);
    const { its, of, act, office } = await begun(w);
    await determined(w, { ...of, norms: [its] });
    const listed = async () => {
      const by = { project: null, event: null, office: null, norm: null, finding: null, outcome: null };
      const { items } = await w.done("bo", determinations, { ...by, superseded: false, after: null, limit: 10 });
      return items.map((one) => one.act);
    };
    assert.deepEqual(await listed(), [{ event: act, office }]);
    await w.pass(SECOND);
    await w.done("bo", withdrawEvent, { event: act, reason: "It was never made." });
    assert.deepEqual(await listed(), [{ event: act, office, withdrawn: true }]);
    await w.pass(SECOND);
    await w.done("bo", bringEventBack, { event: act });
    assert.deepEqual(await listed(), [{ event: act, office }]);
  },
});
