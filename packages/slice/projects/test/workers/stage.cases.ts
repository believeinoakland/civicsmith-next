import assert from "node:assert/strict";
import { setDraftAside, startDraft } from "@civicsmith/slice-case-drafts";
import { drawOn, setStance } from "@civicsmith/slice-project-stances";
import { casesObject } from "@civicsmith/workers-test/cases";
import { aiIn, at, DUES, MINE, MINUTE, TIPS, type Who, type World } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { accepted, cited, opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-stances";
import { concludedFor } from "@civicsmith/world-stances/cases";
import * as C from "../../contract.ts";
import { FIRST } from "./support.ts";
import { projectsOf, world } from "./world.ts";

const stageIn = async (w: World, who: Who = "ann", project = TIPS) => w.done(who, C.projectStage, { project });
const reached = ({ stages }: C.StageRead) => stages.map(({ reached }) => reached);
const casesIn = (w: World, who: Who = "ann") => w.done(who, C.caseReadiness, { project: TIPS, ...FIRST });

export const Cases = casesObject({
  // canon:tg3dnr — A project's states
  // canon:sda1e6 — A project's conclusion is written on the project; a question outside any project carries its own
  "a stage is earned by what the project draws on, since when it does, and is lost with it": async (state, env) => {
    const w = world(state, env);
    const forming = await stageIn(w);
    assert.deepEqual([forming.stage, forming.atLeast, reached(forming)], ["forming", null, [true, false, false]]);
    assert.deepEqual(
      forming.stages.map(({ needs }) => needs),
      [null, "question_with_evidence", "question_concluded_or_case_published"],
    );
    const roll = await bring(w, "The tips went to the office.");
    const question = await opened(w, "Who took the tips?");
    await cited(w, question, { document: roll.document, place: null });
    await accepted(w, question, "The office took them.");
    await w.pass(MINUTE);
    const drawnAt = at(w.clock.now());
    await w.done("ann", drawOn, { project: TIPS, question });
    const investigating = await stageIn(w, "bo");
    assert.equal(investigating.stage, "investigating");
    assert.deepEqual(investigating.stages[1], {
      stage: "investigating",
      reached: true,
      earnedBy: question,
      since: drawnAt,
      needs: null,
    });
    await concludedFor(w, TIPS, question);
    const matured = await stageIn(w, aiIn(TIPS));
    assert.deepEqual([matured.stage, matured.stages[2]?.earnedBy], ["matured", question]);
    await w.done("ann", C.closeProject, { project: TIPS, as: "resolved", why: null, supersededBy: null });
    const closed = await stageIn(w);
    assert.deepEqual([closed.stage, closed.atLeast, reached(closed)], ["closed", null, [true, true, true]]);
    // Another project that draws on nothing has come no further for it.
    assert.equal((await stageIn(w, "ann", DUES)).stage, "forming");
  },

  // canon:s801ga — An ancestor a member may not see is stated only as an incompleteness
  "a stage that a withheld question could decide is not told, and one that something seen earns is": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const hidden = await opened(w, "What do we know?", { project: MINE });
    const { stance } = await w.done("ann", drawOn, { project: TIPS, question: hidden });
    assert.deepEqual([(await stageIn(w)).stage, (await stageIn(w)).withheld], ["forming", false]);
    const forBo = await stageIn(w, "bo");
    assert.deepEqual([forBo.stage, forBo.atLeast, reached(forBo)], ["undetermined", "forming", [true, null, null]]);
    assert.deepEqual([forBo.withheld, forBo.stages[1]?.needs], [true, null]);
    const roll = await bring(w, "The tips went to the office.");
    const question = await opened(w, "Who took the tips?");
    await cited(w, question, { document: roll.document, place: null });
    await w.done("ann", drawOn, { project: TIPS, question });
    const more = await stageIn(w, "bo");
    assert.deepEqual([more.stage, more.atLeast, reached(more)], ["undetermined", "investigating", [true, true, null]]);
    const left = {
      project: TIPS,
      question: hidden,
      to: "left",
      reason: "It is no part of it.",
      was: stance.act,
    } as const;
    await w.done("ann", setStance, left);
    assert.deepEqual([(await stageIn(w, "bo")).stage, (await stageIn(w, "bo")).withheld], ["investigating", false]);
  },

  // canon:dcwvjr — A work product's readiness
  // canon:k291yh — Joined participants can list a project's drafts, under the same fence as reading one
  "each case is as ready as its own evidence says, and drafts are told to those who joined": async (state, env) => {
    const w = world(state, env);
    const absent = await casesIn(w);
    assert.deepEqual([absent.furthest, absent.cases.items, absent.draftsUnread], ["absent", [], false]);
    const { draft } = await w.done("ann", startDraft, { project: TIPS, case: null, title: null });
    const listed = await casesIn(w, "bo");
    const none = { internal: "not_yet_evaluated", external: "not_yet_evaluated" };
    assert.deepEqual(listed.cases.items, [{ draft, case: null, readiness: "draft", ...none, editions: 0 }]);
    const roll = await bring(w, "The tips went to the office.");
    const question = await opened(w, "Who took the tips?");
    const edition = await published(w, { project: TIPS, question, papers: [roll] } as never);
    const all = await casesIn(w, "bo");
    assert.equal(all.furthest, "distributed");
    assert.deepEqual(all.cases.items, [
      { draft: null, case: edition.case, readiness: "distributed", ...none, editions: 1 },
      ...listed.cases.items,
    ]);
    const page = await w.done("bo", C.caseReadiness, { project: TIPS, after: null, limit: 1 });
    const rest = await w.done("bo", C.caseReadiness, { project: TIPS, after: page.cases.next, limit: 1 });
    assert.deepEqual([...page.cases.items, ...rest.cases.items], all.cases.items);
    aboveOf(w).opened.set(TIPS, "team");
    const forDee = await casesIn(w, "dee");
    assert.deepEqual([forDee.cases.items.length, forDee.draftsUnread], [1, true]);
    // A project that published has matured, whatever it concluded.
    const { stage, stages } = await stageIn(w);
    assert.deepEqual([stage, stages[2]?.earnedBy, stages[1]?.earnedBy], ["matured", edition.case, null]);
    await w.done("ann", setDraftAside, { project: TIPS, draft });
    // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
    await placed(w, edition, { kind: "withdrawal", shelf: "listed", reason: "We misread the roll." }, null);
    const [withdrawn, ...others] = (await casesIn(w)).cases.items;
    assert.deepEqual([withdrawn?.withdrawn, withdrawn?.readiness, others], [[1], "distributed", []]);
  },

  // canon:dcwvjr — A work product's readiness
  "a step inside is met by a recorded evaluation alone, once a package that runs them says so": async (state, env) => {
    const w = world(state, env);
    let internal: C.Evaluated = "passed";
    const reader: C.EvaluationReader = () => ({ internal, external: "not_yet_evaluated" });
    assert.equal(C.registerEvaluations(projectsOf(w), reader).ok, true);
    assert.equal(C.registerEvaluations(projectsOf(w), reader).ok, false);
    await w.done("ann", startDraft, { project: TIPS, case: null, title: null });
    assert.equal((await casesIn(w)).furthest, "internally_checked");
    internal = "failed";
    assert.equal((await casesIn(w)).furthest, "draft");
  },
});
