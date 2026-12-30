// That a calculation a finding rests on went stale, by papers that only some may see: to whom it is a cause, in whose
// lists it is, and who is told that it was closed. Ann works in every project, Cy in the second alone, Bo in the first
// and Dee in none.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { Id } from "@civicsmith/kernel-grammar";
import { changeLeg } from "@civicsmith/slice-citing";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { createCalculation } from "@civicsmith/substrate-analysis";
import { recordFact, stateStanding } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { reevaluations } from "../../contract.ts";
import type { CallerName } from "./callers.ts";
import { asked, concluded, fed, items, looksAgain, one, rest, told } from "./support.ts";
import { DUES, TIPS, world } from "./world.ts";

const HOUR = DAY / 24;

export const Cases = casesObject({
  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
  "a calculation gone stale is a cause to each from the day on which it was so for them, and is looked for in all":
    async (state, env) => {
      const w = await world(state, env);
      const from = (await w.passage(
        await w.read("Acme was paid $100, $50, $80 and then $90, and each is final.\n"),
      )) as never;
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
      const [first, second, third, last] = [
        await paid("$100"),
        await paid("$50"),
        await paid("$80"),
        await paid("$90"),
      ] as const;
      /** How much more one payment was than the second. */
      const over = async (payment: string) => {
        const { id } = await w.done("ann", createCalculation, {
          question: "How much more was paid?",
          terms: { counts: "dollars", population: null, definition: null, measuresOn: null },
          period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" },
          kind: "difference",
          inputs: [
            { name: "a", ref: { moneyFacts: [payment] } },
            { name: "b", ref: { moneyFacts: [second] } },
          ],
          recipe: null,
          threshold: null,
          methodNote: null,
          evidenceOf: [],
          focus: null,
        } as never);
        return id;
      };
      const ofFirst = await over(first);
      const finding = async (words: string, calculation = ofFirst): Promise<string> => {
        const question = await asked(w, words);
        await rest(w, question, { target: { kind: "calculation", calculation } }, { letter: "D" });
        await concluded(w, question, "Acme was paid more at first");
        await w.settle();
        return question;
      };
      const letters: string[] = [];
      /** Days on, a letter says that a payment isn't settled, and the hourly pass marks what moved by it. */
      const says = async (limitedTo: Id<string> | null, fact: string = first): Promise<string> => {
        await w.pass(2 * DAY);
        const on = w.today();
        const letter = await w.read(`The payment is preliminary, as of ${on}.\n`);
        letters.push(letter);
        if (limitedTo !== null) await w.limit(letter, [limitedTo]);
        const passage = (await w.passage(letter)) as never;
        const standing = { standing: "preliminary", words: "is preliminary", passage };
        await w.done("ann", stateStanding, { fact, standing });
        await w.pass(2 * HOUR);
        await w.settle();
        return on;
      };
      const since = async (question: string, who: CallerName) =>
        (await told(w, question, who)).causes.map((cause) => [cause.why, cause.since?.slice(0, 10)]);
      const closed = async (question: string, who: CallerName) => (await told(w, question, who)).closed.length;
      const inOrder = async (who: CallerName) =>
        (await w.done(who, reevaluations, { project: null, after: null, limit: 10 })).items.map(
          (item) => item.question as string,
        );
      const listed = async (who: CallerName) => (await inOrder(who)).sort();

      const early = await finding("Was more paid at first?");
      const hidden = await says(DUES);
      for (const who of ["ann", "cy"] as const)
        assert.deepEqual(await since(early, who), [["calculation_stale", hidden]], who);
      assert.deepEqual([await since(early, "bo"), await listed("bo")], [[], []]);
      const its = one((await told(w, early)).causes, "calculation_stale").cause;
      // A leg changed since goes on telling what became of the thing: here on the live basis, and on the version.
      const [leg] = (await w.done("ann", readQuestion, { question: early })).basis.legs;
      if (leg === undefined) assert.fail("the finding rests on one leg");
      const note = "It says so, and by how much.";
      const kept = {
        role: "supports",
        stated: { capture: null, connection: "D" },
        hunch: false,
        drafted: null,
      } as const;
      const change = { question: early, leg: leg.leg, was: leg.at, note, reason: "It says more.", ...kept };
      await w.done("ann", changeLeg, change);
      await w.settle();
      const still = one((await told(w, early)).causes, "calculation_stale");
      assert.deepEqual([still.cause, still.through.length], [its, 2]);

      await looksAgain(w, early, "It was counted anew.");
      assert.deepEqual([await since(early, "ann"), await listed("ann")], [[], []]);
      // That something was closed would tell Bo that it changed.
      assert.deepEqual([await closed(early, "ann"), await closed(early, "cy"), await closed(early, "bo")], [1, 1, 0]);
      const between = await finding("Was the second payment the lesser?");
      assert.deepEqual([await since(between, "ann"), await since(between, "bo")], [[], []]);
      const read = fed(w).next;

      // To the consumer, which sees everything, both were stale already.
      const open = await says(null);
      const openly = letters.at(-1);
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

      // The order of a list tells nobody of a day that isn't theirs: the first of these moved for others before the
      // second did for all, and for Bo after it.
      const parted = await finding("Was more paid the third time?", await over(third));
      const whole = await finding("Was more paid the last time?", await over(last));
      await says(DUES, third);
      const day = await says(null, last);
      const his = await says(TIPS, third);
      assert.deepEqual(await since(parted, "bo"), [["calculation_stale", his]]);
      assert.deepEqual(await since(whole, "bo"), [["calculation_stale", day]]);
      assert.deepEqual(await inOrder("bo"), [parted, whole, between]);

      // Once the open letter is limited, only who sees it still, or closed it, is told of what was closed by it.
      if (openly === undefined) assert.fail("a letter said so to all");
      await w.limit(openly, [TIPS]);
      assert.deepEqual(await Promise.all(each.map((who) => closed(early, who))), [2, 1, 1, 0]);
    },
});
