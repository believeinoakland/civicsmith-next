// The limits an account can be given, and where there is nothing to agree to pay past.
import assert from "node:assert/strict";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type AccountLimit, payPastFree, setLimits } from "../../contract.ts";
import { BUILT_IN, CLOUD, dollars, MINI, reached, SEAT, withAi, withPlan } from "./lists.ts";
import { refusedWith, value, world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };

const limit = (most: number | string, change: Partial<AccountLimit> & { readonly unit?: "tokens" | "calls" } = {}) => {
  const { unit = "tokens", ...rest } = change;
  const amount = typeof most === "string" ? { in: "money", most: dollars(most) } : { in: unit, most };
  return { covers: "all", counts: "everyone", per: "day", does: "stop", amount, ...rest } as AccountLimit;
};

export const Cases = casesObject({
  // canon:59mdhw — Every account's owner can set usage limits on it, and they bind that account only
  "limits that cannot stand are refused by their own codes": async (state) => {
    const w = await world(state);
    const { account } = await w.account(w.fay, OWN);
    const seat = await w.account(w.fay, OWN, { plan: SEAT });
    const tried = (limits: AccountLimit[], of = account) => w.act(w.fay, setLimits, { account: of, limits });
    refusedWith(await tried([limit(0)]), "limit_malformed");
    refusedWith(await tried([limit(1.5)]), "limit_malformed");
    refusedWith(await tried([limit("0.00")]), "limit_malformed");
    refusedWith(await tried([limit(5), limit(9)]), "limits_alike");
    refusedWith(await tried([limit("1")], seat.account), "money_not_measurable");
    refusedWith(
      await tried([limit("1", { amount: { in: "money", most: { amount: "1", currency: "EUR" } } })]),
      "money_not_measurable",
    );
    refusedWith(await tried([limit("-1")]), "arguments_malformed");
    assert.equal(
      value(await tried([limit(5), limit(9, { per: "month" }), limit(5, { does: "alert" })])) !== null,
      true,
    );
  },

  // canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
  "a limit is not set in another currency than the free amount": async (state) => {
    const unpriced = withAi(MINI, { plans: [reached(BUILT_IN)] }, withPlan(BUILT_IN, { money: "reported" }));
    const w = await world(state, { list: unpriced });
    const given = { plan: BUILT_IN, given: { way: "built_in" }, told: [CLOUD] } as const;
    const { account } = await w.account(w.fay, { kind: "team" }, given);
    const monthly = limit("5", { per: "month" });
    const euros = { in: "money", most: { amount: "5", currency: "EUR" } } as const;
    refusedWith(
      await w.act(w.fay, setLimits, { account, limits: [{ ...monthly, amount: euros }] }),
      "money_not_measurable",
    );
    await w.done(w.fay, setLimits, { account, limits: [monthly] });
  },

  "an account whose plan gives nothing for nothing has nothing to agree to": async (state) => {
    const w = await world(state);
    const outside = await w.account(w.fay, { kind: "team" });
    assert.equal(outside.free, null);
    refusedWith(await w.act(w.fay, payPastFree, { account: outside.account, agree: true }), "nothing_free");
  },
});
