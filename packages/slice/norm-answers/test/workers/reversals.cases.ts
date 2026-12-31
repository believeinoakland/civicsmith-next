// That a vote was taken back is met at once by a round, and not first by the round of the day.
import assert from "node:assert/strict";
import { adoptionsOf } from "@civicsmith/substrate-norm-binding";
import type { NormId } from "@civicsmith/substrate-norms";
import { relateEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { SECOND } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { bindingsOf } from "@civicsmith/world/substrate-policies";
import { normAnswersChangedAfter } from "../../contract.ts";
import { begun, certified, eventOn, laid, laying, read, tableIn } from "./support.ts";
import { answersOf, world } from "./world.ts";

export const Cases = casesObject({
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "a round is owed once the vote by which the city adopted a rule was reversed, and none where another only answers it":
    async (state, env) => {
      const w = world(state, env);
      const { of, contract: paper } = await begun(w);
      await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      const { noVote, noOrder } = await certified(w);
      await laid(w, of, "approved_first", noVote);
      assert.equal((await laid(w, of, "named_in_order", noOrder)).norm.reads, "not_followed");
      const { document: minutes } = await bring(w, "Minutes of 1 February 2026.");
      const later = await eventOn(w, minutes, "2026-02-01");
      const adopted = adoptionsOf(bindingsOf(w), w.whole(), of.norm as NormId);
      const act = adopted.ok ? adopted.value[0]?.adoption.act : undefined;
      assert.ok(act !== undefined && "event" in act);
      const vote = act.event;
      await w.settle();

      const ended = () =>
        [
          ...state.storage.sql.exec(`SELECT value FROM ${tableIn(state, "answers_kept")} WHERE name = 'round ended'`),
        ].map(({ value }) => value);
      const [before, last] = [ended(), normAnswersChangedAfter(answersOf(w), null, 500).next];
      assert.equal(before.length, 1);
      const tells = async (kind: "answers" | "reverses") => {
        await w.pass(SECOND);
        const attestation = { testimony: { basis: "The clerk read the minutes to me.", date: null } };
        await w.done("ann", relateEvents, { from: later, to: vote, kind, attestation });
        await w.settle();
      };
      await tells("answers");
      assert.deepEqual(ended(), before);
      await tells("reverses");
      assert.notDeepEqual(ended(), before);
      const { changes } = normAnswersChangedAfter(answersOf(w), last, 500);
      assert.deepEqual(
        changes.map(({ did, had, by }) => [did, had, by]),
        [["restated", "not_followed", null]],
      );
      assert.equal((await read(w, of)).reads, "undetermined");
    },
});
