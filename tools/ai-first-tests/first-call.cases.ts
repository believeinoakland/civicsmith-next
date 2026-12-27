// The first real call: one short question of invented words, on an account with a small limit in money.
import assert from "node:assert/strict";
import { casesObject } from "../workers-test/cases.ts";
import { joined, limit } from "./world.ts";

export const Cases = casesObject({
  "one short question": async (state) => {
    const one = await joined(state, "plain");
    await one.limits(limit("money", "0.02"));
    const { ended, answer, calls } = await one.run({ calls: 4 });
    const { stated, unstated } = await one.used();
    const line = `${calls} calls, ${ended}: ${JSON.stringify(answer)}; $${stated} stated, $${unstated} not stated`;
    await fetch("https://guard.invalid/tell", { method: "POST", body: line });
    assert.equal(ended, "answered");
    assert.ok(stated > 0 && unstated === 0);
  },
});
