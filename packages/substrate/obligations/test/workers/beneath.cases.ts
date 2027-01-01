// A duty by an amount, or met by a payment, that was read from another figure: what wasn't found of the one beneath
// settles nothing of an office, its amount and its day each by itself.
import assert from "node:assert/strict";
import { type MoneyFactId, recordFact, registerFigureReader } from "@civicsmith/substrate-money";
import { casesObject } from "@civicsmith/workers-test/cases";
import { matchOccurrence, occurrencesOf, setAgainst } from "../../contract.ts";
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

/** An amount, and a day, that no words cited for them have; of every other it can't be told. */
const [NO_AMOUNT, NO_DAY] = ["90000", "2026-02-25"];
const lacking = (s: DurableObjectState) =>
  world(s, {
    before: (_obligations, { money }) =>
      void value(
        registerFigureReader(money, async (_ctx, _passage, { figure, period }) => ({
          amount: "value" in figure && figure.value === NO_AMOUNT ? false : null,
          period: period.period?.value === NO_DAY ? false : null,
        })),
      ),
  });

type Given = { readonly concerns?: readonly string[]; readonly on?: string; readonly of?: MoneyFactId };
/** Records an amount that was adopted, as an award has it, read from a paper of its own or from another figure. */
async function amount(w: World, figure: string, { concerns = [], on = "2026-02-01", of }: Given = {}) {
  const unnamed = { stated: false } as const;
  const given = {
    ...{ figure, kind: "allocation", phase: "adopted", stage: null, adjusts: null, standing: null },
    ...{ basis: "budgetary", period: { period: day(on), fiscal: null }, debtPart: null },
    ...{ payer: unnamed, payee: unnamed, balanceClass: null, buys: null, concerns },
    source: of === undefined ? { passage: page(captured(w)) } : { fact: of },
    ...{ method: "typed", inquiry: null },
  };
  return (await wrote(w, recordFact, given as never)).fact;
}

export const Cases = casesObject({
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "an amount read from one that wasn't found sets no duty running, nor does such a limit; one whose year alone wasn't does":
    async (s) => {
      const w = await lacking(s);
      const [clerk, law] = [await entity(w), await norm(w)];
      const [noAmount, noDay] = [await amount(w, "$90,000"), await amount(w, "$80,000", { on: NO_DAY })];
      const over = async (limit: MoneyFactId) => {
        const onlyWhere = {
          from: { limit, including: false },
          upTo: null,
          of: { kind: "allocation", phase: "adopted", stage: null },
        };
        const trigger = { kind: "event", eventKind: "award", entity: clerk, onlyWhere };
        const source = { kind: "dependency", why: "The board reads it before the money goes." };
        const due = { basis: "window", date: day("2026-06-10") };
        return declared(w, fields(clerk, law, { trigger, due, source }));
      };
      const sure = await over(await amount(w, "$50,000"));
      const unsure = await over(await amount(w, "$50,000", { of: noAmount }));
      for (const [on, of] of [
        ["2026-02-01", noAmount],
        ["2026-02-02", noDay],
      ] as const) {
        const { id } = await event(w, "award", on, [clerk]);
        await amount(w, "$70,000", { concerns: [id], of });
      }
      const read = async (obligation: string) => {
        const asked = { obligation, asOf: "2026-06-21T12:00:00Z", from: "2026-01-01", to: "2026-06-20" };
        const { occurrences } = await looked(w, occurrencesOf, asked);
        return occurrences.map(({ state, reason }) => [state, reason]);
      };
      const unsettled = ["undetermined", "amount_unsettled"];
      assert.deepEqual(await read(sure), [unsettled, ["overdue", null]]);
      assert.deepEqual(await read(unsure), [unsettled, unsettled], "the limit's own isn't there");
    },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a payment read from one whose day wasn't found tells nobody to have paid late": async (s) => {
    const w = await lacking(s);
    const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
    const paid = (on: string, source?: { readonly fact: MoneyFactId }) =>
      payment(w, clerk, vendor, "$1,000.00", [], false, { period: day(on), fiscal: null }, source);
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
    const readFrom = async (fact: MoneyFactId) => {
      const read = await paid("2026-02-26", { fact });
      const match = { event: null, exception: null, payment: [read], reason: "It was paid." };
      await wrote(w, matchOccurrence, { obligation, occurrence: key, ...match });
      const { state, reason } = await occurrence();
      return [state, reason];
    };
    assert.deepEqual(await readFrom(await paid("2026-02-26")), ["met_late", null], "it can't be told of that one");
    assert.deepEqual(await readFrom(await paid(NO_DAY)), ["undetermined", "due_day_not_found"]);
  },

  // canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "money read from a figure that wasn't found is neither over nor under a term, nor left out by a day that wasn't":
    async (s) => {
      const w = await lacking(s);
      const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const other = await entity(w, "institution", "Acme Paving");
      const paid = (to: string, figure: string, on: string, source?: { readonly fact: MoneyFactId }) =>
        payment(w, clerk, to, figure, [], false, { period: day(on), fiscal: null }, source);
      const noAmount = await paid(other, "$90,000", "2026-02-01");
      const noDay = await paid(other, "$80,000", NO_DAY);
      const doc = page(captured(w));
      const law = await norm(w, {
        period: {
          start: { stated: true, date: day("2010-01-01"), cites: doc },
          end: { stated: true, date: day("2026-02-20"), cites: doc },
        },
      });
      const capped = (cap: MoneyFactId) => {
        const performance = { act: "pay no vendor more than the cap", moneyFacts: [cap], reaches: [vendor] };
        return declared(w, fields(clerk, law, { modality: "prohibition", performance }));
      };
      const sure = await capped(await paid(other, "$2,000", "2026-02-01"));
      const unsure = await capped(await paid(other, "$2,000", "2026-02-01", { fact: noAmount }));
      const large = await paid(vendor, "$2,500", "2026-02-02");
      const beneath = await paid(vendor, "$2,600", "2026-02-03", { fact: noAmount });
      // Both are after the rule's last day; of the second alone the day rests on one that wasn't found.
      await paid(vendor, "$1,500", "2026-02-26");
      const undated = await paid(vendor, "$1,600", "2026-02-26", { fact: noDay });
      const against = async (obligation: string) => {
        const { items } = await looked(w, setAgainst, { obligation, period: null });
        return new Map(items.map(({ fact, comparison }) => [fact, comparison]));
      };
      const [told, untold] = ["higher", "undetermined"];
      assert.deepEqual(
        await against(sure),
        new Map([
          [large, told],
          [beneath, untold],
          [undated, "lower"],
        ]),
      );
      assert.deepEqual(new Set((await against(unsure)).values()), new Set([untold]), "by the term's own");
    },
});
