// A project and its questions: drawing on one, concluding for itself alone, taking that back, and what each member reads.
import assert from "node:assert/strict";
import { needs } from "@civicsmith/kernel-ops";
import { projectsDrawing, readQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DRAFTED, DUES, id, MINE, own, PAGE, TIPS, value, type World, world } from "./support.ts";

const WHY = "It bears on the matter.";

export const Cases = casesObject({
  // canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
  // canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
  // canon:sbm7k6 — A project's record of conclusions and withdrawals is append-only, and the latest entry is its stance
  "a project concludes for itself alone, takes it back, and its record keeps both": async (state, env) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    await w.draw(asked, "ann", DUES);
    const before = await w.done("ann", readQuestion, { question: asked });
    const other = await w.stance(asked, "ann", DUES);
    const made = await w.conclude(asked, "first", {
      falsifier: { stated: "A receipt." },
      comment: own("As I read it."),
    });
    assert.equal(made.state, "concluded");
    assert.equal(made.conclusion?.claim, "It was not paid.");
    assert.deepEqual(made.conclusion?.falsifier, { stated: "A receipt." });
    assert.equal(made.conclusion?.comment?.words, "As I read it.");
    assert.equal(made.stands?.version, "first");
    assert.deepEqual(await w.done("ann", readQuestion, { question: asked }), before);
    assert.deepEqual(await w.stance(asked, "ann", DUES), other);
    const taken = await w.done("bo", C.withdrawConclusion, {
      project: TIPS,
      question: asked,
      reason: WHY,
      was: made.act,
    });
    assert.deepEqual(
      [taken.stance.state, taken.stance.conclusion, taken.stance.stands?.version],
      ["open", null, "first"],
    );
    const { record } = await w.stance(asked);
    assert.deepEqual(
      record.items.map(({ did }) => did),
      ["withdrawn", "concluded", "drawn_on"],
    );
  },

  // canon:343836 — A write over a stale base is never silently applied
  // canon:5b31a1 — Concluding with no falsifier is refused unless the member explicitly says there is none
  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  "concluding refuses what the member did not see or account for, and accepts their own account": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    const was = await w.lastAct(asked);
    const args = { project: TIPS, question: asked, version: "first", falsifierDrafted: null, comment: null, was };
    const tries = (given: object) =>
      w.refused("bo", C.conclude, { ...args, falsifier: { none: true }, ...given } as never);
    assert.equal(await tries({ falsifier: { stated: " " } }), "falsifier_unaccounted");
    assert.equal(await tries({ falsifier: { stated: "One.\nTwo." } }), "falsifier_malformed");
    assert.equal(await tries({ version: "second" }), "version_unknown");
    assert.equal(await tries({ was: "act-0" }), "moved");
    await w.version(asked, "of ann", { accept: false });
    assert.equal(await tries({ version: "of ann" }), "version_not_accepted");
    await w.version(asked, "no claim", { claim: null });
    assert.equal(await tries({ version: "no claim" }), "claim_missing");
    await w.version(asked, "of bo", { accept: false, who: "bo", claim: "It was late." });
    const made = await w.conclude(asked, "of bo");
    assert.deepEqual([made.conclusion?.claim, made.stands?.holds], ["It was late.", true]);
    const { falsifier, by } = made.conclusion ?? {};
    assert.deepEqual(falsifier, { none: true, acceptedBy: by, acceptedAt: made.conclusion?.at });
    // Concluded, it is neither set aside nor made to stand elsewhere before that is taken back.
    const set = { project: TIPS, question: asked, reason: WHY, was: made.act };
    assert.equal(await w.refused("bo", C.setStance, { ...set, to: "deferred" }), "stance_concluded");
    assert.equal(await w.refused("bo", C.standOn, { ...set, version: "first" }), "stance_concluded");
  },

  // canon:cfwc8v — One project's deferral or dismissal of a question never affects another project
  // canon:37c2ek — A question can serve several projects, each with its own relationship to it
  "a question is set aside, taken up and left by one project, and inquiry is told what each draws on": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const asked = await w.question("Who signed the lease?");
    const { act } = await w.draw(asked);
    await w.draw(asked, "ann", DUES);
    const set = async (to: "open" | "deferred" | "left", was: string) =>
      (await w.done("bo", C.setStance, { project: TIPS, question: asked, to, reason: WHY, was })).stance;
    const deferred = await set("deferred", act);
    assert.deepEqual([deferred.state, deferred.aside?.why.words, deferred.questionState], ["deferred", WHY, "open"]);
    const left = await set("left", deferred.act);
    assert.equal((await w.stance(asked, "ann", DUES)).stance.state, "open");
    await w.settle();
    const drawing = () => projectsDrawing(w.inquiries, asked).map(({ project }) => project);
    assert.deepEqual(drawing(), [DUES]);
    const listed = async (states: readonly C.StanceState[] | null) =>
      (await w.done("bo", C.stances, { project: TIPS, states, ...PAGE })).items.map(({ stance }) => stance);
    assert.deepEqual([await listed(null), await listed(["left"])], [[], [left.stance]]);
    assert.equal((await w.draw(asked)).stance, left.stance);
    assert.equal((await w.done("bo", C.drawOn, { project: TIPS, question: asked })).already, true);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:rmtb4v — Silence is earned, and only a member re-points a reference
  "what moves under a conclusion is named until a member says that it stands, and again once it moves again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    const made = await w.conclude(asked, "first");
    assert.equal(made.lookAgain, false);
    const causes = async () => (await w.stance(asked)).lookAgain.causes.map(({ is }) => is);
    await w.move(asked, "first", "rejected");
    assert.deepEqual(await causes(), ["version_not_accepted"]);
    const { stance } = await w.stance(asked);
    assert.deepEqual([stance.state, stance.stands?.holds, stance.lookAgain], ["concluded", false, true]);
    await w.settle();
    assert.deepEqual(await w.told(), ["project_stance_moved: version_moved"]);
    const looked = await w.done("bo", C.lookedAgain, {
      project: TIPS,
      question: asked,
      note: own("It is still so."),
      was: made.act,
    });
    assert.deepEqual([looked.stance.lookAgain, await causes(), await w.told()], [false, [], []]);
    await w.move(asked, "first", "accepted");
    await w.move(asked, "first", "rejected");
    await w.settle();
    assert.deepEqual(await causes(), ["version_not_accepted"]);
  },

  // canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
  // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
  "a project's own statement changes its own reading alone, and its conclusion is a finding under its lens": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    await w.draw(asked, "ann", DUES);
    const statement = await w.scrutiny(TIPS);
    const { basis } = await w.done("ann", readQuestion, { question: asked });
    const leg = basis.legs[0]?.leg as string;
    const apply = async (effect: unknown) => ({
      project: TIPS,
      question: asked,
      leg,
      statement,
      effect: effect as never,
      was: await w.lastAct(asked),
    });
    const lowered = { did: "lowered", axis: "capture", to: "A" };
    assert.equal(await w.refused("bo", C.applyInProject, await apply(lowered)), "effect_malformed");
    const other = { ...(await apply({ did: "excluded" })), project: DUES, was: await w.lastAct(asked, DUES) };
    assert.equal(await w.refused("ann", C.applyInProject, other), "statement_not_in_force");
    const strength = async (project: string) => (await w.stance(asked, "ann", project)).reading.strength.capture.state;
    assert.equal(await strength(TIPS), "graded");
    const { applied } = await w.done("bo", C.applyInProject, await apply({ did: "excluded" }));
    assert.deepEqual([applied.length, applied[0]?.leg], [1, leg]);
    assert.deepEqual([await strength(TIPS), await strength(DUES)], ["unrated", "graded"]);
    const conclusion = (await w.conclude(asked, "first")).conclusion as NonNullable<C.StanceListed["conclusion"]>;
    assert.equal(conclusion.lens.lens.inForce, true);
    const source = C.findingsUnderLens(w.projects);
    w.clock.advance(1000);
    const [product] = source.page(null, 10).products;
    assert.deepEqual([product?.over, product?.project, product?.remakes], [asked, TIPS, null]);
    assert.deepEqual(
      [source.sees(await w.as("bo"), String(product?.id)), source.sees(await w.as("cy"), String(product?.id))],
      [true, false],
    );
    await w.done("bo", C.applyInProject, await apply(null));
    assert.equal(await strength(TIPS), "graded");
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:f0w48t — A non-participant asking about a discoverable project is told only that
  // canon:pf47py — An invited member who tries a joined member's act is told only joined members may, and to accept the invitation to proceed
  // canon:9vkpjy — Every act on a project checks the actor's own position
  "each caller reaches a project as far as their part in it goes, and a hidden one answers as none": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    const looks = async (who: Parameters<World["refused"]>[0], project: string) => [
      await w.refused(who, C.readProject, { project }),
      await w.refused(who, C.stances, { project, states: null, ...PAGE }),
      await w.refused(who, C.expungeFromProject, {
        project,
        acts: ["act-0"],
        ground: { ground: "confidential" },
        reason: WHY,
      } as never),
    ];
    const NONE = "PROJ-2026-dddddddddddddddd";
    assert.deepEqual(await looks("bo", MINE), await looks("bo", NONE));
    assert.deepEqual(await looks("bo", MINE), Array(3).fill("project_absent"));
    assert.deepEqual(await looks("cy", TIPS), Array(3).fill("not_joined"));
    assert.deepEqual(await looks("dee", DUES), Array(3).fill("project_absent"));
    // An administrator reads a discoverable project and changes nothing in it.
    assert.deepEqual(await looks("eve", TIPS), ["accepted", "accepted", "not_a_participant"]);
    assert.deepEqual((await looks("run", TIPS)).slice(0, 2), ["accepted", "accepted"]);
    assert.equal(await w.refused("run", C.readProject, { project: DUES }), "project_absent");
    assert.equal(await w.refused("run", C.drawOn, { project: TIPS, question: asked }), "assistant_fenced");
    // A screen is told beforehand what stands in the way of each act, by the member's part in the project.
    const waits = async (who: "bo" | "cy" | "ann", act: string) => {
      const all = await needs(w.above, await w.as(who), { kind: "project" as never, id: TIPS });
      return all.find(({ op }) => op.name === act)?.refusals.map(({ code }) => code);
    };
    assert.deepEqual(
      [await waits("bo", "declare_bar"), await waits("ann", "declare_bar"), await waits("cy", "draw_on_question")],
      [["not_an_owner"], [], ["not_joined"]],
    );
    // Whoever has no capability to contribute writes nothing, and one with no part in it learns no more by that.
    w.here.idle.add("bo");
    const args = { project: TIPS, question: asked };
    assert.equal(await w.refused("bo", C.drawOn, args), "capability_missing");
    assert.equal(await w.refused("bo", C.drawOn, { ...args, project: MINE }), "capability_missing");
  },

  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  // canon:gqpn6w — Concluding is per project, and one project's act never moves another's stance
  "the packages above read a stance with its reading, the versions taken, and what was done since": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Did the port pay?");
    const stated = { falsifier: { stated: "A receipt." }, falsifierDrafted: DRAFTED };
    await w.conclude(asked, "first", stated);
    const ctx = await w.as("bo");
    const { stance, reading } = value(await C.stanceOf(w.projects, ctx, TIPS, asked));
    assert.deepEqual([stance.conclusion?.falsifierDrafted, reading.supports], [DRAFTED, 1]);
    assert.deepEqual([...value(C.stancesTaken(w.projects, ctx, TIPS))], [[asked, "first"]]);
    const { changes, next } = C.projectChangedAfter(w.projects, TIPS, null, 10);
    assert.deepEqual(
      changes.map(({ did, question }) => [did, question]),
      [
        ["drawn_on", asked],
        ["concluded", asked],
      ],
    );
    assert.deepEqual(C.projectChangedAfter(w.projects, TIPS, next, 10).changes, []);
    assert.deepEqual(await C.stanceOf(w.projects, await w.as("bo"), MINE, asked), {
      ok: false,
      code: "project_absent",
    });
    const timeline = C.projectsTimeline(w.projects);
    assert.deepEqual(value(timeline(ctx, { over: [id("ENT-1")], from: null, to: null })), []);
  },
});
