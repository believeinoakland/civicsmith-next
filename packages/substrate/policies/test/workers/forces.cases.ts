// A policy provision's force, mandatory or discretionary, as policies' validator judges it, and the discretion a
// provision grants as `discretionOf` reads it back from the core.
import assert from "node:assert/strict";
import type { PortionPath } from "@civicsmith/found-passages";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import { declareNorm, holdPortion, recordForce, withdrawFact } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import { discretionOf, judgeForce } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  norm,
  PROJECT_A,
  page,
  policy,
  policyDeclaration,
  portion,
  refusedWith,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const path = (p: string) => p as PortionPath;

/** Judges a policy provision's force as the core would, the provision's own passage the one given (by default a
 *  fresh document's whole). */
const judge = (
  w: World,
  force: string,
  detail: JsonValue,
  ctx: CallContext = w.ctx.ann,
  provision: CitedPassage = whole(captured(w)),
) => judgeForce(w.policies, ctx, { kind: "policy", force: force as never, provision, detail });

export const Cases = casesObject({
  // canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
  "a mandatory provision holds no detail and grants no discretion": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const p = await policy(w, {}, doc);
    await portion(w, p, "3");
    const force = await wrote(w, recordForce, {
      norm: p.id,
      path: "3",
      force: "mandatory",
      cites: whole(doc),
      detail: null,
      reason: "It says shall.",
    });
    assert.deepEqual([force.force, force.detail], ["mandatory", null]);
    assert.equal(value(await discretionOf(w.policies, w.ctx.ann, p.id, path("3"))).discretion, null);
    refusedWith(judge(w, "mandatory", { holder: "x" }), "detail_malformed");
  },

  // canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  "a discretionary provision names its holder and its criteria, or none stated, and discretionOf reads them": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const master = await entity(w, "office", "Harbour Master");
    const p = await policy(w, {}, doc);
    await portion(w, p, "3");
    await portion(w, p, "4");
    const args = { norm: p.id, path: "3", force: "discretionary", cites: whole(doc), reason: "It says may." };
    const criteria = { holder: master, criteria: [page(doc, 2)] };
    const force = await wrote(w, recordForce, { ...args, detail: criteria });
    assert.deepEqual(force.detail, criteria);
    assert.deepEqual(value(await discretionOf(w.policies, w.ctx.ann, p.id, path("3"))).discretion, criteria);
    const none = { holder: master, criteria: { stated: false } };
    await wrote(w, recordForce, { ...args, path: "4", detail: none });
    assert.deepEqual(value(await discretionOf(w.policies, w.ctx.ann, p.id, path("4"))).discretion, none);
    await wrote(w, withdrawFact, { fact: force.id, reason: "Read the wrong clause." });
    assert.equal(value(await discretionOf(w.policies, w.ctx.ann, p.id, path("3"))).discretion, null, "withdrawn");
  },

  "a provision's force is refused on each of policies' grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const master = await entity(w, "office", "Harbour Master");
    for (const force of ["requires", "recommends", "allows"])
      refusedWith(judge(w, force, null), "force_not_a_policy_force", force);
    const contract = await entity(w, "contract", "Port Ellery Contract No. 2024-117");
    const parcel = await entity(w, "parcel", "Lot 12, Harbour Road");
    for (const detail of [
      { criteria: { stated: false } },
      { holder: null, criteria: { stated: false } },
      { holder: "ENT-2026-9999", criteria: { stated: false } },
      { holder: contract, criteria: { stated: false } },
      { holder: parcel, criteria: { stated: false } },
    ])
      refusedWith(judge(w, "discretionary", detail), "holder_missing", JSON.stringify(detail));
    for (const detail of [
      null,
      { holder: master },
      { holder: master, criteria: [] },
      { holder: master, criteria: "none" },
      { holder: master, criteria: [{ document: doc }] },
      { holder: master, criteria: { stated: false }, extra: 1 },
    ])
      refusedWith(judge(w, "discretionary", detail as JsonValue), "detail_malformed", JSON.stringify(detail));
    refusedWith(
      judge(w, "discretionary", { holder: master, criteria: [whole(hidden)] }, w.ctx.bo, whole(hidden)),
      "detail_malformed",
      "criteria the caller may not see",
    );
    const p = await policy(w, {}, doc);
    await portion(w, p, "3");
    const refused = await act(w, recordForce, {
      norm: p.id,
      path: "3",
      force: "requires",
      cites: whole(doc),
      detail: null,
      reason: "It says shall.",
    });
    refusedWith(refused, "detail_refused");
    refusedWith(
      await act(w, recordForce, {
        norm: p.id,
        path: "3",
        force: "discretionary",
        cites: whole(doc),
        detail: { holder: contract, criteria: { stated: false } },
        reason: "It says may.",
      }),
      "detail_refused",
      "a contract holds no discretion",
    );
    refusedWith(
      judgeForce(w.policies, w.ctx.ann, { kind: "ordinance", force: "requires", provision: whole(doc), detail: null }),
      "not_a_policy",
    );
  },

  // canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
  "an office, a body or an institution may hold a discretion": async (s) => {
    const w = await world(s);
    for (const kind of ["office", "body", "institution"]) {
      const holder = await entity(w, kind, `The ${kind}`);
      const judged = value(judge(w, "discretionary", { holder, criteria: { stated: false } }));
      assert.deepEqual(judged, { holder, criteria: { stated: false } }, kind);
    }
  },

  // canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
  "a discretion's criteria lie within the provision's own words": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const master = await entity(w, "office", "Harbour Master");
    const criteria = (...one: CitedPassage[]) => ({ holder: master, criteria: one });
    assert.deepEqual(
      value(judge(w, "discretionary", criteria(page(doc, 1)), w.ctx.ann, page(doc, 1))),
      criteria(page(doc, 1)),
    );
    refusedWith(
      judge(w, "discretionary", criteria(page(doc, 1), page(doc, 2)), w.ctx.ann, page(doc, 1)),
      "detail_malformed",
      "another page of the policy",
    );
    refusedWith(
      judge(w, "discretionary", criteria(whole(captured(w))), w.ctx.ann, page(doc, 1)),
      "detail_malformed",
      "another document",
    );
    const p = await wrote(w, declareNorm, policyDeclaration([page(doc, 1), page(doc, 2)]));
    await wrote(w, holdPortion, { norm: p.id, path: "3", passage: page(doc, 1), requires: [] });
    const args = { norm: p.id, path: "3", force: "discretionary", cites: page(doc, 1), reason: "It says may." };
    refusedWith(await act(w, recordForce, { ...args, detail: criteria(page(doc, 2)) }), "detail_refused");
    await wrote(w, recordForce, { ...args, detail: criteria(page(doc, 1)) });
    assert.deepEqual(
      value(await discretionOf(w.policies, w.ctx.bo, p.id, path("3"))).discretion,
      criteria(page(doc, 1)),
    );
  },

  "discretionOf answers null for another kind's provision, and refuses an unknown norm or portion": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const law = await norm(w, {}, doc);
    await portion(w, law, "1");
    await wrote(w, recordForce, {
      norm: law.id,
      path: "1",
      force: "requires",
      cites: whole(doc),
      detail: null,
      reason: "Shall.",
    });
    assert.equal(value(await discretionOf(w.policies, w.ctx.ann, law.id, path("1"))).discretion, null);
    refusedWith(await discretionOf(w.policies, w.ctx.ann, law.id, path("2")), "portion_unknown");
    refusedWith(await discretionOf(w.policies, w.ctx.ann, "STD-2026-9999" as never, path("1")), "norm_unknown");
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const restricted = await policy(w, { restrictedTo: [PROJECT_A] }, hidden);
    await portion(w, restricted, "1");
    refusedWith(await discretionOf(w.policies, w.ctx.bo, restricted.id, path("1")), "norm_unknown");
    assert.equal(value(await discretionOf(w.policies, w.ctx.ann, restricted.id, path("1"))).discretion, null);
  },

  "a provision's discretion is answered whatever the call's class, to a member away as when signed in": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const p = await policy(w, {}, doc);
    await portion(w, p, "1");
    assert.equal(value(await discretionOf(w.policies, w.ctx.sessionless, p.id, path("1"))).discretion, null);
    const detail = { holder: await entity(w, "office", "Harbour Master"), criteria: { stated: false } };
    const args = { norm: p.id, path: "1", force: "discretionary", cites: whole(doc), detail, reason: "It says may." };
    await wrote(w, recordForce, args);
    for (const ctx of [w.ctx.ann, w.ctx.away, w.ctx.scheduler])
      assert.deepEqual(value(await discretionOf(w.policies, ctx, p.id, path("1"))).discretion, detail);
  },
});
