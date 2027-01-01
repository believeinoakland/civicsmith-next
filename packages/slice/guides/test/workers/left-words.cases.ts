// Why an AI's proposal was set aside, which a hold kept as somebody removed its text, taken for good once no hold stands.
import assert from "node:assert/strict";
import { askHold, tombstones } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptGuideProposal,
  expungeGuideWords,
  openGuideProposals,
  readGuide,
  setAsideGuideProposal,
} from "../../contract.ts";
import { act, type CallerName, given, holdsText, item, look, propose, reading, refuses, world } from "./support.ts";

const LATE = "The mayor was late.";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  "why an AI's guide was set aside goes once no hold stands, and its writer, who isn't told all, reads the same before":
    async (state) => {
      let isElsewhere = true;
      const w = await world(state, { holds: async (over) => isElsewhere && over.form === "whole" });
      const sent = (words: string) => propose(w, "annRun", reading("meeting_minutes", item("Quorum", words)));
      const [gone, stands] = [await sent("Look for who was late"), await sent("Look for who voted")];
      await act(w, "eve", setAsideGuideProposal, { proposal: gone, reason: LATE });
      await act(w, "eve", setAsideGuideProposal, { proposal: stands, reason: "Nobody voted." });
      const taken = { uptake: "as_proposed" } as const;
      const { id } = await act(w, "ann", acceptGuideProposal, { proposal: gone, taken });

      for (const who of ["ann", "eve"] as const) w.blind.add(w.ctx[who].caller);
      const removal = { item: { proposal: gone }, ground: { ground: "confidential" } } as const;
      await act(w, "ann", expungeGuideWords, removal);
      const aside = async (who: CallerName) =>
        (await look(w, who, openGuideProposals, { request: null, after: null, limit: 50, aside: true })).items;
      /** What the one who removed the text and the one who wrote why are told: as of one of which nothing is left. */
      const reads = async () => {
        for (const who of ["ann", "eve"] as const)
          await refuses(w, who, expungeGuideWords, removal, "nothing_to_expunge");
        return [await aside("ann"), await aside("eve")];
      };
      const before = await reads();
      assert.equal(holdsText(w, LATE), true);
      // Whoever may be told all of it is told what keeps it.
      w.blind.clear();
      await refuses(w, "ann", expungeGuideWords, removal, "hold_in_place");

      isElsewhere = false;
      const takes = () => askHold(w.start.store, { form: "whole" }, (hold) => w.takesLeft(hold, 20));
      assert.deepEqual([await takes(), await takes()], [1, 0]);
      assert.deepEqual([holdsText(w, LATE), holdsText(w, "Nobody voted.")], [false, true]);
      assert.notEqual(given(await look(w, "bo", readGuide, { guide: id })).guide.body, null);
      const last = tombstones(w.start.store, 0, 100).tombstones.at(-1);
      assert.deepEqual([last?.by, last?.ground], ["ann", { ground: "confidential" }]);
      for (const who of ["ann", "eve"] as const) w.blind.add(w.ctx[who].caller);
      assert.deepEqual(await reads(), before);
    },
});
