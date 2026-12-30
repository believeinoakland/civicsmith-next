// A question in the assistant's own words: there, for the acts and the items here too, only for whoever may see all that
// its run had read. Bo, once blind, may not see all of it; Ann may.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  questionOf,
  questionSeen,
  receiveDrawings,
  SURFACED_WAITS_DAYS,
  surfaceQuestion,
  takeUpQuestion,
  tieSubjects,
} from "../../contract.ts";
import { surfaced } from "./support.ts";
import { AI, TIPS, value, world } from "./world.ts";

export const Cases = casesObject({
  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  // canon:hn6nna — A machine-surfaced question nobody acts on is deferred with its reason, and never vanishes
  "a question that the assistant raises is told, and put before a member, only where they may see all that its run had read":
    async (state, env) => {
      const w = await world(state, env);
      const question = await surfaced(w);
      const from = { instances: [await w.document(null)], why: "" };
      const silent = value(await w.ask(AI, surfaceQuestion, { question: "Who gained?", about: [], from })).question;
      const items = async (who: string) => (await w.items(who)).map(({ subject }) => subject.id).sort();
      assert.deepEqual(await items("bo"), [question, silent].sort());

      w.here.blind.add("bo");
      assert.deepEqual([await items("bo"), await items("ann")], [[], [question, silent].sort()]);
      const bo = await w.as("bo");
      const read = questionOf(w.inquiries, bo, question);
      assert.deepEqual(
        [read.ok ? "read" : read.code, questionSeen(w.inquiries, bo, question)],
        ["question_unknown", false],
      );
      const taking = { question, words: null, acknowledged: [] };
      assert.equal(await w.refused("bo", takeUpQuestion, taking), "question_unknown");
      const tie = { question, tie: [{ document: from.instances[0] ?? "" }], untie: [], reason: null, acknowledged: [] };
      assert.equal(await w.refused("bo", tieSubjects, tie), "question_unknown");

      // What a project draws on is its members' work, so it is there for everybody.
      const drawn = await surfaced(w, undefined, "Who owns the pier?");
      assert.equal(questionSeen(w.inquiries, bo, drawn), false);
      const drawing = { draws: true, stands: null, concluded: null };
      const change = { message: "one", project: TIPS, question: drawn, order: 1, drawing };
      value(receiveDrawings(w.inquiries, await w.as({ scheduler: true }), [change]));
      assert.equal(questionSeen(w.inquiries, bo, drawn), true);

      // Once a member has taken it up it is theirs, and everybody's to see. What nobody acts on is deferred, whoever may
      // not see it.
      await w.done("ann", takeUpQuestion, taking);
      assert.equal(questionSeen(w.inquiries, bo, question), true);
      for (const who of ["ann", "scheduler"]) w.here.blind.add(who);
      await w.pass((SURFACED_WAITS_DAYS + 1) * DAY);
      w.here.blind.clear();
      assert.deepEqual(
        [(await w.read("bo", question)).state, (await w.read("bo", silent)).state],
        ["open", "deferred"],
      );
    },
});
