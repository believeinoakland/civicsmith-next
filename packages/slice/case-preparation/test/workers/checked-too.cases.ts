// What an act that wrote a draft answers of the check: the same as the check asked by itself, to an owner alone, and
// nothing where it can't be told by what the act composed. The words are saved in any case.
import assert from "node:assert/strict";
import { registerDraftCheck } from "@civicsmith/slice-case-checks";
import { readCaseDocument } from "@civicsmith/slice-case-document";
import { readDraft, writeDraft } from "@civicsmith/slice-case-drafts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, SECOND, TIPS, value, type Who, type World } from "@civicsmith/world";
import { draftOn } from "@civicsmith/world-drafts";
import * as C from "../../contract.ts";
import { check, filesOf, pause, prepare, publish, readBack, ready } from "./support.ts";
import { checksOf, preparationOf, world } from "./world.ts";

/** A world in which an act on a draft answers the check too, as the composition root has it. */
function answering(...given: Parameters<typeof world>): World {
  const w = world(...given);
  value(registerDraftCheck(checksOf(w), C.draftCheck(preparationOf(w))));
  return w;
}
/** Writes one part of a draft, and gives what the act answered. */
async function saved(w: World, draft: string, part: "title" | "area", words: string, who: Who = "ann") {
  const { parts } = await w.done(who, readDraft, { project: TIPS, draft });
  const puts = [{ part, words, over: parts[part].stamp, began: null }];
  return w.done(who, writeDraft, { project: TIPS, draft, parts: puts } as unknown as ArgsOf<typeof writeDraft>);
}

export const Cases = casesObject({
  // canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "an owner's save answers what the check would, and a member's who is no owner nothing of it": async (state, env) => {
    const w = answering(state, env);
    const { draft } = await ready(w);
    await pause();
    const { checked, drawn } = await saved(w, draft, "area", "Ports");
    assert.equal(drawn, true);
    await pause();
    assert.deepEqual(checked, await check(w, draft));

    await pause();
    const theirs = await saved(w, draft, "area", "Harbors", "bo");
    assert.deepEqual([theirs.drawn, "checked" in theirs], [true, false]);
  },

  // canon:343836 — A write over a stale base is never silently applied
  "a save that another overtook tells nothing of the check, and the later one tells it of both": async (state, env) => {
    const w = answering(state, env);
    const { draft } = await ready(w);
    await pause();
    const both = await Promise.all([saved(w, draft, "title", "The berth"), saved(w, draft, "area", "Ports")]);
    const told = both.flatMap(({ checked }) => (checked === undefined ? [] : [checked]));
    assert.equal(told.length, 1);
    await pause();
    assert.deepEqual(told[0], await check(w, draft));
  },

  // canon:dcw5xt — An id carries no count and is never issued again
  "a new case that has its id is checked by itself, since its copy is composed without": async (state, env) => {
    const w = answering(state, env);
    const { draft } = await ready(w);
    await prepare(w, draft);
    await pause();
    const again = await saved(w, draft, "area", "Ports");
    assert.deepEqual([again.drawn, "checked" in again], [true, false]);
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  "a save of a later edition's draft answers the check of that edition": async (state, env) => {
    const w = answering(state, env);
    const { draft, question, bytes } = await ready(w);
    const { preparation, as } = await prepare(w, draft);
    const document = value(readCaseDocument((await readBack(w, preparation)).text ?? ""));
    await publish(w, document, await filesOf(w, document, bytes));
    await w.pass(SECOND);
    await pause();
    const next = await draftOn(w, [{ question }], as.case);
    await pause();
    const { checked } = await saved(w, next, "title", "The lease, a year on");
    await pause();
    const alone = await check(w, next);
    assert.deepEqual(alone.stands, { as: "next_edition", case: as.case, edition: 2 });
    assert.deepEqual(checked, alone);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "where the check breaks the words are saved and the copy drawn, and nothing is said of it": async (state, env) => {
    const w = world(state, env);
    const broken = () => {
      throw new Error("the check can't be made");
    };
    value(registerDraftCheck(checksOf(w), broken));
    const second = registerDraftCheck(checksOf(w), C.draftCheck(preparationOf(w)));
    assert.deepEqual(second, { ok: false, code: "draft_check_registered" });
    const { draft } = await ready(w);
    await pause();
    const answer = await saved(w, draft, "title", "The berth");
    assert.deepEqual([answer.drawn, "checked" in answer], [true, false]);
    const { parts } = await w.done("ann", readDraft, { project: TIPS, draft });
    assert.deepEqual([parts.title.words, parts.title.stamp], ["The berth", answer.stamps[0]?.stamp]);
  },
});
