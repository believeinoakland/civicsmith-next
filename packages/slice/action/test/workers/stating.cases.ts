// What an action states as it is started: judged whole, and as the member who starts it may see it.
import assert from "node:assert/strict";
import { planStep, setStepAside, startStep } from "@civicsmith/slice-steps";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, member, project, TIPS, value } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { ACTION_TEXT_MAX, changeAction, createAction, judgeStated, type OverrideAsked } from "../../contract.ts";
import { actionsOf, move, shown, started, states, words, world } from "./world.ts";

const STOPS: OverrideAsked = {
  ground: { ground: "irreversible_act", what: words("The pier is torn down."), when: words("On Monday") },
  reason: words("Nothing can be done after."),
};

export const Cases = casesObject({
  // canon:c1m51v — Where the law's window is short, the refusal shows the window and a quick route to a determination
  // canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
  "what starting would come to is told whole, and is what starting then does": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const ann = await w.as("ann");
    const actions = actionsOf(w);
    const wrong = value(
      judgeStated(
        actions,
        ann,
        states("ENT-2026-zzzzzzzzzzzzzzzz", {
          ...{ kind: "grand_jury", claimsBreach: true, forStep: "STEP-2026-zzzzzzzzzzzzzzzz" },
          rests: [{ on: { question: "INQ-2026-zzzzzzzzzzzzzzzz" }, as: "rests_on" }],
        }),
      ),
    );
    assert.deepEqual(
      wrong.refusedFor.map(({ code }) => code),
      ["kind_unknown", "entity_unknown", "question_unknown", "breach_ungrounded", "step_unknown"],
    );
    assert.equal(wrong.kind, null);

    const first = await started(w, one.office);
    const over = await started(w, one.office);
    value(await move(w, over.action, { to: "abandoned" }));
    const given = states(one.office, {
      ...{ claimsBreach: true, override: STOPS },
      rests: [{ on: { determination: one.determination }, as: "rests_on" }],
    });
    const told = value(judgeStated(actions, ann, given));
    assert.deepEqual([told.refusedFor, told.openWithOffice], [[], [first.action]]);
    const { action } = await w.done("ann", createAction, given);
    assert.deepEqual(told.rests, action.rests);
    const said = (all: typeof told.discloses) =>
      all.map((it) => (it.discloses === "override" ? [it.reason.words, it.carriedSince] : it));
    assert.deepEqual(said(told.discloses), said(action.discloses));
    assert.equal(told.discloses.length, 2);
    assert.deepEqual([action.state, action.tier.stated, action.laws], ["planned", "undetermined", []]);
  },
  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:hcfewr — Publishing a case opens what it carries; the rest of a hidden project's thinking is the publisher's choice
  "an act is for whoever takes part, and tells anybody else no more than they may know": async (state, env) => {
    const w = world(state, env, {
      projects: { [TIPS]: project(["ann"], ["bo"], { hidden: true }), [DUES]: project(["ann"], ["cy"]) },
      members: { ann: member(), bo: member(), cy: member(), dee: member({ contributes: false }) },
    });
    const office = await entity(w, "office", "Harbour Master");
    const { action, seen } = await started(w, office);
    const renaming = { action, seen, change: { set: "name", name: words("Another") } } as const;
    assert.equal(await w.refused("cy", changeAction, renaming), "action_unknown");
    assert.equal(await w.refused("cy", createAction, states(office)), "project_absent");
    assert.equal(await w.refused("dee", createAction, states(office, { project: null })), "capability_missing");
    const follows = { action, entry: null };
    assert.equal(await w.refused("cy", createAction, states(office, { project: DUES, follows })), "action_unknown");
    assert.deepEqual(
      value(judgeStated(actionsOf(w), await w.as("cy"), states(office, { project: DUES }))).openWithOffice,
      [],
    );

    // Whom a published case alone lets in reads the action, and acts on nothing.
    aboveOf(w).opened.set(TIPS, "team");
    assert.equal((await shown(w, action, "cy")).name.words, "The lease of the pier");
    assert.equal(await w.refused("cy", changeAction, renaming), "not_a_participant");
    assert.equal(await w.refused("cy", createAction, states(office, { project: DUES, follows })), "not_a_participant");
    // An assistant looks over what starting would come to, and starts nothing.
    assert.equal(judgeStated(actionsOf(w), await w.as(aiIn(TIPS)), states(office)).ok, true);
    await w.done("bo", changeAction, renaming);
  },
  // canon:01a54q — An action is addressed to a role, never to a private individual
  // canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
  "each thing named is of its place's kind, and one the member may see": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const person = await entity(w, "person", "Rosa Quay");
    const paper = await entity(w, "institution", "The Ellery Tide");
    const refused = (given: Parameters<typeof states>[1]) => w.refused("ann", createAction, states(office, given));
    const press = { is: "press", role: "City desk", name: "R. Quay" } as const;
    assert.equal(await refused({ to: { is: "office", office: person } }), "addressee_refused");
    assert.equal(await refused({ to: { ...press, outlet: person } }), "addressee_refused");
    assert.equal(await refused({ to: { is: "organization", role: "Counsel", of: person } }), "addressee_refused");
    await started(w, office, { to: { ...press, outlet: paper } });

    const { document } = await bring(w, "A letter of the port.");
    const rests = [{ on: { document }, as: "rests_on" }] as const;
    assert.equal(await refused({ rests: [...rests, ...rests] }), "too_many");
    await limit(w, document, [DUES]);
    assert.equal(await w.refused("bo", createAction, states(office, { rests })), "document_unknown");

    const long = await w.ask(
      "ann",
      createAction,
      states(office, { name: words("a".repeat(ACTION_TEXT_MAX.note + 1)) }),
    );
    assert.deepEqual(
      (long as { readonly facts?: readonly { readonly name: string; readonly value?: unknown }[] }).facts?.map(
        ({ name, value: told }) => [name, told],
      ),
      [
        ["field", undefined],
        ["size", 501],
        ["bound", 500],
      ],
    );
  },
  // canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
  "an action is started for a step that somebody started": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { step } = await w.done("ann", planStep, {
      ...{ work: "Ask for the lease.", place: { on: "project", project: TIPS }, project: TIPS },
      ...{ day: null, apart: [], start: false },
    });
    const forStep = step.step;
    assert.equal(await w.refused("ann", createAction, states(office, { forStep })), "step_not_started");
    await w.done("ann", startStep, { step: forStep, takeOver: false });
    assert.equal((await started(w, office, { forStep })).step, forStep);
    const other = await w.done("ann", planStep, {
      ...{ work: "Count the boats at the pier.", place: { on: "project", project: TIPS }, project: TIPS },
      ...{ day: null, apart: [], start: false },
    });
    // Set aside before anybody started it, it is still nobody's.
    await w.done("ann", setStepAside, { step: other.step.step, reason: null });
    assert.equal(
      await w.refused("ann", createAction, states(office, { forStep: other.step.step })),
      "step_not_started",
    );
  },
});
