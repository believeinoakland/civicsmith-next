// A target of a pledge that another rule may displace: whether that rule binds the body rests on a section by which the
// body adopted it, which was entered wrongly and withdrawn, and which required what a paper limited to a project says. Once
// that paper is expunged, what is measured against the target is kept from whoever could never see it, and from nobody else.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { declareNorm, holdPortion, type Norm, withdrawFact } from "@civicsmith/substrate-norms";
import { recordOverride, releasePolicy } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { createCalculation, readCalculation } from "../../contract.ts";
import {
  act,
  captured,
  column,
  day,
  entity,
  event,
  expungeDocument,
  fireOnce,
  later,
  PROJECT_A,
  page,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const LEAST = { value: "0.4", sign: "+", precision: "exact" };
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** A policy of the body that wants at least 0.4, with portion 2. */
async function pledged(w: World, body: string, citation: string): Promise<Norm> {
  const held = await targetPolicy(w, body, "at_least", LEAST, false, false, undefined, { citation });
  await wrote(w, holdPortion, { norm: held.id, path: "2", passage: textOf(held), requires: [] });
  return held;
}

/** The section of a policy that everybody sees by which the body adopts a norm: its id, and the paper limited to project A
 *  that it requires. */
async function adopting(w: World, body: string, adopted: Norm) {
  const [open, hidden] = [captured(w), captured(w, true)];
  const stated = (on: string) => ({ stated: true, date: day(on), cites: page(open) });
  const reason = "The board is held to it.";
  const { id: norm } = await wrote(w, declareNorm, {
    citation: "Harbour Order 22",
    kind: "policy",
    issuer: { entity: body },
    held: { state: "text", text: [page(open), page(hidden)] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    period: { start: stated("2020-01-01"), end: stated("2030-12-31") },
    basis: null,
    supersedes: null,
    reason,
    inquiry: null,
    restrictedTo: [PROJECT_A],
    detail: null,
  });
  const { id: section } = await wrote(w, holdPortion, {
    ...{ norm, path: "2", passage: page(open), requires: [page(hidden)] },
  });
  await wrote(w, releasePolicy, { policy: norm, reason: "The order was published." }, w.ctx.ada);
  await wrote(w, recordAdoption, {
    ...{ takes: { whole: true }, norm: adopted.id, body: null, act: { norm, path: "2" }, cites: page(open) },
    ...{ from: { date: "2020-06-01" }, detail: null, reason },
  });
  return { section, hidden };
}

export const Cases = casesObject({
  // canon:wh3v52 — A calculation with any input the viewer may not see is withheld whole, answered as an absent one
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a target is measured though the limited paper of a withdrawn section is gone, for whoever could see that; and it goes with another":
    async (s) => {
      const w = await world(s);
      const [harbour, library] = [await entity(w, "body", "Harbour Board"), await entity(w, "office", "Library")];
      const [pledge, order] = [
        await pledged(w, harbour, "Harbour Pledge 20"),
        await pledged(w, library, "Library Order 21"),
      ];
      const vote = await event(w, "vote", "2030-01-01");
      await wrote(w, recordOverride, {
        ...{ by: { norm: order.id, path: "2" }, target: { norm: pledge.id, path: "2" }, until: { event: vote.id } },
        ...{ cites: textOf(order), reason: "The order displaces it for a while." },
      });
      const { section, hidden } = await adopting(w, harbour, order);
      await wrote(w, withdrawFact, { fact: section, reason: "That is the passage of the next section." });

      const columns = [column("office")];
      const part = value(await table(w, "office\r\nClerk\r\n", columns)).written.key;
      const all = value(await table(w, "office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n", columns)).written.key;
      const measured = async () => {
        const made = await wrote(w, createCalculation, {
          question: "What share was answered?",
          terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2025-12-31") },
          ...{ period: YEAR, kind: "target", threshold: { norm: pledge.id, path: null } },
          inputs: [
            { name: "part", ref: { table: part } },
            { name: "all", ref: { table: all } },
          ],
          recipe: {
            method: "bio-calc/1",
            inputs: [
              { name: "part", kind: "table" },
              { name: "all", kind: "table" },
            ],
            steps: [
              { as: "n", op: "count", from: "part" },
              { as: "d", op: "count", from: "all" },
              { as: "share", op: "ratio", numerator: "n", denominator: "d" },
            ],
            output: "share",
          },
          ...{ methodNote: null, evidenceOf: [], focus: null },
        });
        assert.deepEqual(made.target?.reading, {
          binds: "undetermined",
          comparison: "below",
          why: "displacement_undetermined",
        });
        return made.id;
      };
      const seen = (calculation: string) =>
        Promise.all(
          [w.ctx.ann, w.ctx.bo].map(async (ctx: CallContext) => {
            const read = await act(w, readCalculation, { calculation }, ctx);
            return read.ok ? "shown" : read.code;
          }),
        );
      const [MADE, GONE] = [
        ["shown", "calculation_unknown"],
        ["calculation_unknown", "calculation_unknown"],
      ];
      const before = await measured();
      assert.deepEqual(await seen(before), MADE);
      later(w, 1);
      await expungeDocument(w, hidden, UNLAWFUL);
      assert.deepEqual(await seen(before), GONE, "the paper was held as this was made");

      later(w, 1);
      const after = await measured();
      assert.deepEqual(await seen(after), MADE);
      later(w, 61);
      await fireOnce(w);
      assert.deepEqual([await seen(before), await seen(after)], [GONE, MADE]);

      later(w, 1);
      await expungeDocument(w, textOf(pledge).document, UNLAWFUL);
      assert.deepEqual(await seen(after), GONE);
      later(w, 61);
      await fireOnce(w);
      assert.deepEqual(await seen(after), GONE);
    },
});
