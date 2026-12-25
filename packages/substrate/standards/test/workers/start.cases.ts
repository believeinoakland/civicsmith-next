// Starting standards: its kind, its role and its validators registered with the core, its ops provided, and each
// refusal of its start.
import assert from "node:assert/strict";
import { provideOp } from "@civicsmith/kernel-ops";
import { normsOfKinds, registerLayer, roleKinds } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { incorporatesKind, readStandard, STANDARDS_PACKAGE, startStandards } from "../../contract.ts";
import { pkg, value, world } from "./support.ts";

export const Cases = casesObject({
  "standards declares the meaning scope, no table and no id kind, and depends on the core": async () => {
    assert.equal(STANDARDS_PACKAGE.scope, "meaning");
    assert.deepEqual([STANDARDS_PACKAGE.tables.length, STANDARDS_PACKAGE.idKinds.length], [0, 0]);
    assert.ok(STANDARDS_PACKAGE.dependsOn.includes(pkg("substrate-norms")));
  },

  "started before the core opens, standards' kind is declarable and incorporates is named by the core": async (s) => {
    const w = await world(s);
    assert.equal(incorporatesKind(w.standards), roleKinds(w.norms).incorporates);
    assert.equal(String(incorporatesKind(w.standards)), "law_incorporates");
    assert.deepEqual(
      value(normsOfKinds(w.norms, w.ctx.ann, { kinds: ["standard"], after: null, limit: 10 })).items,
      [],
    );
  },

  "a start after the core has opened is refused with the core's code": async (s) => {
    const w = await world(s, { unstarted: true });
    const refused = startStandards(w.normsOps, w.norms, w.bindings);
    assert.deepEqual(refused, { ok: false, code: "registration_refused", kernelCode: "kinds_closed" });
  },

  "a start whose kind another layer holds is refused with the core's code": async (s) => {
    let refused: unknown;
    await world(s, {
      unstarted: true,
      before: ({ norms, bindings, ops }) => {
        value(
          registerLayer(norms, {
            layer: pkg("substrate-impostor"),
            kinds: [
              { kind: "standard", unbound: "benchmark", imposes: false, restrictable: false, textKeptInTeam: null },
            ],
            roles: [],
            own: [],
            detail: {},
          }),
        );
        refused = startStandards(ops, norms, bindings);
      },
    });
    assert.deepEqual(refused, { ok: false, code: "registration_refused", kernelCode: "claimed" });
  },

  "a start given another package's ops hold is refused with ops' code": async (s) => {
    let refused: unknown;
    await world(s, {
      unstarted: true,
      before: ({ norms, bindings, normsOps }) => {
        refused = startStandards(normsOps, norms, bindings);
      },
    });
    assert.deepEqual(refused, { ok: false, code: "op_not_owned" });
  },

  "a start whose op is already provided is refused with ops' code": async (s) => {
    let refused: unknown;
    await world(s, {
      unstarted: true,
      before: ({ norms, bindings, ops }) => {
        value(
          provideOp(ops, readStandard, async () => ({ ok: false as const, code: "norm_unknown" as const }), null, null),
        );
        refused = startStandards(ops, norms, bindings);
      },
    });
    assert.deepEqual(refused, { ok: false, code: "op_name_taken" });
  },

  "a handle standards did not make is refused as a defect": async () => {
    assert.throws(() => incorporatesKind({} as never), TypeError);
  },
});
