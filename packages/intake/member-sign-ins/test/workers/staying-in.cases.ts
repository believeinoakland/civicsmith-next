// The hand-over of a copy that a member's browser holds already: nobody is asked for it.
import assert from "node:assert/strict";
import type { PublicAddress } from "@civicsmith/intake-fetch";
import { casesObject } from "@civicsmith/workers-test/cases";
import { beginHeldCopy, OWN_BROWSER_COSTS, takeHandOver } from "../../contract.ts";
import { at, HOUR, PAGE, refusedWith, START, value, world } from "./support.ts";

export const Cases = casesObject({
  // canon:qpt20g — A member may fetch a document from their own browser or network, by one act of theirs, and it enters as received material
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  "a copy held already is handed over by the member alone who was shown every cost, and nobody is asked": async (
    state,
  ) => {
    const w = await world(state);
    const address = PAGE as PublicAddress;
    const all = { address, costsShown: OWN_BROWSER_COSTS };
    refusedWith(
      await w.ask(await w.as("ann"), beginHeldCopy, { address, costsShown: OWN_BROWSER_COSTS.slice(1) }),
      "costs_unshown",
    );
    refusedWith(await w.ask(await w.as("run"), beginHeldCopy, all), "assistant_fenced");
    const { ticket, ...said } = value(await w.ask(await w.as("ann"), beginHeldCopy, all)).written;
    assert.deepEqual(said, { address: PAGE, unprotected: false, until: at(START + HOUR) });
    const ann = await w.as("ann");
    const taken = value(w.inTx((tx) => takeHandOver(w.signIns, tx, ann, ticket, "saved_file", "member")));
    assert.deepEqual([taken.address, taken.member, taken.began], [PAGE, "ann", at(START)]);
    assert.deepEqual(w.net.sent, []);
  },
});
