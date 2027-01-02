// A run's request for an address: told to whoever may see the run and all that it had read as it asked. What runs had read is a
// stand-in's to say here.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { captureAddress, captureRequests, withdrawCaptureRequest } from "../../contract.ts";
import { asking, requested, requesting } from "./capturing.cases.ts";
import { bytesOf, type Who, world } from "./world.ts";

const PLAN = "https://city.example.org/plan.pdf";
const pdf = { type: "application/pdf", body: bytesOf("%PDF-1.7\na plan\n%%EOF") };

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "a run's request is as one never made to whoever something is kept from that the run had read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.done("ann", captureAddress, asking("https://city.example.org/before"));
    w.pages.set(PLAN, pdf);
    const { request } = await requested(w, requesting(PLAN));
    const told = async (who: Who) =>
      (await w.done(who, captureRequests, { which: "all", after: null, limit: 9 })).items.flatMap((one) =>
        one.askedBy.by === "run" ? [one.request] : [],
      );
    assert.deepEqual([await told("ann"), await told("bo")], [[request], [request]]);
    const blind = new Set<Who>(["bo"]);
    w.reads.seen =
      ({ caller }) =>
      () =>
        ![...blind].some((who) => who === (caller as string));
    assert.deepEqual([await told("ann"), await told("bo")], [[request], []]);

    // The run reads its own whatever its member may see by now, and its member acts on none that they aren't told of.
    blind.add("ann");
    assert.deepEqual([await told("ann"), await told("assistant")], [[], [request]]);
    assert.equal(await w.refused("ann", withdrawCaptureRequest, { request }), "request_unknown");
    blind.delete("ann");
    await w.done("ann", withdrawCaptureRequest, { request });
  },
});
