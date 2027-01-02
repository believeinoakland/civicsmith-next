// What the docket is given of an outcome and an act that the record bears out again, over a slot filled by hand.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { docketOwes } from "@civicsmith/slice-docket-signing";
import { casesObject } from "@civicsmith/workers-test/cases";
import type * as C from "../../contract.ts";
import { lateDisclosuresOf } from "../../src/late.ts";
import type { State } from "../../src/state.ts";
import { outcomePublished } from "./outcome-published.ts";
import { checksOf, world } from "./world.ts";

const DETERMINATION = "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>;
const SAYS = "The Board took its approval back.";

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the docket is given each outcome and act that the record bears out, as one more way of the same thing, an act's by its edition, and owes nothing of it by itself":
    async (state, env) => {
      const w = world(state, env);
      const { case: its, slots } = await outcomePublished(w);
      const told = async () => {
        const late = lateDisclosuresOf(checksOf(w) as unknown as State);
        const all = await late(await w.as("ann"), { case: its, edition: 1 });
        return (all ?? assert.fail("nothing can be told")).map((one) => {
          assert.ok(one !== null && one !== "acceptance_ended");
          const { since: _, ...rest } = one;
          return rest;
        });
      };
      const outcome = { carried: "ACT-one", is: "undone", says: SAYS, determination: DETERMINATION } as const;
      const act = { carried: DETERMINATION, is: "act", says: null, determination: DETERMINATION } as const;
      const since = "2026-06-01T00:00:00.000Z" as Instant;
      const over: readonly C.OutcomeOver[] = [
        { ...outcome, why: "undetermined", since },
        { ...act, why: "event_withdrawn", since },
      ];
      slots.over = over;
      const open = await told();
      assert.deepEqual(
        open.map(({ key, of, code }) => [key, of, code]),
        [
          ["outcome_over ACT-one undetermined", "outcome_over ACT-one", "outcome_over"],
          [`act_withdrawn ${DETERMINATION} 1`, `act_withdrawn ${DETERMINATION} 1`, "act_withdrawn"],
        ],
      );

      slots.over = [
        { ...outcome, stands: true },
        { ...act, stands: true },
      ];
      const again = await told();
      assert.deepEqual(again, [
        {
          ...{ key: "outcome_over ACT-one borne_out", of: open[0]?.of, code: "outcome_borne_out" },
          values: { is: "undone", says: SAYS, determination: DETERMINATION },
          stated: { says: SAYS, reads: "borne_out" },
        },
        {
          ...{ key: `act_withdrawn ${DETERMINATION} 1 borne_out`, of: open[1]?.of, code: "outcome_borne_out" },
          values: { is: "act", says: null, determination: DETERMINATION },
          stated: { says: null, reads: "borne_out" },
        },
      ]);
      // No entry says otherwise, so an owner reads nothing of either.
      const { items, untold } = await w.done("ann", docketOwes, { case: its, after: null, limit: 10 });
      assert.deepEqual([items.filter(({ owes }) => owes === "late"), untold], [[], []]);
    },
});
