// What an AI wrote of a hypothesis goes the way that the document went which its run had read: into a locked copy that is
// found by that document.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { destroyLocked, isLocked, registerLocks, transact } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, at, value } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { FALSE_ALARMS_MAX, proposeHypothesis, registerFalseAlarms, UNDERSTANDING_PACKAGE } from "../../contract.ts";
import { runsOf } from "./runs.ts";
import { row, understandingOf, world } from "./world.ts";

const DOCUMENT = "INFO-2026-0001" as Id<string>;

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:2fvj3r — Expunging
  "a hypothesis in an AI's words is locked with what its run had read, and destroyed with its locked copy": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    assert.equal(registerFalseAlarms(understandingOf(w), () => FALSE_ALARMS_MAX).ok, true);
    const question = await opened(w, "Who was paid for the lease?");
    const began = at(w.clock.now());
    const from = [{ matter: { record: row(w, "payment") }, contributes: "It was paid the day after." }];
    const says = {
      question,
      project: null,
      kind: "other",
      joins: null,
      about: [],
      how: "Two payments.",
      from,
    } as const;
    const proposal = { ...says, statement: "The money went to Zanzibar." };
    await w.done({ ai: "ann", over: { kind: "record" } }, proposeHypothesis, { request: null, proposal });
    const { store } = w.holds(UNDERSTANDING_PACKAGE);
    value(registerLocks(w.store, async () => "locked"));
    const forgetter = wordsForgetters(runsOf(w).work).find(({ owner }) => owner === UNDERSTANDING_PACKAGE.name);
    const on = { ground: { ground: "confidential" }, by: actor("ann"), follows: DOCUMENT } as const;
    assert.deepEqual(await forgetter?.forget({ by: "ai-1", from: began }, on), { ok: true, value: true });
    assert.deepEqual([w.keeps(UNDERSTANDING_PACKAGE, "Zanzibar"), isLocked(store, null)], [[], true]);

    const by = { producedBy: { component: UNDERSTANDING_PACKAGE.name, version: "0.1.0" }, actor: actor("ann") };
    value(
      transact(store, by, (tx) => {
        destroyLocked(tx, DOCUMENT, { ground: "unlawful_to_hold" }, actor("ann"));
        return { ok: true, value: true } as const;
      }),
    );
    assert.equal(isLocked(store, null), false);
  },
});
