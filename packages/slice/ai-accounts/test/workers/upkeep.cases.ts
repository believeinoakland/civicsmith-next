// What the upkeep finishes of accounts, and when it has nothing to do.
import assert from "node:assert/strict";
import { reactivateMember } from "@civicsmith/kernel-authority";
import { type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { confirmKeyEntered, type KeyPlace, reconnectAccount } from "../../contract.ts";
import { actor, DAY, HOUR, MINUTE, refusedWith, world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };

export const Cases = casesObject({
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a member who left has their key place emptied, and on return finds the account waiting to be connected again":
    async (state) => {
      const w = await world(state);
      const ann = await w.member("ann");
      const { account, place } = await w.account(ann, OWN);
      await w.leave("ann");
      await w.done(w.fay, reactivateMember, { member: actor("ann"), reason: null } as never);
      // Before the upkeep has run, too, what they had presents nothing.
      refusedWith(await w.pays("ann"), "not_connected");
      assert.ok(w.keys.has(place as KeyPlace));
      await w.fire(DAY);
      await w.fire(HOUR);
      assert.equal(w.keys.size, 0);
      const back = await w.signedIn("ann");
      const [held] = (await w.mine(back)).accounts;
      assert.deepEqual([held?.account, held?.connection, held?.place], [account, "refused", null]);
      assert.equal((await w.waits(back))[0]?.about, "reconnect");
    },

  // canon:b0zwn2 — A provider key reaches the gateway through Civicsmith's own screen and is never kept by the application
  "a member who came back has the key they are entering waited for, and what they gave before they left goes": async (
    state,
  ) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const { account } = await w.account(ann, OWN);
    const atGateway = { way: "key_at_gateway" } as const;
    const unfinished = await w.account(ann, OWN, { given: atGateway, on: false });
    w.keys.set(unfinished.keyDue as KeyPlace, "entered before");
    await w.leave("ann");
    await w.done(w.fay, reactivateMember, { member: actor("ann"), reason: null } as never);
    w.pass(MINUTE);
    const { account: waiting } = await w.done(await w.signedIn("ann"), reconnectAccount, {
      ...{ account, given: atGateway, limitsTold: [] },
    });
    const due = waiting.keyDue as KeyPlace;
    w.keys.set(due, "entered since");
    await w.fire(DAY);
    await w.fire(HOUR);
    assert.deepEqual([...w.keys.keys()], [due]);
    const now = await w.done(await w.signedIn("ann"), confirmKeyEntered, { account });
    assert.deepEqual([now.connection, now.place, now.keyDue], ["held", due, null]);
  },

  "with no account and nothing to fetch, the upkeep does not keep the alarm set": async (state) => {
    const w = await world(state, { reach: { fetchList: null } });
    assert.equal(w.alarm(), null);
    await w.account(w.fay, OWN);
    assert.ok(w.alarm() !== null);
  },

  // canon:0c6kn6 — Purge
  "a project purged has its accounts and their key places go, and is named nowhere": async (state) => {
    const w = await world(state);
    const ann = await w.member("ann");
    const project = await w.project(ann, "The Harbor");
    await w.account(ann, { kind: "project", project });
    await w.purge(project);
    await w.fire(DAY);
    await w.fire(HOUR);
    assert.equal(w.keys.size, 0);
    assert.ok(!w.everything().includes(project));
  },
});
