// A lead's words once a judge of locks is registered.
import assert from "node:assert/strict";
import { type LockAsked, type LockJudged, registerLocks } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expungeWords, recordLead, shareLead } from "../../contract.ts";
import { ask, refusedWith, TIPS, value, type World, world, written } from "./support.ts";

const CONFIDENTIAL = { ground: "confidential" } as const;
const lead = async (w: World): Promise<string> =>
  written(await ask(w, "ann", recordLead, { words: "the towing contract", locator: "the basement" })).lead;

export const Cases = casesObject({
  // canon:cntv9f — A lead is readable by its author and those it was shared with
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a lead that was never shared is asked of as its author's alone, and a shared one isn't": async (s) => {
    const w = await world(s);
    const asked: LockAsked[] = [];
    let says: LockJudged = "unknown";
    value(
      registerLocks(w.store, async (one) => {
        asked.push(one);
        return says;
      }),
    );
    const [own, shared] = [await lead(w), await lead(w)];
    value(await ask(w, "ann", shareLead, { lead: shared, project: TIPS, reason: "it is ours" }));
    const wipe = (one: string) => ask(w, "ann", expungeWords, { item: { lead: one }, ground: CONFIDENTIAL });
    refusedWith(await wipe(own), "hold_unknown");
    says = "free";
    value(await wipe(own));
    says = "locked";
    value(await wipe(shared));
    const theirs = { member: "ann", thing: own };
    assert.deepEqual(
      asked.map((one) => [one.ground, one.own]),
      [
        ["confidential", theirs],
        ["confidential", theirs],
        ["confidential", null],
      ],
    );
  },
});
