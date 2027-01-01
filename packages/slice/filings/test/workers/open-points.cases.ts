// What is still uncertain of a determination bears out no statement of fact in a letter that cites it, in the words of
// whoever noted it; what the same determination does show still bears one out.
import assert from "node:assert/strict";
import { recordConsequence } from "@civicsmith/slice-breach-effects";
import { holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { foundOf, UNBORNE } from "./cited.ts";
import { words, world } from "./world.ts";

const day = (on: string) => ({ value: on, precision: "day", zone: "America/Halifax" });

export const Cases = casesObject({
  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  // canon:3f3twv — Only what evidence supports through sound reasoning goes into a work product
  "what is noted beside a rule whose outcome isn't known bears out no statement of fact, and the rule's own words do":
    async (state, env) => {
      const w = world(state, env);
      const { office, rule, question } = await oneOfEach(w);
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "discretion", status: "scheduled", where: null, concerns: [office], within: null },
        attestation: { testimony: { basis: "I was there too.", date: day("2026-09-10") } },
      } as never);
      const findings = [{ from: "held", preparation: "PREP-2026-aaaaaaaaaaaaaaaa", finding: question }] as const;
      const note = words("It may be that 30 boats waited.");
      const determination = await judged(w, { event, office, rule, findings, note }, "unclear");
      await w.settle();
      const found = await foundOf(
        w,
        office,
        [{ determination }],
        [
          ["30 boats waited.", "fact"],
          ["Did 30 boats wait?", "question"],
          ["The rule speaks of £50,000.", "fact"],
          ["The day was September 10, 2026.", "fact"],
        ],
      );
      assert.deepEqual(found, [UNBORNE, [], [], []]);
    },

  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "why a harm's size isn't known bears out no statement of fact, and whom it reached does": async (state, env) => {
    const w = world(state, env);
    const { determination, norm, office } = await oneOfEach(w);
    await w.done("ann", recordConsequence, {
      determination,
      states: {
        ...{ norm, portion: null, period: { from: "2026-06-01", to: "2026-06-30" }, followsBy: null },
        affected: { is: "class", says: words("The Quay Ferrymen"), entity: null },
        measure: { in: "money", currency: "USD" },
        extent: { state: "undetermined", why: words("Nobody has looked whether all 40 paid $700.") },
      },
    });
    const found = await foundOf(
      w,
      office,
      [{ determination }],
      [
        ["They paid $700.", "fact"],
        ["It reached the Quay Ferrymen.", "fact"],
        ["Did all 40 pay $700?", "question"],
      ],
    );
    assert.deepEqual(found, [UNBORNE, [], []]);
  },
});
