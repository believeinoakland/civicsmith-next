// How the facts of one payment stand to one another, walked through a sum, a contract's page and a detector.
import assert from "node:assert/strict";
import type { MoneyChosenAsked } from "@civicsmith/substrate-contracts";
import { withdrawFact } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  contractChecks,
  contractMoneyReader,
  defineDetector,
  detectorResults,
  recordDetectorGate,
  summable,
} from "../../contract.ts";
import {
  act,
  document,
  entity,
  event,
  fact,
  fireOnce,
  looked,
  onPage,
  PROJECT_A,
  refusedWith,
  said,
  value,
  world,
  wrote,
} from "./support.ts";

/** What was paid on each contract over itself, against half, so that every contract is noticed whose sum can be told. */
const PAID_ON_CONTRACT = {
  detector: null,
  label: "Paid on a contract",
  population: { subject: "contract", kinds: ["payment"], phases: ["actual"] },
  condition: {
    method: "bio-calc/1",
    inputs: [
      { name: "facts", kind: "table" },
      { name: "half", kind: "figure" },
    ],
    steps: [
      { op: "sum", as: "paid", from: "facts", field: "amount" },
      { op: "ratio", as: "portion", numerator: "paid", denominator: "paid" },
      { op: "compare", as: "past", a: "portion", b: "half" },
    ],
    output: "past",
  },
  parameters: [{ name: "half", value: "0.5", cites: { memberWord: "Half." } }],
  denominator: "what was paid",
  derivation: "what was paid over itself",
};

