// What came back to an action started for a step, as the step's product.
import assert from "node:assert/strict";
import { type ProductShown, planStep, stepFinds } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type World } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { actionRebuild, armActions, takeBackEntry } from "../../contract.ts";
import { actionsOf, received, sent, started, words, world } from "./world.ts";

async function stepped(w: World, work: string) {
  const place = { on: "project", project: TIPS } as const;
  const { step } = await w.done("ann", planStep, { work, place, project: TIPS, day: null, apart: [], start: true });
  return step.step;
}
const productsOf = async (w: World, step: string) =>
  (await w.done("ann", stepFinds, { step, after: null, limit: 50 })).items.filter(
    (one): one is ProductShown => one.found === "product",
  );

export const Cases = casesObject({
  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a reply is the product of the step it was asked for, once, until it is taken back": async (state, env) => {
    const w = world(state, env);
    const step = await stepped(w, "Ask for the lease");
    const { action } = await started(w, await entity(w, "office", "Harbour Master"), { forStep: step });
    await sent(w, action);
    const first = await received(w, action);
    // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
    await armActions(actionsOf(w));
    await w.pass(1000);
    assert.equal((await productsOf(w, step)).length, 1);
    const second = await received(w, action);
    const mistaken = await received(w, action);
    const reason = words("It was of another action.");
    await w.done("ann", takeBackEntry, { entry: mistaken.entry, reason });
    await w.settle();
    const both = [{ record: first.entry }, { record: second.entry }];
    assert.deepEqual(
      (await productsOf(w, step)).map(({ product }) => product),
      both,
    );
    // The notes of what was tied are lost, as in a copy put back: the feed is read again, and nothing is tied twice.
    actionRebuild(actionsOf(w)).rebuild(null);
    await w.settle();
    assert.deepEqual(
      (await productsOf(w, step)).map(({ product, ties }) => [product, ties.length]),
      both.map((product) => [product, 1]),
    );
    await w.done("ann", takeBackEntry, { entry: first.entry, reason });
    await w.settle();
    assert.deepEqual(
      (await productsOf(w, step)).map(({ product }) => product),
      [{ record: second.entry }],
    );
  },
});
