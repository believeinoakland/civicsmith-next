// Starting law: what it declares, what it registers with the core, and how its start refuses.
import assert from "node:assert/strict";
import { bindOpsPackage, declareOp, provideOp } from "@civicsmith/kernel-ops";
import { bindsAt, recordAdoption, recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordForce, registerLayer, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { LAW_KINDS, LAW_PACKAGE, lawKinds, relateLaw, startLaw } from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  entity,
  norm,
  pkg,
  portion,
  refusedWith,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  "law declares its name in the meaning scope, no table and no id kind": () => {
    assert.equal(LAW_PACKAGE.name, "@civicsmith/substrate-law");
    assert.equal(LAW_PACKAGE.scope, "meaning");
    assert.deepEqual([LAW_PACKAGE.tables, LAW_PACKAGE.idKinds], [[], []]);
    assert.ok(LAW_PACKAGE.dependsOn.includes(pkg("substrate-norms")));
  },

  // canon:4fjp4h — Law
  "the kinds of law are statute, regulation and ordinance, in that order": () => {
    assert.deepEqual(LAW_KINDS, ["statute", "regulation", "ordinance"]);
  },

  // canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
  // canon:9s14ee — Definitions, cross-references and exceptions are referential relations, so a requirement is read with its exceptions
  "law claims the temporal set and refers to, defines and excepts, each a law_ kind; implements and incorporates are not law's":
    async (s) => {
      const w = await world(s);
      assert.deepEqual(lawKinds(w.law), {
        amends: "law_amends",
        repeals: "law_repeals",
        renumbers: "law_renumbers",
        recodifies: "law_recodifies",
        refers_to: "law_refers_to",
        defines: "law_defines",
        excepts: "law_excepts",
      });
      const all = roleKinds(w.norms);
      assert.equal(all.implements, "law_implements", "the test policies layer claims it");
      assert.equal(all.incorporates, "law_incorporates", "the test standards layer claims it");
    },

  // canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
  "a law nothing puts in force for a body is undetermined for it, never a benchmark": async (s) => {
    const w = await world(s);
    const body = await entity(w);
    for (const kind of LAW_KINDS) {
      const law = await norm(w, { kind, citation: `Some Code § ${kind.length}` });
      const binding = value(await act(w, bindsAt, { norm: law.id, body, date: "2026-01-01" }));
      assert.equal(binding.answer, "undetermined", kind);
      assert.deepEqual(binding.restsOn, [{ kindDefault: "undetermined" }]);
    }
  },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "a held law may impose a norm on a body": async (s) => {
    const w = await world(s);
    const body = await entity(w);
    const doc = captured(w);
    const law = await norm(w, {}, doc);
    const imposed = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    const held = await wrote(w, recordImposition, {
      norm: imposed.id,
      body,
      by: { norm: law.id, path: null },
      cites: whole(doc),
      reason: "The bylaw puts the order on the harbour master.",
    });
    assert.equal(held.by.norm, law.id);
  },

  // canon:efsctg — Force, of a provision
  "a law's provision holds requires, recommends or allows, with no detail; any other force or a detail is refused":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const law = await norm(w, {}, doc);
      await portion(w, law, "12");
      const force = (f: string, detail: unknown = null, path = "12") =>
        act(w, recordForce, { norm: law.id, path, force: f, cites: whole(doc), detail, reason: "Its words say so." });
      for (const f of ["mandatory", "discretionary"]) refusedWith(await force(f), "detail_refused", f);
      refusedWith(await force("requires", { holder: "x" }), "detail_refused");
      assert.equal(value(await force("recommends")).written.force, "recommends");
    },

  "a law's declaration and an adoption of a law take no detail": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    refusedWith(
      await act(w, declareNorm, declaration(whole(doc), { detail: { edition: "2020" } })),
      "detail_not_taken",
    );
    const law = await norm(w, {}, doc);
    const board = await entity(w);
    const act2 = await norm(w, { citation: "P.E.B.L. § 40", issuer: { entity: board } }, doc);
    refusedWith(
      await act(w, recordAdoption, {
        norm: law.id,
        body: null,
        act: { norm: act2.id },
        cites: whole(doc),
        from: { date: "2026-01-01" },
        detail: { mode: "by_reference" },
        reason: "The selectboard adopted it.",
      }),
      "detail_not_taken",
    );
  },

  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a law's kinds are not restrictable: a law on a hidden project's material is refused": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: ["PRJ-2026-0001" as never] });
    refusedWith(
      await act(w, declareNorm, declaration(whole(hidden), { restrictedTo: ["PRJ-2026-0001"] })),
      "restriction_refused",
    );
  },

  "law's hold on the core is not reachable from the handle it gives the packages above": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const a = await norm(w, {}, doc);
    const b = await norm(w, { citation: "P.E.B.L. § 13" });
    const write = {
      kind: lawKinds(w.law).excepts,
      from: { norm: a.id, path: null },
      to: { norm: b.id, path: null },
      cites: whole(doc),
      effective: null,
      detail: null,
      reason: "Its words say so.",
      proposal: null,
    };
    for (const held of Object.values(w.law)) {
      let wrote = false;
      try {
        wrote = (await writeRelation(held as never, w.ctx.ann, write)).ok;
      } catch {
        wrote = false;
      }
      assert.equal(wrote, false, "no value the handle carries writes as law");
    }
    const written = await act(w, relateLaw, {
      role: "excepts",
      from: { norm: a.id, path: null },
      to: { norm: b.id, path: null },
      cites: whole(doc),
      effective: null,
      reason: "Its words say so.",
    });
    assert.equal(value(written).written.kind, write.kind, "the same relation is written by law's own op");
  },

  "start refuses registration_refused, carrying the core's code, where another layer holds a kind of law": async (
    s,
  ) => {
    let refused: unknown = null;
    await world(s, {
      withoutLaw: true,
      before: (norms, _start, ops) => {
        value(
          registerLayer(norms, {
            layer: pkg("substrate-other"),
            kinds: [
              { kind: "statute", unbound: "undetermined", imposes: false, restrictable: false, textKeptInTeam: null },
            ],
            roles: [],
            own: [],
            detail: {},
          }),
        );
        refused = startLaw(
          value(bindOpsPackage(ops, LAW_PACKAGE)),
          norms,
          () => ({ view: {}, conflicts: [] }) as never,
        );
      },
    });
    assert.deepEqual(refused, { ok: false, code: "registration_refused", kernelCode: "claimed" });
  },

  "start refuses registration_refused with kinds_closed once the core has opened": async (s) => {
    const w = await world(s);
    assert.deepEqual(
      startLaw(w.caller, w.norms, () => ({ view: {}, conflicts: [] }) as never),
      {
        ok: false,
        code: "registration_refused",
        kernelCode: "kinds_closed",
      },
    );
  },

  "start refuses op_not_owned when given another package's ops hold": async (s) => {
    let refused: unknown = null;
    await world(s, {
      withoutLaw: true,
      before: (norms, _start, ops) => {
        const other = value(
          bindOpsPackage(ops, { name: pkg("slice-other"), scope: "meaning", tables: [], idKinds: [], dependsOn: [] }),
        );
        refused = startLaw(other, norms, () => ({ view: {}, conflicts: [] }) as never);
      },
    });
    assert.deepEqual(refused, { ok: false, code: "op_not_owned" });
  },

  "start refuses op_name_taken when another package already holds an op's name": async (s) => {
    let refused: unknown = null;
    await world(s, {
      withoutLaw: true,
      before: (norms, _start, ops) => {
        const name = pkg("slice-other");
        const other = value(bindOpsPackage(ops, { name, scope: "meaning", tables: [], idKinds: [], dependsOn: [] }));
        const taken = value(
          declareOp({
            owner: name,
            name: "laws",
            classes: ["interface"],
            applies: "one",
            target: null,
            dryRun: false,
            nature: "look",
            parse: (input: unknown) => ({ ok: true as const, value: input }),
          }),
        );
        value(provideOp(other, taken, async () => ({ ok: true as const, value: null }), null, null));
        refused = startLaw(
          value(bindOpsPackage(ops, LAW_PACKAGE)),
          norms,
          () => ({ view: {}, conflicts: [] }) as never,
        );
      },
    });
    assert.equal((refused as { code?: unknown }).code, "op_name_taken");
  },
});
