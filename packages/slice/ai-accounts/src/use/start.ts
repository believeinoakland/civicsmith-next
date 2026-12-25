// The use of accounts as whoever starts it has it: what it tells of accounts, and what it gives the assistant's seam.
import type { AccountsForWork } from "../../contract.ts";
import type { UseOfAccounts } from "../between.ts";
import { costOf, count, credential, end, trouble } from "./calls.ts";
import { choose, estimate, others } from "./choose.ts";
import { sharesCounts } from "./counts.ts";
import { daysFor } from "./days.ts";
import { chooseToExplore, chooseToTest } from "./explore.ts";
import { useOfFree, useOfLimit, useOfLoan } from "./limits.ts";
import type { UseState } from "./state.ts";

export const useOfAccounts = (state: UseState): UseOfAccounts =>
  Object.freeze({
    used: async (ctx) => {
      const days = await daysFor(state, ctx);
      return {
        limits: (account, limits) => limits.map((limit) => useOfLimit(state, account, limit, days)),
        loan: (account, loan) => useOfLoan(state, account, loan, days),
        free: (plan, most) => useOfFree(state, plan, most),
      };
    },
    sharesCounts: () => sharesCounts(state),
  } satisfies UseOfAccounts);

// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export const seamOf = (state: UseState): AccountsForWork =>
  Object.freeze({
    choose: (ctx, asked) => choose(state, ctx, asked),
    others: (ctx, asked) => others(state, ctx, asked),
    chooseToExplore: (ctx, asked) => chooseToExplore(state, ctx, asked),
    chooseToTest: (ctx, account) => chooseToTest(state, ctx, account),
    estimate: (ctx, steps) => estimate(state, ctx, steps),
    credential: (ctx, hold, present) => credential(state, ctx, hold, present),
    count: (made) => count(state, made),
    trouble: (hold, connecting, what) => trouble(state, hold, connecting, what),
    end: (hold) => end(state, hold),
    costOf: (act) => costOf(state, act),
  } satisfies AccountsForWork);