export const Cases = casesObject({
  // canon:2hwcny — Two amounts that two documents seem to state of one payment aren't added until a member says whether it is one or two
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  // canon:qpafme — Where the states of a figure differ in amount, a detector notices nothing and counts the case as undetermined
  "one payment read twice is never added twice: undetermined until a member says one or two, once where the amounts are equal, waiting where they differ, and by what is chosen for one answer alone":
    async (s) => {
      const w = await world(s);
      const contract = await entity(w, "contract", "Paving contract");
      const award = await event(w, "award", "2026-01-20", [contract]);
      const committed = await fact(w, document(w), {
        stage: "encumbered",
        figure: "$1,005",
        concerns: [award.id],
      });
      const [first, audited] = [document(w), document(w)];
      const standing = (is: string, words: string, doc: string) => ({
        standing: { standing: is, words, passage: onPage(doc, 2) },
      });
      const paid = { concerns: [contract] };
      const early = await fact(w, first, { ...paid, ...standing("preliminary", "unaudited", first) });
      const late = await fact(w, audited, { ...paid, figure: "$1,010", ...standing("final", "as audited", audited) });
      const { detector } = await wrote(w, defineDetector, PAID_ON_CONTRACT);
      await wrote(w, recordDetectorGate, { detector, version: 1, goldSet: "g", falseAlarmRate: 0 }, w.ctx.admin);

      const NOTHING = { states: null, facts: [], resolution: { by: "natural" } };
      const reader = contractMoneyReader(w.sums);
      /** What a sum of the facts, the contract's page and its side with the same choice, and the detector say. */
      const walked = async (facts: readonly string[], chosen: object | null = null) => {
        const sum = await looked(w, summable, { facts, chosen });
        const [check] = await looked(w, contractChecks, { contract, chosen });
        assert.ok(check !== undefined);
        assert.deepEqual([sum.chosen, check.chosen], [chosen ?? NOTHING, chosen ?? NOTHING]);
        const why = (leftOut: readonly { readonly fact: string; readonly why: string }[]) =>
          Object.fromEntries(leftOut.map((one) => [one.fact, one.why]));
        assert.deepEqual(why(check.leftOut), why(sum.leftOut));
        const { chosen: read, paid: side } = value(
          reader.money(w.ctx.ann, contract as never, chosen as MoneyChosenAsked | null),
        );
        assert.deepEqual([read, why(side.leftOut)], [chosen ?? NOTHING, why(sum.leftOut)]);
        if (sum.summable === "undetermined")
          assert.deepEqual(
            "waitsOn" in side && side.waitsOn.map((one) => one.why),
            sum.waitsOn.map((one) => one.why),
          );
        await fireOnce(w);
        const noticed = await looked(w, detectorResults, { project: PROJECT_A, after: null, limit: 10 });
        return {
          sum: sum.summable === true ? sum.counted : sum.summable,
          leftOut: why(sum.leftOut),
          waitsOn:
            sum.summable === "undetermined"
              ? sum.waitsOn.map((one) => [
                  one.why,
                  "facts" in one ? one.facts : "states" in one ? one.states.map((state) => state.fact) : [],
                ])
              : [],
          check:
            "undetermined" in check ? [check.undetermined, check.waitsOn.length] : (check.noticed?.derivation ?? null),
          side: "refused" in side ? [side.refused, [...side.facts].sort()] : side.facts,
          detector: [noticed.items.map((one) => one.facts), noticed.undetermined],
        };
      };
      const both = [early, late].sort();
      const against = (amount: string) => `paid=USD +${amount};committed=USD +1005;relation=higher`;

      const unsaid = {
        sum: "undetermined",
        leftOut: {},
        waitsOn: [["one_or_two_unsaid", both]],
        check: ["one_or_two_unsaid", 1],
        side: ["one_or_two_unsaid", both],
        detector: [[], 1],
      };
      assert.deepEqual(await walked([early, late]), unsaid);

      await said(w, false, [early, late]);
      assert.deepEqual(await walked([early, late]), {
        sum: [early, late],
        leftOut: {},
        waitsOn: [],
        check: against("2010.00"),
        side: both,
        detector: [[both], 0],
      });

      // One figure, asked for by one of its states alone: the other comes into the sum with it.
      await said(w, true, [early, late]);
      const waits = {
        ...unsaid,
        waitsOn: [["choice_needed", both]],
        check: ["states_to_choose", 1],
        side: ["states_to_choose", both],
      };
      assert.deepEqual(await walked([early]), waits);
      // Neither document states a date.
      assert.deepEqual(await walked([early, late], { ...NOTHING, states: { by: "latest" } }), {
        ...waits,
        waitsOn: [["latest_untold", both]],
      });
      const final = { ...NOTHING, states: { by: "standing", standing: "final" } };
      const byFinal = { sum: [late], leftOut: { [early]: "other_standing" }, waitsOn: [], check: against("1010") };
      const { detector: counted } = waits;
      assert.deepEqual(await walked([early, late], final), { ...byFinal, side: [late], detector: counted });
      // Kept nowhere: the next answer waits again, unless a choice goes with it.
      assert.deepEqual(await walked([early, late], { ...NOTHING, facts: [early] }), {
        sum: [early],
        leftOut: { [late]: "other_state" },
        waitsOn: [],
        check: null,
        side: [early],
        detector: counted,
      });
      for (const facts of [[committed], [early, late]])
        assert.deepEqual(await act(w, summable, { facts: [early], chosen: { ...NOTHING, facts } as never }), {
          ok: false,
          code: "choice_unknown",
          items: facts.length === 1 ? facts : both,
        });
      const unread = reader.money(w.ctx.ann, contract as never, {
        ...NOTHING,
        states: { by: "standing", standing: "so" },
      });
      assert.deepEqual(unread, {
        ok: false,
        code: "vocabulary_unknown",
        facts: [{ name: "field", code: "standing", owner: "@civicsmith/substrate-money-sums" }],
      });

      // An adjustment counts only while the amount that it adjusts does.
      const change = await fact(w, first, { ...paid, figure: "$20", adjusts: early });
      const changed = await walked([early, late, change], final);
      assert.deepEqual(
        [changed.sum, changed.leftOut],
        [[late], { [early]: "other_standing", [change]: "adjusted_left_out" }],
      );

      await wrote(w, withdrawFact, { fact: late, reason: "read off the wrong page" });
      const inId = [early, change].sort();
      assert.deepEqual(await walked([early, change]), {
        sum: [early, change],
        leftOut: {},
        waitsOn: [],
        check: against("1020.00"),
        side: inId,
        detector: [[inId], 0],
      });
      refusedWith(await act(w, summable, { facts: [late], chosen: null }), "fact_withdrawn");

      // Equal amounts count once, whatever was chosen, by the state that says the most.
      const again = await fact(w, document(w), { ...paid, basis: "undetermined" });
      await said(w, true, [early, again]);
      const once = { ...(await walked([again, change], final)) };
      assert.deepEqual(
        [once.sum, once.leftOut, once.check],
        [[early, change], { [again]: "counted_once" }, against("1020.00")],
      );

      // What may be one payment with another state of a figure keeps the figure waiting, whichever state is asked for.
      const beside = await fact(w, first, paid);
      for (const facts of [
        [early, beside],
        [again, beside],
      ])
        assert.deepEqual((await walked(facts)).waitsOn, [["one_or_two_unsaid", [again, beside].sort()]]);
    },
});
