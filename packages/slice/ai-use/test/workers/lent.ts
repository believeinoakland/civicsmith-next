// A project with an account lent to it, as the cases of lending and of its use both begin.

import { agreeToRecipient, type LoanLimit, lendAccount, ownersAi } from "@civicsmith/slice-ai-accounts";
import type { OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { type UseAsked } from "../../contract.ts";
import { listOf, NORTH } from "./lists.ts";
import { world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };
export const calls = (most: number, per: LoanLimit["per"] = "day"): LoanLimit => ({
  per,
  amount: { in: "calls", most },
});

/** The harbor project, which ann owns and bob and cyd joined, with bob's account lent to it. */
export async function lent(state: DurableObjectState, limit: LoanLimit = calls(2), list: object = listOf()) {
  const w = await world(state, { list });
  const [ann, bob, cyd] = [await w.member("ann"), await w.member("bob"), await w.member("cyd")];
  const project = await w.project(ann, "The Harbor");
  await w.join(project, ann, "bob", bob);
  await w.join(project, ann, "cyd", cyd);
  for (const session of [ann, cyd]) await w.done(session, agreeToRecipient, NORTH);
  const { account } = await w.account(bob, OWN, { name: "Bob's key" });
  const lend = (change: object = {}, session = bob) =>
    w.act(session, lendAccount, { account, project, limit, toldTheyPay: true, ...change });
  const ask = (session: string, who: string, change: Partial<UseAsked> = {}) =>
    w.choose(session, w.asked(who, { project, ...change }));
  const owner = { kind: "project", project } as const;
  const listed = async (session = ann) => (await w.look(session, ownersAi, { of: owner })).order.accounts;
  return { w, ann, bob, cyd, project, owner, account, lend, ask, listed };
}
