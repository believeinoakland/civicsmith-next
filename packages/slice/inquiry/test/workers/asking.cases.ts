// Asking a question: by a member, by the machine, and what makes the one the other's; its words, its subjects, and whom
// it is limited to.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { actor, asking, DAY, DUES, inDocument, MINE, onQuestion, TIPS, text, type World, world } from "./support.ts";

const LEASE = "Was the harbor lease put to a vote?";
const surfaced = (w: World, question: string, instances: readonly string[], who: "run" | "hidden" | "team" = "run") =>
  w.done(who, C.surfaceQuestion, { question, about: [], from: { instances, why: "Two copies of it differ." } });
const takeUp = (question: string, words: string | null = null) => ({ question, words, acknowledged: [] });

export const Cases = casesObject({
  // canon:ykf1vh — Asking a question takes no publishing right
  "a member asks a question in one line, and everybody on the team reads it": async (state, env) => {
    const w = await world(state, env);
    const { question } = await w.open(`  ${LEASE}  `, { project: TIPS });
    const shown = await w.shown(question, "cy");
    assert.deepEqual(
      [shown.words, shown.state, shown.origin, shown.askedBy, shown.limited, shown.claim, shown.published],
      [LEASE, "open", { from: "member" }, actor("ann"), false, null, false],
    );
    assert.deepEqual([shown.basis.legs, shown.conclusion, shown.aside, shown.waits], [[], null, null, []]);
    assert.equal(shown.askedIn, TIPS);
    const code = (given: object, who: "ann" | "cy" | "run" | "away" = "ann") =>
      w.refused(who, C.openQuestion, { ...asking(LEASE), ...given });
    assert.equal(await code({}, "run"), "assistant_fenced");
    assert.equal(await code({}, "away"), "session_required");
    assert.equal(await code({ question: "two\nlines" }), "text_malformed");
    assert.equal(await code({ question: "x".repeat(C.TEXT_MAX.question + 1) }), "text_malformed");
    assert.equal(await code({ project: TIPS }, "cy"), "project_absent");
    assert.equal(await code({ about: [{ entity: "ENT-none" }] }), "subject_unknown");
    assert.equal(await code({ requirement: { norm: "STD-none", portion: null } }), "requirement_unknown");
    assert.equal(await w.atDoor("ann", "open_question", { question: 7 }), "arguments_malformed");
    assert.equal(await w.refused("ann", C.readQuestion, { question: "INQ-none" }), "question_unknown");
    w.here.idle.add("ann");
    assert.equal(await code({}), "capability_missing");
  },

  // canon:m9mq7p — A question asked in a member's own private matter stays there until the member makes it a team question
  "one asked in a member's own private matter is seen only there, until its asker opens it to the team for good":
    async (state, env) => {
      const w = await world(state, env);
      const { question, seen } = await w.open(LEASE, { project: MINE });
      assert.equal((await w.shown(question)).limited, true);
      assert.equal(await w.refused("bo", C.readQuestion, { question }), "question_unknown");
      const listed = async () =>
        (await w.done("bo", C.questions, { states: null, about: null, project: null, after: null, limit: 10 })).items;
      assert.deepEqual(await listed(), []);
      const other = await w.open("Who paid for the dredging?", { project: MINE });
      await w.cite(question, onQuestion(other.question));
      const open = (now: string, on: string = question) => ({
        question: on,
        seen: now,
        reason: "The team should see it.",
      });
      const answer = await w.ask("ann", C.makeTeamQuestion, open(await w.seen(question)));
      assert.deepEqual(answer.ok ? null : [answer.code, answer.items], ["rests_on_limited", [other.question]]);
      await w.done("ann", C.makeTeamQuestion, open(await w.seen(other.question), other.question));
      assert.equal(await w.refused("ann", C.makeTeamQuestion, open(seen)), "question_moved");
      await w.done("ann", C.makeTeamQuestion, open(await w.seen(question)));
      assert.deepEqual([(await w.shown(question, "bo")).limited, (await listed()).length], [false, 2]);
      assert.equal(await w.refused("ann", C.makeTeamQuestion, open(await w.seen(question))), "not_limited");
      // Anybody who may learn of no private matter is told nothing of where it was asked.
      assert.equal((await w.shown(question, "bo")).askedIn, null);
    },
  "only its asker opens a limited question, and once they have left, an owner of its project": async (state, env) => {
    const w = await world(state, env);
    w.here.ownMatters.add(TIPS);
    const { question } = await w.open(LEASE, { project: TIPS }, "bo");
    const open = async (who: "ann" | "bo") =>
      w.refused(who, C.makeTeamQuestion, {
        question,
        seen: await w.seen(question, who),
        reason: "The team should see it.",
      });
    assert.equal(await open("ann"), "not_the_asker");
    w.here.left.add("bo");
    assert.equal(await open("ann"), "accepted");
  },
  "a question asked in a hidden project that others have joined is the team's at once": async (state, env) => {
    const w = await world(state, env);
    w.here.ownMatters.clear();
    const { question } = await w.open(LEASE, { project: MINE });
    assert.equal((await w.shown(question, "cy")).limited, false);
  },

  // canon:0m0wv0 — A machine-surfaced question looks like one wherever it is shown
  // canon:w4t96y — Machine-surfaced questions are aggregated, not multiplied
  // canon:ekn1xa — A machine may surface a question unasked
  "the machine surfaces a question once for all it rose from, and a member takes it up in their own words": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [first, second] = [await w.read(text("One copy.")), await w.read(text("Another copy."))];
    const made = await surfaced(w, LEASE, [first]);
    assert.equal(made.already, false);
    const again = await surfaced(w, LEASE.toUpperCase().replace(/ /g, "  "), [second, first]);
    const joined = await surfaced(w, LEASE, [second, first]);
    assert.deepEqual([joined.question, joined.already], [made.question, true]);
    assert.equal(typeof again.already, "boolean");
    const { question } = made;
    const shown = await w.shown(question, "cy");
    assert.deepEqual([shown.state, shown.askedBy], ["surfaced", null]);
    const { origin } = shown;
    if (origin.from !== "machine") assert.fail("not the machine's");
    assert.deepEqual(
      [origin.takenUp, [...origin.instances].sort(), origin.more],
      [null, [first, second].sort(), false],
    );
    assert.equal(
      await w.refused("ann", C.surfaceQuestion, { question: LEASE, about: [], from: { instances: [], why: "x" } }),
      "class_refused",
    );
    const from = { instances: ["INFO-none"], why: "x" };
    assert.equal(await w.refused("run", C.surfaceQuestion, { question: LEASE, about: [], from }), "instance_unknown");

    assert.equal(
      await w.refused("ann", C.takeUpForTeam, { ...takeUp(question), seen: shown.seen, reason: "x" }),
      "not_limited",
    );
    await w.done("ann", C.takeUpQuestion, takeUp(question, "Did the Board vote on the lease?"));
    assert.equal(await w.refused("ann", C.takeUpQuestion, takeUp(question)), "not_surfaced");
    const taken = await w.shown(question);
    assert.deepEqual(
      [taken.state, taken.askedBy, taken.words],
      ["open", actor("ann"), "Did the Board vote on the lease?"],
    );
    assert.ok(taken.origin.from === "machine" && taken.origin.takenUp?.reworded === true);
    const { items } = await w.done("bo", C.questionHistory, { question, after: null, limit: 10 });
    assert.deepEqual(
      items.map(({ did, words }) => [did, words]),
      [
        ["taken_up", LEASE],
        ["surfaced", null],
      ],
    );
  },
  "one surfaced over a hidden project is seen only there, and taking it up for the team opens it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.ownMatters.clear();
    const copy = await w.read(text("One copy."));
    const { question } = await surfaced(w, LEASE, [copy], "hidden");
    assert.equal(await w.refused("bo", C.readQuestion, { question }), "question_unknown");
    // The same words raised where the hidden one may not be told of make another beside it.
    assert.notEqual((await surfaced(w, LEASE, [copy], "team")).question, question);
    assert.equal(await w.refused("ann", C.takeUpQuestion, takeUp(question)), "opens_to_team");
    await w.done("ann", C.takeUpForTeam, {
      ...takeUp(question),
      seen: await w.seen(question),
      reason: "Worth asking.",
    });
    const shown = await w.shown(question, "bo");
    assert.deepEqual([shown.state, shown.limited, shown.askedIn], ["open", false, null]);
    assert.ok(shown.origin.from === "machine" && shown.origin.run === null && shown.origin.why === null);
  },
  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  "one nobody acts on is deferred after its days, which the history says nobody did, and may still be taken up": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question } = await surfaced(w, LEASE, [await w.read(text("One copy."))]);
    await w.pass((C.SURFACED_WAITS_DAYS - 1) * DAY);
    assert.equal((await w.shown(question)).state, "surfaced");
    await w.pass(2 * DAY);
    const { state: stands, aside } = await w.shown(question);
    assert.deepEqual([stands, aside?.by, aside?.reason], ["deferred", null, "nobody_acted"]);
    await w.done("ann", C.takeUpQuestion, takeUp(question));
    assert.equal((await w.shown(question)).state, "open");
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "a person in no public role is named only by a member who says they mean to": async (state, env) => {
    const w = await world(state, env);
    const person = await w.entity("person", "Dana Whitfield", ["D. Whitfield"]);
    const words = "Did Dana  Whitfield, of 3 Pier St, sign it?";
    const { persons } = await w.done("ann", C.personsNamed, { text: words, subjects: [] });
    assert.deepEqual(
      persons.map((one) => [one.person, one.publicRole]),
      [[person, false]],
    );
    const answer = await w.ask("ann", C.openQuestion, asking(words));
    assert.deepEqual(answer.ok ? null : [answer.code, answer.items], ["person_unacknowledged", [person]]);
    const { question } = await w.open(words, { acknowledged: [person], about: [{ entity: person }] });
    assert.equal(
      await w.refused("ann", C.tieSubjects, {
        question,
        tie: [],
        untie: [{ entity: person }],
        reason: null,
        acknowledged: [],
      }),
      "accepted",
    );
    const tie = { question, tie: [{ entity: person }], untie: [], reason: null };
    assert.equal(await w.refused("ann", C.tieSubjects, { ...tie, acknowledged: [] }), "person_unacknowledged");
    await w.done("ann", C.tieSubjects, { ...tie, acknowledged: [person] });
    assert.deepEqual((await w.shown(question)).about, [{ entity: person }]);
    const reword = { question, words: "Did D. Whitfield sign it?", reason: "Shorter.", drafted: null };
    const seen = await w.seen(question);
    assert.equal(
      await w.refused("ann", C.rewordQuestion, { ...reword, seen, acknowledged: [] }),
      "person_unacknowledged",
    );
    await w.done("ann", C.rewordQuestion, { ...reword, seen, acknowledged: [person] });
    assert.equal(C.personTied(w.inquiries, await w.as("cy"), question, person), true);
  },
  "a question's subjects are things registered and documents seen, and its words change with a reason": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(text("The lease."));
    const secret = await w.read(text("Told in confidence."));
    await w.limit(secret, [DUES]);
    const { question, seen } = await w.open(LEASE, { about: [{ document }] });
    const tie = (one: string) => ({
      question,
      tie: [{ document: one }],
      untie: [],
      reason: "It bears on it.",
      acknowledged: [],
    });
    assert.equal(await w.refused("ann", C.tieSubjects, tie(secret)), "subject_unknown");
    assert.equal(await w.refused("ann", C.tieSubjects, tie("INFO-none")), "subject_unknown");
    const reword = {
      question,
      seen,
      words: "Who signed the lease?",
      reason: "The vote is another matter.",
      acknowledged: [],
      drafted: null,
    };
    assert.equal(await w.refused("ann", C.rewordQuestion, { ...reword, seen: "old" }), "question_moved");
    assert.equal(await w.refused("ann", C.rewordQuestion, { ...reword, reason: " " }), "text_malformed");
    await w.done("bo", C.rewordQuestion, reword);
    const { items } = await w.done("ann", C.questionHistory, { question, after: null, limit: 1 });
    assert.deepEqual([items[0]?.did, items[0]?.words, items[0]?.by], ["reworded", LEASE, actor("bo")]);
    const about = { document };
    const page = await w.done("cy", C.questions, { states: ["open"], about, project: null, after: null, limit: 10 });
    assert.deepEqual(
      page.items.map((one) => one.question),
      [question],
    );
  },
  // canon:pnm15x — Every list is paginated, never truncated
  "questions are listed in pages, newest first, by where they were asked, and a position of another list is refused":
    async (state, env) => {
      const w = await world(state, env);
      const made: string[] = [];
      for (const [i, project] of [TIPS, DUES, TIPS].entries())
        made.unshift((await w.open(`Question ${i}?`, { project })).question);
      const ask = { states: null, about: null, project: null, limit: 2 } as const;
      const first = await w.done("bo", C.questions, { ...ask, after: null });
      const second = await w.done("bo", C.questions, { ...ask, after: first.next });
      assert.deepEqual(
        [...first.items, ...second.items].map((one) => one.question),
        made,
      );
      assert.equal(second.next, null);
      const asked = { ...ask, project: { project: TIPS, how: "asked_in" } as const };
      assert.equal((await w.done("bo", C.questions, { ...asked, after: null })).items.length, 2);
      assert.equal((await w.done("cy", C.questions, { ...asked, after: null })).items.length, 0);
      assert.equal(await w.refused("bo", C.questions, { ...asked, after: first.next }), "position_malformed");
      assert.equal(await w.refused("bo", C.questions, { ...ask, after: "7" }), "position_malformed");
    },
  // canon:46dfe4 — A capture for one member's question set aside by another is never silent
  "a question limited to a private matter takes a document of that matter as its subject": async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("My own lease."));
    await w.limit(document, [MINE]);
    const { question } = await w.open("Is my rent lawful?", { project: MINE, about: [{ document }] });
    await w.cite(question, inDocument(document));
    assert.equal((await w.shown(question)).basis.legs.length, 1);
  },
});
