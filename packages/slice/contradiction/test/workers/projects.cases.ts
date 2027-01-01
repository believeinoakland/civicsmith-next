// Conflicts between projects: two conclusions on one question, and a conflict with a record a member may not see, told
// with nothing of the other side.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  type CallerName,
  concluded,
  DIFFERS,
  DUES,
  id,
  LAWFUL,
  MINE,
  NOT_LAWFUL,
  PAGE,
  TIPS,
  value,
  type World,
  world,
} from "./support.ts";

const told = async (w: World, project: string, who: CallerName) =>
  (await w.done(who, C.unseenConflicts, { project, ...PAGE })).items as readonly C.UnseenConflict[];
const askFor = (w: World, project: string, candidate: string, who: CallerName, words: string | null = null) =>
  w.done(who, C.askToResolve, { project, candidate, words });
const respond = (w: World, project: string, candidate: string, who: CallerName, text = "We read the lease itself.") =>
  w.done(who, C.respondToConflict, { project, candidate, text, share: { cover: false, reach: null } });
const responses = async (w: World, project: string, candidate: string, who: CallerName) =>
  (await w.done(who, C.conflictResponses, { project, candidate, ...PAGE })).items as readonly C.ConflictResponse[];
const refusal = (answer: { readonly ok: boolean }) => {
  const { code, facts = [] } = answer as {
    code?: string;
    facts?: readonly { name: string; value?: unknown; code?: string }[];
  };
  return [code, facts.map((told) => `${told.name}: ${told.code ?? told.value}`)];
};
/** Has a member say in what respect the two differ, which between two conclusions is enough. */
const differ = async (w: World, candidate: string, respect: C.Respect) =>
  value(await w.act(candidate, { ...DIFFERS, respects: [{ respect, accepted: null, shownBy: [] }] }));
const NO_DIFFERENCE = { did: "no_difference_found", words: "Both speak of the one lease." } as const;
const inLines = (candidate: string) =>
  ({ project: TIPS, candidate, text: "Two\nlines.", share: { cover: false, reach: null } }) as const;
/** An answer with the candidate's own names taken out, so that two worlds' answers can be set side by side. */
const plainly = (value: unknown): unknown =>
  JSON.parse(JSON.stringify(value).replace(/(CTD|INQ|INFO|STD)-2026-[a-z0-9]{16}/g, "$1"));

