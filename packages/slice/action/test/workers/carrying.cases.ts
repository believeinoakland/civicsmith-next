// Civicsmith's own statements on an action: which may be put there, what each gives, and what members are told once the
// evidence shows something else.
import assert from "node:assert/strict";
import { recordGiver, recordShownGenuine } from "@civicsmith/intake-sources";
import { readNormAnswers } from "@civicsmith/slice-norm-answers";
import { askForDate, attest, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, value, type World } from "@civicsmith/world";
import { arrivedAt, bring, limit } from "@civicsmith/world/intake-capture";
import { givenBySomeone } from "@civicsmith/world/intake-sources";
import { paragraph } from "@civicsmith/world/slice-content";
import { PART, stateInCase } from "@civicsmith/world/stated-cases";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { ACTION_PACKAGE, type ActionAsked, createAction, judgeStated, type StatesAsked } from "../../contract.ts";
import { actionsOf, change, code, shown, started, states, words, world } from "./world.ts";

const statementOn = ({ determination, norm }: Pick<OneOfEach, "determination" | "norm">): StatesAsked => ({
  ...{ determination, norm, portion: null },
});
const EVERYONE = { is: "audience", described: words("Everyone who uses the pier") } as const;
type Told = { readonly items?: readonly string[]; readonly facts?: readonly { name: string; code?: string }[] };
/** What a refusal tells beside its code: the reason, and what it names. */
const told = (refused: object) => {
  const { items = [], facts = [] } = refused as Told;
  return [facts.find(({ name }) => name === "reason")?.code ?? null, items];
};
/** Lets the runtime write what was stored: it gives up a write that waits half a minute for the end of one event. */
const rested = () => new Promise<void>((done) => setTimeout(done, 0));
/** Says of every paper that a statement rests on that no one gave it: of one that nobody said it of, it isn't known whether
 *  its giver may be told, and so it may not stand outside. And has a case state the rule, which what is returned takes back. */
async function open(w: World, { office }: OneOfEach, of: StatesAsked) {
  const takenBack = stateInCase(w, of);
  const ann = await w.as("ann");
  const inTheWay = () => {
    const [refused] = value(judgeStated(actionsOf(w), ann, states(office, { states: [of] }))).refusedFor;
    return ((refused as Told | undefined)?.items ?? []).filter((one) => one.startsWith("INFO-"));
  };
  for (const document of inTheWay()) {
    await rested();
    const arrived = arrivedAt(w, document);
    await w.done("ann", recordGiver, { document, arrived, giver: "no_one", reason: "It lay on the counter." });
  }
  assert.deepEqual(inTheWay(), []);
  return takenBack;
}
/** A paper that says when the act was, limited to a project that is hidden from everybody else. */
async function hidden(w: World, event: string) {
  const { when } = await w.done("ann", readEvent, { event });
  const { document } = await bring(w, "The board met that day.");
  await limit(w, document, [MINE]);
  const its = { document, extent: paragraph(0) };
  const dated = { passage: its, kind: "meeting", value: when, method: "read" };
  const { id } = await w.done("ann", askForDate, dated as never);
  await w.done("ann", attest, { event, attestation: { datedFact: id, passage: its } } as never);
}
/** Has the evidence of the same act come to another outcome: every determination of it in the project reads that. */
const shows = (w: World, one: OneOfEach, outcome: "compliant" | "noncompliant", inPlaceOf?: string) => {
  const { event, office, rule, question } = one;
  const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
  return judged(w, { event, office, rule, findings, ...(inPlaceOf === undefined ? {} : { inPlaceOf }) }, outcome);
};

