// Policies' reads: a policy with its detail and owner, the policies of a family page by page, and the targets held on
// policies and commitments for a body; each answers only what the call may see, and counts nothing else.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { policiesInFamily, policyDetail, readPolicy, releasePolicy, SCAN_MAX, targetsOf } from "../../contract.ts";
import {
  act,
  captured,
  entity,
  fields,
  norm,
  PROJECT_A,
  page,
  policy,
  refusedWith,
  value,
  world,
  wrote,
} from "./support.ts";

/** A target over the document's pages, the threshold's figure as given. */
const target = (doc: string, value_ = "48") => ({
  metric: { words: "response time", cites: page(doc, 0) },
  threshold: {
    comparator: "at_most",
    figure: { value: value_, sign: "+", precision: "exact", unit: "hours" },
    cites: page(doc, 1),
  },
  period: { words: "each calendar year", cites: page(doc, 2) },
  definition: { stated: false },
});

const family = (over: Record<string, unknown> = {}) => ({
  series: "hso",
  issuer: null,
  number: null,
  after: null,
  limit: 50,
  ...over,
});

export const Cases = casesObject({
  // canon:2kvt3h — A policy is always shown with its owner
  "readPolicy answers a policy or commitment with its detail and owner, and refuses another kind": async (s) => {
    const w = await world(s);
    const p = await policy(w);
    const read = value(await act(w, readPolicy, { policy: p.id }));
    assert.deepEqual([read.norm.id, read.detail, read.owner], [p.id, p.detail, { name: "Harbour Master" }]);
    assert.deepEqual(value(await act(w, readPolicy, { policy: p.id }, w.ctx.assistant)).norm.id, p.id);
    const law = await norm(w);
    refusedWith(await act(w, readPolicy, { policy: law.id }), "not_a_policy");
    refusedWith(await act(w, readPolicy, { policy: "STD-2026-9999" }), "norm_unknown");
    refusedWith(await act(w, readPolicy, { policy: 1 }), "arguments_malformed");
  },

  // canon:rdrym3 — A policy is held in its family, its series with issuer and number, provision by provision
  "policiesInFamily pages the policies of a series, narrowed by issuer and number, every version its own": async (
    s,
  ) => {
    const w = await world(s);
    const a = await policy(w, { citation: "HSO 4/21" });
    const b = await policy(w, { citation: "HSO 4/21" });
    const c = await policy(w, { citation: "HSO 5/21" });
    await policy(w, { citation: "Board Rule A12", issuer: { name: "Marlow Schools Board" } });
    await policy(w, { citation: "Harbour memo of 3 May" });
    const ids = (answer: { readonly items: readonly { readonly norm: { readonly id: string } }[] }) =>
      answer.items.map((one) => one.norm.id);
    assert.deepEqual(ids(value(await act(w, policiesInFamily, family()))), [a.id, b.id, c.id]);
    assert.deepEqual(ids(value(await act(w, policiesInFamily, family({ series: "HSO", issuer: "Harbour-Master" })))), [
      a.id,
      b.id,
      c.id,
    ]);
    assert.deepEqual(ids(value(await act(w, policiesInFamily, family({ number: "HSO-4/21" })))), [a.id, b.id]);
    assert.deepEqual(ids(value(await act(w, policiesInFamily, family({ issuer: "marlow-schools" })))), []);
    const first = value(await act(w, policiesInFamily, family({ limit: 2 })));
    assert.deepEqual([ids(first), first.next], [[a.id, b.id], b.id]);
    const second = value(await act(w, policiesInFamily, family({ limit: 2, after: first.next })));
    assert.deepEqual([ids(second), second.next], [[c.id], null]);
    assert.deepEqual(value(await act(w, policiesInFamily, family())).items[0]?.owner, { name: "Harbour Master" });
  },

  "a restricted policy is neither listed nor counted for a viewer who may not see it": async (s) => {
    const w = await world(s);
    const hidden = await policy(w, { restrictedTo: [PROJECT_A] }, captured(w, { restrictedTo: [PROJECT_A] }));
    const open = await policy(w);
    const ids = (ctx = w.ctx.ann) => act(w, policiesInFamily, family({ limit: 1 }), ctx).then((one) => value(one));
    const seen = await ids();
    assert.deepEqual([seen.items.map((one) => one.norm.id), seen.next], [[hidden.id], hidden.id]);
    const unseen = await ids(w.ctx.bo);
    assert.deepEqual([unseen.items.map((one) => one.norm.id), unseen.next], [[open.id], null]);
  },

  "policiesInFamily refuses malformed arguments and positions": async (s) => {
    const w = await world(s);
    for (const bad of [{ series: " " }, { limit: 0 }, { limit: 201 }, { issuer: "" }, { number: 4 }, { extra: 1 }])
      refusedWith(await act(w, policiesInFamily, family(bad)), "arguments_malformed", JSON.stringify(bad));
    refusedWith(await act(w, policiesInFamily, family({ after: "not a position" })), "position_malformed");
    assert.equal(value(await act(w, policiesInFamily, family({ limit: 200 }))).next, null);
  },

  // canon:xxjdjy — Whether a target was met is a calculation, and the norm holds the target and never computes it
  // canon:vnbvjn — A body's own measurable target is a policy, a commitment, carrying its metric, threshold and period
  "targetsOf answers the targets a body issued or owns, for every body or one, never whether they were met": async (
    s,
  ) => {
    const w = await world(s);
    const port = await entity(w, "body", "Port Ellery Selectboard");
    const master = await entity(w, "office", "Harbour Master");
    const doc = captured(w);
    const issued = await policy(
      w,
      { kind: "commitment", issuer: { entity: port }, detail: fields({ target: target(doc) }) },
      doc,
    );
    const owned = await policy(w, { detail: fields({ owner: { entity: master }, target: target(doc, "24") }) }, doc);
    await policy(w, { issuer: { entity: port } }, doc);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const secret = await policy(
      w,
      { issuer: { entity: port }, restrictedTo: [PROJECT_A], detail: fields({ target: target(hidden, "12") }) },
      hidden,
    );
    const of = (body: typeof port | null, ctx = w.ctx.ann) =>
      value(targetsOf(w.policies, ctx, body, null, 200)).items.map((one) => [
        one.norm,
        "value" in one.figure ? one.figure.value : null,
      ]);
    assert.deepEqual(of(null), [
      [issued.id, "48"],
      [owned.id, "24"],
      [secret.id, "12"],
    ]);
    assert.deepEqual(of(port), [
      [issued.id, "48"],
      [secret.id, "12"],
    ]);
    assert.deepEqual(of(port, w.ctx.bo), [[issued.id, "48"]]);
    assert.deepEqual(of(master), [[owned.id, "24"]]);
    const held = value(targetsOf(w.policies, w.ctx.ann, port, null, 200)).items[0];
    assert.deepEqual(held?.target, target(doc));
    assert.equal(Object.keys(held ?? {}).includes("met"), false);
    refusedWith(targetsOf(w.policies, w.ctx.ann, "ENT-2026-9999" as never, null, 200), "entity_unknown");
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:hkb7fs — The one exception to a norm's team-wide sight is a policy captured from confidential material
  "a released policy's target and force source are answered to a viewer who may not see its project's document as none, in every read":
    async (s) => {
      const w = await world(s);
      const port = await entity(w, "body", "Port Ellery Selectboard");
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const forceSource = { source: "court_order", cites: page(hidden, 1) };
      const detail = fields({ forceSource, target: target(hidden, "12") });
      const p = await policy(w, { issuer: { entity: port }, restrictedTo: [PROJECT_A], detail }, hidden);
      await wrote(w, releasePolicy, { policy: p.id, reason: "The order was published." }, w.ctx.ada);
      const held = p.detail as Record<string, unknown>;
      assert.deepEqual([held.forceSource, held.target], [forceSource, target(hidden, "12")]);
      const withheld = { ...held, forceSource: null, target: null };
      assert.deepEqual(value(await act(w, readPolicy, { policy: p.id }, w.ctx.bo)).detail, withheld, "readPolicy");
      assert.deepEqual(value(policyDetail(w.policies, w.ctx.bo, p.id as never)), withheld, "policyDetail");
      const listed = value(await act(w, policiesInFamily, family(), w.ctx.bo)).items;
      assert.deepEqual(
        listed.map((one) => [one.norm.id, one.detail.forceSource, one.detail.target]),
        [[p.id, null, null]],
        "policiesInFamily",
      );
      assert.deepEqual(value(targetsOf(w.policies, w.ctx.bo, port, null, 200)).items, [], "targetsOf leaves it out");
      assert.deepEqual(
        value(await act(w, readPolicy, { policy: p.id })).detail,
        held,
        "Ann sees the project's document",
      );
      assert.deepEqual(value(policyDetail(w.policies, w.ctx.ann, p.id as never)), held);
      assert.deepEqual(
        value(targetsOf(w.policies, w.ctx.ann, port, null, 200)).items.map((one) => [one.norm, one.target]),
        [[p.id, target(hidden, "12")]],
      );
    },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "targetsOf answers page by page, never past its limit, and refuses a limit or a position out of bounds": async (
    s,
  ) => {
    const w = await world(s);
    const doc = captured(w);
    const made = [];
    for (const n of ["48", "24", "12"]) made.push(await policy(w, { detail: fields({ target: target(doc, n) }) }, doc));
    await policy(w, {}, doc);
    const ids = made.map((one) => one.id);
    const first = value(targetsOf(w.policies, w.ctx.ann, null, null, 2));
    assert.deepEqual([first.items.map((one) => one.norm), first.next], [ids.slice(0, 2), ids[1]]);
    const second = value(targetsOf(w.policies, w.ctx.ann, null, first.next, 2));
    assert.deepEqual([second.items.map((one) => one.norm), second.next], [ids.slice(2), null]);
    for (const limit of [0, 201, 1.5])
      refusedWith(targetsOf(w.policies, w.ctx.ann, null, null, limit), "arguments_malformed", String(limit));
    refusedWith(targetsOf(w.policies, w.ctx.ann, null, "not a position", 2), "position_malformed");
  },

  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "one call reads at most SCAN_MAX policies, and names where to go on": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    for (let n = 0; n < SCAN_MAX; n += 1) await policy(w, { citation: "Harbour memo of 3 May" }, doc);
    const last = await policy(w, { detail: fields({ target: target(doc) }) }, doc);
    const scanned = value(await act(w, policiesInFamily, family()));
    assert.equal(scanned.items.length, 0);
    assert.notEqual(scanned.next, null);
    const after = value(await act(w, policiesInFamily, family({ after: scanned.next })));
    assert.deepEqual([after.items.map((one) => one.norm.id), after.next], [[last.id], null]);
    const targets = value(targetsOf(w.policies, w.ctx.ann, null, null, 200));
    assert.deepEqual([targets.items.length, targets.next], [0, scanned.next]);
    const rest = value(targetsOf(w.policies, w.ctx.ann, null, targets.next, 200));
    assert.deepEqual([rest.items.map((one) => one.norm), rest.next], [[last.id], null]);
  },
});
