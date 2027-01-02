// Why a machine suggests that a held capture bears on a question: told by all that its run had read, and removed for good
// once something of that is expunged. What runs had read is a stand-in's to say here.
import assert from "node:assert/strict";
import type { ExpungeGround } from "@civicsmith/kernel-store";
import { wordsForgetters } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  answerSuggestion,
  dismissedSuggestions,
  heldSuggestions,
  suggestedWordsExpungedUnderHold,
  suggestHeldCapture,
} from "../../contract.ts";
import { actor, type Who, world } from "./world.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why a machine suggests something is told to whoever may see all that its run had read, and not once some of that is gone":
    async (state, env) => {
      const w = await world(state, env);
      w.reads.seen =
        ({ caller }) =>
        () =>
          caller !== "bo" || "gone";
      const [document, other, question] = [
        await w.bring("ann", "a lease"),
        await w.bring("ann", "a map"),
        await w.question(),
      ];
      const suggest = (of: string, reason: string, connects: readonly string[]) =>
        w.done("assistant", suggestHeldCapture, { document: of, question, reason, connects });
      const { suggestion } = await suggest(document, "Both name the lessee.", ["the lessee"]);
      // A machine may give no reason.
      await suggest(other, "", ["the pier"]);
      const reasons = async (who: Who) =>
        (await w.done(who, heldSuggestions, { question })).map((one) => [one.document, one.reason]);
      assert.deepEqual(await reasons("ann"), [
        [document, "Both name the lessee."],
        [other, ""],
      ]);
      assert.deepEqual(await reasons("bo"), [
        [document, ""],
        [other, ""],
      ]);
      await w.done("bo", answerSuggestion, { suggestion, taken: false });
      const dismissed = async (who: Who) =>
        (await w.done(who, dismissedSuggestions, { questions: [question] })).map((one) => one.reason);
      assert.deepEqual([await dismissed("ann"), await dismissed("bo")], [["Both name the lessee."], [""]]);
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "one that names no more than another is left out only where the other's reason is told": async (state, env) => {
    const w = await world(state, env);
    const [document, question] = [await w.bring("ann", "a lease"), await w.question()];
    const suggest = (who: Who, reason: string) =>
      w.done(who, suggestHeldCapture, { document, question, reason, connects: ["the lessee"] });
    const early = w.now();
    await suggest("assistant-bo", "From the hidden letter.");
    w.wait(1000);
    await suggest("assistant", "Both name the lessee.");
    w.reads.seen =
      ({ caller }) =>
      ({ at }) =>
        caller !== "ann" || at > early || "gone";
    const reasons = async (who: Who) => (await w.done(who, heldSuggestions, { question })).map((one) => one.reason);
    assert.deepEqual(await reasons("ann"), ["", "Both name the lessee."]);
    assert.deepEqual(await reasons("bo"), ["From the hidden letter."]);
  },

  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "why a machine suggested something goes for good from an instant on, and the suggestion stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [document, other, question] = [
      await w.bring("ann", "a lease"),
      await w.bring("ann", "a map"),
      await w.question(),
    ];
    const suggest = (of: string, reason: string) =>
      w.done("assistant", suggestHeldCapture, { document: of, question, reason, connects: ["the lessee"] });
    await suggest(document, "Said early on.");
    w.wait(1000);
    const from = w.now();
    await suggest(other, "Hush.");
    const { run, caller } = await w.as("assistant");
    const [given] = wordsForgetters(w.work);
    const forget = async (ground: ExpungeGround["ground"], by: string) => {
      const on = { ground: { ground } as ExpungeGround, by: actor("ann") };
      const went = await given?.forget({ by, from }, on);
      return went?.ok ? went.value : went?.code;
    };
    const named = run?.id ?? caller;
    w.litigation.stands = true;
    assert.equal(await forget("confidential", named), "hold_in_place");
    assert.deepEqual([await forget("unlawful_to_hold", "ann"), await forget("unlawful_to_hold", named)], [false, true]);
    assert.equal(await forget("unlawful_to_hold", named), false);
    assert.deepEqual(
      suggestedWordsExpungedUnderHold(w.reviewing, null, 9).expunged.map(({ over, by }) => [over, by]),
      [[null, "ann"]],
    );
    const left = (await w.done("ann", heldSuggestions, { question })).map((one) => [one.document, one.reason]);
    assert.deepEqual(left, [
      [document, "Said early on."],
      [other, ""],
    ]);
  },
});
