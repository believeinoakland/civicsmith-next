// What the acts on a check's parameter and a detector's version refuse and admit, by what they cite and what they are given;
// and what they keep that rests on a document about to be limited to some projects.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { defineDetector, parametersResting, stateCheckParameter } from "../../contract.ts";
import { act, detector, document, entity, onPage, PROJECT_A, PROJECT_B, world, wrote } from "./support.ts";

export const Cases = casesObject({
  "two versions of a detector defined at once are each numbered": async (s) => {
    const w = await world(s);
    const cites = { passage: onPage(document(w)) };
    const { detector: id } = await wrote(w, defineDetector, detector(cites));
    const next = { ...detector(cites), detector: id };
    const made = await Promise.all([wrote(w, defineDetector, next), wrote(w, defineDetector, next)]);
    assert.deepEqual(made.map((one) => one.version).sort(), [2, 3]);
  },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal says which text of a detector it is about, and what is wrong with its condition": async (s) => {
    const w = await world(s);
    const calc = "@civicsmith/found-calc";
    const field = (code: string) => ({ name: "field", code });
    const reason = (code: string, owner?: string) => ({
      name: "reason",
      code,
      ...(owner !== undefined && { owner }),
    });
    const told = async (outcome: Promise<object>) => (await outcome) as { readonly facts?: unknown };
    const define = (change: object) =>
      act(w, defineDetector, { ...detector({ memberWord: "Ours to say." }), ...change });
    assert.deepEqual((await told(define({ label: "Suspicious payments" }))).facts, [
      field("label"),
      { name: "forbidden_word", value: "Suspicious" },
    ]);
    const steps = [{ op: "sum", as: "part", from: "nope", field: "amount" }, { op: "zip" }];
    const condition = { method: "bio-calc/1", inputs: [], steps, output: "part" };
    assert.deepEqual((await told(define({ condition }))).facts, [
      reason("name_undefined", calc),
      { name: "step", value: "part" },
      { name: "field", value: "from" },
      reason("recipe_invalid", calc),
      { name: "step", value: 2 },
      { name: "field", value: "op" },
    ]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a check's parameter and a detector's version that govern by a passage of the document rest on it, until another act replaces them":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const contract = await entity(w, "contract", "Paving contract");
      const check = "change_orders_against_award";
      const word = { memberWord: "The charter's limit." };
      const share = (cites: unknown, of: string | null) =>
        wrote(w, stateCheckParameter, { check, name: "share", value: "10%", cites, contract: of });
      const cites = { passage: onPage(doc) };
      await share(cites, null);
      await share(cites, contract);
      const { detector: id } = await wrote(w, defineDetector, detector(cites));
      const resting = () => {
        const reader = parametersResting(w.sums, () => w.ctx.scheduler);
        return [...(reader([doc as never], [PROJECT_A], [PROJECT_A, PROJECT_B]) ?? [])].map(String).sort();
      };
      assert.deepEqual(resting(), [contract, check, id].map(String).sort());
      await share(word, null);
      await share(word, contract);
      await wrote(w, defineDetector, { ...detector(word), detector: id });
      assert.deepEqual(resting(), []);
    },
});
