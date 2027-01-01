// A duty by an amount, or met by a payment, whose cited words weren't found to have the amount or the day: one wrong key
// calls no office late, and clears none.
import assert from "node:assert/strict";
import { recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, occurrencesOf } from "../../contract.ts";
import {
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  looked,
  norm,
  page,
  payment,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** A team in which the amounts and the days named are found in no words cited for them, and every other can't be told. */
const lacking = (s: DurableObjectState, lacks: readonly string[]) => {
  const isLacking = (one: string | undefined) => (one !== undefined && lacks.includes(one) ? false : null);
  return world(s, {
    before: (_obligations, { money }) =>
      void value(
        registerFigureReader(money, async (_ctx, _passage, { figure, period }) => ({
          amount: isLacking("value" in figure ? figure.value : undefined),
          period: isLacking(period.period?.value),
        })),
      ),
  });
};

/** Records an amount that was adopted, as an award has it, read from a paper of its own. */
async function amount(w: World, figure: string, concerns: readonly string[]): Promise<string> {
  const unnamed = { stated: false } as const;
  const given = {
    ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
    ...{ basis: "budgetary", period: { period: day("2026-02-01"), fiscal: null }, debtPart: null },
    ...{ payer: unnamed, payee: unnamed, balanceClass: null, buys: null, concerns },
    ...{ source: { passage: page(captured(w)) }, method: "typed", inquiry: null },
  };
  return (await wrote(w, recordFact, given as never)).fact;
}

export const Cases = casesObject({
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "an amount that its passage doesn't have sets no duty running and clears none, and so with the limit's own": async (
    s,
  ) => {
    const w = await lacking(s, ["90000", "45000", "30000"]);
    const [clerk, law] = [await entity(w), await norm(w)];
    const over = async (limit: string) => {
      const from = { limit: await amount(w, limit, []), including: false };
      const onlyWhere = { from, upTo: null, of: { kind: "allocation", phase: "adopted", stage: null } };
      const trigger = { kind: "event", eventKind: "award", entity: clerk, onlyWhere };
      const source = { kind: "dependency", why: "The board reads it before the money goes." };
      const due = { basis: "window", date: day("2026-06-10") };
      return declared(w, fields(clerk, law, { trigger, due, source }));
    };
    const [fifty, thirty] = [await over("$50,000"), await over("$30,000")];
    const awards = ["2026-02-01", "2026-02-02", "2026-02-03"];
    for (const [place, figure] of ["$90,000", "$45,000", "$60,000"].entries()) {
      const { id } = await event(w, "award", awards[place] ?? "", [clerk]);
      await amount(w, figure, [id]);
    }
    const read = async (obligation: string) => {
      const asked = { obligation, asOf: "2026-06-21T12:00:00Z", from: "2026-01-01", to: "2026-06-20" };
      const { occurrences, outside } = await looked(w, occurrencesOf, asked);
      return [occurrences.map(({ state, reason }) => [state, reason]), outside.length];
    };
    const unsettled = ["undetermined", "amount_unsettled"];
    assert.deepEqual(await read(fifty), [[unsettled, unsettled, ["overdue", null]], 0]);
    assert.deepEqual(await read(thirty), [[unsettled, unsettled, unsettled], 0], "the limit's own isn't there");
  },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a payment on a day that its passage doesn't have tells nobody to have paid late, nor in time": async (s) => {
    const w = await lacking(s, ["2026-02-25", "2026-02-16"]);
    const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
    const performance = { act: "pay the hauler", moneyFacts: [await payment(w, clerk, vendor)], reaches: [] };
    const due = { basis: "window", date: day("2026-02-20") };
    const obligation = await declared(w, fields(clerk, await norm(w), { performance, due }));
    const asOf = "2026-03-20T12:00:00Z";
    const occurrence = async () => {
      at(w, asOf);
      const asked = { obligation, asOf, from: "2025-06-01", to: "2027-06-01" };
      const [one = assert.fail("it has no occurrence")] = (await looked(w, occurrencesOf, asked)).occurrences;
      return one;
    };
    const { key } = await occurrence();
    const paidOn = async (on: string) => {
      const fact = await payment(w, clerk, vendor, "$1,000.00", [], false, { period: day(on), fiscal: null });
      const match = { event: null, exception: null, payment: [fact], reason: "It was paid." };
      await wrote(w, matchOccurrence, { obligation, occurrence: key, ...match });
      const { state, reason } = await occurrence();
      return [state, reason];
    };
    assert.deepEqual(await paidOn("2026-02-26"), ["met_late", null], "it can't be told of this one");
    assert.deepEqual(await paidOn("2026-02-25"), ["undetermined", "due_day_not_found"]);
    assert.deepEqual(await paidOn("2026-02-16"), ["undetermined", "due_day_not_found"]);
  },
});
