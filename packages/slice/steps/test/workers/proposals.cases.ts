// Steps that are proposed, by the assistant in a run or by a member who does the work asked for: held apart until a
// member decides.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { DUES, MINE, TIPS, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const FEES = "Who set the dock fees?";
const WORK = "Read the Board's minutes of June";
const WHY = "The agenda names the lease, and no vote is told.";
const on = (...questions: readonly string[]) => ({ on: "questions", questions }) as const;
const step = (work: string, place: C.StepPlaceAsked): C.StepProposal => ({ propose: "step", work, place, why: WHY });
const refer = (one: string, question: string): C.StepProposal => ({ propose: "refer", step: one, question, why: WHY });
type Name = "ann" | "bo" | "cy" | "dee" | "run" | "hidden" | "team";

const propose = async (w: World, proposal: C.StepProposal, who: Name = "team", request: string | null = null) =>
  (await w.done(who, C.proposeStep, { request: request as never, proposal })).proposal ?? assert.fail("not held");
const open = async (w: World, who: Name, given: object = {}) =>
  w.done(who, C.openStepProposals, { question: null, request: null, after: null, limit: 200, ...given });
const taking = (proposal: string, taken: object = { uptake: "as_proposed" }, more: object = {}) =>
  ({ proposal, taken, apart: [], project: null, ...more }) as never;

