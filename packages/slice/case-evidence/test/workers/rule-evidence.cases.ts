// What a determination brings into a case though no finding cites it: that it is looked through and credited like any
// other document, that nobody is asked of what can't go, and that what is held back leaves nothing in what is reached.
import assert from "node:assert/strict";
import { recordShownGenuine } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { account, finding, hereOf, lookThrough, on, PAGE, reachOf } from "./support.ts";
import { evidenceOf, world } from "./world.ts";

const paper = (w: World) => capture(w, "https://port.example/lease", "The lease runs for ten years.");
/** Has determinations bring documents in, as the package above registers what reads them: each is told to whoever may see
 *  it, and that there is one to whoever may not (`unseenBy`). */
function determined(
  w: World,
  found: { documents: readonly string[] | null },
  question: string,
  unseenBy: Who | null = null,
): void {
  const answered = C.registerRuleEvidence(evidenceOf(w), (ctx, project, of) => {
    assert.equal(project, TIPS);
    if (found.documents === null) return null;
    const documents = ctx.caller === unseenBy ? [] : found.documents;
    return {
      documents: documents.map((document) => ({
        document: document as Id<string>,
        findings: of.findings.filter((one) => one === question),
        rows: [],
      })),
      unseen: documents.length < found.documents.length,
    };
  });
  assert.equal(answered.ok, true);
}
const reachedBy = (reach: C.CaseReach, document: string) =>
  reach.materials.find(({ material }) => material === document) ?? null;

export const Cases = casesObject({
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:9xr2xx — Choose how I am named for my observation in a case
  // canon:dd0nv6 — A relied-on finding on anonymous testimony or evidence is signed only beside an independent corroborating leg
  "minutes that no finding cites are looked through and credited, and nobody is asked of them while they can't go":
    async (state, env) => {
      const w = world(state, env);
      const question = await finding(w, [(await paper(w)).document]);
      const { document: minutes } = await bring(w, "The Board met. No vote was taken.\n", {}, "bo");
      await givenBySomeone(w, minutes, "bo");
      const seen = await account(w, "bo", "I read the minutes of all eleven meetings.");
      const draft = await draftOn(w, [{ question }]);
      const before = await reachOf(w, draft);
      assert.deepEqual([reachedBy(before, minutes), before.unread], [null, []]);
      assert.equal(await w.refused("ann", C.homeDetails, { ...on(draft), document: minutes }), "not_in_the_case");

      determined(w, { documents: [minutes, seen] }, question);
      const reach = await reachOf(w, draft);
      const { by, reliedOn } = reachedBy(reach, minutes) ?? assert.fail();
      assert.deepEqual([by, reliedOn, reach.withheld], [["determination"], true, false]);
      assert.notEqual((await lookThrough(w, draft, minutes)).checked, null);
      const theirs = (await w.done("ann", C.credits, { ...on(draft), ...PAGE })).credits.items;
      assert.equal(theirs.filter((one) => typeof one.for === "object").length, 2);

      // Nothing shows it genuine yet: bo is asked for what they wrote alone.
      assert.equal((await w.done("ann", C.askForCredits, on(draft))).asked, 1);
      const shown = { by: "issuer", who: "The Port", how: "The clerk confirmed the minutes in writing." } as const;
      await w.done("ann", recordShownGenuine, { document: minutes, shown, reason: "I asked the clerk." });
      assert.equal((await w.done("ann", C.askForCredits, on(draft))).asked, 1);
      assert.equal((await w.items("bo", C.CASE_EVIDENCE_PACKAGE)).length, 2);
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a document a determination brings out of the call's sight keeps its day, and one held back keeps none": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await finding(w, [(await paper(w)).document]);
    const { document: minutes } = await bring(w, "No vote was taken.\n", { limitedTo: [MINE] });
    await givenBySomeone(w, minutes);
    await w.pass(2 * DAY);
    const draft = await draftOn(w, [{ question }]);
    const found: { documents: readonly string[] | null } = { documents: [minutes] };
    determined(w, found, question, "bo");
    const daysOf = async (who: Who, reach: C.CaseReach) =>
      (await C.materialOf(evidenceOf(w), await w.as(who), reach, null)).days.length;

    const ann = await reachOf(w, draft, "ann");
    const bo = await reachOf(w, draft, "bo");
    assert.deepEqual([reachedBy(ann, minutes)?.seen, ann.withheld], [true, false]);
    assert.deepEqual([reachedBy(bo, minutes)?.seen, bo.withheld, bo.unread], [false, true, []]);
    assert.deepEqual([await daysOf("ann", ann), await daysOf("bo", bo)], [1, 1]);

    const asked = async (rules: NonNullable<C.ReachAsked["rules"]>) => {
      const findings = ann.findings.map((one) => ({ ...one, role: "relied_on" as const }));
      return await C.reachOf(evidenceOf(w), await w.as("ann"), { ...hereOf(w, draft), findings, rules });
    };
    const without = await asked({ allBut: [minutes as Id<string>] });
    assert.ok(!JSON.stringify(without).includes(minutes));
    assert.equal(await daysOf("ann", without), 0);
    // As it is composed at last, by what the outcomes stated name: the same as where there was no such document.
    const last = await asked({ these: [] });
    found.documents = [];
    assert.deepEqual(last, await reachOf(w, draft, "ann"));
    assert.deepEqual(last, without);

    found.documents = null;
    assert.deepEqual((await reachOf(w, draft, "ann")).unread, ["determinations"]);
    const again = C.registerRuleEvidence(evidenceOf(w), () => null);
    assert.equal(again.ok ? null : again.code, "rule_evidence_registered");
  },
});
