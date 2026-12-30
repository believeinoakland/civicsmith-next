// Starting policies: its package, its kinds and its claim registered with the core, its start's refusal, and the slot
// of the two origin checks, closed by a second filler and by the first call served.
import assert from "node:assert/strict";
import { binds } from "@civicsmith/substrate-norm-binding";
import { declareNorm, registerLayer, roleKinds } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  implementsKind,
  judgeDetail,
  POLICIES_PACKAGE,
  readPolicy,
  registerTextOriginCheck,
  startPolicies,
} from "../../contract.ts";
import {
  act,
  captured,
  entity,
  LAW,
  on,
  PROJECT_A,
  pkg,
  policy,
  policyDeclaration,
  refusedWith,
  value,
  whole,
  world,
} from "./support.ts";

export const Cases = casesObject({
  "policies declares the meaning scope, no table and no id kind, and depends on the core": async () => {
    assert.equal(POLICIES_PACKAGE.name, "@civicsmith/substrate-policies");
    assert.equal(POLICIES_PACKAGE.scope, "meaning");
    assert.deepEqual([POLICIES_PACKAGE.tables.length, POLICIES_PACKAGE.idKinds.length], [0, 0]);
    assert.ok(POLICIES_PACKAGE.dependsOn.includes(pkg("substrate-norms")));
  },

  // canon:nyrt0k — A policy holds for the whole of the body that issued it, its departments included
  // canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
  "a policy and a commitment bind their issuer, and of another body that is undetermined": async (s) => {
    const w = await world(s);
    const master = await entity(w, "office", "Harbour Master");
    const board = await entity(w, "body", "Port Ellery Selectboard");
    for (const kind of ["policy", "commitment"]) {
      const doc = captured(w);
      const period = { start: on("2020-01-01", whole(doc)), end: on("2040-12-31", whole(doc)) };
      const n = await policy(w, { kind, issuer: { entity: master }, period }, doc);
      const issued = value(binds(w.bindings, w.ctx.ann, { path: null, norm: n.id, body: master, date: "2026-01-01" }));
      assert.deepEqual([issued.answer, issued.restsOn], ["binds", [{ issued: true }]], kind);
      const other = value(binds(w.bindings, w.ctx.ann, { path: null, norm: n.id, body: board, date: "2026-01-01" }));
      assert.deepEqual([other.answer, other.restsOn], ["undetermined", [{ kindDefault: "undetermined" }]], kind);
    }
  },

  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a policy and a commitment may be restricted to confidential material's projects": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    for (const kind of ["policy", "commitment"]) {
      const n = value(
        await act(w, declareNorm, policyDeclaration(whole(hidden), { kind, restrictedTo: [PROJECT_A] })),
      ).written;
      assert.notEqual(n.notPublic, null, kind);
      refusedWith(await act(w, readPolicy, { policy: n.id }, w.ctx.bo), "norm_unknown", kind);
    }
  },

  "policies claims implements, and implementsKind answers the name the dimension gave it": async (s) => {
    const w = await world(s);
    assert.equal(implementsKind(w.policies), roleKinds(w.norms).implements);
    assert.equal(implementsKind(w.policies), "law_implements");
  },

  "a second start is refused, carrying the core's code": async (s) => {
    let again: ReturnType<typeof startPolicies> | undefined;
    await world(s, {
      before: (_policies, norms, start) => {
        again = startPolicies(start.ops, norms, start.jurisdiction, start.entities, () => true);
      },
    });
    assert.ok(again !== undefined);
    refusedWith(again, "registration_refused");
    assert.equal(!again.ok && again.kernelCode, "claimed");
  },

  "a start after the core has opened is refused kinds_closed": async (s) => {
    const w = await world(s);
    const late = startPolicies(w.start.ops, w.norms, w.start.jurisdiction, w.entities, () => true);
    refusedWith(late, "registration_refused");
    assert.equal(!late.ok && late.kernelCode, "kinds_closed");
    refusedWith(registerLayer(w.norms, { ...LAW, layer: pkg("substrate-late"), kinds: [] }), "kinds_closed");
  },

  "a check is registered once under each name": async (s) => {
    const w = await world(s);
    refusedWith(
      registerTextOriginCheck(w.policies, "team_sending", () => null),
      "slot_closed",
    );
    refusedWith(
      registerTextOriginCheck(w.policies, "member_account", () => null),
      "slot_closed",
    );
  },

  "the slot closes at the first call served": async (s) => {
    const w = await world(s, { checks: ["team_sending"] });
    await act(w, readPolicy, { policy: "STD-2026-9999" });
    refusedWith(
      registerTextOriginCheck(w.policies, "member_account", () => null),
      "slot_closed",
    );
  },

  ...Object.fromEntries(
    ([[], ["team_sending"], ["member_account"]] as const).map((checks) => [
      // canon:fdzy70 — An official's spoken commitment becomes a norm only once the body confirms it in writing or states it publicly
      `with the checks [${checks.join(", ")}] registered, every commitment is refused, and a policy is not`,
      async (s: DurableObjectState) => {
        const w = await world(s, { checks });
        const doc = captured(w);
        refusedWith(await act(w, declareNorm, policyDeclaration(whole(doc), { kind: "commitment" })), "detail_refused");
        const judged = judgeDetail(w.policies, w.ctx.ann, {
          kind: "commitment",
          citation: "HSO 4/21",
          held: "text",
          text: [whole(doc)],
          citedBy: null,
          issuer: { name: "Harbour Master" },
          detail: null,
        });
        refusedWith(judged, "text_origin_unreadable");
        const cited = await act(
          w,
          declareNorm,
          policyDeclaration([], { kind: "commitment", held: { state: "cited", citedBy: whole(captured(w)) } }),
        );
        refusedWith(cited, "detail_refused", "cited");
        assert.equal((await act(w, declareNorm, policyDeclaration(whole(captured(w))))).ok, true);
      },
    ]),
  ),
});
