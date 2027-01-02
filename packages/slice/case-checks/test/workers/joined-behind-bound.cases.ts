// What a leg says of a policy that the office took on by a vote, once a paper of another project tells of that vote too: by an
// event of its own that was joined into it. The office is bound still, unless that paper gives the vote another day.
import assert from "node:assert/strict";
import { drawCaseId } from "@civicsmith/slice-publication";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, SECOND, value } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { answersOf, bound, eventOn, first, LAST, office, reason } from "./rules-by.ts";
import { CODE, composed, drafted, finding, normIn, pause, worded } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a leg says that a policy binds still once an event of another project was joined with the vote behind it, whichever was kept, and that it isn't known where that one gives the vote another day":
    async (state, env) => {
      const w = world(state, env);
      const board = await office(w);
      const { document: code } = await capture(w, "https://port.example.gov/code", CODE);
      const period = { start: bound("2019-01-01", code), end: bound(LAST, code) };
      const norm = await normIn(w, code, { kind: "policy", citation: "Harbor rules 40", period });
      const voted = "On May 1, 2019 the Board adopted the harbor rules.";
      const { document: minutes } = await capture(w, "https://port.example.gov/votes", voted);
      const vote = await eventOn(w, minutes, "2019-05-01");
      await w.pass(SECOND);
      await w.done("ann", recordAdoption, {
        ...{ takes: { whole: true }, norm, body: board, act: { event: vote }, from: { event: vote } },
        ...{ cites: first(minutes), detail: null, reason },
      });
      await w.settle();
      const leg = { target: { kind: "standard", norm, portion: null } } as never;
      const question = await finding(w, [leg], { about: [{ entity: board }] as never });
      const draft = await drafted(w, [question], [code]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const told = async () => {
        await pause();
        await w.pass(SECOND);
        return answersOf(await composed(w, draft, { as }, "ann", worded(question)));
      };
      assert.deepEqual(await told(), ["binds"]);

      /** An event that a paper of the other project alone tells of, each another paper: the same bytes would be the same one. */
      const hidden = async (on: string, by: string) => {
        const { document } = await bring(w, `The Board voted on ${on}, as ${by} told me.`, { limitedTo: [DUES] });
        return eventOn(w, document, on);
      };
      const joined = async (keep: string, absorb: string) => {
        await w.pass(SECOND);
        await w.done("ann", mergeEvents, { keep, absorb, reason: "They are one vote." });
        await w.settle();
        return told();
      };
      assert.deepEqual(await joined(vote, await hidden("2019-05-01", "the clerk")), ["binds"], "joined into the vote");
      const other = await hidden("2019-05-01", "the mayor");
      assert.deepEqual(await joined(other, vote), ["binds"], "the vote joined into it");
      assert.deepEqual(await joined(await hidden("2020-05-01", "a neighbor"), other), ["undetermined"]);
    },
});
