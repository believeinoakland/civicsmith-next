// What a determination that names a part of a rule rests on: a repeal of what holds that part is among it, and one of
// what stands beside it isn't; and what overrides the same part of another version that its answer names is too.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { declareNorm, holdPortion, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { caseOf } from "./given.ts";
import { breach, day } from "./support.ts";
import { world } from "./world.ts";

/** A rule in force from a day on, for years, whose text is a document of its own. */
async function rule(w: World, citation: string, kind: "ordinance" | "policy", from: string) {
  const { document } = await bring(w, `${citation}, from ${from}: a contract is put to a vote.`);
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({ stated: true, date: day(on), cites });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind, issuer: { name: "The League of Ports" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from), end: bound("2030-12-31") },
    ...{
      basis: null,
      supersedes: null,
      reason: "It is the rule here.",
      inquiry: null,
      restrictedTo: null,
      detail: null,
    },
  });
  const norm = String(id);
  const part = async (path: string) => {
    await w.done("ann", holdPortion, { norm, path, passage: cites, requires: [] });
    return { norm, path };
  };
  return { norm, cites, part };
}
/** The norms that a determination of the breach's act rests on, where it names a part of a rule. */
async function restingOn(w: World, its: Awaited<ReturnType<typeof breach>>, norm: string, portion: string) {
  const { determination } = await w.done("ann", beginDetermination, {
    ...{ project: TIPS, act: { event: its.act, office: its.office, shownBy: [its.minutes] } },
    ...{ findings: its.findings, norms: [{ norm, portion, rows: [] }], cause: null, comparison: null },
  });
  const [rests] = caseOf(w, its.found).slot.restsOn(TIPS, [{ determination: determination as Id<string> }], null);
  return (rests ?? assert.fail("it can be told")).flatMap((one) => ("norm" in one ? [String(one.norm)] : []));
}
type Written = Parameters<typeof writeRelation>[2];

export const Cases = casesObject({
  // canon:pegwa2 — An adopted amendment, repeal, renumbering or recodification bounds the version it acts on at its effective date
  // canon:xhmky6 — Portion, of an instrument
  "the repeal of section 5 is among what a determination on 5(a) rests on, and that of 5(b) or of section 6 isn't":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const law = await rule(w, "Harbour rules", "ordinance", "2000-01-01");
      await law.part("5(a)");
      const repealed = async (path: string) => {
        const by = await rule(w, `Repeal of ${path}`, "ordinance", "2000-01-01");
        const relation = {
          ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: by.norm, path: null }, to: await law.part(path) },
          ...{
            cites: by.cites,
            effective: { date: "2025-01-10" },
            detail: null,
            reason: "So it says.",
            proposal: null,
          },
        };
        value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Written));
        return by.norm;
      };
      const [around, within] = [await repealed("5"), await repealed("5(a)(1)")];
      const [beside, other] = [await repealed("5(b)"), await repealed("6")];
      const norms = await restingOn(w, its, law.norm, "5(a)");
      assert.deepEqual(
        [around, within, beside, other].map((one) => norms.includes(one)),
        [true, true, false, false],
      );
    },

  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "where two versions of a rule cover the act's day, what overrides the part in the other is among it too": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const its = await breach(w);
    const named = await rule(w, "HSO 7/21", "policy", "2001-01-01");
    const other = await rule(w, "HSO 7/21", "policy", "2020-01-01");
    await named.part("1");
    const target = await other.part("1");
    const order = await rule(w, "Order 4", "policy", "2001-01-01");
    const by = await order.part("1");
    const reason = "It says so.";
    await w.done("ann", recordOverride, { by, target, until: { revision: true }, cites: order.cites, reason });
    const norms = await restingOn(w, its, named.norm, "1");
    assert.deepEqual([norms.includes(other.norm), norms.includes(order.norm)], [true, true]);
  },
});
