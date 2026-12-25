// What the layers write through their holds: relations of the roles they claimed and the sets they added, overrides
// and releases; the reads of relations, each set apart and each relation answered only to a caller who may see both
// its ends; and the one neighbours read.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  type LayerHold,
  NORMS_PACKAGE,
  type Norm,
  recordForce,
  recordKnownThrough,
  relationsAt,
  relationsOf,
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
  event,
  norm,
  PROJECT_A,
  portion,
  readOf,
  refusedTelling,
  refusedWith,
  toldPart,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A relation of the role given, from one norm to another, citing the "from" norm's first text passage. */
async function relate(
  w: World,
  hold: LayerHold,
  role: string,
  from: Norm,
  to: Norm,
  over: Record<string, unknown> = {},
  ctx = w.ctx.ann,
) {
  const text = from.held.state === "text" ? from.held.text : [];
  const kinds = roleKinds(w.norms) as Record<string, string>;
  return writeRelation(hold, ctx, {
    kind: (kinds[role] ?? role) as never,
    from: { norm: from.id, path: null },
    to: { norm: to.id, path: null },
    cites: text[0] as never,
    effective: role === "amends" || role === "repeals" ? { date: "2025-01-01" } : null,
    detail: null,
    reason: "The text says so.",
    proposal: null,
    ...over,
  } as never);
}

