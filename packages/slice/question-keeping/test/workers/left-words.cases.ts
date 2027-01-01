// What a hold elsewhere in the team kept of an AI's words, once a member who isn't told them removed what they are told: it
// goes for good by the answer for the whole team, and nobody who isn't told it can tell the day. Bo and Cy, once blind,
// aren't; Ann is.
import assert from "node:assert/strict";
import { askHold } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actsHeld, actsTold } from "../../contract.ts";
import { asked, type Ctx, expunged, holding, open, wrote } from "./support.ts";
import { value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "what a hold kept of an AI's words in a question's history goes once none stands, and whoever isn't told it reads the same before":
    async (state, env) => {
      const w = await world(state, env);
      const [ai, ann, bo, cy] = [await w.as("assistant"), await w.as("ann"), await w.as("bo"), await w.as("cy")];
      const raising = { words: "Did Zanzibar pay?", surfaced: { instances: [], why: "Two dates differ." } };
      const raised = asked(w, ai, raising);
      const plainer = { said: { reason: "Zanzibar is no party." } };
      const reworded = wrote(w, bo, raised, "reworded", { words: "Did they pay?" }, plainer);
      const late = { said: { reason: "Zanzibar did not." } };
      const { id } = wrote(w, cy, reworded, "set_aside", { state: "deferred" }, late);
      const reads = (who: Ctx) => [
        w.read(who, id).words,
        w.read(who, id).aside?.reason,
        actsTold(w.held, who, actsHeld(w.held, id, null, 50)).map((one) => [
          ...[one.did, one.reason, one.words, one.removed],
        ]),
      ];
      const removed = ["expunged", "Not ours to hold", null, false];
      const surfaced = ["surfaced", null, null, false];

      w.blind.add("bo").add("cy");
      const alone = { form: "bundle", bundle: id } as const;
      value(await expunged(w, bo, w.read(bo, id), [], { ground: "confidential" }, null, alone));
      // Why he worded it otherwise was his own, and is gone at once for everybody.
      assert.deepEqual(holding(state, "Zanzibar is no party."), []);
      const change = ["reworded", null, null, true];
      assert.deepEqual(reads(bo), [
        ...["Did they pay?", null],
        [removed, ["set_aside", null, null, false], change, surfaced],
      ]);
      assert.deepEqual(reads(cy), [
        ...["Did they pay?", null],
        [removed, ["set_aside", null, null, true], change, surfaced],
      ]);
      assert.deepEqual(reads(ann), [
        ...["Did they pay?", "Zanzibar did not."],
        [
          removed,
          ["set_aside", "Zanzibar did not.", null, false],
          ["reworded", null, "Did Zanzibar pay?", true],
          surfaced,
        ],
      ]);

      // Two lines, and the digest by which the same question is found again, though it was worded anew since.
      wrote(w, ann, w.read(ann, id), "reworded", { words: "Who paid?" });
      const [his, theirs] = [reads(bo), reads(cy)];
      const takes = () => askHold(w.start.store, { form: "whole" }, (hold) => w.takeLeft(hold, 2));
      assert.deepEqual([await takes(), await takes(), await takes()], [2, 1, 0]);
      assert.deepEqual(holding(state, "Zanzibar"), []);
      assert.deepEqual([reads(bo), reads(cy), reads(ann)], [his, theirs, theirs]);

      // Ann removes why it was raised, and Bo's reason with it, so her act has two lines: of the first nothing is left, and
      // she goes on reading her reason there, though she lose sight of what the run had read.
      value(await expunged(w, ann, w.read(ann, id), [{ at: "surfaced_why" }], { ground: "confidential" }));
      w.blind.add("ann");
      const hers = actsTold(w.held, ann, actsHeld(w.held, id, null, 2)).map(({ did, reason }) => [did, reason]);
      assert.deepEqual(hers, [
        ["expunged", null],
        ["expunged", "Not ours to hold"],
      ]);
      assert.equal(await takes(), 0);
      assert.equal(value(open(w, ai, raising)).already, false);

      // Another act of hers takes that reason, though a hold stands elsewhere: it is her own.
      value(await expunged(w, ann, w.read(ann, id), [], { ground: "confidential" }, null, alone));
      const later = actsTold(w.held, ann, actsHeld(w.held, id, null, 3)).map((one) => [one.reason, one.removed]);
      assert.deepEqual(later, [
        ["Not ours to hold", false],
        [null, false],
        [null, true],
      ]);
      assert.equal(await takes(), 0);
    },

  "the digest of an AI's words stays while a member's own words in the history are the same": async (state, env) => {
    const w = await world(state, env);
    const [ai, ann, bo] = [await w.as("assistant"), await w.as("ann"), await w.as("bo")];
    const raising = { words: "Did Zanzibar pay?", surfaced: { instances: [], why: "Two dates differ." } };
    const reworded = wrote(w, bo, asked(w, ai, raising), "reworded", { words: "Did they pay?" });
    const { id } = wrote(w, ann, reworded, "reworded", { words: raising.words });
    w.blind.add("bo");
    const alone = { form: "bundle", bundle: id } as const;
    value(await expunged(w, bo, w.read(bo, id), [], { ground: "confidential" }, null, alone));
    wrote(w, ann, w.read(ann, id), "reworded", { words: "Who paid?" });
    // The AI's own line alone goes.
    const takes = () => askHold(w.start.store, { form: "whole" }, (hold) => w.takeLeft(hold, 2));
    assert.deepEqual([await takes(), await takes()], [1, 0]);
    assert.equal(value(open(w, ai, raising)).already, true);
  },
});
