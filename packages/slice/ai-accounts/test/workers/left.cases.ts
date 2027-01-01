// Who is told that an account left a project's list: its owners but whoever had it leave, and those who may have worked
// by it, where the project has none any more.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { endLoan, removeAccount } from "../../contract.ts";
import { lent } from "./lent.ts";
import { value } from "./support.ts";

export const Cases = casesObject({
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  "whoever ends a loan isn't told that it left, the list's other owners are, and a member of the project that it has none now":
    async (state) => {
      const { w, ann, bob, cyd, project, account, lend } = await lent(state);
      const told = async (session: string) =>
        (await w.waits(session)).flatMap((one) =>
          one.about === "left_list"
            ? ["left"]
            : one.about === "project_without"
              ? [one.project, ...one.served.map((served) => served.account)]
              : [],
        );
      value(await lend());
      await w.done(bob, endLoan, { account, project });
      assert.deepEqual([await told(ann), await told(bob), await told(cyd)], [["left"], [], [project, account]]);

      // Ann owns the list, and ends the loan of an account of her own.
      const own = (await w.account(ann, { kind: "own" }, { name: "Ann's key" })).account;
      value(await lend({ account: own }, ann));
      assert.deepEqual(await told(cyd), []);
      await w.done(ann, endLoan, { account: own, project });
      assert.deepEqual([await told(ann), await told(cyd)], [["left"], [project, account, own]]);
      value(await lend({ account: own }, ann));
      await w.done(ann, removeAccount, { account: own });
      assert.deepEqual([await told(ann), await told(bob)], [["left"], [project, own]]);

      // While one is lent again, nobody is told that any is gone.
      value(await lend());
      assert.deepEqual([await told(ann), await told(cyd)], [[], []]);
    },
});
