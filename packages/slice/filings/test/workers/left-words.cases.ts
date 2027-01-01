// Why an AI pointed a sentence out, which a hold elsewhere in the team kept as a member who isn't told it removed the
// version with that sentence: it goes for good once none stands, and what the letter says stays. Bo isn't told it; Ann
// is. So it is only before locks are registered, as in this world: with them it goes with the version, into a locked
// copy.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, TIPS, type Who, type World } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  expungeFromFilings,
  FILINGS_PACKAGE,
  filingsExpungedUnderHold,
  openFilingsProposals,
  proposeForFilings,
} from "../../contract.ts";
import { readBy, stating } from "./cited.ts";
import { versionOf } from "./kept.ts";
import { runsOf, takesLeft } from "./runs.ts";
import { prepare } from "./saying.ts";
import { filingsOf, opened, world } from "./world.ts";

/** A letter that says what a document says, of which an AI points out that sentence and another; and that document. */
async function pointing(w: World) {
  const { office, document, determination } = await oneOfEach(w);
  const rests = [{ on: { determination }, as: "rests_on" }] as never;
  const action = await opened(w, office, { rests, tier: "file_freely" });
  const { text } = await prepare(w, action, "We wrote before. What you did: {{act}}");
  const sentences = [
    {
      sentence: "What you did: No lease was published in May.",
      for: "asserts_breach",
      why: "The minutes say zanzibar.",
    },
    { sentence: "We wrote before.", for: "asserts_breach", why: "It is a charge." },
  ] as const;
  await w.done(aiIn(TIPS), proposeForFilings, { request: null, proposal: { text, version: 1, sentences } });
  return document;
}
/** Whether anything holds what the document said, why the AI pointed that out, and why it did the other sentence. */
const keptOf = (w: World) =>
  ["published in May", "zanzibar", "It is a charge."].map((one) => w.keeps(FILINGS_PACKAGE, one).length > 0);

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

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
  "why an AI pointed out what a document filled is kept by a hold elsewhere as that is expunged, till none stands":
    async (state, env) => {
      const w = world(state, env);
      const document = await pointing(w);
      w.here.hold = "elsewhere";
      const ground = { ground: "confidential" } as const;
      await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
      await w.settle();
      assert.deepEqual(keptOf(w), [false, true, true]);
      w.here.hold = false;
      assert.deepEqual([await takesLeft(w), await takesLeft(w)], [1, 0]);
      assert.deepEqual(keptOf(w), [false, false, true]);
      const last = tombstones(w.holds(FILINGS_PACKAGE).store, 0, 1000).tombstones.at(-1);
      assert.deepEqual([last?.by, last?.ground], ["ann", ground]);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "it goes at once with a document that may not be held, and the hold elsewhere is told of": async (state, env) => {
    const w = world(state, env);
    const document = await pointing(w);
    w.here.hold = "elsewhere";
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await w.settle();
    assert.deepEqual(keptOf(w), [false, false, true]);
    assert.deepEqual(
      filingsExpungedUnderHold(filingsOf(w), null, 9).removed.map((one) => [one.over, one.ground, one.by, one.hold]),
      [[null, "unlawful_to_hold", "ann", "in_place"]],
    );
  },
});
