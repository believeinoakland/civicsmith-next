// Aspirations: who may declare one and see one, what it goes through, which meet, and what work serves them.
import assert from "node:assert/strict";
import { newDraftId } from "@civicsmith/kernel-work";
import { declareProgression, placeInStage } from "@civicsmith/substrate-calendar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, DUES, MINE, member, STRANGER, TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { draws, opened } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  AIMS_MAX,
  aspirations,
  aspirationsChangedAfter,
  aspirationWords,
  closeGoal,
  contacts,
  declareAspiration,
  declareGoal,
  departFromAspiration,
  judgeContact,
  linkObjective,
  readAspiration,
  recordDeadEnd,
  registerOpenGaps,
  retireAspiration,
  reviseAspiration,
  reviseGoal,
  servesMine,
  workServes,
} from "../../contract.ts";
import { aspired, aspiringOf, say, world } from "./world.ts";

const TEAM = { of: "team" } as const;
const ME = { of: "me" } as const;
const own = (project: string) => ({ of: "project", project }) as const;
const ALL = { project: null, members: false, retired: false, after: null, limit: 50 };

/** A flow the team declared, by whose first stage a document is placed. */
const flow = async (w: World, key: string) => {
  await w.done("ann", declareProgression, {
    key,
    name: `The ${key}`,
    follows: ["body"],
    stages: ["agenda", "minutes"].map((stage, i) => ({
      key: stage,
      name: stage,
      after: i === 0 ? [] : ["agenda"],
      holds: "any",
      timing: null,
      required: "sometimes",
      nature: "temporal",
    })),
    basis: null,
    revises: null,
  });
  return key;
};

