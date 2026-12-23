// Removing for good the words a step or a proposal may not hold: wherever they show, on one of four grounds, and what
// a litigation hold does to it.
import assert from "node:assert/strict";
import { tombstones } from "@civicsmith/kernel-store";
import { expungeWords } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { CONFIDENTIAL, DUES, MINE, PAGE, TIPS, UNLAWFUL, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const SECRET = "Ask Dana Whitlock about her son";
const REASON = "It names a private person.";
type Name = "ann" | "bo" | "cy" | "dee";
const expunge = async (
  w: World,
  step: string,
  what: readonly string[],
  given: Partial<{ ground: object; reason: string; who: Name }> = {},
) => {
  const { ground = CONFIDENTIAL, reason = REASON, who = "bo" } = given;
  const answer = await w.ask(who, C.expungeFromStep, { step, what, ground: ground as never, reason });
  return answer.ok ? "accepted" : answer.items === undefined ? answer.code : [answer.code, ...answer.items];
};
const planned = async (w: World, work = SECRET) => {
  const question = await w.open(LEASE);
  return { question, step: await w.plan(work, { place: { on: "questions", questions: [question] }, start: true }) };
};

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "a step's work goes wherever it shows, who did what stays, and a member words it anew": async (state, env) => {
    const w = await world(state, env);
    const { step } = await planned(w);
    const first = (await w.shown(step)).work.act;
    const reword = async (work: string) => {
      const was = (await w.shown(step)).work.act;
      return (await w.done("ann", C.rewordStep, { step, work, was })).step.work.act;
    };
    const plain = await reword("Ask the neighbor");
    await reword(SECRET);
    assert.equal(await expunge(w, step, [first]), "accepted");
    assert.deepEqual(w.keeps("Whitlock"), []);
    const shown = await w.shown(step, "dee");
    assert.deepEqual([shown.work.words, shown.state], [null, "under_way"]);
    assert.deepEqual(
      (await w.history(step)).map((one) => [one.did, one.by, one.wrote?.words]),
      [
        ["planned", "ann", null],
        ["started", "ann", undefined],
        ["reworded", "ann", "Ask the neighbor"],
        ["reworded", "ann", null],
        ["expunged", "bo", REASON],
      ],
    );
    const left = tombstones(w.stepsStore, 0, 100).tombstones;
    assert.equal(left.length, 2);
    assert.ok(left.every((one) => one.by === "bo" && one.ground.ground === "confidential"));
    assert.ok(!JSON.stringify(left).includes("Whitlock"));
    // It is alike to nothing until it has words again.
    assert.deepEqual((await w.done("ann", C.alikeSteps, { work: SECRET })).steps, []);
    assert.deepEqual(await expunge(w, step, [first, plain]), ["nothing_there", first]);
    await reword("Ask the neighbor's family");
    assert.equal((await w.shown(step)).work.words, "Ask the neighbor's family");
  },

  "a note, a reason, a wait's and a cost's words, and a day's go by the act that wrote each": async (state, env) => {
    const w = await world(state, env);
    const { step, question } = await planned(w, "Read the minutes");
    const judged = { step, question, outcome: "helped", note: "One note.", was: null } as const;
    await w.done("ann", C.judgeOutcome, judged);
    await w.done("ann", C.setStepDay, { step, day: "2026-12-30", why: "One why.", was: null });
    await w.done("ann", C.addStepCost, { step, amount: "3", currency: "USD", what: "One copy." });
    await w.done("ann", C.setStepWait, {
      step,
      awaited: { on: "document", what: "One letter.", address: null },
      project: null,
    });
    await w.done("ann", C.endStep, { step, note: "One end." });
    const wrote = (await w.history(step)).flatMap((one) => (one.wrote?.words?.startsWith("One") ? [one.act] : []));
    assert.equal(wrote.length, 5);
    assert.equal(await expunge(w, step, wrote), "accepted");
    assert.deepEqual(w.keeps("One "), []);
    const { outcomes, day, costs, waits, closed, totals } = await w.shown(step);
    assert.deepEqual(
      [outcomes[0]?.judged?.note?.words, day?.why?.words, costs[0]?.what.words, closed?.note?.words],
      [null, null, null, null],
    );
    assert.ok(waits[0]?.awaited.on === "document" && waits[0].awaited.what.words === null);
    assert.deepEqual(
      [outcomes[0]?.outcome, day?.day, totals],
      ["helped", "2026-12-30", [{ currency: "USD", amount: "3" }]],
    );
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a look the log has not taken goes from the step, and is never handed on; one it has goes by the log": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { step } = await planned(w, "Read the minutes");
    const words = { kind: "described", words: SECRET } as const;
    const kept = await w.look(step, { subject: words, note: "Her words." });
    assert.equal(await expunge(w, step, [kept.look]), "accepted");
    assert.deepEqual([w.keeps("Whitlock"), w.keeps("Her words")], [[], []]);
    await w.settle();
    const [gone] = await w.looked(step);
    assert.deepEqual(
      [gone?.subject, gone?.note?.words, gone?.logged],
      [{ kind: "described", words: null }, null, null],
    );

    const taken = await w.look(step, { subject: words, note: "Her words." });
    await w.settle();
    assert.deepEqual(await expunge(w, step, [taken.look]), ["nothing_there", taken.look]);
    const logged = (await w.looked(step))[1]?.logged;
    const args = { item: { look: String(logged?.id) }, ground: CONFIDENTIAL };
    await w.done("ann", expungeWords, args);
    const [, after] = await w.looked(step);
    assert.deepEqual([after?.subject, after?.note?.words], [{ kind: "described", words: null }, "Her words."]);
    const note = (await w.history(step)).filter((one) => one.did === "look_recorded").at(-1)?.act ?? "";
    assert.equal(await expunge(w, step, [note]), "accepted");
    assert.deepEqual(w.keeps("Her words"), []);
    // A look with neither words nor a note holds nothing.
    const bare = await w.look(step, { subject: { kind: "address", address: "https://city.example.org/a" } });
    assert.deepEqual(await expunge(w, step, [bare.look]), ["nothing_there", bare.look]);
  },

  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a look offered to the log before a stop is the log's, and never in both": async (state, env) => {
    const w = await world(state, env);
    const { step } = await planned(w, "Read the minutes");
    const look = await w.look(step, { subject: { kind: "described", words: SECRET } });
    // As a stop leaves it between the log's taking the look and the step's keeping the answer.
    const { sql } = state.storage;
    const [table] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_steps%_look'").toArray();
    sql.exec(`UPDATE "${table?.name}" SET handing = 1`);
    assert.deepEqual(await expunge(w, step, [look.look]), ["nothing_there", look.look]);
    assert.deepEqual(w.keeps("Whitlock"), []);
    const [taken] = await w.looked(step);
    assert.deepEqual(taken?.logged?.subject, { kind: "described", words: SECRET });
    await w.settle();
    assert.equal((await w.looked(step)).length, 1);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "a hold keeps what is confidential, by the project for its own step and by any for another": async (state, env) => {
    const w = await world(state, env);
    const { step } = await planned(w);
    const placed = await w.plan("Hold the interview with Dana", { place: { on: "project", project: TIPS } });
    const [act, own] = [(await w.shown(step)).work.act, (await w.shown(placed)).work.act];
    w.here.hold = "PROJ-other";
    assert.equal(await expunge(w, step, [act]), "hold_in_place");
    assert.equal(await expunge(w, placed, [own]), "accepted");
    w.here.hold = null;
    assert.equal(await expunge(w, step, [act]), "hold_unknown");
    assert.deepEqual(C.stepsExpungedUnderHold(w.steps, null, 10), { expunged: [], next: null });
    w.here.hold = true;
    assert.equal(await expunge(w, step, [act], { ground: UNLAWFUL }), "accepted");
    const { expunged, next } = C.stepsExpungedUnderHold(w.steps, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.step, one.ground, one.by, one.hold]),
      [[step, "unlawful_to_hold", "bo", "in_place"]],
    );
    assert.deepEqual(C.stepsExpungedUnderHold(w.steps, next, 10), { expunged: [], next });
  },

  "each refusal of an expunging has its cause, and nothing goes": async (state, env) => {
    const w = await world(state, env);
    const { step } = await planned(w);
    const mine = await w.open("Is my rent lawful?", { project: MINE });
    const hidden = await w.plan("Look up the rent board's rules", mine);
    await w.done("ann", C.setStepWait, { step, awaited: { on: "step", step: hidden }, project: null });
    const { act } = (await w.shown(step)).work;
    const unseen = (await w.history(step)).find((one) => one.did === "wait_set")?.act ?? "";
    const order = { ground: "court_order", order: " " };
    const demand = { ground: "lawful_demand", demandKind: "subpoena", demand: "No. 12" };
    assert.deepEqual(
      [
        await expunge(w, step, ["act-none"]),
        await expunge(w, step, [act, unseen]),
        await expunge(w, step, [act], { ground: order }),
        await expunge(w, step, [act], { ground: { ...demand, demand: "" } }),
        await expunge(w, step, [act], { ground: demand }),
        await expunge(w, step, [act], { reason: " " }),
        await expunge(w, "STEP-none", [act]),
        await expunge(w, hidden, [act]),
      ],
      [
        ["nothing_there", "act-none"],
        ["nothing_there", unseen],
        "ground_incomplete",
        "ground_incomplete",
        "demand_kind_unlisted",
        "text_malformed",
        "step_unknown",
        "step_unknown",
      ],
    );
    const what = { step, what: [], ground: CONFIDENTIAL, reason: REASON };
    assert.equal(await w.atDoor("ann", "expunge_from_step", what), "arguments_malformed");
    assert.equal((await w.shown(step)).work.words, SECRET);
    const listed = { ...demand, demandKind: "records_act_order" };
    assert.equal(await expunge(w, step, [act], { ground: listed }), "accepted");
  },

  "an owner's message goes by who may read it": async (state, env) => {
    const w = await world(state, env);
    const { step, question } = await planned(w, "Buy the survey");
    await w.draw(TIPS, question);
    await w.draw(DUES, question);
    await w.done("ann", C.addStepCost, { step, amount: "3", currency: "USD", what: "The survey." });
    await w.settle();
    const { written } = await w.done("bo", C.writeToSharers, { step, text: SECRET });
    assert.deepEqual(await expunge(w, step, [written], { who: "ann" }), ["nothing_there", written]);
    assert.equal(await expunge(w, step, [written], { who: "cy" }), "accepted");
    assert.deepEqual(w.keeps("Whitlock"), []);
    const [shared] = (await w.done("cy", C.sharedCosts, { step, ...PAGE })).items;
    assert.deepEqual(
      shared?.messages.map((one) => [one.by, one.text.words]),
      [["bo", null]],
    );
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  "a proposal's words go in any state, and with the step's they came to be": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open(LEASE);
    const place = { on: "questions", questions: [question] } as const;
    const propose = async (work: string, who: "team" | "hidden" = "team") => {
      const proposal = { propose: "step", work, place, why: "Whitlock told the clerk." } as const;
      return (await w.done(who, C.proposeStep, { request: null, proposal })).proposal ?? assert.fail("not held");
    };
    const gone = (proposal: string, given: object = {}) =>
      w.refused("bo", C.expungeStepProposal, { proposal, ground: CONFIDENTIAL, reason: REASON, ...given });
    const [open, declined, taken, whole] = [
      await propose(SECRET),
      await propose("Ask the Whitlocks"),
      await propose("Visit the Whitlocks"),
      await propose("Write to the Whitlocks"),
    ];
    await w.done("ann", C.declineStep, { proposal: declined, reason: "Whitlock is a private person." });
    const accepting = { taken: { uptake: "as_proposed" }, apart: [], project: null } as const;
    const { step: kept } = await w.done("ann", C.acceptStep, { proposal: taken, ...accepting });
    const { step: went } = await w.done("ann", C.acceptStep, { proposal: whole, ...accepting, apart: [kept.step] });
    assert.deepEqual(
      [await gone("proposal-none"), await gone(open, { reason: " " })],
      ["nothing_there", "text_malformed"],
    );
    w.here.hold = true;
    assert.equal(await gone(open), "hold_in_place");
    assert.equal(await gone(open, { ground: UNLAWFUL }), "accepted");
    assert.deepEqual(
      C.stepsExpungedUnderHold(w.steps, null, 10).expunged.map((one) => [one.step, one.ground]),
      [[null, "unlawful_to_hold"]],
    );
    w.here.hold = false;
    assert.deepEqual(
      [await gone(declined), await gone(taken), await gone(open)],
      ["accepted", "accepted", "nothing_there"],
    );
    const asked = { request: null, after: null, limit: 10 };
    assert.deepEqual(await w.done("ann", C.openStepProposals, asked), []);
    // The step it became keeps its own words, which go by the step's act, and with them the proposal's.
    assert.equal((await w.shown(kept.step)).work.words, "Visit the Whitlocks");
    for (const one of [kept, went]) assert.equal(await expunge(w, one.step, [one.work.act]), "accepted");
    assert.deepEqual(w.keeps("Whitlock"), []);
    const hidden = await propose("Ask the family", "hidden");
    assert.equal(await gone(hidden), "nothing_there");
  },
});
