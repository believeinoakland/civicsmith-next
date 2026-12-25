// The door a plan's key goes by, which serves only an AI whose adapter writes one of the door's forms.
import assert from "node:assert/strict";
import type { KeyDoorId } from "@civicsmith/fleet-keyholder";
import { orderAccounts } from "@civicsmith/slice-ai-accounts";
import { type AiList, type ListedPlan, type OwnerGiven } from "@civicsmith/slice-ai-catalog";
import { casesObject } from "@civicsmith/workers-test/cases";
import { ai, from, KEYS, listOf, plan, reached, SMALL } from "./lists.ts";
import { refusedWith, value, world } from "./support.ts";

const OWN: OwnerGiven = { kind: "own" };
const SEATS = from<ListedPlan["plan"]>("teams-seats");

/** A list with a plan that has a door, beside one of keys. */
const list = (given: Partial<AiList>) =>
  listOf({
    plans: [
      plan({ plan: KEYS }),
      plan({
        plan: SEATS,
        kind: "subscription",
        ways: ["key", "reference"],
        money: "none",
        keyDoor: "opencode-go" as KeyDoorId,
      }),
    ],
    ...given,
  });

export const Cases = casesObject({
  // canon:251ejq — One adapter per provider, with plans, prices and models held as data
  "a plan serves by its door no AI whose adapter writes none of the door's forms, and by another way it does": async (
    state,
  ) => {
    const other = ai({ ai: SMALL, plans: [reached(SEATS)] });
    const w = await world(state, { list: list({ ais: [other] }) });
    const ann = await w.member("ann");
    const seat = await w.account(ann, OWN, { plan: SEATS });
    const refusal = refusedWith(await w.choose(ann, w.asked("ann")), "no_ai_offered");
    assert.deepEqual(refusal.notOffered, [{ ai: SMALL, why: [{ why: "needs_newer_release" }] }]);
    refusedWith(await w.seam.chooseToTest(await w.admit(ann), seat.account), "no_ai_offered");
    const elsewhere = await w.account(ann, OWN, {
      plan: SEATS,
      given: { way: "reference", reference: { store: "vault", name: "the seat" } },
    });
    await w.done(ann, orderAccounts, { owner: OWN, accounts: [elsewhere.account, seat.account] });
    assert.equal(value(await w.choose(ann, w.asked("ann"))).ai, SMALL);
  },
});
