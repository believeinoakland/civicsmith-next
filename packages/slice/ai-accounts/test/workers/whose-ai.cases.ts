// Whose AI an account makes its own, by the list that it serves a piece of work from.
import assert from "node:assert/strict";
import type { ProjectId } from "@civicsmith/kernel-authority";
import type { OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { addTeamAccount, openAccount, orderAccounts, rankAccounts } from "../../contract.ts";
import { lent } from "./lent.ts";
import { actor, value } from "./support.ts";

const TEAM = { kind: "team" } as const;
const OWN: OwnerGiven = { kind: "own" };
const ASKED = { part: "ask", use: "ask", unattended: false } as const;

export const Cases = casesObject({
  // canon:fhxaxx — The paying account is the project's if it has one, else the member's own, else the team's
  // canon:4fw3dv — Once a team account's owner allows it, a member may add that account to any project they have joined
  // canon:qbsdjh — A member may lend their own API account to projects they have joined, with their own limit on it
  "all that serves from a project's list is the project's AI, and of a member's list only what is their own is theirs":
    async (state) => {
      const { w, ann, project, account, lend } = await lent(state);
      value(await lend());
      const added = await w.account(w.fay, TEAM, { name: "Added" });
      await w.done(w.fay, openAccount, { account: added.account, to: { projects: true, members: false } });
      await w.done(ann, addTeamAccount, { project, account: added.account });
      const own = await w.account(ann, OWN, { name: "Ann's" });
      const team = await w.account(w.fay, TEAM, { name: "Team's" });
      await w.done(w.fay, openAccount, { account: team.account, to: { projects: false, members: true } });
      const yard = await w.project(ann, "The Yard");
      const other = await w.account(ann, { kind: "project", project: yard }, { name: "Yard's" });
      await w.done(ann, openAccount, { account: other.account, to: { projects: false, members: true } });
      await w.done(ann, orderAccounts, { owner: OWN, accounts: [own.account, team.account, other.account] });

      const of = (where: ProjectId | null) =>
        Object.fromEntries(
          w.held.mayPay({ ...ASKED, member: actor("ann"), project: where }).map((one) => [one.line.name, one.of]),
        );
      const mine = { "Ann's": "member", "Team's": "team", "Yard's": "team" };
      const inProject = { "Bob's key": "project", Added: "project", ...mine };
      assert.deepEqual(of(project), inProject);
      // In no project the team's list has the added one too.
      assert.deepEqual(of(null), { ...mine, Added: "team" });
      // However she ranks them, each is whose it was.
      await w.done(ann, rankAccounts, { accounts: [own.account, other.account] });
      assert.deepEqual(of(project), inProject);

      const one = (who: string) => w.held.forWork(account, { ...ASKED, member: actor(who), project })?.of;
      assert.deepEqual([one("cyd"), one("bob")], ["project", "member"]);
      const explores = { member: null, project: null, part: "explore", use: "explore", unattended: true } as const;
      assert.deepEqual(
        [account, other.account, team.account].map((each) => w.held.forWork(each, explores)?.of),
        ["member", "team", "team"],
      );
    },
});
