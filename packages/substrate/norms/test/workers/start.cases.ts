// Starting the core: what it registers with the kernel and with time, the layers' registration and its refusals, the
// one dimension `openNorms` registers, and the commitments slot closing at the first call served.
import assert from "node:assert/strict";
import { dimensions, registerDimension } from "@civicsmith/kernel-dimension";
import { composeId, parseId } from "@civicsmith/kernel-grammar";
import { registerInForceResolver } from "@civicsmith/substrate-calendar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  FACT_ID,
  NORM_BUNDLE,
  NORM_ID,
  NORMS_PACKAGE,
  NORMS_WORK_KIND,
  type Norms,
  openNorms,
  PASSAGES_MAX,
  RELATION_ROLES,
  readNorm,
  registerCommitmentsReader,
  registerLayer,
  roleKinds,
  startNorms,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  JUDGMENTS,
  LAW,
  norm,
  POLICIES,
  PROJECT_A,
  pkg,
  refusedWith,
  STANDARDS,
  value,
  whole,
  world,
} from "./support.ts";

export const Cases = casesObject({
  // canon:a7ncz0 — The id grammar
  "a norm's id in the old record's form, a sequence and a slug, is read, and is never made": async () => {
    for (const id of ["STD-2026-0001-policy", "STD-2025-0412-code-of-ordinances", "STD-2026-k3v9x2m4q7w1z8t5"])
      assert.equal(value(parseId(NORM_ID, id)), id);
    for (const id of ["STD-2026-0001", "STD-2026-k3v9x2m4q7w1z8t5-policy"])
      refusedWith(parseId(NORM_ID, id), "id_malformed", id);
    refusedWith(composeId(NORM_ID, 2026, "0001", null), "core_malformed");
  },

  "the core declares its two id kinds, its bundle type, its work kind, the roles and its limit": async () => {
    assert.deepEqual([NORM_ID.prefix, NORM_ID.form, FACT_ID.prefix, FACT_ID.form], ["STD", "opaque", "NRF", "opaque"]);
    assert.equal(NORMS_PACKAGE.scope, "meaning");
    assert.deepEqual(NORMS_PACKAGE.idKinds, [NORM_ID, FACT_ID]);
    assert.equal(NORM_BUNDLE.name, "norm");
    assert.equal(NORM_BUNDLE.kind, NORM_ID);
    assert.equal(NORMS_WORK_KIND.name, "norms_proposal");
    assert.equal(NORMS_WORK_KIND.vouches, false);
    assert.deepEqual(RELATION_ROLES, [
      "amends",
      "repeals",
      "renumbers",
      "recodifies",
      "refers_to",
      "defines",
      "excepts",
      "implements",
      "incorporates",
    ]);
    assert.equal(PASSAGES_MAX, 50);
  },

  // canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
  "a second start over the same holds is refused, naming the record as the kernel that refused": async (s) => {
    const w = await world(s);
    const again = startNorms(w.start);
    refusedWith(again, "registration_refused");
    assert.equal(!again.ok && again.kernel, "kernel/record");
    assert.equal(!again.ok && typeof again.kernelCode, "string");
  },

  "startNorms fills time's in-force slot, so a second filler is refused": async (s) => {
    const w = await world(s);
    refusedWith(
      registerInForceResolver(w.time, () => ({ ok: true, value: null })),
      "slot_closed",
    );
  },

  // canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
  "openNorms registers the norm type, each claimed role as law_<role> and each layer's own kinds, graded": async (
    s,
  ) => {
    const w = await world(s);
    const entry = dimensions(w.reader).find((one) => one.owner === NORMS_PACKAGE.name);
    assert.ok(entry);
    assert.deepEqual(entry.recordTypes, ["norm"]);
    assert.deepEqual(
      entry.relationshipKinds.map((kind) => [kind.name, kind.graded, kind.hubBound, kind.class]),
      [
        ...RELATION_ROLES.map((role) => [`law_${role}`, true, 1000, "evidenced"]),
        ["court_interprets", true, 2, "evidenced"],
      ],
    );
    const roles = roleKinds(w.norms);
    assert.equal(roles.amends, "law_amends");
    assert.equal(roles.incorporates, "law_incorporates");
  },

  "a role no layer claimed is not registered": async (s) => {
    const w = await world(s, { unopened: true });
    value(registerLayer(w.norms, { ...LAW, roles: [{ role: "amends", from: null, to: null }] }));
    assert.deepEqual(value(openNorms(w.norms)), ["law_amends"]);
    assert.deepEqual(roleKinds(w.norms), { amends: "law_amends" });
  },

  "registration closes once the core opens: a layer, and a second opening, are refused": async (s) => {
    const w = await world(s);
    refusedWith(registerLayer(w.norms, { ...LAW, layer: pkg("substrate-other"), kinds: [] }), "kinds_closed");
    refusedWith(openNorms(w.norms), "kinds_closed");
  },

  "a layer, a kind, a role or an own kind already held is refused, naming who holds it": async (s) => {
    const w = await world(s, { unopened: true });
    value(registerLayer(w.norms, LAW));
    const twice = registerLayer(w.norms, LAW);
    refusedWith(twice, "claimed");
    const kind = registerLayer(w.norms, { ...POLICIES, kinds: [...POLICIES.kinds, ...LAW.kinds.slice(0, 1)] });
    refusedWith(kind, "claimed");
    assert.equal(!kind.ok && kind.heldBy, LAW.layer);
    assert.equal(!kind.ok && kind.name, "statute");
    refusedWith(registerLayer(w.norms, { ...STANDARDS, roles: [{ role: "amends", from: null, to: null }] }), "claimed");
    value(registerLayer(w.norms, JUDGMENTS));
    refusedWith(registerLayer(w.norms, { ...STANDARDS, own: JUDGMENTS.own }), "claimed");
    refusedWith(
      registerLayer(w.norms, {
        ...STANDARDS,
        own: [{ name: "law_amends", set: "mine", from: null, to: null, hubBound: 10 }],
      }),
      "claimed",
    );
  },

  "a malformed registration is refused, naming what is malformed": async (s) => {
    const w = await world(s, { unopened: true });
    const own = { name: "court_links_x", set: "court_links", from: null, to: null, hubBound: 5 };
    const cases: [Record<string, unknown>, string][] = [
      [{ kinds: [{ ...LAW.kinds[0], kind: "contract" }] }, "contract"],
      [{ roles: [{ role: "governs", from: null, to: null }] }, "governs"],
      [{ own: [{ ...own, name: "Court Links" }] }, "Court Links"],
      [{ own: [{ ...own, set: "temporal" }] }, "temporal"],
      [{ own: [{ ...own, set: "referential" }] }, "referential"],
      [{ own: [{ ...own, hubBound: 0 }] }, "court_links_x"],
      [{ kinds: [JUDGMENTS.kinds[0], JUDGMENTS.kinds[0]] }, "agency"],
      [
        {
          roles: [
            { role: "excepts", from: null, to: null },
            { role: "excepts", from: null, to: null },
          ],
        },
        "excepts",
      ],
      [{ own: [own, own] }, "court_links_x"],
    ];
    for (const [over, name] of cases) {
      const refused = registerLayer(w.norms, { ...JUDGMENTS, ...over } as never);
      refusedWith(refused, "registration_malformed", name);
      assert.equal(!refused.ok && refused.name, name);
    }
  },

  "the core holds a copy of a registration: what the layer changes after registering changes nothing": async (s) => {
    const w = await world(s, { unopened: true });
    const kinds = [{ ...POLICIES.kinds[0], restrictable: false } as (typeof POLICIES.kinds)[number]];
    const roles = [{ role: "implements" as const, from: ["policy" as never], to: null }];
    const layer = { ...POLICIES, kinds, roles };
    value(registerLayer(w.norms, layer));
    (kinds[0] as { restrictable: boolean }).restrictable = true;
    kinds.push({ ...POLICIES.kinds[0], kind: "commitment" } as never);
    (roles[0]?.from as string[]).push("statute");
    value(registerLayer(w.norms, LAW));
    value(openNorms(w.norms));
    const doc = captured(w, { restrictedTo: [PROJECT_A] });
    refusedWith(
      await act(w, declareNorm, declaration(whole(doc), { kind: "policy", restrictedTo: [PROJECT_A] })),
      "restriction_refused",
    );
    refusedWith(await act(w, declareNorm, declaration(whole(doc), { kind: "commitment" })), "kind_unregistered");
  },

  "openNorms answers registration_refused with the registry's code when the dimension cannot be registered": async (
    s,
  ) => {
    let held: Norms | null = null;
    const w = await world(s, {
      unopened: true,
      before: (norms, start) => {
        held = norms;
        value(
          registerDimension(start.dimension, {
            recordTypes: [],
            relationshipKinds: [{ name: "norm_test_kind", graded: true, hubBound: 10 }],
            neighbours: () => ({ ok: true, value: { items: [], next: null, hub: null } }),
          }),
        );
      },
    });
    assert.ok(held);
    value(registerLayer(w.norms, LAW));
    const opened = openNorms(w.norms);
    refusedWith(opened, "registration_refused");
    assert.equal(!opened.ok && opened.kernelCode, "dimension_registered");
  },

  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "the commitments slot takes one reader, and closes at the first call served": async (s) => {
    const first = await world(s);
    value(registerCommitmentsReader(first.norms, () => ({ ok: true, value: [] })));
    refusedWith(
      registerCommitmentsReader(first.norms, () => ({ ok: true, value: [] })),
      "slot_closed",
    );
  },

  "a call served closes the commitments slot": async (s) => {
    const w = await world(s);
    const n = await norm(w);
    value(await act(w, readNorm, { norm: n.id }));
    refusedWith(
      registerCommitmentsReader(w.norms, () => ({ ok: true, value: [] })),
      "slot_closed",
    );
  },
});
