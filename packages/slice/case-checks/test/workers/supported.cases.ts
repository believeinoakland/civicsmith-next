// What was connected in support of a claim of a case and the case leaves out: its owners are shown it, and the case itself
// says nothing of it.
import assert from "node:assert/strict";
import { withdrawLeg } from "@civicsmith/slice-citing";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { cited } from "@civicsmith/world/slice-inquiry";
import { publicationOf } from "@civicsmith/world/slice-publication";
import type * as C from "../../contract.ts";
import { whatMoved } from "../../contract.ts";
import { composed, drafted, finding, type Id, judged, kept, worded } from "./support.ts";
import { checksOf, world } from "./world.ts";

const MINUTES = "The Board met in May.\n\nThe lease was approved without a vote.";
const MEMO = "No vote was taken.\n\nNobody asked for one.";
const REASON = "The minutes say it better.";

const told = async (w: World, of: C.CaseComposed) =>
  (await judged(w, of)).notices.flatMap((one) => {
    if (one.notice === "evidence_left_out") return assert.fail("it is told as evidence against the claim");
    if (one.notice !== "support_left_out") return [];
    const { finding: on, of: opens, thing, from } = one;
    return [{ on, opens, from, isWhole: thing?.is === "document" ? thing.place === null : null }];
  });

export const Cases = casesObject({
  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  "what was connected in support of a claim and is left out is shown to the owners, and the case says nothing of it":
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
      const first = await compose();
      assert.deepEqual(await told(w, first), []);

      // All of a document of which the case cites a part as support is in the case; a passage of another isn't, whether
      // it was withdrawn or stands in the question since. One that nobody may publish is told of by its id alone.
      const place = { document: memo, place: paragraph(0) };
      const leg = await cited(w, question, place);
      await w.pass(SECOND);
      await w.done("ann", withdrawLeg, { question, leg, reason: REASON } as never);
      await cited(w, question, { document, place: null });
      const limited = async (project: Id<string>, name: string) =>
        (await bring(w, `No vote was taken, as ${name} has it.`, { name, limitedTo: [project] })).document;
      const tips = await limited(first.asked.draft.project as Id<string>, "tips.txt");
      await cited(w, question, { document: tips, place: paragraph(0) }, { limited: true });
      // What only Ann's other project sees is told of nowhere.
      const dues = await limited(DUES as Id<string>, "dues.txt");
      await cited(w, question, { document: dues, place: paragraph(0) }, { limited: true });

      const second = await compose();
      assert.deepEqual(await told(w, second), [
        { on: question, opens: tips, from: "basis", isWhole: null },
        { on: question, opens: memo, from: "withdrawn", isWhole: false },
      ]);
      // It is no part of what the case says, so nothing that was prepared falls by it.
      assert.equal(second.evidence.facts.leftOut ?? null, null);
      const { causes } = whatMoved(checksOf(w), kept(first), null);
      assert.ok(!causes.includes("left_out_changed"), String(causes));
    },
});
