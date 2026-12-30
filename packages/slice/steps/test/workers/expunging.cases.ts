// Removing for good the words a step or a proposal may not hold: wherever they show, on one of four grounds, and what
// a litigation hold does to it.
import assert from "node:assert/strict";
import { tombstones } from "@civicsmith/kernel-store";
import { carryLook, expungeWords, looksUnder } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, CONFIDENTIAL, DUES, id, MINE, PAGE, TIPS, UNLAWFUL, type World, world } from "./support.ts";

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

/** Leaves a waiting look as a stop does between the log's taking it and the step's keeping the answer, and answers its id
 *  in the log. */
const stopped = (w: World, state: DurableObjectState, step: string, look: C.StepLook): string => {
  const { sql } = state.storage;
  const [table] = sql.exec("SELECT name FROM sqlite_master WHERE name LIKE '%slice_steps%_look'").toArray();
  sql.exec(`UPDATE "${table?.name}" SET handing = 1 WHERE look = ?`, look.look);
  const by = { by: actor("ann"), class: "interface", run: null } as const;
  const { at, level, state: looked } = look;
  const taken = carryLook(w.looks, C.STEPS_PACKAGE, look.look, by, {
    ...{ at, level, state: looked, subject: look.subject as never, authority: { kind: "step", act: id(step) } },
    ...{ governed: false, condition: null, bound: null, result: null, change: null, detail: null },
  });
  return taken.ok && taken.value.logged === "row" ? taken.value.look : assert.fail(JSON.stringify(taken));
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
    const logged = stopped(w, state, step, look);
    assert.deepEqual(await expunge(w, step, [look.look]), ["nothing_there", look.look]);
    assert.deepEqual(w.keeps("Whitlock"), []);
    const [taken] = await w.looked(step);
    assert.deepEqual([taken?.logged?.id, taken?.logged?.subject], [logged, { kind: "described", words: SECRET }]);
    await w.settle();
    assert.equal((await w.looked(step)).length, 1);
  },

  // canon:2frjyx — The log keeps one append site, beside the captures; a look made in another scope joins it a moment later
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a look the log took before a stop stays linked where the same words go from the step": async (state, env) => {
    const w = await world(state, env);
    const { step } = await planned(w);
    const words = { kind: "described", words: SECRET } as const;
    const logged = stopped(w, state, step, await w.look(step, { subject: words }));
    const waiting = await w.look(step, { subject: words });
    assert.equal(await expunge(w, step, [(await w.shown(step)).work.act]), "accepted");
    assert.deepEqual(w.keeps("Whitlock"), []);
    await w.settle();
    const [taken, gone] = await w.looked(step);
    assert.deepEqual([taken?.logged?.id, taken?.logged?.subject], [logged, words]);
    assert.deepEqual([gone?.look, gone?.logged, gone?.subject], [waiting.look, null, { ...words, words: null }]);
    assert.equal(looksUnder(w.looks, await w.as("ann"), { kind: "step", act: id(step) }, null, 10).ok, true);
  },

  // canon:m3nb22 — A count is a disclosure
  "an expunging is told only to who may see all it took words from, and an owner's message to nobody in the history":
    async (state, env) => {
      const w = await world(state, env);
      const lease = await w.open(LEASE);
      const mine = await w.open("Is my rent lawful?", { project: MINE });
      const other = await w.open("Who pays my rent?", { project: MINE });
      const step = await w.plan("Buy the survey", {
        place: { on: "questions", questions: [mine, other] },
        start: true,
      });
      const both = await w.plan("Walk the harbor", { place: { on: "questions", questions: [lease] }, start: true });
      const judged = { outcome: "helped", was: null } as const;
      await w.done("ann", C.judgeOutcome, { step, question: mine, note: "It told of rent.", ...judged });
      await w.done("ann", C.judgeOutcome, { step: both, question: lease, note: "It helped.", ...judged });
      // The step is the team's to see through one of its questions; the other stays limited.
      await w.toTeam(other);
      const seen = async (one: string, who: Name) =>
        (await w.history(one, who)).flatMap((act) => (act.did === "expunged" ? [act.wrote?.words] : []));
      const noted = async (one: string) =>
        (await w.history(one)).find((act) => act.did === "outcome_judged")?.act ?? assert.fail("not judged");
      assert.equal(
        await expunge(w, step, [await noted(step)], { who: "ann", reason: "It told of my rent." }),
        "accepted",
      );
      assert.deepEqual([await seen(step, "ann"), await seen(step, "bo")], [["It told of my rent."], []]);
      // Why it went can go too, and that is told to no more.
      const [why] = (await w.history(step)).filter((act) => act.did === "expunged");
      assert.deepEqual(await expunge(w, step, [why?.act ?? ""]), ["nothing_there", why?.act]);
      assert.equal(await expunge(w, step, [why?.act ?? ""], { who: "ann" }), "accepted");
      assert.deepEqual([w.keeps("my rent."), await seen(step, "bo")], [[], []]);
      assert.equal(await expunge(w, both, [await noted(both)]), "accepted");
      assert.deepEqual(await seen(both, "dee"), [REASON]);

      for (const project of [TIPS, DUES]) await w.draw(project, lease);
      await w.done("ann", C.addStepCost, { step: both, amount: "3", currency: "USD", what: "The survey." });
      await w.settle();
      const write = async (text: string) => (await w.done("bo", C.writeToSharers, { step: both, text })).written;
      const talk = "The owners' talk named Dana.";
      assert.equal(await expunge(w, both, [await write(SECRET)], { who: "cy", reason: talk }), "accepted");
      for (const who of ["bo", "cy", "dee"] as const) assert.deepEqual(await seen(both, who), [REASON]);
      // Named with a step's own words, those are told of, and why is not.
      const { act } = (await w.shown(both)).work;
      assert.equal(await expunge(w, both, [await write(SECRET), act], { who: "cy", reason: talk }), "accepted");
      assert.deepEqual([await seen(both, "dee"), w.keeps("owners' talk")], [[REASON, undefined], []]);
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
      expunged.map((one) => [one.step, one.over, one.ground, one.by, one.hold]),
      [[step, null, "unlawful_to_hold", "bo", "in_place"]],
    );
    assert.deepEqual(C.stepsExpungedUnderHold(w.steps, next, 10), { expunged: [], next });
    // One made while no hold could be asked about is told of as such.
    w.here.hold = null;
    const note = (await w.history(step)).find((one) => one.did === "expunged")?.act ?? "";
    assert.equal(await expunge(w, step, [note], { ground: UNLAWFUL }), "accepted");
    assert.deepEqual(
      C.stepsExpungedUnderHold(w.steps, next, 10).expunged.map((one) => [one.step, one.hold]),
      [[step, "unknown"]],
    );
    // Whose hold it was is found by what it was asked of: here the project the step was placed in.
    w.here.hold = TIPS;
    const why = (await w.history(placed)).find((one) => one.did === "expunged")?.act ?? "";
    assert.equal(await expunge(w, placed, [why], { ground: UNLAWFUL }), "accepted");
    const last = C.stepsExpungedUnderHold(w.steps, next, 10).expunged.at(-1);
    assert.deepEqual([last?.step, last?.over, last?.hold], [placed, TIPS, "in_place"]);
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
    const apart = { question: null, request: null, after: null, limit: 10, aside: true };
    assert.deepEqual(await w.done("ann", C.openStepProposals, apart), []);
    assert.equal(await w.refused("ann", C.acceptStep, { proposal: declined, ...accepting }), "proposal_unknown");
    // Why they went is kept nowhere, since nobody could read it or take it away.
    assert.deepEqual(w.keeps(REASON), []);
    const asked = { question: null, request: null, after: null, limit: 10 };
    assert.deepEqual(await w.done("ann", C.openStepProposals, asked), []);
    // The step it became keeps its own words, which go by the step's act, and with them the proposal's.
    assert.equal((await w.shown(kept.step)).work.words, "Visit the Whitlocks");
    for (const one of [kept, went]) assert.equal(await expunge(w, one.step, [one.work.act]), "accepted");
    assert.deepEqual(w.keeps("Whitlock"), []);
    const hidden = await propose("Ask the family", "hidden");
    assert.equal(await gone(hidden), "nothing_there");
  },
});
