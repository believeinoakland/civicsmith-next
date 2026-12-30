// What a case says it leaves out never gives the name of somebody it tells of by title alone, nor a word of that name:
// Civicsmith writes it, so no owner could write it otherwise.
import assert from "node:assert/strict";
import { type ProposalsReadReader, setAsideSuggestedVersion, suggestVersion } from "@civicsmith/slice-citing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND, value, type World } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited, citingOf } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { composed, drafted, finding, type Id, worded } from "./support.ts";
import { NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const MINUTES = "The Board met in May.\n\nThe lease was approved without a vote.";
const CLAIM = "The lease was approved without a vote";
const NOTHING = { rules: [], evidence: [], suggestions: [] };

/** What had been read as something was suggested, which a world has nothing to tell by: nothing but what it names. */
function readNothingMore(w: World): void {
  const { given } = citingOf(w) as unknown as { readonly given: { proposalsRead: ProposalsReadReader } };
  given.proposalsRead = (_, proposals) => proposals.map(() => ({ read: [], cut: false }));
}

export const Cases = casesObject({
  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "a left-out document whose title has a name kept inside, and a suggestion whose reason has a word of it, are told of without either":
    async (state, env) => {
      const w = world(state, env);
      readNothingMore(w);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: memo } = await capture(w, "https://port.example.gov/tom-davis", "A vote was taken by letter.");
      const { document: letter } = await capture(w, "https://port.example.gov/letter", "The letters were counted.");
      const question = await finding(w, [{ document, place: paragraph(1) }], {}, CLAIM);
      const draft = await drafted(w, [question], [document]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const cites = [{ to: "finding", question }];
      const leftOut = async (told: object) => {
        await w.pass(SECOND);
        const people = [{ key: "a", name: "Tom Davis", basis: "act", beside: null, cites, told }];
        const { document: made } = await composed(w, draft, { as }, "ann", { ...worded(question), people } as never);
        const { rules, evidence, suggestions, others, othersAside } = made?.leftOut ?? {
          ...NOTHING,
          others: false,
          othersAside: false,
        };
        return [rules.length, evidence.length, suggestions.map(({ reason }) => reason), others, othersAside];
      };

      await cited(w, question, { document: memo, place: paragraph(0) }, { role: "cuts_against" });
      const legs = [
        { rests: { document: letter, place: paragraph(0) }, role: "cuts_against", note: null, limited: false },
      ] as const;
      const name = {
        question,
        derivedFrom: null,
        name: "By letter",
        description: "What it shows.",
        legs,
        claim: CLAIM,
      };
      const { proposal } = await w.done("ann", suggestVersion, { request: null, proposal: name });
      await w.pass(SECOND);
      const reason = "Davis says it is of another lease.";
      await w.done("ann", setAsideSuggestedVersion, { proposal: proposal ?? assert.fail("it was not held"), reason });

      // An order of a court may have it too, as a rule that the owners left out is called.
      const order = { norm: "STD-2026-aaaaaaaaaaaaaaaa" as Id<"STD">, title: "Port v. Davis", citedAs: "12 PC 34" };
      const named = [{ at: 0, ...order, portion: null, part: null }];
      slotsOf(w).determined = { ...NOTHING_DETERMINED, leftOut: { named, others: false } };
      assert.deepEqual(await leftOut({ is: "by_both", title: "the head" }), [1, 1, [reason], false, false]);
      assert.deepEqual(await leftOut({ is: "by_title", title: "the head" }), [0, 0, [], true, true]);
    },
});