export const Cases = casesObject({
  // canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
  "two projects' conclusions are plurality; a named difference clears the mark, and none found makes it a duty": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { question, tips, dues, candidate } = await concluded(w);
    const shown = await w.shown(candidate);
    assert.deepEqual([shown.weight, shown.state, shown.waitsFor], ["plurality", "open", []]);
    const holders = [shown.a.side, shown.b.side].map((side) => "conclusion" in side && String(side.conclusion.project));
    assert.deepEqual(holders.sort(), [TIPS, DUES].sort());
    assert.deepEqual(await w.marks(tips), [{ candidate, mark: "plurality" }]);
    // The mark is the conclusion's alone, and not the version's, whose other readers are no party to it.
    assert.deepEqual(await w.marks({ claim: { question, version: "yes" } }), []);
    value(await w.act(candidate, NO_DIFFERENCE));
    const duty = await w.shown(candidate);
    assert.deepEqual([duty.weight, duty.state, [...duty.waitsFor].sort()], ["duty", "open", [TIPS, DUES].sort()]);
    assert.deepEqual(await w.marks(dues), [{ candidate, mark: "in_tension" }]);
    value(await w.act(candidate, { did: "reopened", words: "One is of the pier." }));
    assert.equal((await w.shown(candidate)).weight, "plurality");

    await differ(w, candidate, "standard");
    const cleared = await w.shown(candidate);
    assert.deepEqual([cleared.state, cleared.difference?.shown], ["resolved", true]);
    assert.deepEqual(
      (await w.marks(tips)).map((mark) => mark.mark),
      ["qualified"],
    );
  },

  // canon:8hjqyh — Two projects' different conclusions are plurality; ones that cannot both hold carry a tension mark
  "a conclusion its project has left may be named as the wrong one": async (state, env) => {
    const w = await world(state, env);
    const { question, candidate } = await concluded(w);
    await w.concludes(TIPS, question, "no", NOT_LAWFUL, "bo");
    const shown = await w.shown(candidate);
    assert.equal(Number(shown.held.a) + Number(shown.held.b), 1);
    assert.deepEqual([shown.a.words, shown.b.words].sort(), [LAWFUL, NOT_LAWFUL]);
    const left = shown.held.a ? "b" : "a";
    value(await w.act(candidate, { did: "one_said_wrong", wrong: left, words: "The project changed its mind." }));
    assert.equal((await w.shown(candidate)).state, "resolved");
  },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:gmn2hs — A candidate is shown only to a member who may see both sides
  "a project is told of a conflict on its own side alone, and nothing of the other, its kind included": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    w.here.hidden.set(DUES, "2026-12-22T00:00:00.000Z");
    const { question, tips, candidate } = await concluded(w);
    assert.equal(await w.refused("bo", C.readCandidate, { candidate }), "candidate_unknown");
    assert.deepEqual(await w.ids({}, "bo"), []);
    const [conflict, ...more] = await told(w, TIPS, "bo");
    assert.equal(more.length, 0);
    if (conflict === undefined) assert.fail("not told");
    assert.deepEqual([conflict.candidate, conflict.side.words], [candidate, LAWFUL]);
    assert.deepEqual([conflict.liesAt, conflict.liesElsewhere], [[{ question, leg: null }], false]);
    const nothing = { asked: null, askedByAnother: false, named: [], everyoneAsked: false, standing: "stands" };
    const { candidate: _, side: _side, liesAt: _at, liesElsewhere: _more, ...rest } = conflict;
    assert.deepEqual(rest, nothing);
    assert.ok(!JSON.stringify([conflict, await w.items("bo")]).includes(DUES));
    assert.deepEqual(await w.marks(tips, "bo"), [{ candidate, mark: "unseen", project: TIPS }]);
    assert.deepEqual(await w.told("bo"), [["unseen_conflicts", "unseen_record"]]);
    // canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
    assert.deepEqual(await w.marks(tips, "helper"), []);
    assert.notEqual(await w.refused("helper", C.unseenConflicts, { project: TIPS, ...PAGE }), "accepted");
    assert.equal(await w.refused("bo", C.unseenConflicts, { project: DUES, ...PAGE }), "project_absent");
    // Whoever sees both reads it whole, with how the asking stands for each of their projects.
    assert.deepEqual(await told(w, TIPS, "ann"), []);
    assert.deepEqual((await w.shown(candidate)).asking.map((one) => one.project).sort(), [TIPS, DUES].sort());

    // A plurality and a duty are told alike, and so is one more hidden project holding the other side.
    const before = plainly(await told(w, TIPS, "bo"));
    value(await w.act(candidate, NO_DIFFERENCE));
    assert.deepEqual(plainly(await told(w, TIPS, "bo")), before);
    await w.draw(MINE, question);
    await w.settle();
    assert.deepEqual(plainly(await told(w, TIPS, "bo")), before);

    // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
    await differ(w, candidate, "scope");
    assert.equal((await told(w, TIPS, "bo"))[0]?.standing, "ended");
    assert.deepEqual(await w.marks(tips, "bo"), []);
    assert.deepEqual(await w.items("bo"), []);
  },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  "a project whose own side was found wrong is told so, and not by whom or why": async (state, env) => {
    const w = await world(state, env);
    w.here.hidden.set(DUES, "2026-12-22T00:00:00.000Z");
    const { question, candidate } = await concluded(w);
    const shown = await w.shown(candidate);
    const wrong = "conclusion" in shown.a.side && String(shown.a.side.conclusion.project) === TIPS ? "a" : "b";
    const was = shown[wrong].side as unknown as C.Side;
    await w.concludes(TIPS, question, "no", NOT_LAWFUL, "bo");
    value(await w.act(candidate, { did: "one_said_wrong", wrong, words: "The secret letter shows it." }));
    const [conflict] = await told(w, TIPS, "bo");
    assert.equal(conflict?.standing, "side_found_wrong");
    const [marks] = C.tensionsOn(w.contradictions, await w.as("bo"), [was]);
    assert.deepEqual(marks?.marks, [{ candidate, mark: "found_wrong_unseen", project: TIPS }]);
    assert.ok(!JSON.stringify([conflict, marks]).includes("letter"));
    assert.equal(await w.refused("bo", C.askToResolve, { project: TIPS, candidate, words: null }), "conflict_ended");
  },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:1249ha — Questions and some notices name the discoverable projects that draw on them
  // canon:c8qt8r — A cover is a distinguishing label, never a legal name
  "projects that both ask are named to each other, and only then given what each said": async (state, env) => {
    const w = await world(state, env);
    w.here.hidden.set(DUES, "2026-12-22T00:00:00.000Z");
    const { candidate } = await concluded(w);
    assert.equal(
      await w.refused("bo", C.respondToConflict, {
        project: TIPS,
        candidate,
        text: "Hello.",
        share: { cover: false, reach: null },
      }),
      "not_asked",
    );
    const inTwo = { project: TIPS, candidate, words: "Two\nlines." };
    assert.deepEqual(refusal(await w.ask("bo", C.askToResolve, inTwo)), ["text_malformed", ["field: words"]]);
    const asked = await askFor(w, TIPS, candidate, "bo", "Let us settle this.");
    assert.deepEqual(
      [asked.already, asked.asked?.by, asked.asked?.words, asked.askedByAnother, asked.named, asked.everyoneAsked],
      [false, "bo", "Let us settle this.", false, [], false],
    );
    assert.equal((await askFor(w, TIPS, candidate, "ann", "Again.")).already, true);
    assert.deepEqual(await respond(w, TIPS, candidate, "bo"), { given: false });
    // The other project hears that one asked, and nothing of which or what it said.
    const [other] = await told(w, DUES, "cy");
    assert.deepEqual([other?.askedByAnother, other?.named, other?.asked], [true, [TIPS], null]);
    assert.deepEqual(await w.told("cy"), [["unseen_conflicts", "another_asked"]]);
    assert.deepEqual(await responses(w, DUES, candidate, "cy"), []);
    assert.ok(!JSON.stringify([other, await w.items("cy")]).includes("settle"));

    w.here.covers.set("cy", "Heron");
    const second = await askFor(w, DUES, candidate, "cy");
    assert.deepEqual([second.named, second.everyoneAsked], [[TIPS], true]);
    const [now] = await told(w, TIPS, "bo");
    assert.deepEqual([now?.named, now?.everyoneAsked, now?.askedByAnother], [[DUES], true, true]);
    const [given] = await responses(w, DUES, candidate, "cy");
    assert.deepEqual(
      [given?.project, given?.text, given?.by, given?.cover],
      [TIPS, "We read the lease itself.", null, null],
    );
    const sharing = { project: DUES, candidate, text: "So did we.", share: { cover: true, reach: "at the library" } };
    assert.deepEqual(await w.done("cy", C.respondToConflict, sharing), { given: true });
    const [latest, own] = await responses(w, TIPS, candidate, "bo");
    assert.deepEqual([latest?.cover, latest?.reach, latest?.by], [{ name: "Heron" }, "at the library", null]);
    assert.equal(own?.by, "bo");
    assert.deepEqual(await w.told("bo"), [["unseen_conflicts", "responded"]]);
    assert.equal(
      await w.refused("cy", C.respondToConflict, { ...sharing, share: { cover: false, reach: "a\nb" } }),
      "reach_malformed",
    );
    const long = { ...sharing, text: "x".repeat(2001) };
    assert.deepEqual(refusal(await w.ask("cy", C.respondToConflict, long)), [
      "text_malformed",
      ["field: text", "size: 2001", "bound: 2000"],
    ]);
    // Ended, what was said can be read still, and nothing more said.
    await differ(w, candidate, "scope");
    assert.equal((await responses(w, TIPS, candidate, "bo")).length, 2);
    assert.equal(await w.refused("cy", C.respondToConflict, sharing), "conflict_ended");
  },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:m3g05t — A world candidate is a lead; an undetermined candidate is a lead, never a duty
  "what projects said of a duty can be read still once it is a lead again, by those that asked alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const office = await w.entity("office", "the harbor office");
    const open = await w.claims("What did it pay?", "It paid 40,000 dollars.", { about: [office] });
    for (const project of [TIPS, DUES]) await w.draw(project, open.question);
    const mine = await w.claims("What did they tell me?", "It paid me 90,000.", { about: [office], project: MINE });
    const candidate = await w.judged(open.side, mine.side, "undetermined", {}, "ann");
    assert.deepEqual(await told(w, TIPS, "bo"), []);
    value(await w.act(candidate, { did: "said_to_conflict", words: "They do." }));
    for (const [project, who] of [
      [TIPS, "bo"],
      [MINE, "ann"],
    ] as const) {
      await askFor(w, project, candidate, who);
      await respond(w, project, candidate, who);
    }
    assert.equal(await w.refused("bo", C.respondToConflict, inLines(candidate)), "text_malformed");
    const before = await responses(w, TIPS, candidate, "bo");
    assert.equal((await told(w, DUES, "cy")).length, 1);

    value(await w.act(candidate, { did: "reopened", words: "It could still be either." }));
    await w.settle();
    assert.deepEqual(
      (await told(w, TIPS, "bo")).map((conflict) => [conflict.candidate, conflict.standing, conflict.asked?.by]),
      [[candidate, "ended", "bo"]],
    );
    assert.deepEqual(await responses(w, TIPS, candidate, "bo"), before);
    assert.equal((await responses(w, MINE, candidate, "ann")).length > 0, true);
    assert.deepEqual(
      (await w.shown(candidate)).asking.map((each) => each.project),
      [TIPS, MINE],
    );
    // It is told as ended and as nothing more: no item, no mark, and nothing to a project that never asked.
    assert.deepEqual([await w.items("bo"), await w.marks(open.side, "bo")], [[], []]);
    assert.deepEqual(await told(w, DUES, "cy"), []);
    assert.equal(await w.refused("cy", C.askToResolve, { project: DUES, candidate, words: null }), "conflict_unknown");
    // Nor is how a question then concluded it, though that found the project's own side wrong.
    const { a } = await w.shown(candidate);
    const wrong = JSON.stringify(a.side).includes(open.question) ? "a" : "b";
    await w.conclude(await w.takeUp(candidate, MINE), { kind: "corrected", wrong, reason: "Misread.", error: null });
    assert.deepEqual([(await told(w, TIPS, "bo"))[0]?.standing, await w.marks(open.side, "bo")], ["ended", []]);
    assert.equal(
      await w.refused("bo", C.respondToConflict, { ...inLines(candidate), text: "Still?" }),
      "conflict_ended",
    );
  },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a conflict only a hidden project saw is shown as one to ask about, and asking opens it and is told in the feed":
    async (state, env) => {
      const w = await world(state, env);
      const open = await w.claims("What did it pay?", "It paid 40,000 dollars.");
      await w.draw(TIPS, open.question);
      const mine = await w.claims("What did they tell me?", "It paid me 90,000.", { project: MINE });
      const candidate = await w.judged(open.side, mine.side, "record", {}, "hidden");
      await w.settle();
      const { changes, next } = C.contradictionsChangedAfter(w.contradictions, null, 100);
      assert.deepEqual([changes, await told(w, TIPS, "bo")], [[], []]);
      const shown = await w.shown(candidate);
      assert.deepEqual([shown.firstActOpens, shown.asking.map((each) => each.project)], [true, [TIPS, MINE]]);
      await askFor(w, MINE, candidate, "ann");
      assert.equal((await told(w, TIPS, "bo"))[0]?.candidate, candidate);
      const heard = C.contradictionsChangedAfter(w.contradictions, next, 100).changes;
      assert.deepEqual(
        heard.map((change) => [change.candidate, change.state]),
        [[candidate, "open"]],
      );
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:79rgdn — A member's own matter is seen by the member alone unless they add others, and a public pattern may start a team question
  "whoever sees both sides may ask and respond as if a question they may not see had decided nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const paid = "The office paid 90,000 dollars.";
    const { question } = await w.claims("What did the tip say?", paid);
    const tips = await w.concludes(TIPS, question, "first", paid, "bo");
    const one = await w.claims("What did it pay?", "The office paid 40,000 dollars.");
    const candidate = await w.flag(one.side, tips);
    await w.conclude(await w.takeUp(candidate, MINE), { kind: "reversal" });
    const shown = await w.shown(candidate, "bo");
    assert.deepEqual([shown.state, shown.asking.map((each) => each.project)], ["open", [TIPS]]);
    assert.equal((await askFor(w, TIPS, candidate, "bo")).already, false);
    assert.deepEqual(await respond(w, TIPS, candidate, "bo"), { given: false });
    assert.equal(await w.refused("ann", C.respondToConflict, { ...inLines(candidate), text: "So?" }), "conflict_ended");
  },

  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  // canon:m3nb22 — A count is a disclosure
  "one that asks alone learns nothing, whether or not another project holds a side": async (state, env) => {
    const w = await world(state, env);
    const office = await w.entity("office", "the harbor office");
    const open = await w.claims("What did it pay?", "It paid 40,000 dollars.", { about: [office] });
    await w.draw(TIPS, open.question);
    const mine = await w.claims("What did they tell me?", "It paid me 90,000.", { about: [office], project: MINE });
    const candidate = await w.flag(open.side, mine.side);
    const asked = await askFor(w, TIPS, candidate, "bo");
    assert.deepEqual([asked.askedByAnother, asked.named, asked.everyoneAsked], [false, [], false]);
    const before = await told(w, TIPS, "bo");
    // A private matter that holds a side only by resting on what others may see is not waited for.
    // canon:wg6fqw — A member's own hidden project is one nobody but its creator has ever joined, and it is never rescued
    w.here.hidden.set(DUES, "2026-12-22T00:00:00.000Z");
    await w.draw(DUES, open.question);
    await w.settle();
    assert.deepEqual(await told(w, TIPS, "bo"), before);
    await askFor(w, MINE, candidate, "ann");
    const [waiting] = await told(w, TIPS, "bo");
    assert.deepEqual([waiting?.askedByAnother, waiting?.everyoneAsked, waiting?.named], [true, false, []]);
    // The last one waited for stops drawing on it, and those left have all asked.
    await w.draw(DUES, open.question, false);
    await w.settle();
    const [named] = await told(w, TIPS, "bo");
    assert.deepEqual([named?.everyoneAsked, named?.named], [true, [MINE]]);
    // One that comes to hold a side later changes nothing until it asks.
    await w.draw(DUES, open.question);
    await w.settle();
    assert.deepEqual((await told(w, TIPS, "bo"))[0]?.named, [MINE]);
    await askFor(w, DUES, candidate, "cy");
    assert.deepEqual([...((await told(w, TIPS, "bo"))[0]?.named ?? [])].sort(), [DUES, MINE].sort());
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:4f53bk — Sight is asked before position
  "what a project may not ask about answers as what is not there": async (state, env) => {
    const w = await world(state, env);
    const { one, other } = await w.apart();
    const open = await w.flag(one.side, other.side);
    await w.draw(TIPS, one.question);
    await w.settle();
    const lead = await w.flag(one.side, await w.passage(await w.read("It paid 90,000 dollars.\n")));
    const refused = (project: string, candidate: string, who: CallerName = "bo") =>
      w.refused(who, C.askToResolve, { project, candidate, words: null });
    // Every member may see both sides of the first; the second is a lead; the third is not there.
    for (const candidate of [open, lead, "CTD-2026-aaaaaaaaaaaaaaaa", "nothing"])
      assert.equal(await refused(TIPS, candidate), "conflict_unknown");
    assert.equal(await refused(DUES, open), "project_absent");
    // Sees the project, and takes no part in it.
    w.here.positions.set(`${TIPS} bo`, "uninvited");
    assert.equal(await refused(TIPS, open), "not_a_participant");
    w.here.positions.set(`${TIPS} bo`, "invited");
    assert.equal(await refused(TIPS, open), "not_joined");
    w.here.positions.clear();
    assert.equal(await refused(id("PROJ-2026-zzzzzzzzzzzzzzzz"), open), "project_absent");
    assert.equal(
      await w.refused("bo", C.conflictResponses, { project: TIPS, candidate: open, ...PAGE }),
      "conflict_unknown",
    );
    assert.equal(await w.refused("unsigned", C.unseenConflicts, { project: TIPS, ...PAGE }), "not_a_session");
    assert.equal(
      await w.refused("bo", C.unseenConflicts, { project: TIPS, after: "0", limit: 1 }),
      "position_malformed",
    );
  },
});
