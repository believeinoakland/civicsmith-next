// A figure is told as meeting a target or not only where the target's norm stood as a limit for the body measured: not where
// another rule displaced a part of it for that body, or may have, nor where another was declared in its place.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { recordOutside } from "@civicsmith/substrate-norm-binding";
import { holdPortion, type Norm, portionsOf, withdrawFact } from "@civicsmith/substrate-norms";
import { type EvidenceAsk, type ObligationId, occurrencesOf } from "@civicsmith/substrate-obligations";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { acceptCalculation, createCalculation, occurrenceEvidence, readCalculation } from "../../contract.ts";
import {
  act,
  captured,
  column,
  day,
  entity,
  event,
  fireOnce,
  heldDuty,
  later,
  looked,
  page,
  refusedWith,
  table,
  targetPolicy,
  value,
  type World,
  world,
  wrote,
  YEAR,
} from "./support.ts";

const LEAST = { value: "0.4", sign: "+", precision: "exact" };
const textOf = ({ held }: Norm) => (held.state === "text" ? held.text[0] : undefined) ?? assert.fail("it holds text");

/** A policy of the body that wants at least 0.4, or what is given, with portion 2; limited to project A where asked. */
async function pledged(w: World, body: string, citation: string, restricted = false, more = {}, least = LEAST) {
  const over = { citation, ...more };
  const held = await targetPolicy(w, body, "at_least", least, false, restricted, undefined, over);
  await wrote(w, holdPortion, { norm: held.id, path: "2", passage: textOf(held), requires: [] });
  return held;
}
/** Portion 2 of one policy displaces that of another, until a vote that is far off. */
async function displaces(w: World, by: Norm, target: Norm): Promise<void> {
  const vote = await event(w, "vote", "2030-01-01");
  await wrote(w, recordOverride, {
    ...{ by: { norm: by.id, path: "2" }, target: { norm: target.id, path: "2" }, until: { event: vote.id } },
    ...{ cites: textOf(by), reason: "The order displaces it for a while." },
  });
}
/** What makes a calculation of one in four measured against a norm, or a portion of it, as the caller given. */
async function measuring(w: World) {
  const columns = [column("office")];
  const part = value(await table(w, "office\r\nClerk\r\n", columns)).written.key;
  const all = value(await table(w, "office\r\nClerk\r\nClerk\r\nPorts\r\nPorts\r\n", columns)).written.key;
  type Over = { ctx?: CallContext; path?: string | null; period?: object; evidenceOf?: readonly object[] };
  return (norm: Norm, { ctx = w.ctx.ann, path = null, period = YEAR, evidenceOf = [] }: Over = {}) =>
    wrote(
      w,
      createCalculation,
      {
        question: "What share was answered?",
        terms: { counts: "answers", population: "requests", definition: "answered", measuresOn: day("2025-12-31") },
        ...{ period, kind: "target", threshold: { norm: norm.id, path } },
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
        ...{ methodNote: null, evidenceOf, focus: null },
      },
      ctx,
    );
}
/** An hour on, with the pass that marks calculations stale. */
async function pass(w: World): Promise<void> {
  later(w, 61);
  await fireOnce(w);
}
/** A duty, as what is measured names it for its evidence; and all that is told to be evidence of it, were its rule this one of
 *  the body's. */
async function evidencing(w: World, body: Rule["body"]) {
  const { obligation } = await heldDuty(w);
  const at = { asOf: "2026-03-09T16:00:00Z", from: null, to: null };
  const [one] = (await looked(w, occurrencesOf, { obligation, ...at })).occurrences;
  if (one === undefined) assert.fail("the duty derives one occurrence");
  const { key: occurrence, trigger, due } = one;
  const told = (ctx: CallContext, { id: norm }: Norm, path: string | null = null) => {
    const rule: Rule = { norm, path: path as Rule["path"], body };
    const of: EvidenceAsk = { obligation: obligation as ObligationId, version: 1, occurrence, trigger, due, rule };
    return value(occurrenceEvidence(w.analysis)(ctx, of)).evidence;
  };
  return { evidenceOf: [{ obligation, occurrence }], told };
}
type Rule = NonNullable<EvidenceAsk["rule"]>;
const MET = { binds: true, met: "met" };
const NOT_MET = { binds: true, met: "not_met" };
const DISPLACED = { binds: "undetermined", comparison: "below", why: "displacement_undetermined" };

