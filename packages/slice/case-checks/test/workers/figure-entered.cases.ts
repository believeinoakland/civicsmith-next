// A case that rests on a calculation over two amounts, of which the one's amount and the other's day weren't found in the
// words cited for them: it says so beside each figure, and of nothing else.
import assert from "node:assert/strict";
import { moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { conclude, drawOn } from "@civicsmith/slice-project-stances";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { first } from "./rules-by.ts";
import { calculated, composed, drafted, pause, period, wants } from "./support.ts";
import { world } from "./world.ts";

/** A payment to a vendor, entered by hand, final by the paper that tells it. */
async function paid(w: World, document: string, figure: string): Promise<string> {
  const { fact } = await w.done("ann", recordFact, {
    ...{ figure, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash" },
    standing: { standing: "final", words: "is final", passage: first(document) },
    period: { period, fiscal: null },
    ...{ debtPart: null, payer: { stated: false }, payee: { stated: true, asWritten: "Acme" }, balanceClass: null },
    ...{ buys: null, concerns: [], source: { passage: first(document) }, method: "typed", inquiry: null },
  } as never);
  return String(fact);
}

/** A finding on a calculation from amounts, cited knowingly as limited: this world can't tell to whom an amount is. */
async function onCalculation(w: World, calculation: string): Promise<string> {
  const limited = true;
  const question = await opened(w, "How much more was paid at first?");
  const leg = await cited(w, question, { target: { kind: "calculation", calculation } } as never, { limited });
  const { seen } = await w.done("ann", readQuestion, { question });
  const version = { name: "first", description: "the account", claim: "More was paid at first" };
  await w.done("ann", writeVersion, {
    ...{ question, seen, derivedFrom: null, ...version },
    ...{ legs: [leg], grounds: [], regroupedWhy: null, drafted: null, limited },
  } as never);
  const moving = { question, version: "first", to: "accepted", reason: "It is how it stands.", limited };
  await w.done("ann", moveVersion, moving as never);
  await w.settle();
  await pause();
  const { stance } = await w.done("ann", drawOn, { project: TIPS, question } as never);
  await w.done("ann", conclude, {
    ...{ project: TIPS, question, version: "first", falsifier: { none: true }, falsifierDrafted: null },
    ...{ againstOffice: { against: false }, comment: null, limited, seen: null, was: stance.act },
  } as never);
  await w.settle();
  return question;
}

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
