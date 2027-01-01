// A conflict between two amounts that a member held irreconcilable, one of them read from another figure that the passage cited
// for that one was found not to have: the case says so beside that side, and of the other side nothing.
import assert from "node:assert/strict";
import { concludeCandidate, takeUpCandidate } from "@civicsmith/slice-contradiction-acts";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { accepted } from "@civicsmith/world/slice-inquiry";
import { moneyOf } from "@civicsmith/world/substrate-money";
import { first } from "./rules-by.ts";
import { composed, drafted, finding, pause, period } from "./support.ts";
import { world } from "./world.ts";

/** A payment of the fair, entered by hand from a paper's first paragraph or from another figure, answered as a side. */
async function paid(w: World, figure: string, source: object): Promise<{ readonly amount: string }> {
  const { fact } = await w.done("ann", recordFact, {
    ...{ figure, kind: "payment", phase: "actual", stage: "paid", adjusts: null, basis: "cash", standing: null },
    period: { period, fiscal: null },
    ...{ debtPart: null, payer: { stated: false }, payee: { stated: true, asWritten: "Acme" }, balanceClass: null },
    ...{ buys: null, concerns: [], source, method: "typed", inquiry: null },
  } as never);
  return { amount: fact };
}

/** Has a member lay that the two conflict, take that up as a question and hold it irreconcilable. */
async function irreconcilable(w: World, a: { readonly amount: string }, b: { readonly amount: string }): Promise<void> {
  const candidate = await conflict(w, a as never, b as never);
  const took = { candidate, around: "a", words: "What was paid?", drafted: null, project: null } as const;
  const { question } = await w.done("ann", takeUpCandidate, { ...took, about: [], acknowledged: [], limited: false });
  await accepted(w, question, "Both are well supported.");
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", concludeCandidate, {
    ...{ question, seen, version: "first", falsifier: { none: true }, drafted: null },
    ...{ againstOffice: { against: false }, turnedOut: { kind: "irreconcilable" } },
  } as never);
  await w.settle();
}

export const Cases = casesObject({
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:kz6rn4 — The disclosure is stated and attributed
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a case says of an amount that rests on a figure its passage doesn't have that this figure isn't the source's":
    async (state, env) => {
      const w = world(state, env);
      const reader = registerFigureReader(moneyOf(w), async (_ctx, _passage, { figure }) => ({
        amount: "value" in figure && figure.value === "90000" ? false : null,
        period: null,
      }));
      value(reader);
      const page = (name: string, text: string) => capture(w, `https://port.example.gov/${name}`, text);
      const { document: budget } = await page("budget", "Harbor fair 9000, paid to Acme.");
      const { document: bill } = await page("bill", "Acme was paid $9,000 for the fair.");
      const beneath = await paid(w, "$90,000", { passage: first(budget) });
      const wrong = await paid(w, "$9,500", { fact: beneath.amount });
      await irreconcilable(w, wrong, await paid(w, "$9,000", { passage: first(bill) }));
      await pause();
      const rests = [budget, bill].map((document) => ({ document, place: paragraph(0) }));
      const question = await finding(w, rests);
      // Relied on, so that the other paper travels with its words and the case may give its side.
      const draft = await drafted(w, [question], [budget, bill], { role: "relied_on" });
      await w.pass(SECOND);
      const { contradictions } = (await composed(w, draft)).evidence.facts;
      const sides = (contradictions ?? assert.fail("they can't be read")).flatMap((one) => [...one.sides]);
      const said = sides.map((side) =>
        "says" in side ? [side.says, side.beneathNotInText === true, side.notInText === true] : [],
      );
      assert.deepEqual(
        new Set(said.map((one) => JSON.stringify(one))),
        new Set(['["$9,500",true,false]', '["$9,000",false,false]']),
      );
    },
});
