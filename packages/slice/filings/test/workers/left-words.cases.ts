// Why an AI pointed a sentence out, which a hold elsewhere in the team kept as a member who isn't told it removed the
// version with that sentence: it goes for good once none stands, and what the letter says stays. Bo isn't told it; Ann is.
import assert from "node:assert/strict";
import { tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, type Who } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { expungeFromFilings, FILINGS_PACKAGE, openFilingsProposals, proposeForFilings } from "../../contract.ts";
import { readBy, stating } from "./cited.ts";
import { versionOf } from "./kept.ts";
import { runsOf, takesLeft } from "./runs.ts";
import { opened, world } from "./world.ts";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why an AI pointed out a sentence that was removed goes once no hold stands, and nobody reads anything else for it":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master"));
      const text = await stating(w, action, "You took it. You kept it.");
      const propose = async (version: number, sentence: string, why: string) => {
        const sentences = [{ sentence, for: "asserts_breach", why }] as const;
        const sent = { request: null, proposal: { text, version, sentences } };
        return (await w.done(aiIn(TIPS), proposeForFilings, sent)).proposal ?? assert.fail("it is held");
      };
      const byAi = await propose(1, "You took it.", "The minutes say zanzibar.");
      await stating(w, action, "You kept it.", { of: text });
      await propose(2, "You kept it.", "It is a charge.");

      runsOf(w).seesAll = (caller) => caller === "ann";
      w.here.hold = "elsewhere";
      const removes = (who: Who, what: { readonly act: string } | { readonly proposal: string }) =>
        w.refused(who, expungeFromFilings, {
          ...{ what: [what], ground: { ground: "confidential" }, reason: "It is secret." },
        });
      assert.equal(await removes("bo", { act: versionOf(w, text, 1).act }), "accepted");
      assert.equal(await removes("ann", { proposal: byAi }), "hold_in_place");
      const kept = () =>
        ["You took it.", "zanzibar", "It is a charge."].map((one) => w.keeps(FILINGS_PACKAGE, one).length > 0);
      assert.deepEqual(kept(), [false, true, true]);

      w.here.hold = false;
      const reads = async () => {
        assert.equal(await removes("bo", { proposal: byAi }), "nothing_there");
        const asked = { request: null, after: null, limit: 9 };
        const of = async (who: Who) => [await readBy(w, text, who), await w.done(who, openFilingsProposals, asked)];
        return [await of("ann"), await of("bo")];
      };
      const before = await reads();
      assert.deepEqual([await takesLeft(w), await takesLeft(w)], [1, 0]);
      assert.deepEqual(kept(), [false, false, true]);
      assert.deepEqual(await reads(), before);
      const last = tombstones(w.holds(FILINGS_PACKAGE).store, 0, 100).tombstones.at(-1);
      assert.deepEqual([last?.by, last?.ground], ["bo", { ground: "confidential" }]);
    },
});
