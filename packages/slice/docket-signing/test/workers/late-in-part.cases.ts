// What an owner is told of late disclosures where a part of them can't be told to them.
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
  "what can't be told to an owner keeps nothing else from them, and it is said that it couldn't be looked for": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const since = `${w.today()}T00:00:00Z` as LateDisclosure["since"];
    const late: LateDisclosure = { key: "gap", code: "gap_found" as ForeignCode, values: { gap: 1 }, since };
    value(registerLateDisclosures(w.signing, async () => [late, null]));
    const { items, untold } = await w.done("bo", docketOwes, { case: of, after: null, limit: 5 });
    assert.deepEqual(
      [items.flatMap((one) => (one.owes === "late" ? [one.late.key] : [])), untold],
      [["gap"], ["other_disclosures"]],
    );
    const codes = (await told(w, "bo")).map(({ summary }) => summary.code);
    assert.deepEqual(codes.sort(), ["late_disclosure"], "no To-do stands that no act of theirs would end");
  },

  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "where none of it can be told, though something may be known, an owner has a To-do until it can": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    let late: readonly LateDisclosure[] | null = null;
    value(registerLateDisclosures(w.signing, async () => late));
    const { items, untold } = await w.done("bo", docketOwes, { case: of, after: null, limit: 5 });
    assert.deepEqual([items, untold], [[], ["other_disclosures"]]);
    const codes = async () => (await told(w, "bo")).map(({ summary }) => summary.code);
    assert.deepEqual(await codes(), ["not_looked_for"]);
    late = [];
    assert.deepEqual(await codes(), []);
  },
});
