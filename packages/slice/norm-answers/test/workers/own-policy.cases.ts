// What a policy that one project keeps to itself says of a rule, though its paper is open to all: in that project it counts,
// and in any other the rule reads as though nobody had declared it, neither less known nor more.
import assert from "node:assert/strict";
import { openToTeam } from "@civicsmith/intake-withholding";
import { recordAdoption } from "@civicsmith/substrate-norm-binding";
import { holdPortion, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { recordOverride } from "@civicsmith/substrate-policies";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { lawsOf, normsOf } from "@civicsmith/world/substrate-policies";
import { normNamed, stoodFor } from "../../contract.ts";
import { adopts, begun, declared, inProject } from "./support.ts";
import { answersOf, world } from "./world.ts";

const reason = "It says so.";
const first = (document: string) => ({ document, extent: paragraph(0) });
const [YES, NO] = [{ reads: "yes" }, { reads: "no" }];
const open = (why: string) => ({ reads: "not_known", why });
type Written = Parameters<typeof writeRelation>[2];
type Policy = { readonly norm: string; readonly document: string };

/** The world with an act of 3 March 2026 in one project; what declares a rule, and a policy that another project keeps to
 *  itself, each with a paper; what one does to the other; and how a rule stood that day in the one and in the other. */
async function kept(...given: Parameters<typeof world>) {
  const w = world(...given);
  const { of: act } = await begun(w);
  const policy = async (citation: string, from: string, over: Parameters<typeof declared>[6], isLimited = false) => {
    const limits = isLimited ? { limitedTo: [DUES] } : {};
    const { document } = await bring(w, `${citation}, as of ${from}: a port posts its tolls.`, limits);
    return {
      norm: await declared(w, document, from, undefined, citation, undefined, over),
      document: String(document),
    };
  };
  const rule = (citation: string, over: Parameters<typeof declared>[6] = {}) => policy(citation, "2019-05-01", over);
  const theirs = (citation: string, from: string, over: Parameters<typeof declared>[6] = {}, isLimited = false) =>
    policy(citation, from, { ...over, restrictedTo: [DUES] }, isLimited);
  const repeals = async (by: Policy, to: Policy, on: string) => {
    const relation = {
      ...{
        kind: roleKinds(normsOf(w)).repeals,
        from: { norm: by.norm, path: null },
        to: { norm: to.norm, path: null },
      },
      ...{ effective: { date: on }, cites: first(by.document), detail: null, reason, proposal: null },
    };
    value(await writeRelation(lawsOf(w), await w.as("ann"), relation as Written));
  };
  const stood = ({ norm }: Pick<Policy, "norm">, project: string = act.project) => {
    const of = inProject({ ...act, norm }, project) as Parameters<typeof stoodFor>[1];
    return stoodFor(answersOf(w), of, null, null) ?? assert.fail("it is held");
  };
  /** How the rule stood here, where nothing names the policy or its paper, and there. */
  const both = (of: Policy, what: "inForce" | "binds", by: Policy) => {
    const [here, there] = [stood(of), stood(of, DUES)];
    for (const hidden of [by.norm, by.document]) assert.ok(!JSON.stringify(here).includes(hidden), hidden);
    assert.ok(there.rests.map(String).includes(by.document));
    return [here[what], there[what]];
  };
  return { w, act, policy, rule, theirs, repeals, stood, both };
}

export const Cases = casesObject({
  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:9zvv73 — Two versions that both cover a date are answered undetermined, naming both, and the later is not preferred
  // canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a policy that another project keeps to itself replaces no rule here, nor ends or overrides one, before the act or after it, though its paper is open":
    async (state, env) => {
      const { w, policy, rule, theirs, repeals, stood, both } = await kept(state, env);
      const replaced = await rule("P.E.B.L. § 24");
      const next = await theirs("P.E.B.L. § 24", "2026-01-01");
      assert.deepEqual(both(replaced, "inForce", next), [YES, open("versionsCover")]);

      // Its paper was limited too as it was declared, and is opened to the team since.
      const repealed = await rule("Harbour rules 22");
      const repeal = await theirs("Order 22", "2019-05-01", {}, true);
      await repeals(repeal, repealed, "2026-02-01");
      assert.deepEqual(both(repealed, "inForce", repeal), [YES, NO]);
      await w.done("ann", openToTeam, { documents: [repeal.document], reason: "It may be shared." });
      await w.settle();
      assert.deepEqual(both(repealed, "inForce", repeal), [YES, NO], "so it is once that is open");

      // Nothing here states when this one ends, so a repeal after the act mustn't tell that it stood till then.
      const endless = await rule("Harbour rules 23", { end: { stated: false } });
      const later = await theirs("Order 23", "2019-05-01");
      await repeals(later, endless, "2028-01-01");
      assert.deepEqual(both(endless, "inForce", later), [open("boundNotStated"), YES]);

      const displaced = await rule("Harbour rules 24");
      const order = await theirs("Order 24", "2019-05-01");
      for (const { norm, document } of [displaced, order])
        await w.done("ann", holdPortion, { norm, path: "1", passage: first(document), requires: [] });
      await w.done("ann", recordOverride, {
        ...{ by: { norm: order.norm, path: "1" }, target: { norm: displaced.norm, path: "1" } },
        ...{ until: { revision: true }, cites: first(order.document), reason },
      });
      const [here, there] = both(displaced, "inForce", order);
      assert.deepEqual([here, there?.reads], [YES, "not_known"]);

      // To this project both versions cover the day; by the other's policy the later one was over before it began.
      const older = await rule("P.E.B.L. § 25");
      const newer = await policy("P.E.B.L. § 25", "2026-01-01", {});
      await repeals(await theirs("Order 25", "2019-05-01"), newer, "2026-01-01");
      assert.deepEqual([stood(older).inForce, stood(older, DUES).inForce], [open("versionsCover"), YES]);
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "nor does it make a rule bind here, by adopting it, and it is no rule here itself": async (state, env) => {
    const { w, act, rule, theirs, stood, both } = await kept(state, env);
    const issuer = { entity: act.office };
    const adopted = await rule("Harbour rules 25");
    const resolution = await theirs("Resolution 25", "2019-05-01", { issuer });
    await w.done("ann", recordAdoption, {
      ...{ takes: { whole: true }, norm: adopted.norm, body: null, act: { norm: resolution.norm } },
      ...{ cites: first(resolution.document), from: { date: "2020-01-01" }, detail: null, reason },
    });
    assert.deepEqual(both(adopted, "binds", resolution), [open("not_recorded"), YES]);

    const [here, there] = [stood(resolution), stood(resolution, DUES)];
    assert.deepEqual([here.inForce, here.binds], [open("not_recorded"), open("not_recorded")]);
    assert.deepEqual([there.inForce, there.binds], [YES, YES]);
    const named = async (project: string) => {
      const of = inProject({ ...act, norm: resolution.norm }, project) as Parameters<typeof normNamed>[2];
      const read = normNamed(answersOf(w), await w.as("ann"), of);
      return read.ok ? null : read.code;
    };
    assert.deepEqual([await named(act.project), await named(DUES)], ["norm_unknown", null]);
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
  "nor is it a sign here, by adopting a later edition, that the adoption of an earlier one had ended": async (
    state,
    env,
  ) => {
    const { w, act, rule, policy, theirs, both } = await kept(state, env);
    const older = await rule("P.E.B.L. § 26");
    const newer = await policy("P.E.B.L. § 26", "2027-01-01", {});
    await adopts(w, older.norm, act.office);
    const resolution = await theirs("Resolution 26", "2019-05-01", { issuer: { entity: act.office } });
    await w.done("ann", recordAdoption, {
      ...{ takes: { whole: true }, norm: newer.norm, body: null, act: { norm: resolution.norm } },
      ...{ cites: first(resolution.document), from: { date: "2026-01-01" }, detail: null, reason },
    });
    assert.deepEqual(both(older, "binds", resolution), [YES, open("adoption_undetermined")]);
  },
});
