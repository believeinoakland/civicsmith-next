// What a determination of an act that is known only to a year rests on: an order that displaced its rule for some months
// between the first day and the last is among it, and one that had ended by then isn't.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { caseOf } from "./given.ts";
import { breach, day, event } from "./support.ts";
import { world } from "./world.ts";

/** An order in force over the days given, by which a portion is overridden while it is. */
async function order(w: World, citation: string, [from, to]: readonly [string, string], target: Portion) {
  const { document } = await bring(w, `${citation}: it goes before the rule on contracts.`);
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({ stated: true, date: day(on), cites });
  const { id: norm } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer: { name: "The Selectboard" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from), end: bound(to) },
    ...{ basis: null, supersedes: null, reason: "It came first.", inquiry: null, restrictedTo: null, detail: null },
  });
  const by = await portion(w, String(norm), document);
  await w.done("ann", recordOverride, { by, target, until: { revision: true }, cites, reason: "It says so." });
  return String(norm);
}
type Portion = { readonly norm: string; readonly path: string };
async function portion(w: World, norm: string, document: string): Promise<Portion> {
  await w.done("ann", holdPortion, {
    ...{ norm, path: "1", passage: { document, extent: paragraph(0) }, requires: [] },
  });
  return { norm, path: "1" };
}

export const Cases = casesObject({
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "an order that displaced the rule from April to June is among what the determination of an act of that year rests on":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const target = await portion(w, its.norm, its.shown.documents[0] ?? assert.fail("the rule has a text"));
      const between = await order(w, "Order 4", ["2024-04-01", "2024-06-30"], target);
      const before = await order(w, "Order 3", ["2023-04-01", "2023-06-30"], target);
      const act = await event(w, { ...day("2024"), precision: "edtf" });
      const { determination } = await w.done("ann", beginDetermination, {
        ...{ project: TIPS, act: { event: act, office: its.office, shownBy: [its.minutes] } },
        ...{ findings: its.findings, norms: [{ norm: its.norm, portion: target.path, rows: [] }] },
        ...{ cause: null, comparison: null },
      });
      const { slot } = caseOf(w, its.found);
      const [rests] = slot.restsOn(TIPS, [{ determination: determination as Id<string> }], null);
      const norms = (rests ?? assert.fail("it can be told")).flatMap((one) =>
        "norm" in one ? [String(one.norm)] : [],
      );
      assert.deepEqual([norms.includes(between), norms.includes(before)], [true, false]);
    },
});
