// Which outcome an owner's To-do names where an edition states one that the team's record doesn't have so any more.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { type LateDisclosure, registerLateDisclosures } from "../../contract.ts";
import { told } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a To-do says in the edition's words which outcome the team doesn't stand by, or its record leaves undetermined, and of anything else only that the docket has to say something":
    async (state, env) => {
      const w = await world(state, env);
      await published(w);
      const since = `${w.today()}T00:00:00Z` as LateDisclosure["since"];
      const code = "outcome_over" as ForeignCode;
      const long = "The evidence shows that the rule wasn't followed. ".repeat(6);
      const late: readonly LateDisclosure[] = [
        { key: "one", code, values: { says: long }, since, stated: { says: long, reads: "undetermined" } },
        { key: "two", code, values: {}, since, stated: { says: "The fee was paid back.", reads: "over" } },
        { key: "three", code, values: { says: null }, since },
        { key: "four", code, values: {}, since, stated: { says: "The rule was kept.", reads: "removed" } },
      ];
      value(registerLateDisclosures(w.signing, async () => late));
      const shown = (await told(w, "bo")).map(({ summary, detail }) => [
        summary.code,
        summary.values["says"] ?? null,
        summary.values["edition"],
        typeof detail === "object" && detail !== null && "code" in detail ? detail.code : null,
      ]);
      const cut = `${long.slice(0, 200)}…`;
      assert.deepEqual(
        shown.sort(([one], [other]) => (String(one) < String(other) ? -1 : 1)),
        [
          ["late_disclosure", null, 1, "late_disclosure"],
          ["outcome_over", "The fee was paid back.", 1, "outcome_over"],
          ["outcome_removed", "The rule was kept.", 1, "outcome_removed"],
          ["outcome_undetermined", cut, 1, "outcome_undetermined"],
        ],
      );
    },
});
