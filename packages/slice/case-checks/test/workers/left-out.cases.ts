// What a case says it leaves out of what the record holds against its claims, what its owners are told of that, and that a
// case prepared before is void once any of it moved.
import assert from "node:assert/strict";
import { setAsideSuggestedVersion, suggestVersion, withdrawLeg } from "@civicsmith/slice-citing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, SECOND, TIPS, value } from "@civicsmith/world";
import { capture, limit } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import * as C from "../../contract.ts";
import { composed, drafted, finding, type Id, judged, kept, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "The Board met in May.\n\nThe lease was approved without a vote.";
const MEMO = "A vote was taken by letter.\n\nEach member answered.\n\nThe letters were counted.";

export const Cases = casesObject({
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "a case names what was connected against its claim and what was set aside, though withdrawn since, and is void once either moves":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await capture(w, "https://port.example.gov/minutes", MINUTES);
      const { document: memo } = await capture(w, "https://port.example.gov/memo", MEMO);
      const question = await finding(w, [{ document, place: paragraph(1) }]);
      const draft = await drafted(w, [question], [document]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const compose = async () => {
        await w.pass(SECOND);
        return composed(w, draft, { as }, "ann", worded(question));
      };
      const isVoid = async (of: C.CaseKept) =>
        C.judgeCaseNow(checksOf(w), await w.as("ann"), of, null).moved.causes.includes("left_out_changed");

      const first = await compose();
      assert.ok(first.document !== null && !("leftOut" in first.document));
      const before = kept(first);
      assert.equal(await isVoid(before), false);

      // What cuts against the claim, connected and withdrawn again, is left out by name, and each owner is told.
      const leg = await cited(w, question, { document: memo, place: paragraph(0) }, { role: "cuts_against" });
      await w.pass(SECOND);
      assert.equal(await isVoid(before), true);
      await w.done("ann", withdrawLeg, { question, leg, reason: "It is of another lease." } as never);
      const second = await compose();
      const key = second.document?.findings[0]?.key;
      const [one, ...more] = second.document?.leftOut?.evidence ?? [];
      assert.ok(one?.thing.is === "document");
      assert.deepEqual([one.finding, more, second.document?.leftOut?.others], [key, [], false]);
      assert.ok(one.thing.title.includes("memo") && one.thing.place !== null);
      const { notices, faults } = await judged(w, second);
      assert.deepEqual(
        notices.flatMap((told) =>
          told.notice === "evidence_left_out" ? [[told.finding, told.of, told.from, told.named]] : [],
        ),
        [[question, memo, "withdrawn", true]],
      );
      assert.ok(!faults.some(({ check }) => check === "left_out_inconsistent" || check === "left_out_misstated"));
      const held = kept(second);
      assert.equal(await isVoid(held), false);

      // An AI's suggestion against the same claim is told apart from it once it was set aside, and never as evidence.
      const claim = second.document?.chain[0]?.claim;
      const legs = [
        {
          rests: { document: memo, place: paragraph(2) },
          role: "cuts_against",
          note: "They were counted.",
          limited: false,
        },
      ];
      const account = {
        question,
        derivedFrom: null,
        name: "Counted",
        description: "What the memo shows.",
        legs,
        claim,
      };
      const sent = { request: null, proposal: account };
      const { proposal } = await w.done(aiIn(TIPS as Id<string>), suggestVersion, sent as never);
      await w.done("ann", setAsideSuggestedVersion, { proposal, reason: "It is of another lease." } as never);
      const third = await compose();
      assert.equal(await isVoid(held), true);
      const said = third.document?.leftOut;
      assert.deepEqual(
        said?.suggestions.map(({ things, ...rest }) => [rest, things.map(({ says }) => says)]),
        [[{ finding: key, by: "ai", claim: null, reason: "It is of another lease." }, ["They were counted."]]],
      );
      assert.deepEqual([said?.evidence, said?.othersAside], [second.document?.leftOut?.evidence, false]);
      const last = kept(third);
      assert.ok((await judged(w, held)).faults.some(({ check }) => check === "left_out_misstated"));

      // Limited to this project, the memo is named no more: all that is said is that something was left out, and set aside.
      await limit(w, memo, [TIPS as Id<string>]);
      const fourth = await compose();
      const nothing = { rules: [], evidence: [], suggestions: [] };
      assert.deepEqual(fourth.document?.leftOut, { ...nothing, others: true, othersAside: true });
      assert.ok((await judged(w, last)).faults.some(({ check }) => check === "left_out_misstated"));
    },
});
