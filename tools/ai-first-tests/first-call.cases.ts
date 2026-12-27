// The first real call: the test of a connection, by the assistant's own act and its real desk, on an account with a small
// limit in money. It asks one short question of no content, after the statement that every new connection is told.
import assert from "node:assert/strict";
import { casesObject } from "../workers-test/cases.ts";
import { joined, limit } from "./world.ts";

export const Cases = casesObject({
  "the test of a connection": async (state, env) => {
    const one = await joined(state, env, "plain");
    await one.limits([limit("money", "0.02")]);
    const { answered, answeredBy, trouble } = await one.tested();
    const { stated, unstated } = await one.used();
    const line = `${one.counted.length} calls, answered: ${answered} by ${answeredBy}, trouble: ${JSON.stringify(trouble)}; $${stated} stated, $${unstated} not stated`;
    await fetch("https://guard.invalid/tell", { method: "POST", body: line });
    assert.ok(answered && stated > 0 && unstated === 0);
  },
});
