// A case that rests on a calculation over two amounts, of which the one's amount and the other's day weren't found in the
// words cited for them: it says so beside each figure, and of nothing else.
import assert from "node:assert/strict";
import { registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { onCalculation, paid } from "./on-amounts.ts";
import { calculated, composed, drafted, pause, wants } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  "a case says of a calculation's figure that its amount or its day isn't the source's, and nothing of what was found":
    async (state, env) => {
      const w = world(state, env);
      value(
        registerFigureReader(moneyOf(w), async (_ctx, _passage, { figure }) => ({
          amount: "value" in figure && figure.value === "100" ? false : null,
          period: "value" in figure && figure.value === "50" ? false : null,
        })),
      );
      const text = "Acme was paid $10 and then $50, and each is final.";
      const { document: page } = await capture(w, "https://port.example.gov/paid", text);
      const [wrong, undated] = [await paid(w, page, "$100"), await paid(w, page, "$50")];
      const calculation = await calculated(w, {
        question: "How much more was paid at first?",
        terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
        kind: "difference",
        inputs: [
          { name: "a", ref: { moneyFacts: [wrong] } },
          { name: "b", ref: { moneyFacts: [undated] } },
        ],
      });
      const question = await onCalculation(w, calculation);
      const draft = await drafted(w, [question], [page]);
      await w.pass(DAY);
      await pause();
      const made = await composed(w, draft);
      const [one] = made.evidence.facts.calculations ?? [];
      if (one === undefined || one.recipe === null) return assert.fail(`no calculation: ${wants(made).join(", ")}`);
      const marks = (one.figures ?? []).map(({ input, listed }) => [
        input,
        listed.map(({ of, amountEntered = false, periodEntered = false }) => [of, amountEntered, periodEntered]),
      ]);
      assert.deepEqual(marks, [
        ["a", [[{ fact: wrong }, true, false]]],
        ["b", [[{ fact: undated }, false, true]]],
      ]);
    },
});
