// A sentence that an AI pointed out, for a member from whom something that its run had read is kept: it holds an approval
// back and is resolved as for anybody, and why it was pointed out is told by nothing. Bo is that member; Ann sees it all.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { FILINGS_PACKAGE, openFilingsProposals, proposeForFilings } from "../../contract.ts";
import { mark, readBy, stating } from "./cited.ts";
import { runsOf } from "./runs.ts";
import { approving } from "./saying.ts";
import { opened, words, world } from "./world.ts";

const FIRST = "You took it.";
const SECOND = "You kept it.";
const TEXT = `${FIRST} ${SECOND}`;
const WHY = "The minutes say zanzibar.";

export const Cases = casesObject({
  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "a sentence that an AI pointed out waits for a member who isn't told why, and what they say of it resolves it for all":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const text = await stating(w, action, TEXT);
      const sentences = [{ sentence: FIRST, for: "asserts_breach", why: WHY }] as const;
      const { proposal } = await w.done(aiIn(TIPS), proposeForFilings, {
        request: null,
        proposal: { text, version: 1, sentences },
      });
      runsOf(w).seesAll = (caller) => caller !== "bo";
      /** The sentences for which an approval is refused until they are resolved; what is open; and each sentence as read. */
      const told = async (who: Who) => [
        (await approving(w, text, who)).refusedFor
          .filter(({ code }) => code === "sentence_unresolved")
          .flatMap((one) => one.sentences),
        (await w.done(who, openFilingsProposals, { request: null, after: null, limit: 9 })).map((one) => [
          one.id,
          one.proposal.sentences,
        ]),
        (await readBy(w, text, who)).sentences.map(({ pointed, resolved }) => [
          pointed.map((one) => [one.for, one.phrase]),
          resolved?.covers ?? null,
        ]),
      ];
      const standing = (why: string) => [
        [FIRST],
        [[proposal, [{ sentence: FIRST, for: "asserts_breach", why }]]],
        [
          [[["asserts_breach", why]], null],
          [[], null],
        ],
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [standing(WHY), standing("")]);

      const marks = [mark(FIRST, { resolved: { stands: words("They did.") } })];
      await stating(w, action, TEXT, { of: text, marks }, "bo");
      const settled = (why: string) => [
        [],
        [],
        [
          [[["asserts_breach", why]], true],
          [[], null],
        ],
      ];
      assert.deepEqual([await told("ann"), await told("bo")], [settled(WHY), settled("")]);
      // The version that Bo wrote holds nothing of why.
      assert.deepEqual(
        w.keeps(FILINGS_PACKAGE, "zanzibar").filter((table) => !table.endsWith("proposed")),
        [],
      );
    },
});
