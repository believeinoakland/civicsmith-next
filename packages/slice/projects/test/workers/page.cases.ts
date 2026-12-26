import assert from "node:assert/strict";
import { flagOn, onProject } from "@civicsmith/kernel-record";
import { readWatch } from "@civicsmith/slice-operations";
import { setStance, stancesNow } from "@civicsmith/slice-project-stances";
import { stopAct } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, MINE, MINUTE, TIPS, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { cited } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf, stancesOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { bare, condition, drawn, evidence, FIRST, flow, purchase, stated, workOf } from "./support.ts";
import { world } from "./world.ts";

const SITE = "https://harbor.example.gov";
const page = (w: World, who: Who = "ann") => w.done(who, C.readProject, { project: TIPS });
const flags = async (w: World, who: Who = "ann") => {
  const { items, withheld } = await w.done(who, C.flagsOn, { project: TIPS, ...FIRST });
  return { items, withheld };
};
const paper = async (w: World, name: string) =>
  String((await capture(w, `${SITE}/${name}.txt`, `What ${name} says of the tips.`)).document);
const whole = (document: string) => ({ document: document as never, place: null });

export const Cases = casesObject({
  // canon:8gg67j — A watched investigation's sources are monitored, and it is told once for each look that finds something new
  // canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
  "the watching is told each reader as they see it now, and a watch they may not see with no id": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [a, b, c] = [await paper(w, "a"), await paper(w, "b"), await paper(w, "c")];
    const question = await drawn(w, "Who took the tips?");
    await cited(w, question, whole(a));
    await cited(w, question, whole(b));
    await stated(w, "Whether the tips were shared.");
    await w.done("ann", C.setCondition, condition([evidence(question)]));
    await w.done("ann", C.watchWork, { project: TIPS, watched: true, reason: "It isn't settled." });
    const sources = async (who: Who) =>
      new Map(
        (await page(w, who)).watched?.sources.map((one) => [String(one.document), "why" in one ? one.why : one.watch]),
      );
    const seen = await sources("ann");
    const [first, second] = [String(seen.get(a)), String(seen.get(b))];
    for (const watch of [first, second]) assert.equal((await w.done("bo", readWatch, { watch })).watch, watch);

    // One whom a published case let in sees the documents, and none of the project's watches.
    aboveOf(w).opened.set(TIPS, "team");
    assert.equal(await w.refused("dee", readWatch, { watch: first }), "act_unknown");
    assert.deepEqual(
      [...(await sources("dee"))].sort(),
      [
        [a, null],
        [b, null],
      ].sort(),
    );
    await w.done("ann", stopAct, { act: second, reason: "It never changes." });
    await cited(w, question, whole(c));
    assert.deepEqual(
      [...(await sources("ann"))].sort(),
      [
        [a, first],
        [b, "stopped_by_member"],
        [c, "not_yet"],
      ].sort(),
    );
    // Why none stands is told of the watch to whoever may see it, and to nobody else.
    assert.deepEqual(
      [...(await sources("dee"))].sort(),
      [
        [a, null],
        [b, "not_yet"],
        [c, "not_yet"],
      ].sort(),
    );
    // What they may not see is left out, with neither its id nor why it isn't watched.
    const secret = String((await bring(w, "Told in confidence.", { limitedTo: [MINE] })).document);
    await cited(w, question, whole(secret), { limited: true });
    assert.equal((await sources("ann")).get(secret), "not_yet");
    assert.deepEqual([...(await sources("dee")).keys()].sort(), [a, b, c].sort());
  },

  // canon:tnxf4b — The removal of cited material is never silent
  // canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
  // canon:m3nb22 — A count is a disclosure
  "a question the condition names that moved flags the work, for whoever may be told of it, until they looked": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    await stated(w, "Whether the tips were shared.");
    await w.done("ann", C.setCondition, condition([evidence(question)]));
    const on = async (who: Who) => (await flags(w, who)).items.find((one) => one.on === "work");
    const look = (stamp: string, given: object = {}) => ({
      ...{ project: TIPS, on: "work", note: bare("Read it again."), seen: stamp },
      ...given,
    });
    assert.deepEqual([(await flags(w)).items, (await page(w)).flagged], [[], false]);
    assert.equal(await w.refused("ann", C.lookedAtFlag, look("work")), "not_flagged_here");
    await w.pass(MINUTE);
    await cited(w, question, whole(await paper(w, "a")));
    await w.settle();
    const first = await on("bo");
    assert.deepEqual(
      [first?.moved.map(({ source }) => source), first?.untold, first?.withheld],
      [[question], false, false],
    );
    assert.equal((await page(w, "bo")).flagged, true);
    assert.equal(await w.refused("dee", C.lookedAtFlag, look(String(first?.stamp))), "not_a_participant");
    assert.equal(
      await w.refused("bo", C.lookedAtFlag, look(String(first?.stamp), { on: "PWORK-x" })),
      "not_flagged_here",
    );

    // A leg on what bo may not see: nothing tells bo that anything moved, and his look leaves it to ann.
    await w.pass(MINUTE);
    const secret = String((await bring(w, "Told in confidence.", { limitedTo: [MINE] })).document);
    await cited(w, question, whole(secret), { limited: true });
    await w.settle();
    assert.deepEqual(await on("bo"), first);
    assert.equal(await w.refused("ann", C.lookedAtFlag, look(String(first?.stamp))), "moved");
    assert.deepEqual(await w.done("bo", C.lookedAtFlag, look(String(first?.stamp))), { cleared: true });
    assert.deepEqual(
      await flags(w, "bo").then(({ items, withheld }) => [items.filter((one) => one.on === "work"), withheld]),
      [[], false],
    );
    const second = await on("ann");
    assert.equal(second?.moved.length, 1);
    assert.deepEqual(await w.done("ann", C.lookedAtFlag, look(String(second?.stamp))), { cleared: true });
    assert.equal(await on("ann"), undefined);
    const looks = async (who: Who) =>
      (await w.done(who, C.wordsKept, { project: TIPS, ...FIRST })).items.filter((one) => one.on === "flag").length;
    assert.deepEqual([await looks("ann"), await looks("bo")], [2, 1]);
  },

  // canon:arfayn — Purging one record item leaves its observations, withheld from every member
  "a flag under which a purge left nothing that anybody could look at is gone within a day": async (state, env) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    await stated(w, "Whether the tips were shared.");
    await w.done("ann", C.setCondition, condition([evidence(question)]));
    await w.pass(MINUTE);
    const letter = await paper(w, "a");
    await cited(w, question, whole(letter));
    await w.settle();
    const record = onProject(w.holds(C.PROJECTS_PACKAGE).record(C.PROJECTS_TYPES), TIPS);
    const flag = () => flagOn(record, w.whole(), workOf(w, TIPS));
    assert.notDeepEqual(flag(), { ok: true, value: null });
    await w.purge(letter);
    assert.equal(
      (await flags(w)).items.find((one) => one.on === "work"),
      undefined,
    );
    await w.pass(DAY + MINUTE);
    assert.deepEqual(flag(), { ok: true, value: null });
  },

  // canon:2dqpv4 — The project's page always shows the objective, its condition and where the evidence stands
  // canon:tg3dnr — A project's states
  "the page tells each reader the project as far as they see it, and whether anything changed since it was closed":
    async (state, env) => {
      const w = world(state, env);
      const nothing = await page(w, "bo");
      assert.deepEqual(
        [nothing.objective, nothing.condition, nothing.progress.why, nothing.last],
        [null, null, "no_objective", { objective: null, condition: null, bar: null }],
      );
      const question = await drawn(w, "Who took the tips?");
      await drawn(w, "What did our source say?", MINE);
      await purchase(w);
      const pier = await entity(w, "body", "Pier one");
      const { statement } = await stated(w, "Whether the tips were shared.");
      const set = await w.done("ann", C.setCondition, condition([evidence(question), flow(pier)]));
      const shown = await page(w);
      assert.deepEqual([shown.questions.open, shown.withheld, shown.last.objective], [2, false, statement.act]);
      assert.equal(shown.last.condition, set.act);
      const less = await page(w, "bo");
      assert.deepEqual([less.questions.open, less.withheld, less.condition?.needs.length], [1, true, 2]);

      await w.pass(MINUTE);
      await w.done("ann", C.closeProject, { project: TIPS, as: "resolved", why: null, supersededBy: null });
      assert.deepEqual([(await page(w)).stage.stage, (await page(w)).changedSinceClosed], ["closed", false]);
      await w.pass(MINUTE);
      const was = String(stancesNow(stancesOf(w), TIPS, [question as never])[0]?.act);
      await w.done("bo", setStance, { project: TIPS, question, to: "deferred", reason: "Later.", was });
      const { changedSinceClosed, questions } = await page(w);
      assert.deepEqual([changedSinceClosed, questions.deferred], [true, 1]);
      await w.done("ann", C.reopenProject, { project: TIPS, reason: "A roll came in." });
      assert.equal((await page(w)).changedSinceClosed, false);
    },
});
