// That a calculation a finding rests on went stale, by papers that only some may see: to whom it is a cause, in whose
// lists it is, and who is told that it was closed. Ann works in every project, Cy in the second alone, Bo in the first
// and Dee in none.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact, stateStanding } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { reevaluations } from "../../contract.ts";
import type { CallerName } from "./callers.ts";
import { asked, concluded, fed, items, looksAgain, one, rest, told } from "./support.ts";
import { DUES, world } from "./world.ts";

const HOUR = DAY / 24;

export const Cases = casesObject({
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a calculation gone stale is a cause to each from the day on which it was so for them, and is looked for in all":
    async (state, env) => {
      const w = await world(state, env);
      const from = (await w.passage(await w.read("Acme was paid $100 and then $50, and each is final.\n"))) as never;
      const paid = async (figure: string): Promise<string> =>
        (
          await w.done("ann", recordFact, {
            figure,
            kind: "payment",
            phase: "actual",
            stage: "paid",
            adjusts: null,
            standing: { standing: "final", words: "is final", passage: from },
            basis: "cash",
            period: { period: { value: "2026-11-01", precision: "day", zone: "America/Los_Angeles" } as never },
            debtPart: null,
            payer: { stated: false },
            payee: { stated: true, asWritten: "Acme" },
            balanceClass: null,
            buys: null,
            concerns: [],
            source: { passage: from },
            method: "typed",
            inquiry: null,
          })
        ).fact;
      const [first, second] = [await paid("$100"), await paid("$50")];
      const { id: calculation } = await w.done("ann", createCalculation, {
        question: "How much more was paid at first?",
        terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
        period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
        kind: "difference",
        inputs: [
          { name: "a", ref: { moneyFacts: [first] } },
          { name: "b", ref: { moneyFacts: [second] } },
        ],
        recipe: null,
        threshold: null,
        methodNote: null,
        evidenceOf: [],
        focus: null,
      } as never);
      const finding = async (words: string): Promise<string> => {
        const question = await asked(w, words);
        await rest(w, question, { target: { kind: "calculation", calculation } }, { letter: "D" });
        await concluded(w, question, "Acme was paid more at first");
        await w.settle();
        return question;
      };
      /** Days on, a letter says that the first payment isn't settled, and the hourly pass marks what moved by it. */
      const says = async (isLimited: boolean): Promise<string> => {
        await w.pass(2 * DAY);
        const on = w.today();
        const letter = await w.read(`The first payment is preliminary, as of ${on}.\n`);
        if (isLimited) await w.limit(letter, [DUES]);
        const passage = (await w.passage(letter)) as never;
        const standing = { standing: "preliminary", words: "is preliminary", passage };
        await w.done("ann", stateStanding, { fact: first, standing });
        await w.pass(2 * HOUR);
        await w.settle();
        return on;
      };
      const since = async (question: string, who: CallerName) =>
        (await told(w, question, who)).causes.map((cause) => [cause.why, cause.since?.slice(0, 10)]);
      const closed = async (question: string, who: CallerName) => (await told(w, question, who)).closed.length;
      const listed = async (who: CallerName) =>
        (await w.done(who, reevaluations, { project: null, after: null, limit: 10 })).items
          .map((item) => item.question as string)
          .sort();

      const early = await finding("Was more paid at first?");
      const hidden = await says(true);
      for (const who of ["ann", "cy"] as const)
        assert.deepEqual(await since(early, who), [["calculation_stale", hidden]], who);
      assert.deepEqual([await since(early, "bo"), await listed("bo")], [[], []]);
      const its = one((await told(w, early)).causes, "calculation_stale").cause;

      await looksAgain(w, early, "It was counted anew.");
      assert.deepEqual([await since(early, "ann"), await listed("ann")], [[], []]);
      // That something was closed would tell Bo that it changed.
      assert.deepEqual([await closed(early, "ann"), await closed(early, "cy"), await closed(early, "bo")], [1, 1, 0]);
      const between = await finding("Was the second payment the lesser?");
      assert.deepEqual([await since(between, "ann"), await since(between, "bo")], [[], []]);
      const read = fed(w).next;

      // To the consumer, which sees everything, both were stale already.
      const open = await says(false);
      const both = [early, between].sort();
      const moved = fed(w, read).changes.filter(({ did }) => did === "finding_moved");
      assert.deepEqual([...new Set<string>(moved.map(({ question }) => question))].sort(), both);
      for (const question of both) {
        assert.deepEqual(await since(question, "bo"), [["calculation_stale", open]]);
        assert.deepEqual(await since(question, "ann"), []);
      }
      assert.deepEqual([await listed("bo"), await listed("ann")], [both, []]);
      assert.notEqual(one((await told(w, early, "bo")).causes, "calculation_stale").cause, its);
      w.here.left.add("ann");
      assert.deepEqual((await items(w, "bo")).map(({ question, says: code }) => [question, code]).sort(), [
        ...both.map((question) => [question, "calculation_stale"]),
      ]);
      w.here.left.delete("ann");

      // It is stale to everybody by an open letter from that day, so that Bo closed it is told to all.
      await looksAgain(w, early, "The second letter says so.", "bo");
      const each = ["ann", "cy", "bo", "dee"] as const;
      assert.deepEqual(await Promise.all(each.map((who) => closed(early, who))), [2, 2, 1, 1]);
      assert.deepEqual([await since(early, "bo"), await listed("bo")], [[], [between]]);
    },
});
