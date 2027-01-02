// A calculation that counts a figure whose passage was found not to have its amount, or its year, or that is set against a
// limit that wasn't found in its rule's words, or of which that can't be told, says of no duty that it was met, nor that it
// wasn't.
import assert from "node:assert/strict";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { type MoneyFactId, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence } from "../../contract.ts";
import {
  captured,
  column,
  day,
  entity,
  heldDuty,
  occurrenceOf,
  page,
  payment,
  table,
  targetPolicy,
  value,
  world,
  wrote,
  YEAR,
} from "./support.ts";

/** An amount, and a day, that the reader given finds in no passage; of every other it can't tell. */
const [NO_AMOUNT, NO_DAY] = ["900.00", "2025-04-01"];
/** Two limits that the rule's words don't have, and two of which it can't be told whether they do. They have every other. */
const [NO_LIMIT, UNTOLD_LIMIT] = [["0.1", "0.3"] as const, ["0.15", "0.35"] as const];

export const Cases = casesObject({
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a duty is told neither met nor not met by a figure that its passage doesn't have, nor through another": async (
    s,
  ) => {
    const w = await world(s, {
      before: (_analysis, { money }) =>
        void value(
          registerFigureReader(money, async (_ctx, _passage, { figure, period }) => ({
            amount: "value" in figure && figure.value === NO_AMOUNT ? false : null,
            period: period.period?.value === NO_DAY ? false : null,
          })),
        ),
    });
    w.fakes.limits = async (_ctx, _passage, figure) => {
      const isOf = (limits: readonly string[]) => "value" in figure && limits.includes(figure.value);
      return isOf(NO_LIMIT) ? false : isOf(UNTOLD_LIMIT) ? null : true;
    };
    const harbour = await entity(w, "body", "Harbour Board");
    const { obligation } = await heldDuty(w);
    const evidenceOf = [{ obligation, occurrence: await occurrenceOf(w, obligation) }];
    const all = value(await table(w, "office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n", [column("office")])).written.key;
    const atLeast = async (least: string) =>
      (await targetPolicy(w, harbour, "at_least", { value: least, sign: "+", precision: "exact" })).id;
    const [low, high] = [await atLeast("0.2"), await atLeast("0.4")];
    const question = { question: "What share was paid?", period: YEAR, methodNote: null, focus: null };

    type Part =
      | { readonly moneyFacts: readonly MoneyFactId[] }
      | { readonly calculation: string }
      | { readonly figure: object; readonly cites: CitedPassage };
    /** What one of four is told to be of a duty of the rule given, once accepted. */
    const says = async (part: Part, norm: string) => {
      const isTable = "moneyFacts" in part;
      const { id } = await wrote(w, createCalculation, {
        ...question,
        terms: { counts: "payments", population: "offices", definition: "paid", measuresOn: day("2026-02-20") },
        ...{ kind: "target", threshold: { norm, path: null }, evidenceOf },
        inputs: [
          { name: "part", ref: part },
          { name: "all", ref: { table: all } },
        ],
        recipe: {
          method: "bio-calc/1",
          inputs: [
            { name: "part", kind: isTable ? "table" : "figure" },
            { name: "all", kind: "table" },
          ],
          steps: [
            ...(isTable ? [{ as: "n", op: "count", from: "part" }] : []),
            { as: "d", op: "count", from: "all" },
            { as: "share", op: "ratio", numerator: isTable ? "n" : "part", denominator: "d" },
          ],
          output: "share",
        },
      });
      await wrote(w, acceptCalculation, { calculation: id, reason: "It is so." });
      const rule = { norm, path: null, body: harbour };
      const ask = { obligation, version: 1, occurrence: evidenceOf[0]?.occurrence, trigger: {}, due: {}, rule };
      const { evidence } = value(occurrenceEvidence(w.analysis)(w.ctx.ann, ask as never));
      const one = evidence.find(({ calculation }) => calculation === id);
      return [one?.current, one?.meets];
    };
    const both = async (part: Part) => [await says(part, low), await says(part, high)];

    const town = await entity(w, "body", "Town of Ellery");
    const paid = async (to: string, figure: string, over = {}) =>
      payment(w, town, await entity(w, "institution", to), figure, false, over);
    const counted = async (fact: MoneyFactId) => {
      const terms = { counts: "payments", population: null, definition: null, measuresOn: null };
      const inputs = [{ name: "paid", ref: { moneyFacts: [fact] } }];
      const given = { ...question, terms, inputs, kind: "count", recipe: null, threshold: null, evidenceOf: [] };
      return { calculation: (await wrote(w, createCalculation, given)).id };
    };

    // One of four is 0.25: `targetReading` has it met by at least 0.2, and not met by at least 0.4; `meetsRule` says so.
    const told = [
      [true, true],
      [true, false],
    ];
    // Nothing is stale, so each is current; `countsUnfound` makes `meets` `null` of either.
    const untold = [
      [true, null],
      [true, null],
    ];
    const found = await paid("Acme Paving", "$1,000.00");
    const noAmount = await paid("Harbour Waste", "$900.00");
    const noDay = await paid("Ports Supply", "$800.00", { period: { period: day(NO_DAY), fiscal: null } });
    const resting = await paid("Quay Motors", "$700.00", { source: { fact: noAmount } });
    assert.deepEqual(await both({ moneyFacts: [found] }), told);
    for (const limits of [NO_LIMIT, UNTOLD_LIMIT]) {
      const against = async (least: string) => says({ moneyFacts: [found] }, await atLeast(least));
      assert.deepEqual([await against(limits[0]), await against(limits[1])], untold, `the limits ${limits}`);
    }
    assert.deepEqual(await both({ moneyFacts: [noAmount] }), untold, "its amount");
    assert.deepEqual(await both({ moneyFacts: [noDay] }), untold, "its day");
    assert.deepEqual(await both({ moneyFacts: [resting] }), untold, "that of the figure it was read from");
    assert.deepEqual(await both(await counted(found)), told, "through a calculation");
    assert.deepEqual(await both(await counted(noAmount)), untold, "through a calculation, its amount");
    // One typed in, whose own passage was asked for it (`typedHeld`).
    const [has, lacks] = [page(captured(w)), page(captured(w))];
    w.fakes.figures = async (_ctx, { document }) => ({ amount: document !== lacks.document, period: null });
    const typedIn = (cites: CitedPassage) => ({ figure: { value: "1", sign: "+", precision: "exact" }, cites });
    assert.deepEqual(await both(typedIn(has)), told, "typed in");
    assert.deepEqual(await both(typedIn(lacks)), untold, "typed in, and not in its passage");
  },
});
