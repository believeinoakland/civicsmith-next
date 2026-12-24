// Hypotheses: what a member supposes in a question, what bears on it, what the system proposes, and private notes.
import assert from "node:assert/strict";
import { dimensionsReader, findIn, neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { parseDraftMark, type WorkProposalId } from "@civicsmith/kernel-work";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { type ArgsOf, MINE, PAGE, say, TIPS, type World, world } from "./support.ts";

const ABSENT = "HYP-2026-aaaaaaaaaaaaaaaa";
const drafted = parseDraftMark({ draft: "DRAFT-0123456789abcdef0123456789abcdef", edited: true });

type Proposal = C.HypothesisProposal;
const proposal = (question: string, given: Partial<Proposal> = {}): ArgsOf<typeof C.proposeHypothesis> => ({
  request: null,
  proposal: {
    question,
    project: null,
    kind: "other",
    statement: "The fee was set to favor one tenant.",
    joins: null,
    about: [],
    how: "Two ledgers show it falling as the tenant changed.",
    from: [],
    ...given,
  },
});
const TAKING = { taken: { uptake: "as_proposed" }, acknowledged: [] } as const;
const openOn = async (w: World, question: string, who: Parameters<World["done"]>[0] = "ann") =>
  w.done(who, C.openHypothesisProposals, { question, request: null, after: null, limit: 50 });
/** The assistant's proposals are held as from an AI measured well at this. */
const measured = (w: World, share: string | null = "0.12") => {
  let now = share;
  assert.equal(C.registerFalseAlarms(w.understanding, () => now).ok, true);
  return (next: string | null) => {
    now = next;
  };
};
const proposedIn = async (w: World, who: "ann" | "run" | "hidden" | "bo", question: string, given = {}) =>
  (await w.done(who, C.proposeHypothesis, proposal(question, given))).proposal as WorkProposalId;

export const Cases = casesObject({
  // canon:46z4a8 — A hypothesis is held inside an inquiry, labeled as a hypothesis and as the member's, with no grade
  // canon:va61b6 — A hypothesis is never edited in place; revising and withdrawing are appended
  "a member holds a hypothesis in a question, revises it with a reason and withdraws it, and every form stays": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open("Who paid for the pier?");
    const port = await w.entity("body", "The Port");
    const office = await w.entity("office", "the harbor office");
    const joins = { from: { record: port }, to: { record: office } };
    const statement = { words: "  The Port paid the office.  ", drafted: drafted.ok ? drafted.value : null };
    const held = await w.held(question, { kind: "flow", joins, statement });
    const { hypothesis, statement: said, ...rest } = held;
    assert.deepEqual(rest, {
      is: "hypothesis",
      question,
      by: "ann",
      kind: "flow",
      joins,
      about: [],
      state: "held",
      at: rest.at,
      changedAt: rest.at,
      fromSystem: null,
      fromFinding: null,
      keptTo: null,
    });
    assert.deepEqual([said.words, said.drafted], ["The Port paid the office.", statement.drafted]);

    const revising = { kind: "other", joins: null, about: [{ record: port }], acknowledged: [], hypothesis } as const;
    const revised = { ...revising, statement: say("Somebody paid the office."), reason: say("No ledger names it.") };
    assert.equal(await w.refused("bo", C.reviseHypothesis, { ...revised, was: said.act }), "not_the_holder");
    const { hypothesis: now } = await w.done("ann", C.reviseHypothesis, { ...revised, was: said.act });
    assert.equal(now.statement.words, "Somebody paid the office.");
    assert.ok(now.changedAt > now.at);
    assert.equal(await w.refused("ann", C.reviseHypothesis, { ...revised, was: said.act }), "moved");

    const gone = { hypothesis, reason: say("It was a loan.") };
    assert.equal(await w.refused("bo", C.withdrawHypothesis, gone), "not_the_holder");
    w.here.left.add("ann");
    assert.equal((await w.done("bo", C.withdrawHypothesis, gone)).hypothesis.state, "withdrawn");
    w.here.left.delete("ann");
    assert.equal(await w.refused("ann", C.withdrawHypothesis, gone), "hypothesis_withdrawn");

    const { history } = await w.done("ann", C.readHypothesis, { hypothesis, ...PAGE });
    assert.deepEqual(
      history.items.map((one) => [one.did, one.by, one.why?.words ?? null, one.said?.statement.words ?? null]),
      [
        ["withdrawn", "bo", "It was a loan.", null],
        ["revised", "ann", "No ledger names it.", "Somebody paid the office."],
        ["held", "ann", null, "The Port paid the office."],
      ],
    );
    const listed = async (withdrawn: boolean) =>
      (await w.done("ann", C.hypotheses, { question, withdrawn, ...PAGE })).items.map((one) => one.hypothesis);
    assert.deepEqual([await listed(false), await listed(true)], [[], [hypothesis]]);
  },

  "what a hypothesis may not say or name is refused by name": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open("Who paid for the pier?");
    const port = await w.entity("body", "The Port");
    const person = await w.entity("person", "Dana Whitfield");
    const { hypothesis } = await w.held(question);
    const asked = {
      ...{ question, project: null, kind: "other", statement: say("Money moved."), joins: null },
      ...{ about: [], acknowledged: [], fromFinding: null },
    } as const;
    const refused = (given: Partial<ArgsOf<typeof C.holdHypothesis>>, who: "ann" | "bo" | "dee" = "ann") =>
      w.ask(who, C.holdHypothesis, { ...asked, ...given });
    const both = { from: { record: port }, to: { record: port } };
    assert.deepEqual(await refused({ kind: "cause" }), { ok: false, code: "ends_missing" });
    assert.deepEqual(await refused({ kind: "identity", joins: both }), { ok: false, code: "ends_missing" });
    for (const record of [hypothesis, ABSENT, "INFO-2026-0001"])
      assert.deepEqual(await refused({ about: [{ record }] }), { ok: false, code: "matter_unknown", items: [record] });
    const many = Array.from({ length: C.ABOUT_MAX + 1 }, () => ({ record: port }));
    assert.deepEqual(await refused({ about: many }), { ok: false, code: "about_over" });
    assert.deepEqual(await refused({ statement: say(" \n ") }), { ok: false, code: "text_malformed" });
    assert.deepEqual(await refused({ statement: say("x".repeat(4001)) }), { ok: false, code: "text_malformed" });
    assert.deepEqual(await refused({ question: "INQ-2026-aaaaaaaaaaaaaaaa" }), { ok: false, code: "question_unknown" });
    assert.deepEqual(await refused({ fromFinding: "00" }), { ok: false, code: "noticed_unknown" });
    assert.deepEqual(await refused({ project: MINE }, "bo"), { ok: false, code: "project_absent" });
    // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
    const far = say(`${"word ".repeat(130)}and Dana Whitfield knew.`);
    const unsaid = { ok: false, code: "person_unacknowledged", items: [person] };
    assert.deepEqual(await refused({ statement: far }), unsaid);
    assert.deepEqual(await refused({ about: [{ record: person }] }), unsaid);
    assert.equal((await refused({ statement: far, acknowledged: [person] })).ok, true);
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "one held for a hidden project answers outsiders as one that is not there, until the project is made discoverable":
    async (state, env) => {
      const w = await world(state, env);
      const question = await w.open("Who paid for the pier?");
      const kept = await w.held(question, { project: MINE });
      const shared = await w.held(question);
      assert.deepEqual([kept.keptTo, shared.keptTo], [MINE, null]);
      const read = (hypothesis: string) => w.ask("bo", C.readHypothesis, { hypothesis, ...PAGE });
      assert.deepEqual(await read(kept.hypothesis), await read(ABSENT));
      const list = async (who: "ann" | "bo", limit = 50) => {
        const page = await w.done(who, C.hypotheses, { question, withdrawn: true, after: null, limit });
        return { ids: page.items.map((one) => one.hypothesis), next: page.next !== null };
      };
      assert.deepEqual(await list("bo", 1), { ids: [shared.hypothesis], next: false });
      assert.deepEqual((await list("ann")).ids, [kept.hypothesis, shared.hypothesis]);
      for (const refused of [
        await w.ask("bo", C.withdrawHypothesis, { hypothesis: kept.hypothesis, reason: say("No.") }),
        await w.ask("bo", C.sayBearing, {
          hypothesis: kept.hypothesis,
          weighed: { record: question },
          bears: "for",
          why: null,
        }),
      ])
        assert.deepEqual(refused, { ok: false, code: "hypothesis_unknown" });
      w.here.hidden.delete(MINE);
      assert.deepEqual((await list("bo")).ids, [kept.hypothesis, shared.hypothesis]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever may not see one thing any form of a hypothesis named does not see the hypothesis": async (state, env) => {
    const w = await world(state, env);
    const question = await w.open("Who paid for the pier?");
    const document = await w.read("A note given in confidence.\n");
    const { hypothesis, statement } = await w.held(question, { about: [{ record: document }] });
    await w.limit(document, [MINE]);
    assert.equal(C.hypothesisOf(w.understanding, await w.as("bo"), hypothesis).ok, false);
    const said = { kind: "other", statement: say("Money moved."), joins: null, about: [], acknowledged: [] } as const;
    const revising = { ...said, hypothesis, reason: say("Without the note."), was: statement.act };
    await w.done("ann", C.reviseHypothesis, revising);
    assert.equal(C.hypothesisOf(w.understanding, await w.as("bo"), hypothesis).ok, false);
    assert.equal(C.hypothesisOf(w.understanding, await w.as("ann"), hypothesis).ok, true);
  },

  // canon:7016j9 — Six forms present a contradiction, one per purpose
  // canon:hdf862 — Hunches and hypotheses have a place, but are never facts and never influence findings
  "hypotheses side by side show every live leg, weighed or not, and each member's judgment, and rank nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open("Who paid for the pier?");
    const [first, second] = [await w.read("The Port paid.\n"), await w.read("The city paid.\n")];
    const supports = await w.cited(question, { document: first, place: null });
    const cuts = await w.cited(question, { document: second, place: null }, { role: "cuts_against" });
    const one = await w.held(question);
    const other = await w.held(question, { statement: say("The city paid for it.") });
    const port = await w.entity("body", "The Port");
    const says = (who: "ann" | "bo", hypothesis: string, weighed: C.WeighedAsked, bears: C.Bears | null) =>
      w.done(who, C.sayBearing, { hypothesis, weighed, bears, why: say("The ledger says so.") });
    await says("bo", other.hypothesis, { record: port }, "neither");
    await says("ann", one.hypothesis, { leg: cuts }, "for");
    await says("ann", one.hypothesis, { leg: cuts }, "against");
    await says("bo", one.hypothesis, { leg: cuts }, "for");
    await says("ann", one.hypothesis, { record: port }, "for");
    assert.equal((await says("ann", one.hypothesis, { record: port }, null)).bearing, null);
    const asked = { question, hypotheses: [other.hypothesis, one.hypothesis], ...PAGE };
    const seen = await w.done("bo", C.weighSideBySide, asked);
    const row = (r: (typeof seen.items)[number]) => [
      "leg" in r.weighed ? r.weighed.leg : "record" in r.weighed ? r.weighed.record : null,
      r.role,
      r.bearings.map((b) => [b.hypothesis === one.hypothesis ? "one" : "other", b.by, b.bears, b.beforeRevision]),
    ];
    assert.deepEqual(seen.items.map(row), [
      [supports, "supports", []],
      [
        cuts,
        "cuts_against",
        [
          ["one", "ann", "against", false],
          ["one", "bo", "for", false],
        ],
      ],
      [port, null, [["other", "bo", "neither", false]]],
    ]);
    assert.equal(await w.refused("bo", C.weighSideBySide, { ...asked, hypotheses: [] }), "side_by_side_miscounted");
    const elsewhere = await w.held(await w.open("Another matter?"));
    assert.deepEqual(await w.ask("bo", C.weighSideBySide, { ...asked, hypotheses: [elsewhere.hypothesis] }), {
      ok: false,
      code: "hypothesis_unknown",
      items: [elsewhere.hypothesis],
    });
  },

  // canon:3ms3r3 — While open, a hunch links the evidence it joins
  // canon:em9qzk — A declared hop is presented at D, a hunch hop is ungraded and walked only in its inquiry, and a path through either is a lead
  "a hypothesis joins two things for a walk in its own question alone, while it is held, and a search finds it by its words":
    async (state, env) => {
      const w = await world(state, env);
      const question = await w.open("Who paid for the pier?");
      const document = await w.read("The Port paid.\n");
      const port = await w.entity("body", "The Port");
      const passage = await w.passage(document);
      const joins = { from: { piece: passage }, to: { record: port } };
      const { hypothesis } = await w.held(question, { kind: "relation", joins });
      const reader = dimensionsReader(w.dimensions);
      const walk = async (inquiry: string | null, who: "ann" | "bo" = "ann") => {
        const ask = { node: port as Id<string>, kinds: null, at: null, after: null, limit: 10 };
        const read = neighbours(reader, await w.as(who), C.UNDERSTANDING_PACKAGE.name, {
          ...ask,
          inquiry: inquiry as Id<string> | null,
        });
        assert.ok(read.ok);
        return read.value.items.map((one) => [one.from, one.to, one.grounds.grade, one.inquiry]);
      };
      assert.deepEqual(await walk(question), [[document, port, null, question]]);
      assert.deepEqual([await walk(null), await walk(await w.open("Another matter?"))], [[], []]);
      const find = async (who: "ann" | "bo", text: string) => {
        const ask = {
          types: null,
          terms: { op: "term", text, prefix: false } as const,
          entities: null,
          documents: null,
          fields: [],
          on: null,
        };
        const page = { order: null, after: null, limit: 10 };
        const found = await findIn(reader, await w.as(who), C.UNDERSTANDING_PACKAGE.name, { ...ask, ...page });
        assert.ok(found.ok, JSON.stringify(found));
        return found.value.items.map((one) => [one.record, JSON.stringify(one.shown).includes('"hypothesis"')]);
      };
      assert.deepEqual(await find("bo", "money"), [[hypothesis, true]]);
      await w.done("ann", C.withdrawHypothesis, { hypothesis, reason: say("It was not so.") });
      assert.deepEqual(await walk(question), []);
    },

  // canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
  // canon:rz2ym0 — The system's hunches are kept apart from members', and one taken up is the member's own
  // canon:6ema10 — A signal comes with its method, inputs, contributions and false-alarm rate, and is published only on a member's proof
  "the assistant's hypothesis is held only from a measured AI, apart, and is the member's once taken up": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open("Who paid for the pier?");
    const asked = proposal(question);
    assert.equal(await w.refused("run", C.proposeHypothesis, asked), "unmeasured");
    const share = measured(w, "0.21");
    assert.equal(await w.refused("run", C.proposeHypothesis, asked), "unmeasured");
    share("0.20");
    assert.equal(
      await w.refused("run", C.proposeHypothesis, proposal(question, { project: TIPS })),
      "arguments_malformed",
    );
    const port = await w.entity("body", "The Port");
    const from = [{ matter: { record: port }, contributes: "It set the fee." }];
    const id = await proposedIn(w, "run", question, { from });
    const [one] = await openOn(w, question, "bo");
    assert.deepEqual(
      [one?.id, one?.machine, one?.falseAlarms, one?.keptTo, one?.proposal.from],
      [id, true, "0.20", null, from],
    );
    assert.deepEqual((await w.done("bo", C.hypotheses, { question, withdrawn: true, ...PAGE })).items, []);
    assert.deepEqual(await w.told("bo"), []);
    await w.done("bo", C.takeUpHypothesis, { ...TAKING, proposal: id, project: null });
    const [taken] = (await w.done("ann", C.hypotheses, { question, withdrawn: false, ...PAGE })).items;
    assert.deepEqual([taken?.by, taken?.fromSystem], ["bo", { proposal: id, taken: "as_proposed" }]);
    assert.deepEqual(await openOn(w, question), []);
    assert.equal(
      await w.refused("ann", C.setHypothesisAside, { proposal: id, reason: "It is taken." }),
      "proposal_unknown",
    );
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a proposal is taken up edited or set aside for good, and both stay readable with how it was worked out": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.open("Who paid for the pier?");
    const [edited, aside] = [await proposedIn(w, "bo", question), await proposedIn(w, "bo", question)];
    const content = { kind: "other", statement: "The fee favored a tenant.", joins: null, about: [] } as const;
    const { hypothesis } = await w.done("ann", C.takeUpHypothesis, {
      proposal: edited,
      taken: { uptake: "edited", content },
      project: null,
      acknowledged: [],
    });
    // A member's own proposal says nothing of the system.
    assert.deepEqual([hypothesis.statement.words, hypothesis.fromSystem], [content.statement, null]);
    await w.done("ann", C.setHypothesisAside, { proposal: aside, reason: "Too thin." });
    const read = async (proposal: string) => {
      const { proposed, decided } = await w.done("bo", C.readHypothesisProposal, { proposal });
      return [
        proposed?.proposal.how,
        proposed?.falseAlarms,
        decided.map((one) => ("aside" in one ? one.aside.reason : one.taken)),
      ];
    };
    const { how } = proposal(question).proposal;
    assert.deepEqual(
      [await read(edited), await read(aside)],
      [
        [how, null, ["edited"]],
        [how, null, ["Too thin."]],
      ],
    );
  },

  // canon:wtjztg — The evidence stays shared, with named exceptions
  "what is proposed over a hidden project stays there until an act of its own opens it, with a reason": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    measured(w);
    const question = await w.open("Who paid for the pier?");
    const id = await proposedIn(w, "hidden", question);
    const absent = "WPR-aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
    const read = async (proposal: string) => w.ask("bo", C.readHypothesisProposal, { proposal });
    assert.deepEqual([await openOn(w, question, "bo"), await read(id)], [[], await read(absent)]);
    assert.equal((await openOn(w, question))[0]?.keptTo, MINE);
    const taking = { ...TAKING, proposal: id };
    assert.equal(await w.refused("ann", C.takeUpHypothesis, { ...taking, project: null }), "proposal_kept");
    const reason = say("It speaks of the pier alone.");
    assert.equal(await w.refused("bo", C.takeUpHypothesisForTeam, { ...taking, reason }), "proposal_unknown");
    const { hypothesis } = await w.done("ann", C.takeUpHypothesisForTeam, { ...taking, reason });
    const seen = await w.done("bo", C.readHypothesis, { hypothesis: hypothesis.hypothesis, ...PAGE });
    assert.deepEqual([seen.hypothesis.keptTo, seen.history.items[0]?.why?.words], [null, reason.words]);
    const shared = await proposedIn(w, "run", question);
    assert.equal(
      await w.refused("ann", C.takeUpHypothesisForTeam, { ...taking, proposal: shared, reason }),
      "proposal_not_kept",
    );
  },

  // canon:m3nb22 — A count is a disclosure
  "a proposal the team sees that was taken up for a hidden project is still open to everybody else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    measured(w);
    const question = await w.open("Who paid for the pier?");
    const proposal = await proposedIn(w, "run", question);
    const before = await w.done("bo", C.readHypothesisProposal, { proposal });
    await w.done("ann", C.takeUpHypothesis, { ...TAKING, proposal, project: MINE });
    assert.deepEqual(await w.done("bo", C.readHypothesisProposal, { proposal }), before);
    assert.deepEqual([(await openOn(w, question, "bo")).length, (await openOn(w, question)).length], [1, 0]);
    await w.done("bo", C.takeUpHypothesis, { ...TAKING, proposal, project: null });
    const decided = async (who: "ann" | "bo") =>
      (await w.done(who, C.readHypothesisProposal, { proposal })).decided.length;
    assert.deepEqual([await decided("ann"), await decided("bo")], [2, 1]);

    // One taken up in words that name what bo may not see is open to him too.
    const limited = await w.read("A letter given in confidence.\n");
    await w.limit(limited, [MINE]);
    const second = await proposedIn(w, "run", question);
    const then = await w.done("bo", C.readHypothesisProposal, { proposal: second });
    const content = {
      kind: "other",
      statement: "The letter says who.",
      joins: null,
      about: [{ record: limited }],
    } as const;
    const taken = { uptake: "edited", content } as const;
    await w.done("ann", C.takeUpHypothesis, { taken, acknowledged: [], proposal: second, project: null });
    assert.deepEqual(await w.done("bo", C.readHypothesisProposal, { proposal: second }), then);
  },

  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "asking what might explain a question goes to the member, and what answers it is found by the request": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    measured(w);
    const question = await w.open("Who paid for the pier?");
    const { request } = await w.done("ann", C.askForHypotheses, { question });
    assert.equal(w.requests.at(-1)?.id, request);
    await w.done("run", C.proposeHypothesis, { ...proposal(question), request: request as never });
    await proposedIn(w, "run", question);
    const found = await w.done("ann", C.openHypothesisProposals, { question: null, request, after: null, limit: 9 });
    assert.deepEqual(
      found.map((one) => one.request),
      [request],
    );
  },

  // canon:csg1xb — Noticed item, To-do and Status item
  "a hypothesis of the system's is put before whoever is told of finds on its question, and nobody else": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    measured(w);
    const question = await w.open("Who paid for the pier?");
    await w.draw(TIPS, question);
    await proposedIn(w, "run", question);
    await proposedIn(w, "bo", question);
    assert.deepEqual([await w.told("bo"), await w.told("cy")], [[["hypothesis_offered", "other"]], []]);
  },

  // canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
  "a member's notes are theirs alone, keep no earlier text, and leave nothing once deleted": async (state, env) => {
    const w = await world(state, env);
    const write = async (text: string, who: "ann" | "bo") => (await w.done(who, C.writeNote, { text })).note;
    const one = await write("  Ask Dana about the pier.\n", "bo");
    await write("Another.", "bo");
    assert.equal(one.text, "  Ask Dana about the pier.\n");
    const theirs = { ok: false, code: "note_unknown" };
    assert.deepEqual(await w.ask("ann", C.deleteNote, { note: one.note }), theirs);
    assert.deepEqual(C.noteToShare(w.understanding, await w.as("ann"), one.note), theirs);
    assert.deepEqual((await w.done("ann", C.notes, PAGE)).items, []);
    const revising = { note: one.note, text: "Ask the clerk.", was: one.changedAt };
    const { note: now } = await w.done("bo", C.reviseNote, revising);
    assert.equal(await w.refused("bo", C.reviseNote, revising), "moved");
    assert.deepEqual([w.keeps("Ask Dana"), now.text], [[], "Ask the clerk."]);
    const question = await w.open("Who owns the pier?", {}, "bo");
    assert.equal(
      await w.refused("bo", C.noteBecame, { note: one.note, made: "INQ-2026-aaaaaaaaaaaaaaaa" }),
      "made_unknown",
    );
    const { note: after } = await w.done("bo", C.noteBecame, { note: one.note, made: question });
    assert.deepEqual(
      after.became.map(({ made }) => made),
      [question],
    );
    assert.deepEqual(C.noteToShare(w.understanding, await w.as("bo"), one.note), {
      ok: true,
      value: { text: now.text },
    });
    const page = await w.done("bo", C.notes, { after: null, limit: 1 });
    const rest = await w.done("bo", C.notes, { after: page.next, limit: 1 });
    assert.deepEqual([page.items[0]?.text, rest.items[0]?.text, rest.next], ["Another.", "Ask the clerk.", null]);
    await w.done("bo", C.deleteNote, { note: one.note });
    assert.deepEqual([w.keeps(one.note), w.keeps("Ask the clerk")], [[], []]);
    assert.equal(await w.refused("bo", C.writeNote, { text: "x".repeat(C.TEXT_MAX.note + 1) }), "text_malformed");
    const { changes } = C.understandingChangedAfter(w.understanding, null, 100);
    assert.deepEqual(changes, []);
  },
});