export const Cases = casesObject({
  // canon:1jm62j — The assistant never accepts; every write it makes is a proposal
  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "what is proposed is no step, and is labeled by who sent it": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const machine = await propose(w, step(WORK, on(question)));
    const own = await propose(w, step("Walk the harbor", on(question)), "bo");
    assert.deepEqual(await w.listed({ of: "question", question }), []);
    assert.deepEqual(
      (await open(w, "dee")).map((one) => [one.id, one.by, one.machine, one.proposal]),
      [
        [machine, "ai-1", true, step(WORK, on(question))],
        [own, "bo", false, step("Walk the harbor", on(question))],
      ],
    );
    assert.equal((await open(w, "dee", { after: machine })).length, 1);
    assert.equal((await open(w, "dee", { limit: 1 })).length, 1);
    assert.equal(await w.refused("run", C.acceptStep, taking(machine)), "assistant_fenced");
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a member takes one up as proposed, edited or in their own words, and the step says which": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const [first, second, third] = [
      await propose(w, step(WORK, on(question))),
      await propose(w, step("Walk the harbor", on(question))),
      await propose(w, step("Count the votes", on(question)), "bo"),
    ];
    const accept = async (proposal: string, taken?: object, more?: object) =>
      (await w.done("bo", C.acceptStep, taking(proposal, taken, more))).step;
    const one = await accept(first, { uptake: "as_proposed" }, { project: TIPS });
    assert.deepEqual([one.work.words, one.plannedBy, one.state, one.takenIn], [WORK, "bo", "planned", TIPS]);
    assert.deepEqual(one.proposed, { machine: true, taken: "as_proposed" });
    const edited = step("Walk the harbor at low tide", on(question));
    const two = await accept(second, { uptake: "edited", content: edited });
    assert.deepEqual(
      [two.work.words, two.proposed],
      [edited.propose === "step" && edited.work, { machine: true, taken: "edited" }],
    );
    const three = await accept(third, { uptake: "own_words", content: step("Ask who voted", on(question)) });
    assert.deepEqual(three.proposed, { machine: false, taken: "own_words" });
    assert.deepEqual(await open(w, "dee"), []);
    assert.equal(await w.refused("bo", C.acceptStep, taking(first)), "proposal_unknown");
    assert.equal(await w.refused("bo", C.declineStep, { proposal: first as never, reason: null }), "proposal_unknown");
    // Its step deleted, it names none and stays decided.
    await w.done("bo", C.deleteStep, { step: one.step, question });
    assert.deepEqual(
      w.keeps(one.step).filter((table) => table.endsWith("proposal")),
      [],
    );
  },

  // canon:ddebj4 — Before a step is created, an existing one doing the same work is looked for and referred to instead
  "what a step on the question does already is not proposed again; that a question refer to it is": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [lease, fees] = [await w.open(LEASE), await w.open(FEES)];
    const held = await w.plan(WORK, lease);
    const again = await w.ask("team", C.proposeStep, { request: null, proposal: step(`${WORK}!`, on(lease)) });
    assert.deepEqual(again, { ok: false, code: "step_held", items: [held] });
    const known = await w.ask("team", C.proposeStep, { request: null, proposal: refer(held, lease) });
    assert.deepEqual(known, { ok: false, code: "step_held", items: [held] });
    const proposal = await propose(w, refer(held, fees));
    // Of a new step the member still weighs those alike.
    const alike = await propose(w, step(WORK, on(fees)));
    // Of one question alone are answered the steps to be taken on it and those it is to refer to.
    const both = await propose(w, step("Walk the harbor", on(lease, fees)));
    const ids = async (question: string | null) => (await open(w, "bo", { question })).map(({ id }) => id);
    assert.deepEqual([await ids(fees), await ids(lease)], [[proposal, alike, both], [both]]);
    assert.equal((await ids(null)).length, 3);
    const refused = await w.ask("bo", C.acceptStep, taking(alike));
    assert.deepEqual(refused, { ok: false, code: "alike_unweighed", items: [held] });
    assert.equal(await w.refused("bo", C.acceptStep, taking(alike, undefined, { apart: [held] })), "accepted");
    const { step: referred } = await w.done("bo", C.acceptStep, taking(proposal, undefined, { project: DUES }));
    assert.deepEqual([referred.step, referred.place, referred.proposed], [held, on(lease, fees), null]);
    // One set aside is proposed again.
    await w.done("ann", C.setStepAside, { step: held, reason: null });
    assert.ok(await propose(w, step(WORK, on(lease))));
  },

  "each refusal of a proposal, and of a question's proposals, has its cause": async (state, env) => {
    const w = await world(state, env);
    const [lease, mine] = [await w.open(LEASE), await w.open("Is my rent lawful?", { project: MINE })];
    const team = await w.plan("List every lease the city signed", {});
    const placed = await w.plan("Hold the intake interview", { place: { on: "project", project: TIPS } });
    const asked = { question: mine, request: null, after: null, limit: 1 };
    assert.equal(await w.refused("bo", C.openStepProposals, asked), "question_unknown");
    const code = (proposal: C.StepProposal, who: Name = "ann") =>
      w.refused(who, C.proposeStep, { request: null, proposal });
    const many = Array.from({ length: C.STEP_QUESTIONS_MAX + 1 }, () => lease);
    assert.deepEqual(
      [
        await code(step(WORK, on("INQ-none"))),
        await code(step(WORK, on(mine)), "bo"),
        await code(step(WORK, on(lease, mine))),
        await code(step(WORK, { on: "project", project: DUES }), "bo"),
        await code(step(" ", on(lease))),
        await code({ ...step(WORK, on(lease)), why: "" }),
        await code(refer("STEP-none", lease)),
        await code(refer(placed, lease)),
        await code(refer(team, mine)),
        await code(refer(team, "INQ-none")),
        await code(step(WORK, on(...many))),
      ],
      [
        "question_unknown",
        "question_unknown",
        "seen_apart",
        "project_absent",
        "text_malformed",
        "text_malformed",
        "step_unknown",
        "seen_apart",
        "seen_apart",
        "question_unknown",
        "accepted",
      ],
    );
    assert.equal(
      await w.atDoor("ann", "propose_step", { request: null, proposal: { propose: "step" } }),
      "arguments_malformed",
    );
    const held = await propose(w, step("Count the votes", on(lease)));
    const wrong = { uptake: "edited", content: refer(team, lease) };
    assert.equal(await w.refused("bo", C.acceptStep, taking(held, wrong)), "arguments_malformed");
    w.here.idle.add("bo");
    assert.deepEqual(
      [
        await w.refused("bo", C.acceptStep, taking(held)),
        await w.refused("bo", C.declineStep, { proposal: held as never, reason: null }),
        await w.refused("bo", C.askForSteps, { over: "question", id: lease }),
      ],
      ["capability_missing", "capability_missing", "capability_missing"],
    );
  },

  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what a run over a hidden project proposes is seen there alone until a member takes it up": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const [hidden, usual] = [
      await propose(w, step(WORK, on(question)), "hidden"),
      await propose(w, step("Walk the harbor", on(question)), "run"),
    ];
    assert.deepEqual(
      (await open(w, "bo")).map((one) => one.id),
      [usual],
    );
    assert.deepEqual(
      (await open(w, "ann")).map((one) => one.id),
      [hidden, usual],
    );
    assert.equal(await w.refused("bo", C.acceptStep, taking(hidden)), "proposal_unknown");
    const { step: taken } = await w.done("ann", C.acceptStep, taking(hidden));
    const seen = await w.shown(taken.step, "bo");
    assert.deepEqual([seen.takenIn, seen.proposed], [null, { machine: true, taken: "as_proposed" }]);
    // One placed in a project is that project's to see.
    const placed = await propose(w, step("Hold the intake interview", { on: "project", project: TIPS }), "run");
    assert.deepEqual(
      (await open(w, "cy")).map((one) => one.id),
      [usual],
    );
    assert.ok((await open(w, "bo")).some((one) => one.id === placed));
  },

  "one set aside stands apart with who and why, and may be taken up, both acts kept": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const proposal = await propose(w, step(WORK, on(question)));
    const aside = await w.done("bo", C.declineStep, { proposal: proposal as never, reason: "It was done in May." });
    assert.deepEqual([aside.by, aside.reason], ["bo", "It was done in May."]);
    assert.deepEqual(await open(w, "bo"), []);
    assert.equal(
      await w.refused("ann", C.declineStep, { proposal: proposal as never, reason: null }),
      "proposal_unknown",
    );
    const hidden = await propose(w, step("Walk the harbor", on(question)), "hidden");
    await w.done("ann", C.declineStep, { proposal: hidden as never, reason: null });
    const apart = async (who: Name, about: readonly string[] | null = null) =>
      (await open(w, who, { aside: true, about })).map((one) => [
        one.id,
        one.aside?.by,
        one.aside?.reason,
        one.taken?.by,
      ]);
    const [first, second] = [
      [proposal, "bo", "It was done in May."],
      [hidden, "ann", null],
    ];
    const both = [
      [...first, undefined],
      [...second, undefined],
    ];
    assert.deepEqual([await apart("ann", [question]), await apart("bo")], [both, [both[0]]]);
    assert.deepEqual([await apart("ann", [MINE]), await apart("bo", [MINE])], [[both[1]], []]);
    for (const one of [proposal, hidden]) await w.done("ann", C.acceptStep, taking(one));
    assert.equal(await w.refused("ann", C.acceptStep, taking(proposal)), "proposal_unknown");
    assert.deepEqual(await apart("ann"), [
      [...first, "ann"],
      [...second, "ann"],
    ]);
    // Though everybody sees the step, that a hidden project had set it aside is told there alone.
    assert.deepEqual([await apart("bo"), await open(w, "ann")], [[[...first, "ann"]], []]);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "a member asks what could be done next, and what comes back answers the request": async (state, env) => {
    const w = await world(state, env);
    const [lease, mine] = [await w.open(LEASE), await w.open("Is my rent lawful?", { project: MINE })];
    const code = (over: "question" | "project", id: string, who: Name = "bo") =>
      w.refused(who, C.askForSteps, { over, id });
    assert.deepEqual(
      [
        await code("question", mine),
        await code("project", DUES),
        await code("project", MINE),
        await code("question", lease, "run"),
      ],
      ["question_unknown", "project_absent", "project_absent", "assistant_fenced"],
    );
    const { request } = await w.done("bo", C.askForSteps, { over: "question", id: lease });
    assert.deepEqual(
      w.requests.map((one) => [one.id, one.kind, one.receiver, one.ask]),
      [[request, "steps_toward_answer", "propose_step", { over: "question", id: lease }]],
    );
    const answer = await propose(w, step(WORK, on(lease)), "bo", request);
    await propose(w, step("Walk the harbor", on(lease)), "bo");
    assert.deepEqual(
      (await open(w, "bo", { request })).map((one) => [one.id, one.request]),
      [[answer, request]],
    );
    assert.equal(await code("project", TIPS), "accepted");
  },
});
