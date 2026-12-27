// The feed of what was done to norms and to the facts beside them, and what a norm's short name is made of.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  holdPortion,
  namesOfNorms,
  normsChangedAfter,
  recordForce,
  recordKnownThrough,
  releaseNorm,
  roleKinds,
  withdrawFact,
  writeOverride,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  norm,
  PROJECT_A,
  portion,
  readOf,
  refusedWith,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  "what was done to norms and to the facts beside them is told in order, by ids, at positions that only increase":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const reason = "It says so.";
      const start = w.clock.now();
      const law = await norm(w, {}, doc);
      const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, doc);
      const held = { norm: law.id, path: "1", passage: whole(doc), requires: [] };
      const provision = await wrote(w, holdPortion, held);
      await portion(w, policy, "1");
      const [own] = (await readOf(w, policy.id)).portions;
      const cited = { cites: whole(doc), reason };
      const force = await wrote(w, recordForce, { ...cited, norm: law.id, path: "1", force: "requires", detail: null });
      const ends = { from: { norm: policy.id, path: null }, to: { norm: law.id, path: null } };
      const relation = value(
        await writeRelation(w.layers.policies, w.ctx.ann, {
          ...cited,
          ...ends,
          kind: roleKinds(w.norms).implements as never,
          effective: null,
          detail: null,
          proposal: null,
        }),
      );
      const override = value(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          ...cited,
          by: { norm: policy.id, path: "1" as never },
          target: { norm: law.id, path: "1" as never },
          until: { revision: true },
        }),
      );
      const checked = { norm: law.id, through: "2026-01-01", source: whole(doc), reason };
      const known = await wrote(w, recordKnownThrough, checked);
      await act(w, holdPortion, held);
      // The clock goes back, and no position does.
      w.clock.set(start - 1000);
      const { withdrawn } = await wrote(w, withdrawFact, { fact: relation.id, reason });
      const release = value(releaseNorm(w.layers.policies, w.ctx.ada, { norm: policy.id, reason }));
      const next = await wrote(w, declareNorm, declaration(whole(doc), { supersedes: law.id }));
      const fact = (id: string | undefined, is: string, norms: readonly string[], did = "recorded") => ({
        fact: id,
        is,
        norms,
        did,
      });
      const implementing = { on: ends.to, set: "referential", kind: roleKinds(w.norms).implements };
      const told = normsChangedAfter(w.norms, null, 500);
      assert.deepEqual(
        told.changes.map(({ position: _, at: __, ...what }) => what),
        [
          { norm: law.id, did: "declared" },
          { norm: policy.id, did: "declared" },
          fact(provision.id, "portion", [law.id]),
          fact(own?.id, "portion", [policy.id]),
          fact(force.id, "force", [law.id]),
          { ...fact(relation.id, "relation", [policy.id, law.id]), ...implementing },
          { ...fact(override.id, "override", [policy.id, law.id]), on: { norm: law.id, path: "1" } },
          fact(known.id, "known_through", [law.id]),
          { ...fact(relation.id, "relation", [policy.id, law.id], "withdrawn"), ...implementing },
          { norm: policy.id, did: "released" },
          { norm: next.id, did: "declared" },
          { norm: law.id, did: "superseded" },
        ].map((what) => ({ ...what, ...("norm" in what ? { kept: false } : {}), expunged: [] })),
        "an act refused is not told",
      );
      const at = told.changes.map((one) => one.at);
      assert.deepEqual([at[0], at[8], at[9], at[11]], [law.at, withdrawn.at, release.at, next.at]);
      const positions = told.changes.map((one) => Number(one.position));
      assert.equal(positions[0], start * 1000);
      assert.deepEqual(
        positions,
        [...new Set(positions)].sort((a, b) => a - b),
      );
      assert.equal(told.next, positions.at(-1));
      const page = normsChangedAfter(w.norms, told.changes[1]?.position ?? null, 2);
      assert.deepEqual([page.changes, page.next], [told.changes.slice(2, 4), told.changes[3]?.position]);
      assert.deepEqual(normsChangedAfter(w.norms, told.next, 5), { changes: [], next: told.next });
      assert.deepEqual(normsChangedAfter(w.norms, null, 0), { changes: [], next: null });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a norm's short name is answered for each id given, one hidden and one that is none told alike": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const law = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    const fenced = await norm(
      w,
      { kind: "policy", citation: "HSO 5/21", supersedes: law.id, restrictedTo: [PROJECT_A] },
      doc,
    );
    const ids = [law.id, fenced.id, "DOC-2026-0001", law.id];
    const name = (superseded: boolean) => ({ kind: "policy", citation: "HSO 4/21", superseded });
    const names = async (ctx = w.ctx.ann) => value(await act(w, namesOfNorms, { ids }, ctx)).map((one) => one.name);
    assert.deepEqual(await names(), [
      name(true),
      { kind: "policy", citation: "HSO 5/21", superseded: false },
      null,
      name(true),
    ]);
    assert.deepEqual(await names(w.ctx.bo), [name(false), null, null, name(false)]);
    refusedWith(await act(w, namesOfNorms, { ids: Array(501).fill(law.id) }), "arguments_malformed");
  },
});