export const Cases = casesObject({
  // canon:vtmew6 — An aspiration moves only from held to retired, a goal only from open to closed
  // canon:3dvba9 — Retiring an aspiration states what it taught; a dead end carries the member's note
  "an aspiration is revised while it is held, retired once, and takes a dead end either way": async (state, env) => {
    const w = world(state, env);
    const first = await aspired(w, TEAM, "Clean water in every school.");
    const { aspiration } = first;
    assert.deepEqual(
      [first.scope, first.state, first.retired, first.changedAt],
      [{ of: "team" }, "held", null, first.at],
    );
    const again = { aspiration, entities: [], progressions: [], acknowledged: [], reason: say("Clearer.") };
    w.clock.advance(1000);
    const read = first.statement.act;
    const revised = await w.done("ann", reviseAspiration, { ...again, statement: say("Safe taps."), was: read });
    assert.equal(revised.aspiration.statement.words, "Safe taps.");
    assert.ok(revised.aspiration.changedAt > first.at);
    // Whoever read the words before the revision is told so, and nothing is written.
    assert.equal(await w.refused("ann", reviseAspiration, { ...again, statement: say("Taps."), was: read }), "moved");
    const dead = { aspiration, project: null, note: say("The district holds no test results.") };
    await w.done("bo", recordDeadEnd, dead);
    // Two acts that meet: the revision began first, and waits; the retiring lands meanwhile.
    const was = revised.aspiration.statement.act;
    const [late, retired] = await Promise.all([
      w.ask("ann", reviseAspiration, { ...again, statement: say("Too late."), was }),
      w.ask("ann", retireAspiration, { aspiration, taught: say("Schools don't test.") }),
    ]);
    assert.equal(late.ok ? "accepted" : late.code, "aspiration_retired");
    assert.deepEqual(late.ok ? null : late.items, [aspiration]);
    const { aspiration: ended } = value(retired);
    assert.deepEqual([ended.state, ended.retired?.taught.words], ["retired", "Schools don't test."]);
    assert.equal(await w.refused("ann", retireAspiration, { aspiration, taught: say("Again.") }), "aspiration_retired");
    const under = { statement: say("A goal."), bounds: say("A year."), under: aspiration, acknowledged: [] };
    assert.equal(await w.refused("ann", declareGoal, under), "aspiration_retired");
    const depart = { project: TIPS, aspiration, departs: true, reason: say("Not ours.") };
    assert.equal(await w.refused("bo", departFromAspiration, depart), "aspiration_retired");
    await w.done("bo", recordDeadEnd, dead);
    assert.equal((await w.done("cy", readAspiration, { aspiration })).aspiration.state, "retired");
    assert.deepEqual((await w.done("cy", aspirations, ALL)).items, []);
    assert.equal((await w.done("cy", aspirations, { ...ALL, retired: true })).items.length, 1);
  },

  // canon:3b7er9 — Who may declare, revise or retire an aspiration, and a machine never
  "the team's is an administrator's, a project's a joined member's, and a member's own theirs alone": async (
    state,
    env,
  ) => {
    const w = world(state, env, {
      members: { ann: member({ administers: true }), bo: member(), cy: member(), eve: member({ contributes: false }) },
    });
    const args = { statement: say("Open books."), entities: [], progressions: [], acknowledged: [] };
    const tried = (who: Parameters<World["ask"]>[0], scope: Parameters<typeof aspired>[1]) =>
      w.refused(who, declareAspiration, { ...args, scope });
    assert.equal(await tried("bo", TEAM), "not_an_administrator");
    assert.equal(await tried("cy", own(TIPS)), "not_a_participant");
    assert.equal(await tried("cy", own(MINE)), "project_absent");
    assert.equal(await tried({ unsigned: "bo" }, ME), "not_a_session");
    assert.notEqual(await tried(aiIn(TIPS), own(TIPS)), "accepted");
    const held = await aspired(w, ME, "Read every budget.", {}, "eve");
    const { aspiration, statement } = held;
    assert.deepEqual(held.scope, { of: "member", member: "eve" });
    const other = { ...args, aspiration, reason: say("Mine."), was: statement.act };
    const refused = await w.ask("ann", reviseAspiration, other);
    assert.deepEqual(refused.ok ? null : [refused.code, refused.items], ["not_your_aspiration", [aspiration]]);
    assert.equal(await w.refused("ann", retireAspiration, { aspiration, taught: say("No.") }), "not_your_aspiration");
    const dead = { aspiration, project: null, note: say("The clerk was away.") };
    assert.equal(await w.refused("bo", recordDeadEnd, dead), "not_your_aspiration");
    // A member's own is theirs to work at, whether or not they hold contribute.
    await w.done("eve", recordDeadEnd, dead);
    const ofTeam = await aspired(w, TEAM, "Open meetings.");
    const theirs = { ...dead, aspiration: ofTeam.aspiration };
    assert.equal(await w.refused("eve", recordDeadEnd, theirs), "capability_missing");
  },

  // canon:h0msnz — An aspiration is scoped to the team, a project or a member
  // canon:f0w48t — A non-participant asking about a discoverable project is told only that
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "what is in force is the team's less a project's departures, its own and the caller's, and its thinking is its own":
    async (state, env) => {
      const w = world(state, env);
      const team = await aspired(w, TEAM, "Open meetings.");
      const other = await aspired(w, TEAM, "Open books.");
      const tips = await aspired(w, own(TIPS), "Every tip answered.", {}, "bo");
      const mine = await aspired(w, own(MINE), "Find the land deal.");
      const cys = await aspired(w, ME, "Learn zoning.", {}, "cy");
      const depart = { project: TIPS, aspiration: team.aspiration, departs: true, reason: say("We work on tips.") };
      assert.equal(
        await w.refused("bo", departFromAspiration, { ...depart, aspiration: tips.aspiration }),
        "not_the_teams",
      );
      assert.equal(await w.refused("bo", departFromAspiration, { ...depart, departs: false }), "departure_unchanged");
      await w.done("bo", departFromAspiration, depart);
      assert.equal(await w.refused("bo", departFromAspiration, depart), "departure_unchanged");
      const listed = async (who: string, over: object) => {
        const { items, departures } = await w.done(who, aspirations, { ...ALL, ...over });
        return [items.map((one) => one.aspiration), departures.map((one) => one.aspiration.aspiration)];
      };
      assert.deepEqual(await listed("bo", { project: TIPS }), [[other.aspiration, tips.aspiration], [team.aspiration]]);
      assert.deepEqual(await listed("cy", {}), [[team.aspiration, other.aspiration, cys.aspiration], []]);
      assert.deepEqual(await listed("bo", { members: true }), [
        [team.aspiration, other.aspiration, cys.aspiration],
        [],
      ]);
      assert.equal(await w.refused("dee", aspirations, { ...ALL, project: TIPS }), "not_a_participant");
      assert.equal(await w.refused("bo", aspirations, { ...ALL, project: MINE }), "project_absent");
      for (const [who, one] of [
        ["dee", tips],
        ["bo", mine],
        [STRANGER, team],
      ] as const)
        assert.notEqual(await w.refused(who, readAspiration, { aspiration: one.aspiration }), "accepted");
      assert.equal(await w.refused("dee", readAspiration, { aspiration: tips.aspiration }), "aspiration_unknown");
      await w.done("bo", departFromAspiration, { ...depart, departs: false });
      assert.deepEqual((await listed("bo", { project: TIPS }))[1], []);
      // Page by page it is the same list, and a position is good for its own list alone.
      const one = await w.done("cy", aspirations, { ...ALL, limit: 1 });
      const two = await w.done("cy", aspirations, { ...ALL, after: one.next });
      assert.deepEqual([...one.items, ...two.items].length, 3);
      assert.equal(
        await w.refused("cy", aspirations, { ...ALL, members: true, after: one.next }),
        "position_malformed",
      );
    },

  "what isn't held, too much, a person unwarned and a text too long are refused, and each is named": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const person = await entity(w, "person", "Marta Quill");
    const args = { scope: TEAM, statement: say("Follow the money."), entities: [], progressions: [], acknowledged: [] };
    const told = async (over: object) => {
      const answer = await w.ask("ann", declareAspiration, { ...args, ...over });
      return answer.ok ? "accepted" : { code: answer.code, items: answer.items ?? [], facts: answer.facts ?? [] };
    };
    assert.deepEqual(await told({ progressions: ["no-such-flow"], entities: ["ENT-2026-9999"] }), {
      code: "aim_unknown",
      items: ["ENT-2026-9999"],
      facts: [{ name: "progression", value: "no-such-flow" }],
    });
    assert.deepEqual(await told({ progressions: Array.from({ length: AIMS_MAX + 1 }, (_, i) => `flow-${i}`) }), {
      code: "aims_over",
      items: [],
      facts: [
        { name: "field", code: "progressions" },
        { name: "size", value: AIMS_MAX + 1 },
        { name: "bound", value: AIMS_MAX },
      ],
    });
    assert.deepEqual(await told({ entities: [person] }), { code: "person_unacknowledged", items: [person], facts: [] });
    assert.equal(await told({ entities: [person], acknowledged: [person] }), "accepted");
    assert.deepEqual(await told({ statement: say("  ") }), {
      code: "text_malformed",
      items: [],
      facts: [{ name: "field", code: "statement" }],
    });
  },

  // canon:rjpqyc — Contact between aspirations is detected and shown; whether it is a contradiction is a member's judgment
  "two that direct work at one thing, or order one project's questions differently, meet, and members judge it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const [board, port] = [await entity(w, "body", "The Water Board"), await entity(w, "body", "The Port")];
    const minutes = await flow(w, "minutes-flow");
    const wide = await aspired(w, TEAM, "Watch the board.", { entities: [board], progressions: [minutes] });
    const tips = await aspired(w, own(TIPS), "Help the board.", { entities: [board], progressions: [minutes] }, "bo");
    const ports = await aspired(w, ME, "Watch the port.", { entities: [port] }, "cy");
    const all = { aspiration: null, after: null, limit: 50 };
    const seen = async (who: string) => (await w.done(who, contacts, all)).items;
    const [met, ...more] = await seen("bo");
    assert.deepEqual(more, []);
    assert.deepEqual([met?.a.aspiration, met?.b.aspiration], [wide.aspiration, tips.aspiration].sort());
    assert.deepEqual(
      [met?.entities, met?.progressions, met?.orderedDifferently, met?.judged],
      [[board], [minutes], [], []],
    );
    // One of the two is a project's own, so whoever may not read its thinking is told of none.
    assert.deepEqual(await seen("dee"), []);
    // A question of each, in one project: each of these two puts first what the other doesn't.
    const about = async (one: string) => opened(w, "What was paid?", { about: [{ entity: one }] }, "bo");
    for (const one of [board, port]) await draws(w, TIPS, await about(one));
    // Cy has no part in that project, so cy's own puts nothing first there.
    assert.equal((await seen("bo")).length, 1);
    const apart = { a: wide.aspiration, b: ports.aspiration, contradict: true, why: null };
    assert.equal(await w.refused("bo", judgeContact, apart), "no_contact");
    w.here.projects.get(TIPS)?.joined.add("cy");
    const differing = (await seen("bo")).filter((one) => one.orderedDifferently.length > 0);
    assert.deepEqual(
      differing.map((one) => [[one.a.aspiration, one.b.aspiration].sort(), one.orderedDifferently]),
      [
        [[ports.aspiration, tips.aspiration].sort(), [TIPS]],
        [[wide.aspiration, ports.aspiration].sort(), [TIPS]],
      ],
    );
    assert.deepEqual(await seen("dee"), []);
    // Each member's judgment stands beside the others', whichever way the pair is named, until they take it back.
    const pair = { a: wide.aspiration, b: tips.aspiration };
    await w.done("bo", judgeContact, { ...pair, contradict: true, why: say("One helps whom the other watches.") });
    await w.done("ann", judgeContact, { a: pair.b, b: pair.a, contradict: false, why: null });
    const { contact } = await w.done("bo", judgeContact, { ...pair, contradict: false, why: null });
    assert.deepEqual(
      contact.judged.map((one) => [one.by, one.contradict]),
      [
        ["bo", false],
        ["ann", false],
      ],
    );
    const back = await w.done("bo", judgeContact, { ...pair, contradict: null, why: null });
    assert.deepEqual(
      back.contact.judged.map((one) => one.by),
      ["ann"],
    );
    assert.equal(await w.refused("dee", judgeContact, { ...pair, contradict: true, why: null }), "aspiration_unknown");
    const itself = { a: wide.aspiration, b: wide.aspiration, contradict: true, why: null };
    assert.equal(await w.refused("ann", judgeContact, itself), "no_contact");
    await w.done("bo", retireAspiration, { aspiration: tips.aspiration, taught: say("They need no help.") });
    assert.equal(await w.refused("bo", judgeContact, { ...pair, contradict: true, why: null }), "no_contact");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "a judgment of two that meet only by a project's questions is told to those alone who may read its thinking": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    w.here.projects.get(MINE)?.joined.add("cy");
    const [board, port] = [await entity(w, "body", "The Water Board"), await entity(w, "body", "The Port")];
    const wide = await aspired(w, TEAM, "Watch the board.", { entities: [board] });
    const ports = await aspired(w, ME, "Watch the port.", { entities: [port] }, "cy");
    for (const one of [board, port])
      await draws(w, MINE, await opened(w, "What was paid?", { about: [{ entity: one }] }));
    const pair = { a: wide.aspiration, b: ports.aspiration };
    const outside = async () => [
      (await w.done("bo", contacts, { aspiration: null, after: null, limit: 50 })).items,
      (await w.done("bo", aspirationWords, { of: wide.aspiration, after: null, limit: 50 })).items,
      (await w.done("bo", aspirationWords, { of: ports.aspiration, after: null, limit: 50 })).items,
    ];
    const before = await outside();
    const { contact } = await w.done("ann", judgeContact, {
      ...pair,
      contradict: true,
      why: say("Both can't be first."),
    });
    assert.deepEqual([contact.orderedDifferently, contact.judged.length], [[MINE], 1]);
    assert.deepEqual(await outside(), before);
    const inside = (await w.done("cy", aspirationWords, { of: wide.aspiration, after: null, limit: 50 })).items;
    assert.deepEqual(
      inside.map((one) => [one.on, one.stands]),
      [
        ["contact", true],
        ["aspiration", true],
      ],
    );
    assert.equal(aspirationsChangedAfter(aspiringOf(w), null, 50).changes.at(-1)?.project, MINE);
  },

  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:vzyb13 — Aspirations set priority and never filter evidence
  "work serves an open gap first, else an aspiration in force where it is done, and a member's own for them alone":
    async (state, env) => {
      const w = world(state, env);
      const aspiring = aspiringOf(w);
      const board = await entity(w, "body", "The Water Board");
      const port = await entity(w, "body", "The Port");
      const school = await entity(w, "body", "The School District");
      const minutes = await flow(w, "minutes-flow");
      const placed = (await bring(w, "Agenda of the board.\n")).document;
      const loose = (await bring(w, "A flyer.\n")).document;
      await w.done("ann", placeInStage, {
        progression: minutes,
        entity: board,
        stage: "agenda",
        item: placed,
        reason: "It is the agenda.",
      });
      const asks = (one: string) => opened(w, "What was paid?", { about: [{ entity: one }] });
      const [ofBoard, ofPort, ofSchool] = [await asks(board), await asks(port), await asks(school)];
      const serves = (over: string, project: string | null = null) =>
        workServes(aspiring, over as never, project as never);
      const everything = [board, port, school, ofBoard, ofPort, ofSchool, placed, loose];
      assert.deepEqual(
        everything.map((one) => serves(one)),
        everything.map(() => null),
      );

      const team = await aspired(w, TEAM, "Watch the board.", { entities: [board], progressions: [minutes] });
      await aspired(w, own(TIPS), "Watch the port.", { entities: [port] }, "bo");
      await aspired(w, ME, "Watch the schools.", { entities: [school] }, "cy");
      const a = "aspiration";
      // A project's own counts where none is named; over a question, only once the project draws on it.
      assert.deepEqual(
        everything.map((one) => serves(one)),
        [a, a, null, a, null, null, a, null],
      );
      assert.deepEqual(
        everything.map((one) => serves(one, TIPS)),
        [a, a, null, a, a, null, a, null],
      );
      assert.deepEqual(
        everything.map((one) => serves(one, DUES)),
        [a, null, null, a, null, null, a, null],
      );
      await draws(w, TIPS, ofPort);
      assert.equal(serves(ofPort), a);
      const depart = { project: TIPS, aspiration: team.aspiration, departs: true, reason: say("Not ours.") };
      await w.done("bo", departFromAspiration, depart);
      assert.deepEqual([serves(board, TIPS), serves(board), serves(board, DUES)], [null, a, a]);
      const mine = async (who: string) => [...servesMine(aspiring, await w.as(who), everything as never)];
      assert.deepEqual(await mine("cy"), [school, ofSchool]);
      assert.deepEqual(await mine("bo"), []);

      const asked: unknown[] = [];
      value(
        registerOpenGaps(aspiring, (over, project) => {
          asked.push([over, project]);
          return over === loose || over === board;
        }),
      );
      assert.equal(registerOpenGaps(aspiring, () => true).ok, false);
      assert.deepEqual([serves(loose), serves(board, TIPS), serves(port)], ["objective_gap", "objective_gap", a]);
      assert.deepEqual(asked[1], [board, TIPS]);
    },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a reason that carries the mark of a machine's draft is refused, by every act that takes one": async (state, env) => {
    const w = world(state, env);
    const [aspiration, goal] = ["none", "none"];
    const [aims, acknowledged] = [{ entities: [], progressions: [] }, []];
    const answers = (drafted: unknown) => {
      const [why, statement] = [{ words: "It was drafted.", drafted } as never, say("Open books.")];
      const goals = { goal, statement, bounds: say("A year."), acknowledged, was: null };
      return Promise.all([
        w.refused("ann", reviseAspiration, { ...aims, aspiration, statement, reason: why, acknowledged, was: null }),
        w.refused("ann", departFromAspiration, { project: TIPS, aspiration, departs: true, reason: why }),
        w.refused("ann", judgeContact, { a: aspiration, b: aspiration, contradict: true, why }),
        w.refused("ann", reviseGoal, { ...goals, reason: why }),
        w.refused("ann", linkObjective, { goal, project: TIPS, serves: true, why }),
        w.refused("ann", closeGoal, { goal, reason: why }),
      ]);
    };
    assert.ok((await answers(null)).every((code) => code !== "arguments_malformed"));
    const marked = await answers({ draft: newDraftId(w.randomness), edited: true });
    assert.ok(marked.every((code) => code === "arguments_malformed"));
  },
});
