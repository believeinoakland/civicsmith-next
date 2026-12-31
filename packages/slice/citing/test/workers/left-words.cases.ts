// What a hold elsewhere in the team kept of an account that an AI suggested, once a member who isn't told its words removed
// what they are told: it goes for good by the answer for the whole team, and nobody who isn't told it can tell the day. Bo,
// once blind, isn't; Ann is.
import assert from "node:assert/strict";
import { askHold, tombstonesFor } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { questionHistory } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptSuggestedVersion,
  expungeFromQuestion,
  openSuggestedVersions,
  setAsideSuggestedVersion,
  suggestVersion,
  type VersionProposal,
} from "../../contract.ts";
import { SUGGESTED, TABLES } from "../../src/tables.ts";
import { asked, paragraph, proposed } from "./support.ts";
import { value, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";

export const Cases = casesObject({
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:m3nb22 — A count is a disclosure
  "what a hold kept of an AI's accounts goes once none stands, in the name of whoever left it, and whoever isn't told it reads the same before":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const question = await asked(w, "Was the port billed once?");
      const legsOn = (note: string): VersionProposal["legs"] => [
        { rests: { document, place: paragraph(1) }, role: "supports", note, limited: false },
      ];
      const suggested = async (who: "ai" | "ann", name: string, note: string) =>
        (await w.done(who, suggestVersion, proposed(question, legsOn(note), { name }))).proposal ??
        assert.fail("it was not held");
      const takes = async (proposal: WorkProposalId, given: Partial<VersionProposal>) => {
        const { proposal: content } = proposed(question, legsOn("The clerk wrote it."), given);
        await w.done("ann", acceptSuggestedVersion, { proposal, taken: { uptake: "edited", content } });
      };
      // Of the first Ann makes all but the note hers; of the second nothing, so that all of it is what a hold keeps.
      const part = await suggested("ai", "Part", "Zanzibar wrote it.");
      const whole = await suggested("ai", "Whole", "Zanzibar said so.");
      await suggested("ann", "Own", "It says so.");
      await w.done("bo", setAsideSuggestedVersion, { proposal: part, reason: "Zanzibar is no party." });
      await w.done("ann", setAsideSuggestedVersion, { proposal: whole, reason: "Zanzibar did not." });
      await takes(part, { name: "Part" });
      await takes(whole, { name: "Ours", description: "Our account.", claim: "The port was billed twice." });

      const listed = async (who: "ann" | "bo", aside: boolean) =>
        (await w.done(who, openSuggestedVersions, { question, request: null, after: null, limit: 50, aside }))
          .map((one) => [one.proposal.name, one.proposal.legs[0]?.note ?? null, one.aside?.reason ?? null])
          .sort((one, other) => String(one[0]).localeCompare(String(other[0])));
      const reads = async () => [
        await listed("bo", false),
        await listed("bo", true),
        await w.done("bo", questionHistory, { question, after: null, limit: 20 }),
      ];

      w.here.blind.add("bo");
      w.here.hold = "elsewhere";
      await w.done("bo", expungeFromQuestion, {
        ...{ question, seen: (await w.read(question)).seen, reason: "It is secret." },
        places: ["Part", "Ours"].map((version) => ({ at: "version", version }) as const),
        ground: { ground: "confidential" },
      });
      const his = await reads();
      assert.deepEqual(his.slice(0, 2), [[["Own", "It says so.", null]], []]);
      assert.deepEqual(await listed("ann", true), [
        ["", "Zanzibar wrote it.", null],
        ["Whole", "Zanzibar said so.", "Zanzibar did not."],
      ]);

      w.here.hold = false;
      const taken = () => askHold(w.own.store, { form: "whole" }, (hold) => w.takeLeft(hold, 20));
      assert.deepEqual([await taken(), await taken()], [2, 0]);
      assert.equal(JSON.stringify(TABLES.map(w.rows)).includes("Zanzibar"), false);
      assert.deepEqual(await reads(), his);
      assert.deepEqual(await listed("ann", true), []);
      // Each has one tombstone of the act that left it, and one of this.
      for (const proposal of [part, whole]) {
        const { tombstones } = value(tombstonesFor(w.own.store, SUGGESTED, { proposal }, 0, 10));
        assert.deepEqual(
          tombstones.map(({ by, ground }) => [by, ground.ground]),
          [
            ["bo", "confidential"],
            ["bo", "confidential"],
          ],
        );
      }
    },
});
