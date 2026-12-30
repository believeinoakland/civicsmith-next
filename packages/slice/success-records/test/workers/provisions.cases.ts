// What a determination rests on by the section through which a law puts a rule on the office: its repeal, and a later
// version of the law; and, of a rule named whole, the repeal of a part of it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, holdPortion, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { caseOf } from "./given.ts";
import { breach, day } from "./support.ts";
import { world } from "./world.ts";

const reason = "It says so.";
/** A law in force from a day on, for years, with the sections given, whose text is a document of its own. */
async function law(w: World, citation: string, from: string, sections: readonly string[] = [], end = "2030-12-31") {
  const { document } = await bring(w, `${citation}, from ${from}: a contract is put to a vote.`);
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({ stated: true, date: day(on), cites });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "ordinance", issuer: { name: "The League of Ports" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from), end: bound(end) },
    ...{ basis: null, supersedes: null, reason, inquiry: null, restrictedTo: null, detail: null },
  });
  const norm = String(id);
  for (const path of sections) await w.done("ann", holdPortion, { norm, path, passage: cites, requires: [] });
  return { norm, cites };
}

export const Cases = casesObject({
  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "the repeal of the section by which a law puts a rule on the office is among what a determination rests on, and so are a later version of that law and the repeal of a part of the rule; what repeals another section isn't":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const rule = await law(w, "Harbour rules", "2000-01-01", ["2"]);
      const act = await law(w, "P.E.B.L. § 40", "2000-01-01", ["4"], "2024-12-31");
      const by = { norm: act.norm, path: "4" };
      await w.done("ann", recordImposition, {
        takes: { whole: true },
        norm: rule.norm,
        body: its.office,
        by,
        cites: act.cites,
        reason,
      });
      await w.done("ann", holdPortion, { norm: act.norm, path: "6", passage: act.cites, requires: [] });
      const later = await law(w, "P.E.B.L. § 40", "2025-01-01");
      const repeals = async (norm: string, path: string) => {
        const repeal = await law(w, `Repeal of ${path}`, "2000-01-01");
        const relation = {
          ...{ kind: roleKinds(normsOf(w)).repeals, from: { norm: repeal.norm, path: null }, to: { norm, path } },
          ...{ cites: repeal.cites, effective: { date: "2025-01-10" }, detail: null, reason, proposal: null },
        };
        value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Parameters<typeof writeRelation>[2]));
        return repeal.norm;
      };
      const [section, other, part] = [
        await repeals(act.norm, "4"),
        await repeals(act.norm, "6"),
        await repeals(rule.norm, "2"),
      ];
      const { determination } = await w.done("ann", beginDetermination, {
        ...{ project: TIPS, act: { event: its.act, office: its.office, shownBy: [its.minutes] } },
        ...{ findings: its.findings, norms: [{ norm: rule.norm, portion: null, rows: [] }] },
        ...{ cause: null, comparison: null },
      });
      const [rests] = caseOf(w, its.found).slot.restsOn(TIPS, [{ determination: determination as Id<string> }], null);
      const norms = (rests ?? assert.fail("it can be told")).flatMap((one) =>
        "norm" in one ? [String(one.norm)] : [],
      );
      assert.deepEqual(
        [act.norm, section, later.norm, part, other].map((one) => norms.includes(one)),
        [true, true, true, true, false],
      );
    },
});
