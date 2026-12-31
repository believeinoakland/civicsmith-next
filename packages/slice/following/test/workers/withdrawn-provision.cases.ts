import assert from "node:assert/strict";
import { holdPortion, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { policyVersions } from "../../contract.ts";
import { captured, DAY, policy, serves, world } from "./world.ts";

const COPY = "https://city.example.gov/policies/12";

export const Cases = casesObject({
  // canon:aqwmm5 — A policy's history is rebuilt from captures and productions, and a changed text between two captures of one address is a version
  "a provision that was withdrawn leaves it known whether the team holds a change of the policy": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const document = await captured(w, COPY, "Vehicles stay at the yard overnight.");
    const norm = await policy(w, document, { from: "2020-01-01", until: "2030-12-31" });
    const passage = { document, extent: { kind: "document", ref: "whole" } };
    const { id: fact } = await w.done("ann", holdPortion, { norm, path: "3", passage, requires: [] });
    await w.done("ann", withdrawFact, { fact, reason: "That is the passage of the next section." });
    await w.pass(2 * DAY);
    serves(w, COPY, "Vehicles go home with the chief.");
    await w.pass(8 * DAY);
    const { items } = await w.done("ann", policyVersions, { policy: norm, after: null, limit: 9 });
    assert.deepEqual(
      items.map(({ heldChange }) => heldChange),
      [false],
    );
  },
});
