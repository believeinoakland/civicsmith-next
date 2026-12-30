// What a determination brings into a case though no finding cites it: that it is looked through and credited like any
// other document, that nobody is asked of what can't go, and that what is held back leaves nothing in what is reached.
import assert from "node:assert/strict";
import { captureAddress } from "@civicsmith/intake-gathering";
import { recordShownGenuine } from "@civicsmith/intake-sources";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DAY, MINE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { pagesOf } from "@civicsmith/world/intake-fetch";
import { threatsOf } from "@civicsmith/world/intake-file-safety";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { account, finding, hereOf, lapsed, lookThrough, on, PAGE, pause, pinned, reachOf } from "./support.ts";
import { evidenceOf, world } from "./world.ts";
import { zipped } from "./zip.ts";

const paper = (w: World) => capture(w, "https://port.example/lease", "The lease runs for ten years.");
/** Has determinations bring documents in, as the package above registers what reads them: each is told to whoever may see
 *  it, and nothing is said of it to whoever may not (`unseenBy`). Answers by which chosen rules each was asked. */
function determined(
  w: World,
  found: { documents: readonly string[] | null },
  question: string,
  unseenBy: Who | null = null,
): readonly C.ReachAsked["chosen"][] {
  const asked: C.ReachAsked["chosen"][] = [];
  const answered = C.registerRuleEvidence(evidenceOf(w), (ctx, project, of) => {
    assert.equal(project, TIPS);
    asked.push(of.rules);
    if (found.documents === null) return null;
    return (ctx.caller === unseenBy ? [] : found.documents).map((document) => ({
      document: document as Id<string>,
      findings: of.findings.filter((one) => one === question),
      rows: [],
    }));
  });
  assert.equal(answered.ok, true);
  return asked;
}
const CHOSEN = [{ determination: "DETR-1", norm: "LAW-1", portion: null }] as unknown as C.ReachAsked["chosen"];
/** What the case of a draft reaches as whoever composes it asks. */
async function composing(w: World, draft: string, who: Who, rules: NonNullable<C.ReachAsked["rules"]>) {
  const { findings } = await reachOf(w, draft, who);
  const asked = findings.flatMap((one) => (one.entry === null ? [] : [{ ...one, role: "relied_on" as const }]));
  return await C.reachOf(evidenceOf(w), await w.as(who), {
    ...hereOf(w, draft),
    findings: asked,
    chosen: CHOSEN,
    rules,
  } as C.ReachAsked);
}
/** One document as the case may tell it, and why no outcome can be stated by it. */
async function carried(w: World, who: Who, reach: C.CaseReach, document: string) {
  await pause();
  const { materials, days } = await C.materialOf(evidenceOf(w), await w.as(who), reach, [document as Id<string>]);
  const [one] = materials;
  assert.ok(one !== undefined);
  return { one, why: C.cannotCarry(one), days: days.length };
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

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a document limited to projects that no finding cites is held back, and nothing tells of it whoever asks": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await finding(w, [(await paper(w)).document]);
    const { document: minutes } = await bring(w, "No vote was taken.\n", { limitedTo: [MINE] });
    await givenBySomeone(w, minutes);
    await w.pass(2 * DAY);
    const draft = await draftOn(w, [{ question }]);
    const without = { ann: await reachOf(w, draft, "ann"), bo: await reachOf(w, draft, "bo") };
    const found: { documents: readonly string[] | null } = { documents: [minutes] };
    const asked = determined(w, found, question, "bo");

    // No act here goes by it, not even to say that something is out of sight.
    for (const who of ["ann", "bo"] as const) {
      const reach = await reachOf(w, draft, who);
      assert.deepEqual(reach, without[who]);
      assert.equal(reach.withheld, false);
      assert.equal((await w.done(who, C.credits, { ...on(draft), ...PAGE })).withheld, false);
    }
    assert.equal(await w.refused("ann", C.homeDetails, { ...on(draft), document: minutes }), "not_in_the_case");
    assert.deepEqual((await w.done("ann", C.askForCredits, on(draft))).asked, 0);

    // Whoever composes finds it, and is told why only where they may see it.
    const ann = await composing(w, draft, "ann", { allBut: [] });
    const bo = await composing(w, draft, "bo", { allBut: [] });
    // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
    assert.deepEqual([asked[0], ...asked.slice(-2)], [[], CHOSEN, CHOSEN]);
    assert.deepEqual([reachedBy(ann, minutes)?.seen, reachedBy(bo, minutes)?.seen], [true, false]);
    const [toAnn, toBo] = [await carried(w, "ann", ann, minutes), await carried(w, "bo", bo, minutes)];
    assert.deepEqual([toAnn.why, toAnn.days], ["limited_to_projects", 1]);
    assert.deepEqual([toBo.why, toBo.days, toBo.one], ["not_told", 1, { material: minutes, is: "unseen" }]);

    // Held back it leaves no trace: the same as where there was no such document, for either.
    const rounds = [{ allBut: [minutes as Id<string>] }, { these: [] }];
    for (const who of ["ann", "bo"] as const)
      for (const rules of rounds) {
        const last = await composing(w, draft, who, rules);
        assert.deepEqual(last, without[who]);
        assert.equal((await C.materialOf(evidenceOf(w), await w.as(who), last, null)).days.length, 0);
      }

    found.documents = null;
    assert.deepEqual((await reachOf(w, draft, "ann")).unread, ["determinations"]);
    const again = C.registerRuleEvidence(evidenceOf(w), () => null);
    assert.equal(again.ok ? null : again.code, "rule_evidence_registered");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "one that a finding cites crosses as it did, and one limited once it is in a held case ends that case": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document: letter } = await bring(w, "The Board approved the lease.\n", { limitedTo: [MINE] });
    const question = await finding(w, [letter], "Was there a vote?", MINE);
    const { document: minutes } = await bring(w, "No vote was taken.\n");
    const shown = { by: "issuer", who: "The Port", how: "The clerk confirmed it in writing." } as const;
    for (const document of [letter, minutes])
      await w.done("ann", recordShownGenuine, { document, shown, reason: "I asked the clerk." });
    const draft = await draftOn(w, [{ question }]);
    determined(w, { documents: [letter, minutes] }, question);

    const reach = await reachOf(w, draft);
    assert.deepEqual(reachedBy(reach, letter)?.by, ["leg", "determination"]);
    assert.equal((await carried(w, "ann", reach, letter)).why, null);
    assert.equal((await carried(w, "ann", reach, minutes)).why, null);

    const { pins } = await pinned(w, draft);
    assert.deepEqual(await lapsed(w, draft, pins), []);
    await limit(w, minutes, [MINE]);
    for (const who of ["ann", null] as const) assert.deepEqual(await lapsed(w, draft, pins, who), ["material_removed"]);
    // Who may not see it is told that something is, and not which.
    const told = C.evidenceStill(evidenceOf(w), await w.as("bo"), hereOf(w, draft), pins).lapsed;
    assert.deepEqual(
      told.filter(({ why }) => why === "material_removed"),
      [{ why: "material_removed", material: null }],
    );
    assert.deepEqual(
      told.filter(({ material }) => material !== null),
      [],
    );
    assert.equal(reachedBy(await reachOf(w, draft), minutes), null);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  "an archive waits while a file in it is scanned or cut, and can't go once one was found unsafe": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await finding(w, [(await paper(w)).document]);
    const draft = await draftOn(w, [{ question }]);
    const threat = bytesOf("The Board met in June.");
    const archives: string[] = [];
    determined(w, { documents: archives }, question);
    /** Captures an archive, and answers each reason that kept it from travelling, firing after firing, with what came of it. */
    const kept = async (address: string, file: Uint8Array) => {
      pagesOf(w).set(address, { type: "application/zip", body: zipped([["a.txt", file]]) });
      const ended = await w.done("ann", captureAddress, {
        address,
        page: "as_served",
        weighing: { classification: "fact", criticality: "supporting" },
        purpose: { question: null, project: null },
        archiveSave: "declined",
        signIn: null,
      });
      assert.ok(ended.outcome === "captured");
      archives.push(ended.document);
      const read = async () => {
        const { one, why } = await carried(w, "ann", await reachOf(w, draft), ended.document);
        const { travels } = "own" in one ? one : assert.fail(one.is);
        return { as: travels.as === "cannot" ? `archive ${travels.why}` : travels.as, why };
      };
      const seen: Awaited<ReturnType<typeof read>>[] = [];
      for (let firing = 0; firing < 12; firing += 1) {
        if ((await read()).as === "unchecked") await lookThrough(w, draft, ended.document);
        const now = await read();
        if (JSON.stringify(now) !== JSON.stringify(seen.at(-1))) seen.push(now);
        await w.settle(1);
      }
      return seen;
    };
    threatsOf(w).set(sha256(threat), ["Eicar-Test"]);
    // The file inside is scanned a firing after the archive is, and is an archive to be opened too.
    const inner = zipped([["c.txt", bytesOf("No vote was taken in May.")]]);
    const waited = [
      { as: "held", why: null },
      { as: "archive held", why: null },
    ];
    assert.deepEqual(await kept("https://port.example/a.zip", inner), [
      ...waited,
      // Anybody could get it, so nobody need look through what is in it.
      { as: "whole", why: null },
    ]);
    assert.deepEqual(await kept("https://port.example/b.zip", threat), [
      ...waited,
      { as: "archive held", why: "no_copy" },
    ]);
  },
});
