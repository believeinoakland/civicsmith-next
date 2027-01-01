// How a case says that a paper a member brought in reached the team: an office gave it, or nobody did; and that nothing
// the member wrote of it then goes along.
import assert from "node:assert/strict";
import { filesInArchive } from "@civicsmith/intake-gathering";
import type { GivenAs } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINUTE, value, type World } from "@civicsmith/world";
import { bring, gatheringOf } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { composed, drafted, finding, judged, tarred, wants } from "./support.ts";
import { world } from "./world.ts";

const JANE = "Jane, a friend";
const CLERK = "the Town Clerk's office";
const CERTIFICATE = "No vote was taken before 1 September 2026.";
const TEAM = { member: { level: "team" } };

/** Brings a paper in as handed over by whom the words say, in the hand of somebody the custody notes name. */
const handed = (w: World, from: string, gave?: GivenAs, file: string | Uint8Array = CERTIFICATE) =>
  bring(w, file, {
    arrival: {
      came: "given",
      from,
      where: { custody: `${JANE} kept it in a drawer` },
      ...(gave !== undefined && { gave }),
    },
  });
/** The case over a finding that rests on the paper, what it states of the paper, and the checks it fails. */
async function stated(w: World, document: string) {
  const made = await composed(w, await drafted(w, [await finding(w, [document])], [document]));
  const [one] = made.evidence.facts.materials ?? assert.fail(`no material: ${wants(made).join(", ")}`);
  if (one === undefined || one.is === "observation") assert.fail("no document");
  const { faults, notices } = await judged(w, made);
  const all = JSON.stringify([made.evidence, made.document, faults, notices]);
  assert.ok(!all.includes("Jane") && !all.includes("drawer"), "what the member wrote goes nowhere");
  return { one, custody: one.custody.map(({ who, did }) => [who, did]), failed: faults.map(({ check }) => check) };
}

export const Cases = casesObject({
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "what an office gave is told with the office and who brought it in, and the case lacks nothing of how it came":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await handed(w, CLERK, "office");
      const { one, custody, failed } = await stated(w, document);
      assert.deepEqual(one.source, { named: CLERK, basis: "gave_it" });
      assert.deepEqual(custody, [
        [{ named: CLERK }, "gave it to the team"],
        [TEAM, "brought it into the team's record"],
      ]);
      const [first] = one.custody;
      assert.ok(first !== undefined && "at" in first && first.at === null, "nobody knows when they handed it over");
      assert.ok(!failed.includes("custody_incomplete"));
    },

  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "what nobody gave is told as the member took it, without the name they wrote, and the case lacks nothing of how it came":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await handed(w, JANE, "no_one");
      const { one, custody, failed } = await stated(w, document);
      assert.deepEqual(one.source, { named: "the team", basis: "consent" });
      assert.deepEqual(custody, [[TEAM, "took it from a public place, and brought it into the team's record"]]);
      assert.ok(!failed.includes("custody_incomplete"));
    },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "where somebody unnamed gave the same paper first, an office's arrival alone is told and no hour of theirs": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await handed(w, JANE, "person");
    await givenBySomeone(w, document);
    const before = new Date(w.clock.now()).toISOString().slice(0, 16);
    await w.pass(90 * MINUTE);
    assert.equal((await handed(w, CLERK, "office")).document, document);
    const { one, custody } = await stated(w, document);
    assert.deepEqual(one.source, { named: CLERK, basis: "gave_it" });
    assert.equal(custody.length, 2);
    assert.ok(!JSON.stringify(one).includes(before), "the hour at which theirs came");
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  "a paper that stood in the archive of somebody unnamed, and that an office gave by itself, isn't said to have been cut from any":
    async (state, env) => {
      const w = world(state, env);
      const archive = await handed(w, JANE, "person", tarred({ "certificate.txt": CERTIFICATE }));
      const { entries } = value(filesInArchive(gatheringOf(w), archive.document, null, 10));
      const [document] = entries.items.flatMap(({ state: is }) => ("document" in is ? [String(is.document)] : []));
      await w.pass(90 * MINUTE);
      assert.equal((await handed(w, CLERK, "office")).document, document);
      const { one, custody } = await stated(w, document ?? "");
      assert.deepEqual(one.source, { named: CLERK, basis: "gave_it" });
      assert.deepEqual(custody, [
        [{ named: CLERK }, "gave it to the team"],
        [TEAM, "brought it into the team's record"],
      ]);
    },
});