export const Cases = casesObject({
  // canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
  "that a rule was not followed waits for a case that states the same of the same act": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const ann = await w.as("ann");
    const of = statementOn(one);
    await open(w, one, of);
    const again = await shows(w, one, "noncompliant");
    const asked = { ...of, determination: again };
    const why = () => {
      const [refused] = value(judgeStated(actionsOf(w), ann, states(one.office, { states: [asked] }))).refusedFor;
      return refused === undefined ? null : told(refused as Told)[0];
    };
    // What another determination of the same act is stated to show serves for this one.
    assert.equal(why(), null);
    const elsewhere = await oneOfEach(w);
    const other = statementOn(elsewhere);
    (await open(w, elsewhere, other))();
    const judge = (given: readonly StatesAsked[], office = one.office) =>
      value(judgeStated(actionsOf(w), ann, states(office, { states: given }))).refusedFor.map((it) => told(it as Told));
    assert.deepEqual(judge([other], elsewhere.office)[0]?.[0], "no_case");
    const part = { key: "notice", speaksOf: "when the notice was posted", notLookedAt: ["what it says"] };
    for (const near of [
      { ...other, part },
      { ...other, reads: "followed" as const },
      { ...of, norm: other.norm },
    ]) {
      const takenBack = stateInCase(w, near);
      assert.deepEqual(judge([other], elsewhere.office)[0]?.[0], "no_case");
      takenBack();
    }
  },
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:e75rf0 — An action that carries Civicsmith's statement that a rule was not followed is addressed to an office, and one about a person's statutory duty to the office that enforces it
  "an action carries what the evidence shows now, of its own project's determination, to an office": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const ann = await w.as("ann");
    const of = statementOn(one);
    await open(w, one, of);
    const start = async (given: Partial<ActionAsked>) => {
      await rested();
      return w.ask("ann", createAction, states(one.office, { states: [of], ...given }));
    };
    const before = value(judgeStated(actionsOf(w), ann, states(one.office, { states: [of] })));
    assert.deepEqual(before.refusedFor, []);
    assert.deepEqual(before.states, [{ ...of, gave: "not_followed", part: PART, stands: "stands" }]);
    const { action, ...made } = await started(w, one.office, { states: [of] });
    // What the determination has to disclose is disclosed, though it was named by its statement alone.
    assert.deepEqual([made.states, made.rests, made.discloses], [before.states, before.rests, before.discloses]);
    assert.deepEqual([made.claimsBreach, made.rests.length, made.discloses.length], [false, 1, 1]);

    const elsewhere = [await start({ project: DUES }), await start({ project: null })];
    for (const refused of elsewhere)
      assert.deepEqual(
        [code(refused), told(refused)],
        ["no_statement", ["another_project", [one.determination, one.norm]]],
      );
    assert.equal(code(await start({ to: EVERYONE })), "breach_needs_office");
    assert.equal(code(await start({ states: [of, of] })), "too_many");
    assert.equal(code(await start({ states: [{ ...of, portion: "§ 9" }] })), "statement_unknown");
    // Of two on one rule each is told by its portion.
    const portions = [{ ...of, portion: "§ 9" }, { ...of, portion: "§ 8" }, of];
    const both = states(one.office, { project: DUES, states: portions });
    assert.deepEqual(
      value(judgeStated(actionsOf(w), await w.as("ann"), both)).refusedFor.map((refused) => [
        ...[refused.code, refused.facts?.find(({ name }) => name === "portion")?.value],
      ]),
      [
        ["statement_unknown", "§ 9"],
        ["statement_unknown", "§ 8"],
        ["no_statement", undefined],
      ],
    );
    assert.equal(code(await start({ states: [{ ...of, determination: "DETR-none" }] })), "determination_unknown");
    const worded = { ...of, gave: "not_followed" } as StatesAsked;
    assert.equal(code(await start({ states: [worded] })), "arguments_malformed", "nobody gives an outcome");

    assert.equal(code(await change(w, action, { set: "to", to: EVERYONE })), "breach_needs_office");
    // It rests on the determination for as long as it carries the statement, whatever is said of that.
    assert.equal(code(await change(w, action, { set: "rests", rests: [] })), "done");
    assert.equal((await shown(w, action)).rests.length, 1);
    assert.equal(code(await change(w, action, { set: "states", states: [] })), "done");
    const without = await shown(w, action);
    assert.deepEqual([without.rests, without.states], [[], []]);
    assert.equal(code(await change(w, action, { set: "to", to: EVERYONE })), "done");
    assert.equal(code(await change(w, action, { set: "states", states: [of] })), "breach_needs_office");
  },
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "no statement is put on an action that rests on what may not stand outside the team": async (state, env) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const of = statementOn(one);
    await open(w, one, of);
    const asked = states(one.office, { states: [of] });
    const { event, office, norm } = one;
    const read = await w.done("ann", readNormAnswers, { project: TIPS, event, office, norm, portion: null } as never);
    const paper =
      read.norm.answers.find(({ question }) => question === "over_limit")?.laid[0]?.documents[0]?.document ??
      assert.fail("nothing shows the sum");
    const inTheWay = ["no_statement", ["not_publishable", [one.determination, one.norm, paper]]];
    const start = async () => {
      const done = await w.ask("bo", createAction, asked);
      return done.ok ? "started" : [done.code, told(done)];
    };

    const { action } = await started(w, one.office, { states: [of] });
    // A member's claim keeps what carries it, though a statement alone had named that.
    const claimed = await started(w, one.office, { states: [of], claimsBreach: true });
    assert.equal(code(await change(w, claimed.action, { set: "rests", rests: [] })), "done");
    assert.equal(code(await change(w, claimed.action, { set: "states", states: [] })), "done");
    assert.equal((await shown(w, claimed.action)).rests.length, 1);
    // One that counts elsewhere alone is in nobody's way here, and is named to nobody.
    await hidden(w, event);
    assert.equal(await start(), "started");
    await givenBySomeone(w, paper);
    assert.deepEqual(await start(), inTheWay);
    const genuine = { by: "issuer", who: "The City", how: "The clerk confirmed the contract in writing." } as const;
    await w.done("ann", recordShownGenuine, { document: paper, shown: genuine, reason: "I asked the clerk." } as never);
    assert.equal(await start(), "started");
    await limit(w, paper, [TIPS]);
    assert.deepEqual(await start(), inTheWay);
    // What was put there before stands: whoever places its words is told that they may not go.
    assert.deepEqual((await shown(w, action)).states, [{ ...of, gave: "not_followed", part: PART, stands: "stands" }]);
  },
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "a statement moves with the evidence and comes back with it, and is taken anew by a member alone": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const of = statementOn(one);
    await open(w, one, of);
    const { action } = await started(w, one.office, { states: [of] });
    const stands = async () => (await shown(w, action)).states.map(({ gave, stands: how }) => [gave, how]);
    const items = async () => (await w.items("ann", ACTION_PACKAGE)).map(({ summary }) => summary.code);
    const taken = (states_: readonly StatesAsked[]) => change(w, action, { set: "states", states: states_ });
    assert.deepEqual([await stands(), await items()], [[["not_followed", "stands"]], []]);

    await shows(w, one, "compliant");
    assert.deepEqual([await stands(), await items()], [[["not_followed", "moved"]], ["statement_moved"]]);
    await shows(w, one, "noncompliant");
    assert.deepEqual([await stands(), await items()], [[["not_followed", "stands"]], []]);

    const later = await shows(w, one, "compliant", one.determination);
    assert.deepEqual([await stands(), await items()], [[["not_followed", "gone"]], ["basis_superseded"]]);
    const refused = await taken([of]);
    assert.deepEqual([code(refused), told(refused)[0]], ["no_statement", "not_live"]);
    const anew = { ...of, determination: later };
    await open(w, one, anew);
    assert.equal(code(await taken([anew])), "done");
    assert.deepEqual([await stands(), await items()], [[["followed", "stands"]], []]);
  },
});
