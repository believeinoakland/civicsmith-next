// Why an AI proposes that a sentence be pointed out: told to whoever may see all that its run had read, copied into no
// version, and gone for good once something of that is. Bo sees the text and not all that the run had read; Ann does.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, TIPS, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  expungeFromFilings,
  FILINGS_PACKAGE,
  filingsExpungedUnderHold,
  openFilingsProposals,
  proposeForFilings,
} from "../../contract.ts";
import { mark, readBy, stating } from "./cited.ts";
import { versionOf } from "./kept.ts";
import { forgets, runsOf } from "./runs.ts";
import { filingsOf, opened, words, world } from "./world.ts";

const FIRST = "You took it.";
const SECOND = "You kept it.";
const TEXT = `${FIRST} ${SECOND}`;

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:2fvj3r — Expunging
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "why an AI pointed a sentence out is told by all that its run had read, goes with that, and the sentence stays pointed out":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const text = await stating(w, action, TEXT);
      const propose = async (who: Who, sentence: string, why: string) =>
        (
          await w.done(who, proposeForFilings, {
            request: null,
            proposal: { text, version: 1, sentences: [{ sentence, for: "asserts_breach", why }] },
          })
        ).proposal ?? assert.fail("it is held");
      const [byAi, silent] = [
        await propose(aiIn(TIPS), FIRST, "The minutes say zanzibar."),
        await propose(aiIn(TIPS), SECOND, ""),
      ];
      const own = await propose("bo", SECOND, "It reads as a charge.");
      const proposal = { text, version: 1, sentences: [{ sentence: FIRST, for: "asserts_breach", why: "" }] } as const;
      assert.equal(await w.refused("bo", proposeForFilings, { request: null, proposal }), "text_malformed");
      const told = async (who: Who) =>
        (await w.done(who, openFilingsProposals, { request: null, after: null, limit: 9 })).map((one) => [
          one.id,
          ...one.proposal.sentences.map(({ why }) => why),
        ]);
      /** Why each sentence is pointed out to a reader, and whether what resolved it covers all of that. */
      const read = async (who: Who) =>
        (await readBy(w, text, who)).sentences.map(({ pointed, resolved }) => [
          pointed.map(({ phrase }) => phrase),
          resolved?.covers ?? null,
        ]);
      const others = [
        [silent, ""],
        [own, "It reads as a charge."],
      ];
      const second = [["", "It reads as a charge."], null];

      runsOf(w).seesAll = (caller) => caller !== "bo";
      assert.deepEqual(await told("ann"), [[byAi, "The minutes say zanzibar."], ...others]);
      assert.deepEqual(await told("bo"), [[byAi, ""], ...others]);
      assert.deepEqual(await read("ann"), [[["The minutes say zanzibar."], null], second]);
      assert.deepEqual(await read("bo"), [[[""], null], second]);

      // Resolved, it is so for both, and no version holds why the AI proposed it.
      const resolved = { stands: words("They did.") };
      await stating(w, action, TEXT, { of: text, marks: [mark(FIRST, { resolved })] });
      assert.deepEqual(await read("ann"), [[["The minutes say zanzibar."], true], second]);
      assert.deepEqual(await read("bo"), [[[""], true], second]);
      assert.deepEqual(
        w.keeps(FILINGS_PACKAGE, "zanzibar").filter((table) => !table.endsWith("proposed")),
        [],
      );

      w.here.hold = true;
      const kept = await forgets(w, at(0), "confidential");
      assert.equal(kept.ok ? "gone" : kept.code, "hold_in_place");
      assert.deepEqual(await forgets(w, at(0), "unlawful_to_hold"), { ok: true, value: true });
      assert.deepEqual(w.keeps(FILINGS_PACKAGE, "zanzibar"), []);
      assert.deepEqual(await read("ann"), [[[""], true], second]);
      assert.deepEqual(await told("ann"), others);
      const { removed, next } = filingsExpungedUnderHold(filingsOf(w), null, 9);
      assert.deepEqual(
        removed.map(({ over, project, ground, by, hold }) => [over, project, ground, by, hold]),
        [[null, null, "unlawful_to_hold", "ann", "in_place"]],
      );
      assert.deepEqual(filingsExpungedUnderHold(filingsOf(w), next, 9), { removed: [], next });
      assert.deepEqual(await forgets(w, at(0), "unlawful_to_hold"), { ok: true, value: false });
    },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "why an AI pointed a sentence out is removed by nobody who isn't told it, nor are they told whether it stands":
    async (state, env) => {
      const w = world(state, env);
      const text = await stating(w, await opened(w, await entity(w, "office", "Harbour Master")), TEXT);
      const propose = async (sentence: string, why: string) =>
        (
          await w.done(aiIn(TIPS), proposeForFilings, {
            request: null,
            proposal: { text, version: 1, sentences: [{ sentence, for: "asserts_breach", why }] },
          })
        ).proposal ?? assert.fail("it is held");
      const [byAi, silent] = [await propose(FIRST, "The minutes say zanzibar."), await propose(SECOND, "")];
      runsOf(w).seesAll = (caller) => caller !== "bo";
      const removes = (who: Who, proposal: typeof byAi) =>
        w.refused(who, expungeFromFilings, {
          ...{ what: [{ proposal }], ground: { ground: "unlawful_to_hold" }, reason: "It may not be held." },
        });
      assert.deepEqual([await removes("bo", byAi), await removes("bo", silent)], ["nothing_there", "nothing_there"]);
      assert.equal(await removes("ann", silent), "nothing_there", "there is none");
      assert.equal((await readBy(w, text, "bo")).sentences[0]?.pointed.length, 1);
      assert.equal(await removes("ann", byAi), "accepted");
      assert.deepEqual(w.keeps(FILINGS_PACKAGE, "zanzibar"), []);
      // Gone, it answers him as it did, and she may repeat the act.
      assert.deepEqual([await removes("bo", byAi), await removes("ann", byAi)], ["nothing_there", "accepted"]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "why an AI pointed a sentence out is kept from an expunging as confidential while a hold stands anywhere in the team":
    async (state, env) => {
      const w = world(state, env);
      const text = await stating(w, await opened(w, await entity(w, "office", "Harbour Master")), TEXT);
      const propose = async (who: Who, sentence: string, why: string) =>
        (
          await w.done(who, proposeForFilings, {
            request: null,
            proposal: { text, version: 1, sentences: [{ sentence, for: "asserts_breach", why }] },
          })
        ).proposal ?? assert.fail("it is held");
      const byAi = await propose(aiIn(TIPS), FIRST, "The minutes say zanzibar.");
      const own = await propose("bo", SECOND, "It reads as a charge.");
      runsOf(w).seesAll = (caller) => caller === "ann";
      // No locks are registered in this world: with them these words go too, into a locked copy, and nobody is refused.
      w.here.hold = "elsewhere";
      const removes = (what: { readonly act: string } | { readonly proposal: string }, who: Who = "ann") =>
        w.refused(who, expungeFromFilings, {
          ...{ what: [what], ground: { ground: "confidential" }, reason: "It is secret." },
        });
      const kept = (...says: readonly string[]) => says.map((one) => w.keeps(FILINGS_PACKAGE, one).length > 0);
      assert.equal(await removes({ proposal: byAi }), "hold_in_place");
      assert.equal(await removes({ proposal: own }), "accepted");
      // The AI's words are of the version too: Ann, who is told them, is refused, and Bo isn't told that there are any.
      const version = { act: versionOf(w, text, 1).act };
      assert.equal(await removes(version), "hold_in_place");
      assert.equal(await removes(version, "bo"), "accepted");
      assert.deepEqual(kept(FIRST, "It reads as a charge.", "zanzibar"), [false, false, true]);
      w.here.hold = false;
      assert.equal(await removes({ proposal: byAi }), "accepted");
      assert.deepEqual(kept("zanzibar"), [false]);
    },
});
