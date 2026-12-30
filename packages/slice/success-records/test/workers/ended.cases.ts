// What a determination rests on where only a paper of another project says that an order, or another version of the rule,
// was over by the act's day: by what counts in this one either may have stood then, so each is among it.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { caseOf } from "./given.ts";
import { breach, day } from "./support.ts";
import { world } from "./world.ts";

/** A policy in force from 2001 on, with its first part; until the event given, where one is. */
async function policy(w: World, citation: string, words: string, ends: string | null) {
  const { document } = await bring(w, `${citation}: ${words}`);
  const cites = { document, extent: paragraph(0) };
  const until = ends === null ? { date: day("2030-12-31"), cites } : { event: ends };
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer: { name: "The League of Ports" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: { stated: true, date: day("2001-01-01"), cites }, end: { stated: true, ...until } },
    ...{ basis: null, supersedes: null, reason: "It is held here.", inquiry: null, restrictedTo: null, detail: null },
  });
  const part = { norm: String(id), path: "1" };
  await w.done("ann", holdPortion, { ...part, passage: cites, requires: [] });
  return { part, cites };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  "an order, and another version of the rule, that a paper of another project alone says were over are among what it rests on":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { document } = await bring(w, "The new hall opened on 1 March 2023.", { limitedTo: [DUES] });
      const passage = { document, extent: paragraph(0) };
      const { id: opening } = await w.done("ann", holdEventFound, {
        ...{ kind: "award", status: "scheduled", passage, directness: "direct", where: null, concerns: [] },
        within: null,
        date: { passage, kind: "meeting", value: day("2023-03-01"), method: "read" },
      });
      const { part: target } = await policy(w, "HSO 7/21", "a contract is put to a vote.", null);
      const { part: other } = await policy(w, "HSO 7/21", "a contract is read aloud.", String(opening));
      const { part: by, cites } = await policy(w, "Order 4", "it goes before HSO 7/21.", String(opening));
      await w.done("ann", recordOverride, { by, target, until: { revision: true }, cites, reason: "It says so." });
      const { determination } = await w.done("ann", beginDetermination, {
        ...{ project: TIPS, act: { event: its.act, office: its.office, shownBy: [its.minutes] } },
        ...{ findings: its.findings, norms: [{ norm: target.norm, portion: target.path, rows: [] }] },
        ...{ cause: null, comparison: null },
      });
      const [rests] = caseOf(w, its.found).slot.restsOn(TIPS, [{ determination: determination as Id<string> }], null);
      const all = rests ?? assert.fail("it can be told");
      const norms = all.flatMap((one) => ("norm" in one ? [String(one.norm)] : []));
      assert.deepEqual([norms.includes(by.norm), norms.includes(other.norm)], [true, true]);
      assert.ok(!JSON.stringify(all).includes(document), "and nothing tells of the paper");
    },
});
