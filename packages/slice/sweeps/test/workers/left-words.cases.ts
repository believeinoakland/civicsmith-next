// What a hold elsewhere in the team kept of an AI's proposals, once a member who isn't told their words removed what they
// are told: it goes for good by the answer for the whole team, and nobody who isn't told it can tell the day. Bo and Kit,
// once blind, aren't; Ann is. And what such a hold keeps as the document that an AI proposed to watch is expunged.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { askHold, tombstones } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { expungeStandingWords, type StandingWordsItem, stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStanding,
  declineStanding,
  openStandingProposals,
  proposedWordsExpungedUnderHold,
  proposeStanding,
  type StandingProposal,
} from "../../contract.ts";
import { type CallerName, SITE, TIPS, type World, world } from "./support.ts";

/** What has whoever is named propose to watch a document, and answers the proposal. */
const watchingOf = (w: World, document: Id<"INFO">) => async (who: CallerName, why: string) => {
  const about = { document, project: TIPS, page: "as_served", archiveSave: "declined", until: null } as const;
  const { proposal } = await w.done(who, proposeStanding, { request: null, proposal: { of: "watch", ...about, why } });
  return proposal ?? assert.fail("it was not held");
};

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "what a hold kept of an AI's proposals goes once none stands, by whichever act it was left, and whoever isn't told it reads the same before":
    async (state, env) => {
      const w = await world(state, env);
      /** Has the AI propose to watch a document, Kit set that aside, and Ann take it up; and answers it and its act. */
      const taken = async (path: string, why: string, reason: string, instead: string | null) => {
        const document = await w.fetched("ann", `${SITE}/${path}.txt`, `The council met on ${path}.\n`);
        const proposal: StandingProposal = {
          ...{ of: "watch", document, project: TIPS, page: "as_served", archiveSave: "declined", until: null },
          why,
        };
        w.clock.advance(1000);
        const { proposal: id } = await w.done("run", proposeStanding, { request: null, proposal });
        assert.ok(id !== null);
        await w.done("kit", declineStanding, { proposal: id, reason });
        const uptake =
          instead === null
            ? ({ uptake: "as_proposed" } as const)
            : ({ uptake: "edited", content: { ...proposal, why: instead } } as const);
        const { act } = await w.done("ann", acceptStanding, { proposal: id, taken: uptake });
        return { id, act: act ?? assert.fail("the act is not seen") };
      };
      // Why the first was proposed she leaves as it was, so it is hers; for the second she says something else.
      const named = await taken("may", "The clerk asked.", "Zanzibar is late.", null);
      const beneath = await taken("june", "Zanzibar asked.", "Zanzibar did not.", "It is due.");
      await w.done("ann", stopAct, { act: beneath.act, reason: "The clerk is away." });

      const told = async (who: CallerName) =>
        (await w.done(who, openStandingProposals, { request: null, after: null, limit: 50, aside: true })).items.map(
          (one): readonly [WorkProposalId, string, string | null, string | null] => [
            ...([one.id, one.proposal.why] as const),
            ...([one.aside?.reason ?? null, one.taken?.by ?? null] as const),
          ],
        );
      w.here.blind.add("bo").add("kit");
      assert.deepEqual(await told("kit"), [
        [beneath.id, "", "Zanzibar did not.", "ann"],
        [named.id, "The clerk asked.", "Zanzibar is late.", "ann"],
      ]);
      w.here.holds.set("whole", true);
      const removes = (item: StandingWordsItem) =>
        w.done("bo", expungeStandingWords, { item, ground: { ground: "confidential" } });
      await removes({ proposal: named.id });
      await removes({ act: beneath.act, instead: null });
      const gone = [
        [beneath.id, "", null, "ann"],
        [named.id, "", null, "ann"],
      ];
      assert.deepEqual([await told("bo"), await told("kit")], [gone, gone]);
      assert.deepEqual(await told("ann"), [
        [beneath.id, "Zanzibar asked.", "Zanzibar did not.", "ann"],
        [named.id, "", "Zanzibar is late.", "ann"],
      ]);

      w.here.holds.set("whole", false);
      const takes = () => askHold(w.start.store, { form: "whole" }, (hold) => w.takeLeft(hold, 20));
      assert.deepEqual([await takes(), await takes()], [2, 0]);
      assert.deepEqual(w.holding("Zanzibar"), []);
      for (const who of ["bo", "kit", "ann"] as const) assert.deepEqual(await told(who), gone);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "why a member set an AI's proposal aside goes by their own act on the words of what came of it, though a hold keeps the rest":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", `${SITE}/may.txt`, "The council met in May.\n");
      const proposal: StandingProposal = {
        ...{ of: "watch", document, project: TIPS, page: "as_served", archiveSave: "declined", until: null },
        why: "Zanzibar asked.",
      };
      w.clock.advance(1000);
      const { proposal: id } = await w.done("run", proposeStanding, { request: null, proposal });
      assert.ok(id !== null);
      await w.done("kit", declineStanding, { proposal: id, reason: "It came late." });
      const taken = { uptake: "edited", content: { ...proposal, why: "It is due." } } as const;
      const { act } = await w.done("ann", acceptStanding, { proposal: id, taken });
      assert.ok(act !== null);
      await w.done("ann", stopAct, { act, reason: "The clerk is away." });

      w.here.blind.add("kit");
      w.here.holds.set("whole", true);
      await w.done("kit", expungeStandingWords, { item: { act, instead: null }, ground: { ground: "confidential" } });
      assert.deepEqual(w.holding("It came late."), []);
      assert.notDeepEqual(w.holding("Zanzibar asked."), []);
      w.here.holds.set("whole", false);
      const takes = () => askHold(w.start.store, { form: "whole" }, (hold) => w.takeLeft(hold, 20));
      assert.deepEqual([await takes(), await takes()], [1, 0]);
      assert.deepEqual(w.holding("Zanzibar asked."), []);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "why an AI proposed to watch a document is kept by a hold elsewhere as that is expunged as confidential, till none stands":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.fetched("ann", `${SITE}/may.txt`, "The council met in May.\n");
      const watching = watchingOf(w, document);
      const [kits, anns] = [await watching("run", "Zanzibar asked."), await watching("run", "Zanzibar again.")];
      await watching("run", "Zanzibar waits.");
      await watching("bo", "The clerk asked.");
      await w.done("kit", declineStanding, { proposal: kits, reason: "Zanzibar did not." });
      await w.done("ann", declineStanding, { proposal: anns, reason: "It came late." });

      const stands = (...says: readonly string[]) => says.map((one) => w.holding(one).length > 0);
      w.here.holds.set("whole", true);
      await w.expunge(document, { ground: "confidential" });
      await w.settle();
      assert.deepEqual(stands("The clerk asked.", "It came late."), [false, false]);
      assert.deepEqual(stands("Zanzibar asked.", "Zanzibar did not.", "Zanzibar again.", "Zanzibar waits."), [
        ...[true, true, true, true],
      ]);
      for (const aside of [true, false]) {
        const asked = { request: null, after: null, limit: 9, aside };
        assert.deepEqual((await w.done("ann", openStandingProposals, asked)).items, []);
      }
      w.here.holds.set("whole", false);
      const takes = () => askHold(w.start.store, { form: "whole" }, (hold) => w.takeLeft(hold, 20));
      assert.deepEqual([await takes(), await takes()], [3, 0]);
      assert.deepEqual(w.holding("Zanzibar"), []);
      const last = tombstones(w.start.store, 0, 1000).tombstones.at(-1);
      assert.deepEqual([last?.table, last?.by, last?.ground], ["proposal", "ann", { ground: "confidential" }]);
      assert.deepEqual(proposedWordsExpungedUnderHold(w.sweeping, null, 9).expunged, []);
    },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "it goes a moment later where no hold stands, and at once with a document that may not be held, a hold elsewhere told of":
    async (state, env) => {
      const w = await world(state, env);
      const may = await w.fetched("ann", `${SITE}/may.txt`, "The council met in May.\n");
      const june = await w.fetched("ann", `${SITE}/june.txt`, "The council met in June.\n");
      await watchingOf(w, may)("run", "Zanzibar asked.");
      await watchingOf(w, june)("run", "Whistlejack asked.");
      await w.expunge(may, { ground: "confidential" });
      await w.settle();
      assert.deepEqual(w.holding("Zanzibar"), []);

      w.here.holds.set("whole", true);
      await w.expunge(june);
      assert.deepEqual(w.holding("Whistlejack"), []);
      await w.settle();
      assert.deepEqual(
        proposedWordsExpungedUnderHold(w.sweeping, null, 9).expunged.map((one) => [one.ground, one.by, one.hold]),
        [["unlawful_to_hold", "ann", "in_place"]],
      );
    },
});
