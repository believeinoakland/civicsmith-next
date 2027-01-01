// A project that has no account any more, as it is told to those who worked there by one of another's.
import assert from "node:assert/strict";
import { endLoan } from "@civicsmith/slice-ai-accounts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiAttention, markAttentionSeen } from "../../contract.ts";
import { lent } from "./lent.ts";
import { value } from "./support.ts";

export const Cases = casesObject({
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "a member who worked by a lent account is told once that the project has none now, and one who didn't isn't": async (
    state,
  ) => {
    const { w, ann, bob, cyd, project, account, lend, ask } = await lent(state);
    const dan = await w.member("dan");
    await w.join(project, ann, "dan", dan);
    value(await lend());
    value(w.seam.count(w.made(value(await ask(cyd, "cyd")).hold)));
    await w.done(bob, endLoan, { account, project });
    const told = async (session: string) =>
      (await w.look(session, aiAttention, {})).filter((one) => one.about === "project_without");
    const [left, ...more] = await told(cyd);
    assert.deepEqual([more, left?.about === "project_without" && left.project], [[], project]);
    assert.ok(!JSON.stringify(left).includes(account), "which account it was isn't told");
    for (const session of [ann, bob, dan]) assert.deepEqual(await told(session), []);
    await w.done(cyd, markAttentionSeen, { items: left?.about === "project_without" ? [left.item] : [] });
    assert.deepEqual(await told(cyd), []);
  },
});
