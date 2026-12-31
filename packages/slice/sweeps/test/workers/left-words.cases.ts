// What a hold elsewhere in the team kept of an AI's proposals, once a member who isn't told their words removed what they
// are told: it goes for good by the answer for the whole team, and nobody who isn't told it can tell the day. Bo and Kit,
// once blind, aren't; Ann is.
import assert from "node:assert/strict";
import { askHold } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { expungeStandingWords, type StandingWordsItem, stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptStanding,
  declineStanding,
  openStandingProposals,
  proposeStanding,
  type StandingProposal,
} from "../../contract.ts";
import { type CallerName, SITE, TIPS, world } from "./support.ts";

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
});
