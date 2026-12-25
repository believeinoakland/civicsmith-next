import assert from "node:assert/strict";
import { actsHeld, SUBJECTS_MAX } from "@civicsmith/slice-question-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  makeTeamQuestion,
  openQuestion,
  personsNamed,
  rewordQuestion,
  surfaceQuestion,
  takeUpForTeam,
  takeUpQuestion,
  tieSubjects,
} from "../../contract.ts";
import { ASKED, asked, asking, divided, fromEarlier, surfaced, surfacing } from "./support.ts";
import { AI, aiIn, aiOver, id, MINE, QUIET, TIPS, value, type World, world } from "./world.ts";

const TIE = { tie: [], untie: [], reason: null, acknowledged: [] };
/** The facts of a refusal, by name. */
const facts = (answer: Awaited<ReturnType<World["ask"]>>) =>
  answer.ok ? {} : Object.fromEntries((answer.facts ?? []).map(({ name, value, code }) => [name, code ?? value]));

export const Cases = casesObject({
  // canon:gs4p67 — A project does not own a line of inquiry
  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  "a question is the team's as it is asked, but for one of a member's own matter, which its asker alone opens": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    for (const project of [null, TIPS, QUIET]) {
      const { question, limited } = value(await asking(w, "ann", { project }));
      assert.deepEqual([limited, (await w.read("cy", question)).words], [false, ASKED.question]);
    }
    assert.deepEqual(
      [
        await w.refused("cy", openQuestion, { ...ASKED, project: TIPS }),
        await w.refused("cy", openQuestion, { ...ASKED, project: QUIET }),
      ],
      ["not_a_participant", "project_absent"],
    );
    w.here.contributes.delete("cy");
    assert.equal(await w.refused("cy", openQuestion, ASKED), "capability_missing");

    const mine = value(await asking(w, "bo", { project: MINE }));
    assert.equal(mine.limited, true);
    const open = { question: mine.question, seen: mine.seen, reason: "Others ask it too" };
    assert.equal(await w.refused("ann", makeTeamQuestion, open), "question_unknown");
    w.here.projects.get(MINE)?.joined.add("ann");
    assert.equal(await w.refused("ann", makeTeamQuestion, open), "not_the_asker");
    assert.equal(await w.refused("bo", makeTeamQuestion, { ...open, seen: "earlier" }), "question_moved");
    const { seen } = await w.done("bo", makeTeamQuestion, open);
    assert.equal((await w.read("cy", mine.question)).limitedTo, null);
    assert.equal(await w.refused("bo", makeTeamQuestion, { ...open, seen }), "not_limited");
    assert.equal(actsHeld(w.held, mine.question, null, 1)[0]?.reason, open.reason);
  },

  // canon:3k3wbp — A requirement can become a question, one question per requirement
  "a requirement has one question the member may see, and can be asked about again once that was divided": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const norm = await w.statute("Port Code 7", "§ 7(b)");
    const portion = { norm, portion: "§ 7(b)" };
    const hidden = await asked(w, "bo", { project: MINE, requirement: portion });
    const first = await asked(w, "ann", { requirement: portion });
    assert.deepEqual((await w.read("cy", first)).requirement, portion);
    const again = await asking(w, "ann", { requirement: portion });
    assert.deepEqual([again.ok, "items" in again && again.items], [false, [first]]);
    // Whoever sees both is told of one they see; the whole norm is another requirement than a portion of it.
    const both = await asking(w, "bo", { requirement: portion });
    assert.ok("items" in both && [first, hidden].includes(both.items?.[0] as never));
    await asked(w, "ann", { requirement: { norm, portion: null } });
    await divided(w, "ann", first);
    await asked(w, "ann", { requirement: portion });
    for (const requirement of [
      { norm, portion: "§ 8" },
      { norm: "STD-2026-aaaaaaaaaaaaaaaa", portion: null },
      { norm: "no id", portion: null },
    ])
      assert.equal(await w.refused("ann", openQuestion, { ...ASKED, requirement }), "requirement_unknown");
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "whoever asks, takes up, rewords or ties a question that names a person in no public role is warned, and decides":
    async (state, env) => {
      const w = await world(state, env);
      const jane = await w.entity("person", "Jane Q. Smith");
      const rosa = await w.entity("person", "Rosa Park");
      w.heldPost(rosa, await w.entity("office", "Harbor commissioner"));
      const question = "Did Rosa Park pay Jane Q. Smith?";
      for (const who of ["ann", AI]) {
        const { persons } = await w.done(who, personsNamed, { text: question, subjects: [{ entity: rosa }] });
        assert.deepEqual(persons, [{ person: jane, label: "Jane Q. Smith", publicRole: false }]);
      }
      const plain = await asked(w, "ann");
      const raised = await surfaced(w, AI, question);
      const { seen } = await w.read("ann", plain);
      const acts = [
        (acknowledged: string[]) => asking(w, "ann", { question, acknowledged }),
        (acknowledged: string[]) => w.ask("ann", takeUpQuestion, { question: raised, words: null, acknowledged }),
        (acknowledged: string[]) =>
          w.ask("ann", rewordQuestion, {
            question: plain,
            seen,
            words: question,
            reason: "It names who",
            acknowledged,
            drafted: null,
          }),
        (acknowledged: string[]) =>
          w.ask("ann", tieSubjects, { ...TIE, question: raised, tie: [{ entity: jane }], acknowledged }),
      ];
      for (const act of acts) {
        const warned = await act([]);
        assert.deepEqual(warned.ok ? "accepted" : [warned.code, warned.items], ["person_unacknowledged", [jane]]);
        value(await act([jane]));
      }
    },

  // canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "what the assistant raises again joins what it raised, and a member takes it up in words of their own": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const first = value(await surfacing(w));
    const again = value(await surfacing(w));
    assert.deepEqual([first.already, again], [false, { question: first.question, already: true }]);
    const origin = async () => (await w.read("ann", first.question)).origin;
    const raised = await origin();
    assert.ok(raised.from === "machine");
    assert.deepEqual([raised.instances.length, raised.why, raised.takenUp], [2, "Two dates differ", null]);
    const from = { instances: ["INFO-2026-aaaaaaaaaaaaaaaa"], why: "Two dates differ" };
    const surfacingOf = (more: object) => ({ question: "Who?", about: [], from: { ...from, ...more } });
    assert.equal(await w.refused(AI, surfaceQuestion, surfacingOf({})), "instance_unknown");
    assert.equal(await w.refused(AI, surfaceQuestion, surfacingOf({ instances: [] })), "arguments_malformed");
    assert.equal(await w.refused("ann", surfaceQuestion, surfacingOf({})), "class_refused");

    const words = "Did the commission vote on the harbor lease?";
    const take = { question: first.question, words, acknowledged: [] };
    assert.deepEqual(await w.done("ann", takeUpQuestion, take), { question: first.question, limited: false });
    const taken = await origin();
    assert.deepEqual(taken.from === "machine" && [taken.takenUp?.by, taken.takenUp?.reworded], ["ann", true]);
    const { state: stands, askedBy, words: now } = await w.read("cy", first.question);
    assert.deepEqual([stands, askedBy, now], ["open", "ann", words]);
    assert.equal(await w.refused("bo", takeUpQuestion, take), "not_surfaced");
    assert.equal(await w.refused("bo", takeUpQuestion, { ...take, question: await asked(w, "ann") }), "not_surfaced");
  },

  // canon:ddfese — A finding in a published case is reopened before it is divided or regrouped, and is never set down
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  "a finding of a published case that nobody had asked is taken up as it stands, and refused other words": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const open = await surfaced(w);
    const quiet = await surfaced(w, aiIn(QUIET));
    for (const question of [open, quiet]) await w.publish(question);
    const take = { question: open, words: "Who voted?", acknowledged: [] };
    const { seen } = await w.read("ann", quiet);
    const forTeam = { ...take, question: quiet, seen, reason: "For all" };
    assert.equal(await w.refused("ann", takeUpQuestion, take), "in_published_case");
    assert.equal(await w.refused("ann", takeUpForTeam, forTeam), "in_published_case");
    await w.done("ann", takeUpQuestion, { ...take, words: null });
    await w.done("ann", takeUpForTeam, { ...forTeam, words: null });
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
  "one raised over a hidden project is seen there alone, until a member opens it by an act that says it is for good":
    async (state, env) => {
      const w = await world(state, env);
      const quiet = await surfaced(w, aiIn(QUIET));
      const mine = await surfaced(w, aiIn(MINE, "bo"));
      const beyond = await surfaced(w, aiOver(mine, "bo"), "Who signed it?");
      const open = value(await surfacing(w, aiIn(TIPS)));
      assert.equal(open.already, false);
      assert.deepEqual(
        await Promise.all([quiet, mine, beyond, open.question].map(async (one) => (await w.read("bo", one)).limitedTo)),
        [[QUIET], [MINE], [MINE], null],
      );
      const take = { words: null, acknowledged: [] };
      assert.equal(await w.refused("cy", takeUpQuestion, { ...take, question: quiet }), "question_unknown");
      assert.equal(await w.refused("ann", takeUpQuestion, { ...take, question: quiet }), "opens_to_team");
      const forTeam = async (question: string) => ({
        ...take,
        question,
        seen: (await w.read("bo", id(question))).seen,
        reason: "The team should know",
      });
      assert.equal(await w.refused("ann", takeUpForTeam, await forTeam(open.question)), "not_limited");
      assert.equal(await w.refused("ann", takeUpForTeam, { ...(await forTeam(quiet)), seen: "" }), "question_moved");
      const taken = await w.done("ann", takeUpForTeam, await forTeam(quiet));
      const held = await w.read("cy", quiet);
      assert.deepEqual([held.seen, held.state, held.askedBy], [taken.seen, "open", "ann"]);

      // One of a member's own matter is theirs to open, whoever else has joined since; and taking it up keeps it there.
      w.here.projects.get(MINE)?.joined.add("ann");
      assert.equal(await w.refused("ann", takeUpForTeam, await forTeam(mine)), "not_the_asker");
      const kept = await w.done("bo", takeUpQuestion, { ...take, question: mine });
      assert.equal(kept.limited, true);
      await w.done("bo", takeUpForTeam, await forTeam(beyond));
      assert.equal((await w.read("cy", beyond)).askedBy, "bo");
    },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a question is reworded with why, over what the member saw, and its history keeps the words it had": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, seen } = value(await asking(w, "ann"));
    const reword = { question, seen, words: "Who voted?", reason: "Plainer", acknowledged: [], drafted: null };
    const over = await w.ask("bo", rewordQuestion, { ...reword, words: "x".repeat(501) });
    assert.deepEqual(facts(over), { field: "question", size: 501, bound: 500 });
    assert.deepEqual(facts(await w.ask("bo", rewordQuestion, { ...reword, reason: " " })), { field: "reason" });
    const after = await w.done("bo", rewordQuestion, reword);
    assert.equal(after.seen, (await w.read("ann", question)).seen);
    assert.equal(await w.refused("ann", rewordQuestion, reword), "question_moved");
    const [line] = actsHeld(w.held, question, null, 1);
    assert.deepEqual([line?.did, line?.by, line?.reason, line?.words], ["reworded", "bo", "Plainer", ASKED.question]);
    await divided(w, "ann", question);
    const { seen: closed } = await w.read("ann", question);
    assert.equal(await w.refused("ann", rewordQuestion, { ...reword, seen: closed }), "question_divided");
  },

  // canon:m3nb22 — A count is a disclosure
  "subjects are tied and untied in one act, and what a member may not see is answered as what isn't there": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await asked(w, "ann");
    const [port, pier] = [await w.entity("body", "Port of Ellery"), await w.entity("body", "Pier Trust")];
    const lease = await w.document(null);
    const subjects = async () => (await w.read("ann", question)).about.map(({ subject, by }) => [subject, by]);
    await w.done("ann", tieSubjects, { ...TIE, question, tie: [{ entity: port }, { document: lease }] });
    await w.done("bo", tieSubjects, { ...TIE, question, tie: [{ entity: pier }], untie: [{ document: lease }] });
    const both = [
      [{ entity: port }, "ann"],
      [{ entity: pier }, "bo"],
    ];
    assert.deepEqual(await subjects(), both);
    const acts = actsHeld(w.held, question, null, 10).length;
    await w.done("bo", tieSubjects, { ...TIE, question, tie: [{ entity: pier }], untie: [{ document: lease }] });
    await w.done("bo", tieSubjects, { ...TIE, question, tie: [{ entity: port }], untie: [{ entity: port }] });
    assert.deepEqual([await subjects(), actsHeld(w.held, question, null, 10).length], [both, acts]);

    // A question of the team's is tied to nothing that some of the team can't see.
    const secret = await w.document([QUIET]);
    for (const [who, more] of [
      ["ann", { tie: [{ document: secret }] }],
      ["cy", { untie: [{ document: secret }] }],
    ] as const) {
      const answer = await w.ask(who, tieSubjects, { ...TIE, question, ...more });
      assert.deepEqual(answer.ok ? "accepted" : [answer.code, answer.items], ["subject_unknown", [secret]]);
    }
    const many = [];
    for (let n = 0; n < SUBJECTS_MAX - 1; n += 1) many.push({ entity: await w.entity("body", `Berth ${n}`) });
    assert.deepEqual(facts(await w.ask("ann", tieSubjects, { ...TIE, question, tie: many })), { bound: SUBJECTS_MAX });
    await w.done("ann", tieSubjects, { ...TIE, question, tie: many, untie: [{ entity: port }] });
    assert.equal((await subjects()).length, SUBJECTS_MAX);
  },

  // canon:5w4jtp — A legacy `focus` document's states
  "a question from an earlier Civicsmith is refused every act as that, and stays as it was": async (state, env) => {
    const w = await world(state, env);
    const question = await fromEarlier(w);
    const before = await w.read("ann", question);
    const seen = before.seen;
    const codes = [
      await w.refused("ann", takeUpQuestion, { question, words: null, acknowledged: [] }),
      await w.refused("ann", makeTeamQuestion, { question, seen, reason: "For all" }),
      await w.refused("ann", tieSubjects, { ...TIE, question, tie: [{ entity: "ENT-2026-aaaaaaaaaaaaaaaa" }] }),
      await w.refused("ann", tieSubjects, { ...TIE, question }),
    ];
    assert.deepEqual(new Set(codes), new Set(["question_earlier"]));
    assert.deepEqual(await w.read("ann", question), before);
  },
});
