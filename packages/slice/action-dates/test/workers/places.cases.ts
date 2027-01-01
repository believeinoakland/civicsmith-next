// The place of the passage that a date rests on: kept as it was read, under none of the words it was sent with.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  ACTION_DATES_PACKAGE,
  type ActionProposal,
  acceptForAction,
  clocks,
  openActionProposals,
  proposeForAction,
} from "../../contract.ts";
import { day, opened, shown, stated, world } from "./world.ts";

const WORDS = "Jane Doe, 12 Elm Street";

export const Cases = casesObject({
  // canon:ca9j12 — An extent names its kind and carries a form a person can read
  "a date proposed, taken up or stated names its passage by the place's own form, and never by words that were sent":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, (await oneOfEach(w)).office, { project: null });
      const { document } = await bring(w, "The office will answer by 20 January 2027.");
      const resting = (ref: string) =>
        ({
          basis: "commitment",
          date: day("2027-01-20"),
          cites: { document, extent: { kind: "doc-para", ref, para: 0 } },
        }) as const;
      const proposed: ActionProposal = {
        ...{ action, propose: "clock", entry: null, says: "They answer by then", basis: resting(WORDS) },
        ...{ owedBy: "them", law: null },
      };
      const ai = { ai: "ann", over: { kind: "record" } } as const;
      const { proposal } = await w.done(ai, proposeForAction, { request: null, proposal: proposed });
      assert.ok(proposal);
      const [open] = await w.done("ann", openActionProposals, { request: null, after: null, limit: 50 });
      assert.deepEqual(open?.proposal, { ...proposed, basis: resting("¶1") });
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, WORDS), []);

      const { seen } = await shown(w, action);
      const taken = { uptake: "own_words", content: { ...proposed, says: "Their answer is due" } } as const;
      await w.done("ann", acceptForAction, { proposal, taken, seen, reason: null });
      await stated(w, action, { basis: resting(WORDS) });
      const all = { project: null, action, owedBy: null, stands: null, after: null, limit: 50 };
      const { items } = await w.done("ann", clocks, all);
      assert.deepEqual(
        items.map(({ basis }) => basis),
        [resting("¶1"), resting("¶1")],
      );
      assert.deepEqual(w.keeps(ACTION_DATES_PACKAGE, WORDS), []);
    },
});
