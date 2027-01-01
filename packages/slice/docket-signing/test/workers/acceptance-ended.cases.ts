// What an owner is told where a part of what their edition would have to disclose isn't known since nobody accepts another
// team's finding any more: all else, and that it couldn't be looked for, which accepting it again ends.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world-docket";
import { published } from "@civicsmith/world-docket/cases";
import { docketOwes, type LateDisclosure, registerLateDisclosures } from "../../contract.ts";
import { told } from "./support.ts";
import { world } from "./world.ts";

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "an acceptance that ended keeps nothing else from an owner, and stands as a To-do until there is one again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const since = `${w.today()}T00:00:00Z` as LateDisclosure["since"];
    const late: LateDisclosure = { key: "gap", code: "gap_found" as ForeignCode, values: { gap: 1 }, since };
    let hasEnded = true;
    value(registerLateDisclosures(w.signing, async () => [late, ...(hasEnded ? ["acceptance_ended" as const] : [])]));
    const owed = async () => {
      const { items, untold } = await w.done("bo", docketOwes, { case: of, after: null, limit: 5 });
      const codes = (await told(w, "bo")).map(({ summary }) => summary.code);
      return [items.flatMap((one) => (one.owes === "late" ? [one.late.key] : [])), untold, codes.sort()];
    };
    assert.deepEqual(await owed(), [["gap"], ["other_disclosures"], ["late_disclosure", "not_looked_for"]]);
    hasEnded = false;
    assert.deepEqual(await owed(), [["gap"], [], ["late_disclosure"]]);
  },
});
