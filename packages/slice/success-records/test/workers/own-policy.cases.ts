// What a determination rests on where another project keeps to itself a policy that overrides its rule, or takes the rule's
// place, though the papers of these are open: neither is named, so no copy of a case leaves the determination out by them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { beginDetermination } from "@civicsmith/slice-determinations";
import { declareNorm, holdPortion } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { caseOf } from "./given.ts";
import { breach, day } from "./support.ts";
import { world } from "./world.ts";

/** A policy in force from a day on, with its first part, from a paper that everybody may see; kept to a project or not. */
async function policy(w: World, citation: string, from: string, restrictedTo: readonly Id<string>[] | null) {
  const { document } = await bring(w, `${citation}, as of ${from}: a contract is put to a vote.`);
  const cites = { document, extent: paragraph(0) };
  const bound = (on: string) => ({ stated: true, date: day(on), cites });
  const { id } = await w.done("ann", declareNorm, {
    ...{ citation, kind: "policy", issuer: { name: "The League of Ports" }, held: { state: "text", text: [cites] } },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: bound(from), end: bound("2030-12-31") },
    ...{ basis: null, supersedes: null, reason: "It is held here.", inquiry: null, restrictedTo, detail: null },
  } as never);
  const part = { norm: String(id), path: "1" };
  await w.done("ann", holdPortion, { ...part, passage: cites, requires: [] });
  return { part, cites };
}

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a policy that another project keeps to itself, and its open paper, are among nothing that a determination rests on, whether it overrides the rule or is a version of it; one kept from nobody is":
    async (state, env) => {
      const w = world(state, env);
      const its = await breach(w);
      const { part: target } = await policy(w, "HSO 8/21", "2001-01-01", null);
      const next = await policy(w, "HSO 8/21", "2002-01-01", [DUES]);
      const theirs = await policy(w, "Order 8", "2001-01-01", [DUES]);
      const open = await policy(w, "Order 9", "2001-01-01", null);
      for (const { part: by, cites } of [theirs, open])
        await w.done("ann", recordOverride, { by, target, until: { revision: true }, cites, reason: "It says so." });
      const { determination } = await w.done("ann", beginDetermination, {
        ...{ project: TIPS, act: { event: its.act, office: its.office, shownBy: [its.minutes] } },
        ...{ findings: its.findings, norms: [{ norm: target.norm, portion: target.path, rows: [] }] },
        ...{ cause: null, comparison: null },
      });
      const { slot } = caseOf(w, its.found);
      const [rests] = slot.restsOn(TIPS, [{ determination: determination as Id<string> }], null);
      const all = JSON.stringify(rests ?? assert.fail("it can be told"));
      const isNamed = ({ part, cites }: typeof open) => [all.includes(part.norm), all.includes(String(cites.document))];
      assert.deepEqual(
        [isNamed(open), isNamed(theirs), isNamed(next)],
        [
          [true, true],
          [false, false],
          [false, false],
        ],
      );
    },
});
