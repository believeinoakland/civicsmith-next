// A case that rests on a calculation from a figure typed into it and an amount read from another money fact, whose own
// amount and day weren't found in the words cited for it.
import assert from "node:assert/strict";
import { readCalculation } from "@civicsmith/substrate-analysis";
import { registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { onCalculation, paid } from "./on-amounts.ts";
import { first } from "./rules-by.ts";
import { calculated, composed, drafted, pause, wants } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a case says of a typed figure what the record does, of an amount what is so of the one it was read from, and of the result that it counts one not found":
    async (state, env) => {
      const w = world(state, env);
      value(registerFigureReader(moneyOf(w), async () => ({ amount: false, period: false })));
      const text = "Acme was paid $100, and that is final. It had asked 3 times.";
      const { document: page } = await capture(w, "https://port.example.gov/paid", text);
      const unfound = await paid(w, page, "$100");
      const onward = await paid(w, page, "$100", unfound);
      // Nobody asked the words cited whether they have this one.
      const part = await paid(w, page, "$40", unfound);
      const typed = { value: "3", sign: "+", precision: "exact", asRead: "3" };
      const calculation = await calculated(w, {
        question: "How many more times did it ask than it was paid?",
        terms: { counts: "times", population: null, definition: null, measuresOn: null },
        kind: "difference",
        inputs: [
          { name: "a", ref: { figure: typed, cites: first(page) } },
          { name: "b", ref: { moneyFacts: [onward, part] } },
        ],
      });
      const question = await onCalculation(w, calculation);
      const draft = await drafted(w, [question], [page]);
      await w.pass(DAY);
      await pause();
      const made = await composed(w, draft);
      const [one] = made.evidence.facts.calculations ?? [];
      if (one === undefined || one.recipe === null) return assert.fail(`no calculation: ${wants(made).join(", ")}`);

      const { inText } = await w.done("ann", readCalculation, { calculation });
      assert.ok(inText?.a !== undefined);
      const told = one.inputs.map((each) => [each.name, each.is === "figure" && each.carried === true && each.inText]);
      assert.deepEqual(told, [
        ["a", inText.a],
        ["b", false],
      ]);
      const marks = (one.figures ?? []).flatMap(({ listed }) =>
        listed.flatMap(({ of, amountEntered, periodEntered }) =>
          of !== null && "fact" in of ? [[of.fact, amountEntered, periodEntered]] : [],
        ),
      );
      assert.deepEqual(marks, [
        [onward, true, true],
        [part, undefined, true],
      ]);
      assert.equal(one.countsUnfound, true);
    },
});
