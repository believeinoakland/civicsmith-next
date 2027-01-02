// What a published case owes of an outcome that it states and the team stands by no longer, over a slot filled by hand.
import assert from "node:assert/strict";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import { docketOwes } from "@civicsmith/slice-docket-signing";
import { casesObject } from "@civicsmith/workers-test/cases";
import type * as C from "../../contract.ts";
import { outcomePublished } from "./outcome-published.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an owner is told that an edition states an outcome that is over, why, and that it couldn't be looked for": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { case: its, slots } = await outcomePublished(w);

    const owed = async () => {
      const { items, untold } = await w.done("ann", docketOwes, { case: its, after: null, limit: 10 });
      return { late: items.flatMap((one) => (one.owes === "late" ? [one.late] : [])), untold };
    };
    assert.deepEqual(await owed(), { late: [], untold: [] });
    const determination = "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>;
    const since = "2026-06-01T00:00:00.000Z" as Instant;
    const says = "The Board took its approval back.";
    const over: C.OutcomeOver = { carried: "ACT-one", is: "undone", says, why: "link_ended", determination, since };
    slots.over = [over];
    const late = [
      {
        key: "outcome_over ACT-one",
        code: "outcome_over",
        values: { is: "undone", says, why: "link_ended", determination },
        since,
        of: "outcome_over ACT-one",
        stated: { says, reads: "over" },
      },
    ];
    assert.deepEqual(await owed(), { late, untold: [] });
    // Of how an act stood to a rule too, and by what the record leaves it at.
    const carried = `${determination} NORM-one - - not_followed 1`;
    const broken = "The Board didn't follow this rule.";
    slots.over = [{ ...over, carried, is: "breach", says: broken, why: "undetermined" }];
    const [rule, ...others] = (await owed()).late;
    assert.deepEqual([rule?.key, rule?.values["is"], others], [`outcome_over ${carried} undetermined`, "breach", []]);
    assert.deepEqual([rule?.of, rule?.stated], [`outcome_over ${carried}`, { says: broken, reads: "undetermined" }]);
    // By a document removed for good it is the same thing to say, though not every owner is told of the document.
    slots.over = [{ ...over, carried, is: "breach", says: broken, why: "document_removed" }];
    const [removed] = (await owed()).late;
    assert.deepEqual([removed?.key, removed?.stated], [rule?.key, { says: broken, reads: "removed" }]);
    slots.over = [{ ...over, carried, is: "breach", says: broken, why: "no_breach" }];
    assert.equal((await owed()).late[0]?.key, `outcome_over ${carried} no_breach`);
    // That a letter isn't told any more to be the office's own, or later than the act, leaves it open too whether the act was
    // undone; that it came before the act doesn't.
    for (const why of ["not_the_office", "order_untold"] as const) {
      slots.over = [{ ...over, why }];
      const [untold] = (await owed()).late;
      assert.deepEqual(
        [untold?.key, untold?.stated, untold?.values["why"]],
        ["outcome_over ACT-one undetermined", { says, reads: "undetermined" }, why],
      );
    }
    slots.over = [{ ...over, why: "not_after" }];
    const [older] = (await owed()).late;
    assert.deepEqual([older?.key, older?.stated], ["outcome_over ACT-one", { says, reads: "over" }]);
    // One that couldn't be looked for keeps the other from nobody.
    slots.over = [null, over];
    assert.deepEqual(await owed(), { late, untold: ["other_disclosures"] });
    slots.over = null;
    assert.deepEqual(await owed(), { late: [], untold: ["other_disclosures"] });
  },
});
