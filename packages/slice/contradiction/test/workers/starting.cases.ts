// Starting contradiction: what it registers with others, and the refusal where another holds a name already.
import assert from "node:assert/strict";
import { registerItemProducer } from "@civicsmith/kernel-notice";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { value, world } from "./support.ts";

export const Cases = casesObject({
  "a registration refused is told with the package that refused it and its code": async (state, env) => {
    let answered: unknown = null;
    const first = (start: C.ContradictionStart): void => {
      const none = { items: [], next: null };
      const read = async () => ({ ok: true, value: none }) as const;
      value(registerItemProducer(start.items, { name: "contradiction", raises: [C.CONTRADICTION_ITEMS[0]], read }));
      answered = C.startContradiction(start);
    };
    // The world's own start is refused too, by the first registration that stands.
    await assert.rejects(world(state, env, { first }));
    const refusal = { ok: false, code: "registration_refused" };
    assert.deepEqual(answered, { ...refusal, package: "kernel/notice", packageCode: "item_producer_taken" });
  },

  // canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
  "no caller without a credential reaches an op, and arguments of another shape are refused at the door": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const candidate = "CTD-2026-aaaaaaaaaaaaaaaa";
    assert.equal(await w.atDoor("ann", "read_candidate", { candidate }), "candidate_unknown");
    for (const [op, args] of [
      ["read_candidate", {}],
      ["read_candidate", { candidate, more: 1 }],
      ["flag_candidate", { a: { claim: { question: "q" } }, b: { amount: "m" }, reason: "r" }],
      ["pairs_to_compare", { keys: ["another"], about: null }],
      ["say_one_is_wrong", { candidate, wrong: "c", reason: "r" }],
      ["dismiss_lead", { candidate, as: "bored", words: null }],
      ["expunge_from_candidate", { candidate, words: [], ground: { ground: "confidential" }, reason: "r" }],
    ] as const)
      assert.equal(await w.atDoor("ann", op, args), "arguments_malformed", op);
    assert.equal(
      await w.atDoor("run", "dismiss_lead", { candidate, as: "same_fact", words: null }),
      "assistant_fenced",
    );
  },
});
