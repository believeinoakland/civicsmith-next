// What a choice between sources says of each figure that the words cited weren't found to have; and calculations listed
// whole, or by several inputs, the newest first.
import assert from "node:assert/strict";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { registerFigureReader, sayWhetherSame } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { calculationsOf, createCalculation } from "../../contract.ts";
import {
  act,
  day,
  entity,
  looked,
  PROJECT_A,
  payment,
  refusedWith,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

/** An amount, and a day, that the reader given finds in no passage. */
const [NO_AMOUNT, NO_DAY] = ["900.00", "2025-04-01"];

const over = (moneyFacts: readonly string[], kind: "total" | "count", focus: string | null = null) => ({
  question: "What was paid?",
  terms: { counts: "what was paid", population: null, definition: null, measuresOn: null, figures: {} },
  period: YEAR,
  kind,
  inputs: [{ name: "paid", ref: { moneyFacts } }],
  recipe: null,
  threshold: null,
  methodNote: null,
  evidenceOf: [],
  focus,
});
/** What a refusal says under `not_in_text` and `not_in_text_beneath`, by the money fact that it says it of. */
function lacksIn(facts: readonly RefusalFact[]): Readonly<Record<string, readonly string[]>> {
  const told: Record<string, string[]> = {};
  let of: string[] = [];
  for (const { name, value: id, code } of facts) {
    if (name === "money_fact") {
      of = [];
      told[String(id)] = of;
    }
    if (name.startsWith("not_in_text")) of.push(`${name} ${code}`);
  }
  return told;
}
const sides = async (w: World) =>
  [
    await entity(w, "body", "Town of Ellery"),
    await entity(w, "institution", "Acme Paving"),
    await entity(w, "institution", "Harbour Waste"),
  ] as const;

export const Cases = casesObject({
  // canon:dk2vmd — Where sources differ and the member hasn't chosen, a list leads with the latest, and a calculation shows them all and waits
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a choice between sources names what of each figure wasn't found in the words cited, its own or those beneath":
    async (s) => {
      const w = await world(s, {
        before: (_analysis, { money }) =>
          void value(
            registerFigureReader(money, async (_ctx, _passage, { figure, period }) => ({
              amount: !("value" in figure && figure.value === NO_AMOUNT),
              period: period.period?.value !== NO_DAY,
            })),
          ),
      });
      const [town, vendor, other] = await sides(w);
      const late = { period: { period: day(NO_DAY), fiscal: null } };
      // Of another payment, so that it is no state of these three.
      const beneath = await payment(w, town, other, "$900.00", false, late);
      const found = await payment(w, town, vendor, "$1,000.00");
      const typed = await payment(w, town, vendor, "$900.00");
      const resting = await payment(w, town, vendor, "$950.00", false, { source: { fact: beneath } });
      await wrote(w, sayWhetherSame, { facts: [found, typed, resting], same: true, reason: "One invoice." });
      const waits = await act(w, createCalculation, over([found, typed, resting], "total"));
      refusedWith(waits, "figures_wait");
      assert.ok(!waits.ok);
      assert.deepEqual(lacksIn(waits.facts ?? []), {
        [found]: [],
        [typed]: ["not_in_text amount"],
        [resting]: ["not_in_text_beneath amount", "not_in_text_beneath period"],
      });
    },

  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:m3nb22 — A count is a disclosure
  "every calculation is listed, the newest first, and those of several inputs once each, none told that is withheld":
    async (s) => {
      const w = await world(s);
      const [town, vendor, other] = await sides(w);
      const one = await payment(w, town, vendor, "$1,000.00");
      const two = await payment(w, town, other, "$500.00");
      const made = async (facts: readonly string[], focus: string | null = null) =>
        (await wrote(w, createCalculation, over(facts, "count", focus))).id as string;
      const ofOne = await made([one]);
      const hidden = await made([one, two], PROJECT_A);
      const ofBoth = await made([one, two]);
      const listed = async (input: unknown, ctx = w.ctx.ann, after: string | null = null, limit = 10) => {
        const { items, next } = await looked(w, calculationsOf, { focus: null, input, after, limit }, ctx);
        return [items.map(({ id }) => id as string), next];
      };
      assert.deepEqual(await listed(null), [[ofBoth, hidden, ofOne], null]);
      assert.deepEqual(await listed([one, two]), [[ofBoth, hidden, ofOne], null]);
      assert.deepEqual(await listed([two]), [[ofBoth, hidden], null]);
      // Bo isn't in the project: nothing says that one was left out, nor is it a position.
      assert.deepEqual(await listed(null, w.ctx.bo), [[ofBoth, ofOne], null]);
      assert.deepEqual(await listed(null, w.ctx.bo, null, 1), [[ofBoth], ofBoth]);
      assert.deepEqual(await listed(null, w.ctx.bo, ofBoth, 1), [[ofOne], null]);
      const asked = { focus: null, input: null, after: hidden, limit: 1 };
      refusedWith(await act(w, calculationsOf, asked, w.ctx.bo), "position_malformed");
      for (const input of [[], [1]])
        refusedWith(await act(w, calculationsOf, { ...asked, input, after: null }), "arguments_malformed");
    },
});
