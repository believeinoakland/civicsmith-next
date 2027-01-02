// A reply that was cut off before its end, as in the AI's thinking: the same question isn't asked again in the same way.
import assert from "node:assert/strict";
import type { StepOrder } from "@civicsmith/fleet-agent";
import { casesObject } from "@civicsmith/workers-test/cases";
import { call } from "./driver.ts";
import { onRecord } from "./on-record.ts";

export const Cases = casesObject({
  // canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
  "after a reply that was cut the next has more room where the AI can't be told to think less, and after a whole one the usual":
    async (state, env) => {
      const papers = [{ name: "Minutes", pages: ["The board paid $5,000 for the audit."] }];
      const { desk, begin, held, ordered, did } = await onRecord(state, env, papers);
      const run = await begin();
      const roomOf = async ({ step }: StepOrder, id: string): Promise<number> => {
        const leave = await desk.leave(held(run), { id, step, sends: 30 });
        assert.ok("presents" in leave, id);
        assert.deepEqual(await desk.told(held(run), step, call(id)), { go: true });
        return leave.mostWritten;
      };
      const first = await ordered(run);
      assert.equal(await roomOf(first, "call-1"), 16_000);
      const second = await ordered(run, { step: first.step, answer: "", cut: true });
      assert.equal(await roomOf(second, "call-2"), 32_000);
      const third = await ordered(run, did(second, "I can't tell."));
      assert.equal(await roomOf(third, "call-3"), 16_000);
    },
  // canon:nxra50 — An exchange with an AI has four stages: a good first try, sending back, another AI, and the member last
  "a provider that refuses the other way of asking ends nothing: the AI is asked in the usual way again": async (
    state,
    env,
  ) => {
    const papers = [{ name: "Minutes", pages: ["The board paid $5,000 for the audit."] }];
    const { desk, begin, held, ordered, did } = await onRecord(state, env, papers);
    const run = await begin();
    const leaves = async ({ step }: StepOrder, id: string): Promise<number> => {
      const leave = await desk.leave(held(run), { id, step, sends: 30 });
      return "presents" in leave ? leave.mostWritten : assert.fail(id);
    };
    const first = await ordered(run);
    await leaves(first, "call-1");
    await desk.told(held(run), first.step, call("call-1"));
    const second = await ordered(run, { step: first.step, answer: "", cut: true });
    assert.equal(await leaves(second, "call-2"), 32_000);
    const refused = { ...call("call-2"), ended: "failed", trouble: { what: "form_refused" } } as const;
    assert.deepEqual(await desk.told(held(run), second.step, refused), { go: true });
    assert.equal(await leaves(await ordered(run, did(second, null)), "call-3"), 16_000);
  },
});
