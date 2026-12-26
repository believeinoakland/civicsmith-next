import assert from "node:assert/strict";
import { openQuestion, setQuestionAside } from "@civicsmith/slice-inquiry";
import { TEXT_MAX } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, MINE, TIPS, type Who } from "@civicsmith/world";
import { opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-stances";
import * as C from "../../contract.ts";
import { bare, change, chosen, claim, drawn, FIRST, milestone, paper } from "./support.ts";
import { joiningOf, world } from "./world.ts";

type World = ReturnType<typeof world>;
type Given = Partial<{ question: string | null; rests: readonly string[]; corrects: string | null }>;
const asked = (words: string, given: Given = {}) => ({
  project: TIPS,
  question: null,
  text: bare(words),
  rests: [],
  corrects: null,
  ...given,
});
const kept = async (w: World, words: string, given: Given = {}, who = "ann") =>
  (await w.done(who, C.keepReport, asked(words, given))).report;
const listed = (w: World, who: Who, question: string | null = null) =>
  w.done(who, C.reports, { project: TIPS, question, ...FIRST });

export const Cases = casesObject({
  // canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
  // canon:1zq178 — A retired object is not citable by any path
  "what no edge may be drawn to from the project is refused as unknown, and passed over by what is brought": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const a = await paper(w, "one");
    // An account is its own project's, and a question the team dismissed is retired; ann sees both.
    const { claim: ours } = await claim(w, "They kept the tips.");
    const { question: dismissed, seen } = await w.done("ann", openQuestion, {
      ...{ question: "Who took the tips?", project: null, about: [], requirement: null },
      ...{ acknowledged: [], drafted: null },
    });
    await change(w, [a, ours, dismissed]);
    const out = await change(w, [], [a, dismissed]);
    const text = bare("All is in.");
    const { claim: theirs } = (
      await w.done("ann", C.recordClaim, { project: DUES, text, from: null, body: null, acknowledged: [] })
    ).claim;
    // The claim was tied to the question once, and no longer is.
    for (const found of [{ record: dismissed }, null])
      await w.done("ann", C.tieToClaim, { project: DUES, claim: theirs, tie: { found } });
    await w.done("ann", setQuestionAside, { question: dismissed, seen, to: "dismissed", reason: "Not now." });
    const unknown = (item: string) => ({ ok: false, code: "thing_unknown", items: [item] });
    for (const one of [ours, dismissed]) {
      const add = [{ record: a }, { record: one }];
      const selecting = { project: DUES, add, remove: [], why: null };
      assert.deepEqual(await w.ask("ann", C.changeSelection, selecting), unknown(one));
      const resting = { project: DUES, question: null, text, rests: [a, one], corrects: null };
      assert.deepEqual(await w.ask("ann", C.keepReport, resting), unknown(one));
      const tying = { project: DUES, claim: theirs, tie: { found: { record: one } } };
      assert.deepEqual(await w.ask("ann", C.tieToClaim, tying), unknown(one));
    }
    // Of what an undoing puts back, what was retired since stays out.
    const back = await w.done("ann", C.undoSelection, { project: TIPS, change: out?.act ?? "" });
    assert.deepEqual(back.change.added, [{ record: a }]);
    const brought = await C.bringJournal(joiningOf(w), await w.as("ann"), DUES, TIPS, "The same matter.");
    assert.deepEqual(brought, { ok: true, value: { withheld: false, noRoom: false, stayed: ["selected"] } });
    assert.deepEqual((await chosen(w, "ann", DUES)).ids, [a]);
  },

  // canon:e2q1k0 — Status report
  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a report stays as it was kept beside the one that corrects it, and one on a question withheld is left out": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const hidden = await drawn(w, "What do we know?", TIPS, MINE);
    const [a, h] = [await paper(w, "one"), await paper(w, "kept to us", MINE)];
    const first = await kept(w, "Two rolls are in.\nThe third is not.", { rests: [a, h] });
    const onQuestion = await kept(w, "Nobody answered.", { question }, "bo");
    const onHidden = await kept(w, "We asked again.", { question: hidden, corrects: first.report });
    const anew = await kept(w, "Three rolls are in.", { corrects: first.report }, "bo");
    const forBo = await listed(w, "bo");
    assert.deepEqual(
      forBo.items.map(({ report }) => report),
      [anew.report, onQuestion.report, first.report],
    );
    assert.equal(forBo.withheld, true);
    const [, , shown] = forBo.items;
    assert.deepEqual(shown?.rests, [{ record: a, gone: false }]);
    assert.deepEqual([shown?.withheld, shown?.correctedBy], [true, [anew.report]]);
    assert.equal(shown?.text.words, "Two rolls are in.\nThe third is not.");
    assert.deepEqual((await listed(w, "ann")).items.at(-1)?.correctedBy, [onHidden.report, anew.report]);
    assert.deepEqual(
      (await listed(w, "bo", question)).items.map(({ report }) => report),
      [onQuestion.report],
    );
    const refused = async (given: Given, words = "So it is.") => {
      const answer = await w.ask("bo", C.keepReport, asked(words, given));
      return answer.ok ? null : [answer.code, answer.items ?? answer.facts];
    };
    assert.equal(await w.refused("bo", C.reports, { project: TIPS, question: hidden, ...FIRST }), "question_unknown");
    assert.deepEqual(await refused({ question: hidden }), ["question_unknown", [hidden]]);
    const undrawn = await opened(w, "Is it so?");
    assert.deepEqual(await refused({ question: undrawn }), ["not_drawn_on", [undrawn]]);
    assert.deepEqual(await refused({ corrects: onHidden.report }), ["account_unknown", [onHidden.report]]);
    assert.deepEqual(await refused({ rests: [a, h] }), ["thing_unknown", [h]]);
    assert.deepEqual(await refused({ rests: [a, a] }), ["too_many", [a]]);
    assert.deepEqual(await refused({}, "x".repeat(TEXT_MAX.account + 1)), [
      "text_malformed",
      [
        { name: "field", code: "text" },
        { name: "size", value: TEXT_MAX.account + 1 },
        { name: "bound", value: TEXT_MAX.account },
      ],
    ]);
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "every read and act asks the gate, and a case that opened the project lets nobody act nor learn of a source": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await drawn(w, "Who took the tips?");
    const [a, b] = [await paper(w, "one"), await paper(w, "two")];
    const selected = await change(w, [a, b], [], "The clerk told us.");
    const { milestone: key, act } = await milestone(w, [{ question }]);
    await kept(w, "Two rolls are in.", { rests: [b] });
    const reads = { selection: C.selection, selectionHistory: C.selectionHistory, milestones: C.milestones } as const;
    const ask = async (who: Who, project: string) => {
      const answers: Record<string, string> = {};
      for (const [name, op] of Object.entries(reads))
        answers[name] = await w.refused(who, op as typeof C.selection, { project, ...FIRST });
      answers.reports = await w.refused(who, C.reports, { project, question: null, ...FIRST });
      const none = { project, add: [], remove: [], why: null } as const;
      answers.changeSelection = await w.refused(who, C.changeSelection, none);
      const undo = { project, change: "JA-none" };
      answers.undoSelection = await w.refused(who, C.undoSelection, undo);
      const set = { milestone: null, name: bare("Vote"), day: "2027-02-01", reason: null, was: null } as const;
      answers.setMilestone = await w.refused(who, C.setMilestone, { project, ...set, waitsFor: [{ question }] });
      const off = { milestone: "M-none", item: null, reason: "No.", was: "JA-none" } as const;
      answers.takeOffMilestone = await w.refused(who, C.takeOffMilestone, { project, ...off });
      const remind = { project, milestone: key, on: null };
      answers.remindMeOfMilestone = await w.refused(who, C.remindMeOfMilestone, remind);
      answers.keepReport = await w.refused(who, C.keepReport, { ...asked("So it is."), project });
      answers.accounts = await w.refused(who, C.accounts, { project, kinds: null, ...FIRST });
      answers.ownWords = await w.refused(who, C.ownWords, { project, ...FIRST });
      answers.ifTheyLeave = await w.refused(who, C.ifTheyLeave, { project, member: null });
      const said = [{ to: "what_happened" as const, answer: bare("They kept them.") }];
      const told = { project, step: null, corrects: null, acknowledged: [] };
      answers.keepInterview = await w.refused(who, C.keepInterview, { ...told, answers: said });
      const noted = { project, note: "NOTE-none", acknowledged: [] };
      answers.shareNote = await w.refused(who, C.shareNote, noted);
      const claimed = { project, text: bare("It is."), from: null, body: null, acknowledged: [] };
      answers.recordClaim = await w.refused(who, C.recordClaim, claimed);
      const tie = { project, claim: "PACCT-2026-none", tie: { found: null } };
      answers.tieToClaim = await w.refused(who, C.tieToClaim, tie);
      answers.withdrawAccount = await w.refused(who, C.withdrawAccount, { project, account: "PACCT-2026-none" });
      const own = { project, words: "They must pay.", marks: [], language: "en" };
      answers.keepOwnWords = await w.refused(who, C.keepOwnWords, own);
      return answers;
    };
    const every = (looks: string, acts: string, over: object = {}) => ({
      ...{ selection: looks, selectionHistory: looks, milestones: looks, reports: looks },
      ...{ changeSelection: acts, undoSelection: acts, setMilestone: acts, takeOffMilestone: acts },
      ...{ remindMeOfMilestone: acts, keepReport: acts },
      ...{ accounts: looks, ownWords: looks, ifTheyLeave: acts, keepInterview: acts, shareNote: acts },
      ...{ recordClaim: acts, tieToClaim: acts, withdrawAccount: acts, keepOwnWords: acts },
      ...over,
    });
    assert.deepEqual(await ask("dee", TIPS), every("not_a_participant", "not_a_participant"));
    // A project that is hidden and one that never was answer the same.
    assert.deepEqual(await ask("dee", MINE), await ask("dee", "PROJ-2026-none"));
    assert.deepEqual(await ask("dee", MINE), every("project_absent", "project_absent"));
    w.here.members.set("bo", { administers: false, contributes: false, active: true, cover: null });
    assert.deepEqual(
      await ask("bo", TIPS),
      every("accepted", "capability_missing", {
        ...{ remindMeOfMilestone: "accepted", ifTheyLeave: "accepted" },
        withdrawAccount: "account_unknown",
      }),
    );
    const { opened: opening, tells } = aboveOf(w);
    opening.set(TIPS, "team");
    tells.add(b).add(selected?.act ?? "");
    assert.deepEqual(await ask("dee", TIPS), every("accepted", "not_a_participant"));
    const page = await w.done("dee", C.selection, { project: TIPS, ...FIRST });
    assert.deepEqual([page.items.map(({ selected }) => selected), page.withheld], [[{ record: a }], false]);
    assert.equal(page.sourceWithheld, true);
    const [first] = (await w.done("dee", C.selectionHistory, { project: TIPS, ...FIRST })).items;
    assert.deepEqual([first?.why?.words, first?.why?.gone], [null, "source"]);
    const reports = await listed(w, "dee");
    assert.deepEqual([reports.items[0]?.rests, reports.sourceWithheld], [[], true]);
    const [one] = (await w.done("dee", C.milestones, { project: TIPS, ...FIRST })).items;
    assert.deepEqual([one?.act, one?.remindMe], [act, null]);
    assert.equal(await w.refused("dee", C.projectSkeleton, { project: TIPS, ...FIRST }), "not_a_participant");
    // Whoever takes part is told all of it.
    assert.equal((await w.done("bo", C.selection, { project: TIPS, ...FIRST })).sourceWithheld, false);
  },
});
