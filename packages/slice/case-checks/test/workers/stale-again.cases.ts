// What a prepared case is told of a calculation in it whose input letters move: it goes by how the calculation reads now to
// the case's project, and neither by a mark that comes some time after nor by a letter that another project alone may see.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { moveVersion, writeVersion } from "@civicsmith/slice-citing";
import { conclude, drawOn } from "@civicsmith/slice-project-stances";
import { drawCaseId } from "@civicsmith/slice-publication";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { recordFact, stateStanding } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, TIPS, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { lookedAt } from "./judged-act.ts";
import { first } from "./rules-by.ts";
import { calculated, composed, drafted, kept, pause, period, wants, worded } from "./support.ts";
import { world } from "./world.ts";

/** A payment to a vendor, final by the paper that tells it. */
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
  await w.done("ann", writeVersion, {
    ...{
      question,
      seen,
      derivedFrom: null,
      name: "first",
      description: "the account",
      claim: "More was paid at first",
    },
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
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a prepared case is void at once while an open letter moves a calculation in it, and again once such a letter follows one that undid it; and one of another project tells nobody anything":
    async (state, env) => {
      const w = world(state, env);
      const text = "Acme was paid $100 and then $50, and each is final.";
      const { document: page } = await capture(w, "https://port.example.gov/paid", text);
      const [one, two] = [await paid(w, page, "$100"), await paid(w, page, "$50")];
      const calculation = await calculated(w, {
        question: "How much more was paid at first?",
        terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
        kind: "difference",
        inputs: [
          { name: "a", ref: { moneyFacts: [one] } },
          { name: "b", ref: { moneyFacts: [two] } },
        ],
      });
      const question = await onCalculation(w, calculation);
      const draft = await drafted(w, [question], [page]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      await w.pass(DAY);
      await pause();
      const made = await composed(w, draft, { as }, "ann", worded(question));
      assert.deepEqual(wants(made), []);
      const prepared = kept(made);
      /** What a look tells of the calculation, and of whether the legs on it stand by themselves still. */
      const told = () => {
        const [causes] = lookedAt(w, prepared);
        return (["calculation_changed", "check_fails"] as const).map((one) =>
          (causes as readonly string[]).includes(one),
        );
      };
      /** A day on, by when the hourly pass has asked after every letter before, one more says how settled the first is. */
      const says = async (standing: string, limitedTo: readonly Id<string>[] | null = null) => {
        await w.pass(DAY);
        await pause();
        const words = `The first payment is ${standing}, as of ${new Date(w.clock.now()).toISOString().slice(0, 10)}.`;
        const { document } = await bring(w, words, limitedTo === null ? {} : { limitedTo });
        await w.done("ann", stateStanding, {
          fact: one,
          standing: { standing, words: `is ${standing}`, passage: first(document) },
        } as never);
      };
      assert.deepEqual(told(), [false, false]);
      await says("preliminary", [DUES]);
      assert.deepEqual(told(), [false, false], "by another project's letter");
      await w.pass(DAY);
      assert.deepEqual(told(), [false, false], "nor once it is marked");
      await says("preliminary");
      assert.equal(told()[0], true, "before the pass");
      await says("final");
      assert.deepEqual(told(), [false, false], "it reads again as the case was prepared over it");
      await says("preliminary");
      assert.equal(told()[0], true, "brought back before the pass");
    },
});