export const Cases = casesObject({
  // canon:hn20wy — A temporal relation cites the amending passage with its effective date or enactment event; a referential one cites the referring passage
  // canon:bfd6v7 — Relations, forces, adoptions, impositions and treatments are each recorded by a member's act
  "a layer writes a relation of a role it claimed, cited, graded B on the connection scale": async (s) => {
    const w = await world(s);
    const a = await norm(w);
    const b = await norm(w, { citation: "P.E.B.L. § 13" });
    const held = value(await relate(w, w.layers.law, "amends", a, b));
    assert.match(held.id, /^NRF-/);
    assert.equal(held.kind, "law_amends");
    assert.equal(held.set, "temporal");
    assert.deepEqual(held.effective, { date: "2025-01-01" });
    assert.deepEqual(held.grade, { scale: "connection", letter: "B" });
    assert.equal(held.by, "ann");
    assert.equal(held.withdrawn, null);
  },

  "a relation is refused on each of its grounds": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const other = captured(w);
    const a = await norm(w, {}, doc);
    const b = await norm(w, { citation: "P.E.B.L. § 13" });
    await portion(w, a, "1");
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" });
    const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
    const law = w.layers.law;
    refusedWith(await relate(w, law, "amends", a, b, {}, w.ctx.sessionless), "not_a_member");
    refusedWith(await relate(w, w.layers.policies, "amends", a, b), "relation_kind_unregistered");
    refusedWith(await relate(w, law, "court_interprets", a, b), "relation_kind_unregistered");
    refusedWith(await relate(w, law, "amends", a, b, { to: { norm: "STD-2026-9999", path: null } }), "norm_unknown");
    refusedWith(await relate(w, law, "amends", a, b, { from: { norm: a.id, path: "9" } }), "portion_unknown");
    const ends = await relate(w, w.layers.policies, "implements", a, b);
    refusedTelling(ends, "relation_ends_refused", [toldPart("field", "from")]);
    assert.equal(!ends.ok && ends.end, "from");
    const toEnd = await relate(w, w.layers.policies, "implements", policy, code);
    refusedTelling(toEnd, "relation_ends_refused", [toldPart("field", "to")]);
    assert.equal(!toEnd.ok && toEnd.end, "to");
    refusedWith(await relate(w, law, "refers_to", a, a), "relation_self");
    refusedWith(await relate(w, law, "refers_to", a, b, { cites: whole(other) }), "relation_uncited");
    refusedWith(await relate(w, law, "refers_to", cited, b, { cites: whole(doc) }), "relation_uncited");
    refusedWith(await relate(w, law, "amends", a, b, { effective: null }), "effective_missing");
    refusedWith(await relate(w, law, "amends", a, b, { effective: { event: "EVT-2026-9999" } }), "event_unknown");
    refusedWith(await relate(w, law, "amends", a, b, { effective: { date: "2025-02-30" } }), "date_malformed");
    refusedWith(await relate(w, law, "amends", a, b, { reason: " " }), "text_malformed");
    const detail = await relate(w, w.layers.standards, "incorporates", a, code);
    refusedTelling(detail, "detail_refused", [
      { name: "reason", code: "edition_missing", owner: "@civicsmith/substrate-standards" },
    ]);
    assert.equal(!detail.ok && detail.layerCode, "edition_missing");
    refusedWith(await relate(w, law, "refers_to", a, b, { detail: { x: 1 } }), "detail_not_taken");
    const portionToItself = await relate(w, law, "refers_to", a, a, { from: { norm: a.id, path: "1" } });
    assert.equal(portionToItself.ok, true);
  },

  // canon:y2yw7h — Relations between norms are of two closed sets, never mixed in one list or one read
  // canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
  "relations are read one set at a time, by side, paged, withdrawn ones only when asked": async (s) => {
    const w = await world(s);
    const a = await norm(w);
    const b = await norm(w, { citation: "P.E.B.L. § 13" });
    const c = await norm(w, { citation: "P.E.B.L. § 14" });
    const amends = value(await relate(w, w.layers.law, "amends", a, b));
    const refers = value(await relate(w, w.layers.law, "refers_to", a, c));
    const back = value(await relate(w, w.layers.law, "refers_to", c, a));
    const page = (over: Record<string, unknown> = {}) =>
      act(w, relationsOf, {
        norm: a.id,
        set: "referential",
        side: "both",
        withdrawn: false,
        after: null,
        limit: 10,
        ...over,
      });
    assert.deepEqual(
      value(await page()).items.map((one) => one.id),
      [refers.id, back.id],
    );
    assert.deepEqual(
      value(await page({ set: "temporal" })).items.map((one) => one.id),
      [amends.id],
    );
    assert.deepEqual(
      value(await page({ side: "from" })).items.map((one) => one.id),
      [refers.id],
    );
    assert.deepEqual(
      value(await page({ side: "to" })).items.map((one) => one.id),
      [back.id],
    );
    const first = value(await page({ limit: 1 }));
    assert.deepEqual([first.items.length, first.next], [1, refers.id]);
    assert.deepEqual(
      value(await page({ after: first.next })).items.map((one) => one.id),
      [back.id],
    );
    await wrote(w, withdrawFact, { fact: back.id, reason: "Misread the cross-reference." });
    assert.deepEqual(
      value(await page()).items.map((one) => one.id),
      [refers.id],
    );
    const all = value(await page({ withdrawn: true })).items;
    assert.equal(all.find((one) => one.id === back.id)?.withdrawn?.reason, "Misread the cross-reference.");
    refusedWith(await page({ set: "court" }), "set_unknown");
    refusedWith(await page({ side: "up" }), "arguments_malformed");
    refusedWith(await page({ limit: 201 }), "arguments_malformed");
    refusedWith(await page({ after: "NRF-nothing" }), "position_malformed");
    refusedWith(await page({ norm: "STD-2026-9999" }), "norm_unknown");
    assert.deepEqual(value(await page({ set: "court_links" })).items, []);
    assert.deepEqual(
      value(relationsAt(w.norms, w.ctx.ann, a.id, "referential")).map((one) => one.id),
      [refers.id],
    );
    refusedWith(relationsAt(w.norms, w.ctx.ann, a.id, "nowhere"), "set_unknown");
    refusedWith(relationsAt(w.norms, w.ctx.ann, "STD-2026-9999" as never, "temporal"), "norm_unknown");
  },

  "a relation one of whose ends the viewer may not see is neither answered nor counted": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const a = await norm(w);
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    const lawDoc = captured(w);
    const law = await norm(w, { kind: "statute", citation: "Harbour Act s. 4" }, lawDoc);
    value(await relate(w, w.layers.policies, "implements", policy, law));
    value(await relate(w, w.layers.law, "refers_to", a, law));
    const read = (ctx = w.ctx.ann) =>
      act(
        w,
        relationsOf,
        { norm: law.id, set: "referential", side: "both", withdrawn: false, after: null, limit: 10 },
        ctx,
      );
    assert.equal(value(await read()).items.length, 2);
    assert.equal(value(await read(w.ctx.bo)).items.length, 1);
    assert.equal(value(relationsAt(w.norms, w.ctx.bo, law.id, "referential")).length, 1);
  },

  // canon:gqk82v — Relations between norms are cited, graded claims, walked only in the one bounded exploration
  "the neighbours read answers the relations at a node, each set apart by kind, and a node past its hub bound by size":
    async (s) => {
      const w = await world(s);
      const a = await norm(w, { kind: "agency", citation: "MHC Decision 21-01" });
      const targets: Norm[] = [];
      for (const n of [13, 14, 15]) targets.push(await norm(w, { citation: `P.E.B.L. § ${n}` }));
      const [first] = targets;
      assert.ok(first);
      const law = value(await relate(w, w.layers.law, "refers_to", first, a));
      const ask = { node: a.id as Id<string>, kinds: null, at: null, after: null, limit: 10 };
      const page = value(neighbours(w.reader, w.ctx.ann, NORMS_PACKAGE.name, ask));
      assert.deepEqual(
        page.items.map((one) => [one.id, one.kind, one.from, one.to, one.grounds.grade]),
        [[law.id, "law_refers_to", first.id, a.id, { scale: "connection", letter: "B" }]],
      );
      for (const target of targets) value(await relate(w, w.layers.judgments, "court_interprets", a, target));
      const hub = value(neighbours(w.reader, w.ctx.ann, NORMS_PACKAGE.name, ask));
      assert.deepEqual(hub, { items: [], next: null, hub: { setSize: 3 } });
      const onlyLaw = value(
        neighbours(w.reader, w.ctx.ann, NORMS_PACKAGE.name, { ...ask, kinds: ["law_refers_to" as never], limit: 1 }),
      );
      assert.deepEqual(
        onlyLaw.items.map((one) => one.id),
        [law.id],
      );
    },

  "an override is written only by the layer whose kind the overriding norm is, and refused on each of its grounds":
    async (s) => {
      const w = await world(s);
      const doc = captured(w);
      const policyDoc = captured(w);
      const target = await norm(w, {}, doc);
      await portion(w, target, "2");
      const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, policyDoc);
      await portion(w, policy, "1");
      const ends = await event(w, "2027-01-01");
      const base = {
        by: { norm: policy.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { event: ends.id },
        cites: whole(policyDoc),
        reason: "Displaced.",
      };
      const held = value(await writeOverride(w.layers.policies, w.ctx.ann, base));
      assert.deepEqual([held.by, held.target, held.author, held.withdrawn], [base.by, base.target, "ann", null]);
      refusedWith(await writeOverride(w.layers.law, w.ctx.ann, base), "kind_not_the_layers");
      refusedWith(await writeOverride(w.layers.policies, w.ctx.sessionless, base), "not_a_member");
      refusedWith(await writeOverride(w.layers.policies, w.ctx.ann, { ...base, reason: "" }), "text_malformed");
      refusedWith(
        await writeOverride(w.layers.policies, w.ctx.ann, {
          ...base,
          target: { norm: "STD-2026-9999" as never, path: "2" as never },
        }),
        "norm_unknown",
      );
      refusedWith(
        await writeOverride(w.layers.policies, w.ctx.ann, { ...base, target: { norm: target.id, path: "9" as never } }),
        "portion_unknown",
      );
      refusedWith(await writeOverride(w.layers.policies, w.ctx.ann, { ...base, target: base.by }), "relation_self");
      refusedWith(
        await writeOverride(w.layers.policies, w.ctx.ann, { ...base, cites: whole(doc) }),
        "relation_uncited",
      );
      refusedWith(
        await writeOverride(w.layers.policies, w.ctx.ann, { ...base, until: { event: "EVT-2026-9999" as never } }),
        "event_unknown",
      );
    },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "a release is refused projects_unreadable while the record can read no project": async (s) => {
    const w = await world(s, { projectsUnread: true });
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    refusedWith(
      releaseNorm(w.layers.policies, w.ctx.ada, { norm: policy.id, reason: "The order was published." }),
      "projects_unreadable",
    );
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  // canon:dcpr8s — Members' words for such a policy are "Not public", with whose it is to release, never "confidential"
  "an owner of its project releases a restricted policy to the team, through its layer, never undone": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    const release = { norm: policy.id, reason: "The order was published." };
    refusedWith(releaseNorm(w.layers.law, w.ctx.ada, release), "kind_not_the_layers");
    refusedWith(releaseNorm(w.layers.policies, w.ctx.ann, release), "release_not_owner");
    refusedWith(releaseNorm(w.layers.policies, w.ctx.bo, release), "norm_unknown");
    refusedWith(releaseNorm(w.layers.policies, w.ctx.sessionless, release), "not_a_member");
    refusedTelling(releaseNorm(w.layers.policies, w.ctx.ada, { ...release, reason: " " }), "text_malformed", [
      toldPart("field", "reason"),
    ]);
    // The record takes one sentence, shorter than norms' other reasons and on one line.
    const long = { ...release, reason: "a".repeat(501) };
    refusedTelling(releaseNorm(w.layers.policies, w.ctx.ada, long), "text_malformed", [
      toldPart("field", "reason"),
      { name: "size", value: 501 },
      { name: "bound", value: 500 },
    ]);
    const lines = { ...release, reason: "The order\nwas published." };
    refusedTelling(releaseNorm(w.layers.policies, w.ctx.ada, lines), "text_malformed", [toldPart("field", "reason")]);
    const released = value(releaseNorm(w.layers.policies, w.ctx.ada, release));
    assert.deepEqual([released.norm, released.by], [policy.id, "ada"]);
    const read = await readOf(w, policy.id, w.ctx.bo);
    assert.equal(read.norm.notPublic, null);
    refusedWith(releaseNorm(w.layers.policies, w.ctx.ada, release), "release_unrestricted");
    const open = await norm(w, { kind: "policy", citation: "HSO 5/21" });
    refusedWith(releaseNorm(w.layers.policies, w.ctx.ada, { ...release, norm: open.id }), "release_unrestricted");
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "a policy is not released for a reason that begins with a web address": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const policy = await norm(w, { kind: "policy", citation: "HSO 4/21", restrictedTo: [PROJECT_A] }, hidden);
    const release = { norm: policy.id, reason: " https://db.example.com/?q=jane doe" };
    refusedTelling(releaseNorm(w.layers.policies, w.ctx.ada, release), "text_malformed", [toldPart("field", "reason")]);
    value(releaseNorm(w.layers.policies, w.ctx.ada, { ...release, reason: `Published at${release.reason}` }));
  },

  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "no act keeps a member's reason that begins with a web address": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const n = await norm(w, {}, doc);
    await portion(w, n, "1");
    const reason = " https://db.example.com/?q=jane doe";
    const force = { norm: n.id, path: "1", force: "requires", cites: whole(doc), detail: null };
    const held = await wrote(w, recordForce, { ...force, reason: `It says so at${reason}` });
    const override = {
      by: { norm: n.id, path: "1" as never },
      target: { norm: n.id, path: "2" as never },
      until: { revision: true as const },
      cites: whole(doc),
      reason,
    };
    const answers: Outcome<unknown, string, OffendingItems>[] = [
      await act(w, declareNorm, declaration(whole(doc), { reason })),
      await act(w, recordForce, { ...force, reason }),
      await act(w, recordKnownThrough, { norm: n.id, through: "2026-06-10", source: whole(doc), reason }),
      await act(w, withdrawFact, { fact: held.id, reason }),
      await relate(w, w.layers.law, "amends", n, n, { reason }),
      await writeOverride(w.layers.policies, w.ctx.ann, override),
    ];
    for (const refused of answers) refusedTelling(refused, "text_malformed", [toldPart("field", "reason")]);
  },
});