export const Cases = casesObject({
  // canon:m8xvcm — Whether a target was met is a calculation: met or not met where it binds, a labeled comparison where it is a benchmark
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a target that another rule displaced for the body, or may have, is told neither met nor not met, and one made before that isn't accepted":
    async (s) => {
      const w = await world(s);
      const [harbour, library] = [await entity(w, "body", "Harbour Board"), await entity(w, "office", "Library")];
      const measured = await measuring(w);
      const pledge = await pledged(w, harbour, "Harbour Pledge 1");
      const before = await measured(pledge);
      assert.deepEqual(before.target?.reading, NOT_MET);

      await displaces(w, await pledged(w, harbour, "Harbour Order 2"), pledge);
      const after = await measured(pledge);
      assert.deepEqual(after.target?.reading, DISPLACED);
      assert.deepEqual((await measured(pledge, { path: "2" })).target?.reading, DISPLACED);
      assert.equal((await looked(w, readCalculation, { calculation: after.id }, w.ctx.bo)).id, after.id);
      assert.deepEqual((await looked(w, readCalculation, { calculation: before.id })).target?.reading, NOT_MET);
      const accepting = { calculation: before.id, reason: "It is so." };
      refusedWith(await act(w, acceptCalculation, accepting), "recompute_differs");

      const other = await pledged(w, harbour, "Harbour Pledge 3");
      const order = await pledged(w, library, "Library Order 4");
      await displaces(w, order, other);
      assert.deepEqual((await measured(other)).target?.reading, DISPLACED, "nothing tells whether it binds the board");
      const paper = captured(w, true);
      await wrote(w, recordOutside, {
        ...{ of: { norm: order.id }, body: harbour, cites: page(paper), from: null, to: null },
        reason: "It says that it doesn't cover the board.",
      });
      const freed = await measured(other);
      assert.deepEqual(freed.target?.reading, NOT_MET);
      refusedWith(await act(w, readCalculation, { calculation: freed.id }, w.ctx.bo), "calculation_unknown");
      assert.deepEqual((await measured(other, { ctx: w.ctx.bo })).target?.reading, DISPLACED);
    },

  // canon:34dfr0 — A threshold is a value, or a held norm cited at its version
  // canon:vnn0g9 — The records about norms are append-only, and a wrong one is withdrawn with a reason
  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "nothing is measured against a portion that is withdrawn, and one that was says no more that a duty of it was met, until it is entered again":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const { evidenceOf, told } = await evidencing(w, harbour);
      const measured = await measuring(w);
      const pledge = await pledged(w, harbour, "Harbour Pledge 15", false, {}, { ...LEAST, value: "0.2" });
      const { id: calculation, target } = await measured(pledge, { path: "2", evidenceOf });
      assert.deepEqual(target?.reading, MET);
      await wrote(w, acceptCalculation, { calculation, reason: "It is so." });
      const says = async () => {
        const { status } = await looked(w, readCalculation, { calculation });
        const [one] = told(w.ctx.ann, pledge, "2");
        return [status === "stale", one?.current, one?.meets];
      };
      await pass(w);
      assert.deepEqual(await says(), [false, true, true]);

      const [portion] = value(portionsOf(w.norms, w.ctx.ann, pledge.id));
      await wrote(w, withdrawFact, { fact: portion?.id, reason: "That is the passage of the next section." });
      assert.deepEqual(await says(), [false, true, null], "a duty is told so at once");
      await pass(w);
      assert.deepEqual(await says(), [true, true, null]);
      await assert.rejects(measured(pledge, { path: "2" }), /threshold_refused/);
      assert.deepEqual((await measured(pledge)).target?.reading, MET);

      await wrote(w, holdPortion, { norm: pledge.id, path: "2", passage: textOf(pledge), requires: [] });
      await pass(w);
      assert.deepEqual(await says(), [false, true, true]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a rule limited to a project displaces is told to that project alone, and whoever can't see it reads what they read before":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const measured = await measuring(w);
      const pledge = await pledged(w, harbour, "Harbour Pledge 5");
      await displaces(w, await pledged(w, harbour, "Harbour Order 6", true), pledge);
      const seen = await measured(pledge);
      assert.deepEqual(seen.target?.reading, DISPLACED);
      refusedWith(await act(w, readCalculation, { calculation: seen.id }, w.ctx.bo), "calculation_unknown");
      assert.deepEqual((await measured(pledge, { ctx: w.ctx.bo })).target?.reading, NOT_MET);
    },

  // canon:r2pxqg — When an input changes, the calculation is marked stale and those registered are told once; nothing recomputes by itself
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "one made before another rule displaced its target is stale from the next pass, to whoever sees that rule": async (
    s,
  ) => {
    const w = await world(s);
    const harbour = await entity(w, "body", "Harbour Board");
    const pledge = await pledged(w, harbour, "Harbour Pledge 8");
    const { id: calculation } = await (await measuring(w))(pledge);
    const status = async (ctx = w.ctx.ann) => (await looked(w, readCalculation, { calculation }, ctx)).status;
    await pass(w);
    assert.equal(await status(), "unchecked");
    await displaces(w, await pledged(w, harbour, "Harbour Order 9", true), pledge);
    await pass(w);
    assert.deepEqual([await status(), await status(w.ctx.bo)], ["stale", "unchecked"]);
    await displaces(w, await pledged(w, harbour, "Harbour Order 10"), pledge);
    await pass(w);
    assert.deepEqual([await status(), await status(w.ctx.bo)], ["stale", "stale"]);
    assert.deepEqual((await looked(w, readCalculation, { calculation })).target?.reading, NOT_MET);
  },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:8ghvb1 — Undetermined is a first-class answer
  "one that met a duty says so no more once its rule may not have stood, to whoever sees why, and one that didn't still doesn't":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const { evidenceOf, told } = await evidencing(w, harbour);
      const measured = await measuring(w);
      const low = { ...LEAST, value: "0.2" };
      const [met, missed] = [
        await pledged(w, harbour, "Harbour Pledge 12", false, {}, low),
        await pledged(w, harbour, "Harbour Pledge 13"),
      ];
      for (const pledge of [met, missed]) {
        const { id: calculation } = await measured(pledge, { evidenceOf });
        await wrote(w, acceptCalculation, { calculation, reason: "It is so." });
      }
      /** What the calculation judged by a rule is told to be of a duty of that rule. */
      const says = (ctx: CallContext, norm: Norm) =>
        told(ctx, norm)[norm.id === met.id ? 0 : 1] ?? assert.fail("both are evidence of it");
      const each = () =>
        [met, missed].map((norm) =>
          [w.ctx.ann, w.ctx.bo].map((ctx) => [says(ctx, norm).current, says(ctx, norm).meets]),
        );
      const [isMet, isMissed] = [
        [true, true],
        [true, false],
      ];
      assert.deepEqual(each(), [
        [isMet, isMet],
        [isMissed, isMissed],
      ]);

      const order = await pledged(w, harbour, "Harbour Order 14", true);
      for (const pledge of [met, missed]) await displaces(w, order, pledge);
      await pass(w);
      assert.deepEqual(each(), [
        [[true, null], isMet],
        [[false, false], isMissed],
      ]);
      const causes = [met, missed].map((norm) =>
        says(w.ctx.scheduler, norm).stalings?.map(({ by, stands, ...more }) => [by === null, stands, more]),
      );
      assert.deepEqual(causes, [[[false, true, { meets: true }]], [[false, true, {}]]]);
    },

  // canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
  // canon:v1158f — No result says nonconforming, violated, breach or not met against a norm that does not bind the body measured
  "a target of a policy that began within the period is told neither met nor not met for all of it, and is for the time since":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const measured = await measuring(w);
      const cites = page(captured(w));
      const stated = (date: string) => ({ stated: true, date: day(date), cites });
      const period = { start: stated("2025-07-01"), end: stated("2030-12-31") };
      const recent = await pledged(w, harbour, "Harbour Pledge 11", false, { period });
      assert.deepEqual((await measured(recent)).target?.reading, {
        binds: "undetermined",
        comparison: "below",
        why: "not_throughout",
      });
      const since = { ...YEAR, value: "2025-07-01/2025-12-31" };
      assert.deepEqual((await measured(recent, { period: since })).target?.reading, NOT_MET);
    },

  // canon:yb0qf8 — A norm not in force for the calculation's period is refused as a threshold, or stated undetermined with the reason
  // canon:34dfr0 — A threshold is a value, or a held norm cited at its version
  "a target of a policy in whose place another was declared from its first day is told with the doubt, and that of the other as it is":
    async (s) => {
      const w = await world(s);
      const harbour = await entity(w, "body", "Harbour Board");
      const measured = await measuring(w);
      const misread = await pledged(w, harbour, "Harbour Pledge 7");
      const anew = await pledged(w, harbour, "Harbour Pledge 7", false, { supersedes: misread.id });
      assert.deepEqual((await measured(misread)).target?.reading, {
        binds: "undetermined",
        comparison: "below",
        why: "in_force_undetermined",
      });
      assert.deepEqual((await measured(anew)).target?.reading, NOT_MET);
    },
});
