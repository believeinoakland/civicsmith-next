// What a letter's page tells a member of approving it: with the page itself, by one check of its sentences, to those who may
// approve that version and for as long as it can be approved.
import assert from "node:assert/strict";
import { stateClock } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { readOutgoing } from "../../contract.ts";
import { textSeen } from "../../src/eyes.ts";
import { type Checked, checkedNow, latestOf } from "../../src/outgoing.ts";
import { codes } from "./cited.ts";
import { stateOf } from "./kept.ts";
import { approve, prepare, readAs, revise, send } from "./saying.ts";
import { opened, words, world } from "./world.ts";

const ASKS = "We ask for the $500 that the repair cost.";
const FIGURE = "The repair cost $90,000.";

export const Cases = casesObject({
  // canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  "the latest version of a letter says to a member what its approval meets, and to nobody of an older or a sent one; and an asking is told as what the team does":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const { text, sentences } = await prepare(w, action, `${FIGURE} ${ASKS}`);
      assert.deepEqual(
        sentences.map((one) => [one.words, one.as, codes(one)]),
        [
          [FIGURE, "fact", ["sentence_unsupported"]],
          [ASKS, "own_doing", []],
        ],
      );
      const approving = async (who: Who, version: number | null = null) =>
        (await w.done(who, readOutgoing, { text, version })).approving;
      const told = { refusedFor: [], details: [], lists: [], otherwise: [] };
      const stays = [
        { sentence: FIGURE, missing: "$90,000", said: null },
        { sentence: ASKS, missing: "$500", said: null },
      ];
      assert.deepEqual(await approving("ann"), { ...told, stays });
      // The assistant reads the letter, and approves nothing.
      assert.equal(await approving(aiIn(TIPS)), null);
      // Given back as it was told, the sentence is still one that asks, and its figure is asked about.
      const marks = [{ sentence: ASKS, as: "own_doing", cites: [], resolved: null }] as const;
      await revise(w, text, ASKS, { marks });
      assert.deepEqual(await approving("ann"), { ...told, stays: stays.slice(1) });
      assert.equal(await approving("ann", 1), null);
      const { approval } = await approve(w, text);
      await send(w, text, 2, (await bring(w, approval.file?.words ?? "")).document);
      assert.equal(await approving("ann"), null);
    },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "what was found of a letter's sentences is taken again while nothing that it rests on moved, and no longer once it did":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const { text } = await prepare(w, action, FIGURE);
      const ctx = await w.as("ann");
      const lacks = async (before: Checked | null) => {
        const seen = textSeen(stateOf(w), ctx, text) ?? assert.fail("a text not seen");
        const checked = await checkedNow(seen.eyes, latestOf(stateOf(w), seen.text), before);
        return { checked, lacks: checked.sentences.map((one) => one.lacks) };
      };
      const first = await lacks(null);
      assert.deepEqual(first.lacks, ["$90,000"]);
      const { judged } = first.checked;
      const told: Checked = {
        ...first.checked,
        judged: { ...judged, found: judged.found.map((one) => ({ ...one, lacks: "as it was given back" })) },
      };
      assert.deepEqual((await lacks(told)).lacks, ["as it was given back"]);
      const basis = {
        basis: "window",
        date: { value: "2027-01-15", precision: "day", zone: "America/Halifax" },
      } as const;
      const states = { says: words("Their answer"), basis, owedBy: "them", law: null, proposed: null } as const;
      await w.done("ann", stateClock, { action, entry: null, states });
      assert.deepEqual((await lacks(told)).lacks, ["$90,000"]);
      assert.equal((await readAs(w, text)).basisMoved, true);
    },
});
