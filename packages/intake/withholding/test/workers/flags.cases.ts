// Why a place was flagged for redaction: a machine's words, told by all that its run had read, and removed for good once
// something of that is expunged. What runs read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { registerRunReads, wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  expungedUnderHold,
  flagForRedaction,
  passOverCandidates,
  type Removal,
  redactionsOf,
  WITHHOLDING_PACKAGE,
} from "../../contract.ts";
import { actor, value, type Who, type World, world } from "./world.ts";

const on = (page: number, reason: string): Removal => ({ place: { at: "page", page }, class: "other", reason });
const flags = (w: World, who: Who, document: string, ...removals: readonly Removal[]) =>
  w.done(who, flagForRedaction, { document, removals });
const reasons = async (w: World, who: Who, document: string) =>
  (await w.done(who, redactionsOf, { document })).candidates.map(({ place, reason, byAssistant }) => [
    place.at === "page" ? place.page : null,
    reason,
    byAssistant,
  ]);

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why the assistant flagged a place is told to whoever may see all that its run had read, and the place to everyone":
    async (state, env) => {
      const w = await world(state, env);
      value(
        registerRunReads(w.work, {
          seen:
            ({ caller }) =>
            () =>
              caller !== "dee",
        }),
      );
      const document = await w.bring("ann", "The plan.");
      await flags(w, "assistant", document, on(0, "It may be private."), on(1, ""));
      await flags(w, "bo", document, on(2, "It names her."));
      assert.equal(await w.refused("bo", flagForRedaction, { document, removals: [on(3, "")] }), "words_malformed");
      const others = [
        [1, "", true],
        [2, "It names her.", false],
      ];
      assert.deepEqual(await reasons(w, "bo", document), [[0, "It may be private.", true], ...others]);
      assert.deepEqual(await reasons(w, "dee", document), [[0, "", true], ...others]);
    },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a run's reasons go for good from an instant on, wherever the place stands, and the place stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    value(registerRunReads(w.work, { seen: () => () => true }));
    const [given] = wordsForgetters(w.work);
    assert.equal(given?.owner, WITHHOLDING_PACKAGE.name);
    const document = await w.bring("ann", "The plan.");
    await flags(w, "assistant", document, on(0, "It may be private."));
    w.wait(1);
    const from = w.now();
    await flags(w, "assistant", document, on(1, "It may name a clerk."), on(2, "It may name an heir."));
    await flags(w, "bo", document, on(3, "It names her."));
    await w.done("bo", passOverCandidates, { document, candidates: [3] });
    const forget = async (ground: ExpungeGround["ground"], by: Who = "assistant") => {
      const went = await given?.forget(
        { by: actor(by), from },
        { ground: { ground } as ExpungeGround, by: actor("ann") },
      );
      return went?.ok ? went.value : went?.code;
    };
    w.litigation.stands = true;
    assert.equal(await forget("confidential"), "hold_in_place");
    assert.ok(w.finds("It may name") > 0);
    assert.deepEqual([await forget("unlawful_to_hold", "bo"), await forget("unlawful_to_hold")], [false, true]);
    const { expunged } = expungedUnderHold(w.withholding, null, 9);
    assert.deepEqual(
      expunged.map((one) => [one.document, one.by]),
      [[document, "ann"]],
    );
    assert.deepEqual([w.finds("It may name"), await forget("unlawful_to_hold")], [0, false]);
    assert.deepEqual(await reasons(w, "bo", document), [
      [0, "It may be private.", true],
      [1, "", true],
      [3, "It names her.", false],
    ]);
  },
});
