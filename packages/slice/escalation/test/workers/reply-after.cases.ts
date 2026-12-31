// That nothing came can't be found once the office replied after a letter, whichever letter the reply is said to answer.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type EscalationShown, evaluateResponse, readEscalation } from "../../contract.ts";
import { answered, attached, dated, judged, judging, recorded, started } from "./actions.ts";
import { breach, breathe, open } from "./breaches.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:jd70fs — At stage 4 a member evaluates each response, with a reason, and evaluations are never edited
  "a request answered after its reminder isn't one that nothing came of, and a letter sent since the reply is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await breach(w);
    const notice = await started(w, one);
    const now = async ({ escalation }: EscalationShown) => {
      await breathe();
      return (await w.done("ann", readEscalation, { escalation })).escalation;
    };
    const request = await recorded(w, notice, "sent", "2026-12-01");
    await recorded(w, notice, "sent", "2026-12-10");
    await dated(w, notice, "2026-12-18", { entry: request });
    // It names no letter, so it is taken to answer the last one before it.
    await recorded(w, notice, "received", "2026-12-20");
    let at = await answered(w, await open(w, one.determination), "notification");
    at = await answered(w, await attached(w, at, notice), "clock");
    at = await judged(w, await answered(w, at, "response_evaluation"), "denied");
    const none = await w.ask("ann", evaluateResponse, judging(at, "none", []));
    assert.ok(!none.ok);
    assert.deepEqual([none.code, none.items ?? []], ["not_unanswered", []]);

    const last = await recorded(w, notice, "sent", "2026-12-21");
    // A date that names no letter may be of the one that was answered.
    await dated(w, notice, "2026-12-19");
    at = await now(at);
    assert.equal(await w.refused("ann", evaluateResponse, judging(at, "none", [])), "not_unanswered");
    await dated(w, notice, "2026-12-21", { entry: last });
    at = await judged(w, await now(at), "none", []);
    assert.equal(at.evaluations[0]?.found, "none");
  },
});
