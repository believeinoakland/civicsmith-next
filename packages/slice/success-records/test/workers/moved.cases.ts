// Whether anything a case is given moved, though it was undone, and though nobody noted it yet.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { endCure, supersede } from "@civicsmith/slice-determinations";
import { reopenQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import type { World } from "@civicsmith/world";
import { carryOutcome, type OutcomeCarriedAsked, withdrawCarried } from "../../contract.ts";
import { caseOf } from "./given.ts";
import {
  answered,
  answers,
  breach,
  carrying,
  cured,
  day,
  event,
  harm,
  piece,
  putRight,
  recorded,
  says,
  stating,
} from "./support.ts";
import { ownActsOf, world } from "./world.ts";

const carry = async (w: World, its: { readonly case: string }, what: OutcomeCarriedAsked) =>
  (await w.done("ann", carryOutcome, carrying(what, its))).carried.carried;

const reopened = async (w: World, question: string) => {
  const { seen } = await w.done("ann", readQuestion, { question });
  await w.done("ann", reopenQuestion, { question, seen, reason: "Another letter came.", acknowledged: [] });
};

// canon:4v8k5m — A held check is void as soon as anything it covered changes
export const Cases = casesObject({
  "a case is told of what is carried to it and taken back, and of how what it is given stands": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { moved, slot, of } = caseOf(w, its.found);
    assert.deepEqual([moved(), moved()], [true, false]);
    assert.equal(slot.movedAfter("PROJ-any" as Id<string>, of, "no position of its own"), null);

    const part = await harm(w, its);
    await putRight(w, its, part);
    const cure = await cured(w, its, await its.kept());
    // Another judgment on the finding is given to the case too; what is said of its harm is not, until it is carried.
    assert.deepEqual([moved(), moved()], [true, false]);
    await putRight(w, its, part, false);
    await putRight(w, its, part);
    assert.equal(moved(), false);
    const carried = await carry(w, its, { addressed: part });
    await w.done("ann", withdrawCarried, { carried });
    assert.equal(moved(), true, "carried and taken back, it is as it was, and a check made between is void");
    await carry(w, its, { addressed: part });
    await carry(w, its, { cure });
    assert.deepEqual([moved(), moved()], [true, false]);
    await putRight(w, its, part);
    assert.deepEqual([moved(), moved()], [true, false], "the statement it was carried on is no more the latest");
    await w.done("ann", endCure, { cure, why: says("The vote was void.") });
    assert.deepEqual([moved(), moved()], [true, false]);
    const by = await its.asked("compliant");
    await w.done("ann", supersede, { determination: its.id, by, reason: says("The minutes were found.") });
    assert.deepEqual([moved(), moved()], [true, false]);
  },

  "a success is told of whenever anything under a question that shows it moved": async (state, env) => {
    const w = world(state, env);
    const its = await breach(w);
    const { moved, read } = caseOf(w, its.found);
    const letter = await piece(w, "The harbour master's letter.");
    const about = await answered(w, "Is the lease put to a vote now?", letter.document);
    const act = await event(w, day("2024-06-03"));
    const { success } = await recorded(w, stating({ event: act }, [{ question: about.question }]));
    const carried = await carry(w, its, { success });
    moved();
    await reopened(w, about.question);
    await answers(w, about.question, "second");
    assert.deepEqual([moved(), moved()], [true, false], "answered anew, it shows the same as before");
    assert.deepEqual((await read())?.carried, [carried]);

    // canon:8ghvb1 — Undetermined is a first-class answer
    const acts = ownActsOf(w);
    const { own } = acts;
    acts.own = null;
    assert.deepEqual([moved(), await read()], [null, null], "what can't be told is neither moved nor ended");
    acts.own = own;
    assert.deepEqual([moved(), (await read())?.carried], [false, [carried]]);

    // canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
    acts.own?.add(letter.document as Id<string>);
    assert.deepEqual([moved(), moved()], [true, false], "no feed tells of it, and it is seen as it stands");
    assert.deepEqual([(await read())?.carried, (await read())?.ended], [[], [carried]]);
    // A question that nothing carried rests on is none of the case's.
    const other = await answered(w, "Is the ferry on time?", letter.document);
    await reopened(w, other.question);
    assert.equal(moved(), false);
  },
});
