// The passages and events a relation's detail names, and the events a norm's detail names: held to the caller's sight
// when written, and withheld from every read of them whose caller may not see a passage or an event a part rests on.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareNorm,
  holdPortion,
  type Norm,
  normOf,
  proposals,
  proposeToNorms,
  readProposal,
  recordForce,
  relationsAt,
  relationsOf,
  roleKinds,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  captured,
  declaration,
  hiddenEvent,
  norm,
  PROJECT_A,
  refusedWith,
  requestId,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

/** A team-wide policy and an ordinance, each on a fresh document, and the policy's document. */
async function ends(w: World): Promise<{ readonly policy: Norm; readonly law: Norm; readonly doc: string }> {
  const doc = captured(w);
  const policy = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
  const law = await norm(w, { kind: "ordinance", citation: "P.E.B.L. § 12" });
  return { policy, law, doc };
}

/** A relation from one norm to another proposed, citing the document given, with the detail given. */
function relationProposed(kind: string, from: Norm, to: Norm, doc: string, detail: unknown) {
  const write = {
    kind,
    from: { norm: from.id, path: null },
    to: { norm: to.id, path: null },
    cites: whole(doc),
    effective: null,
    detail,
    reason: "The machine read it so.",
    proposal: null,
  };
  return { relation: { write, why: "The policy says it carries out the ordinance." } };
}

/** Writes, as the caller given, that the policy implements the ordinance, citing the policy's document, with the detail
 *  given. */
async function implementsLaw(w: World, ctx: CallContext, from: Norm, to: Norm, doc: string, detail: unknown) {
  const kinds = roleKinds(w.norms) as Record<string, string>;
  return writeRelation(w.layers.policies, ctx, {
    kind: kinds.implements as never,
    from: { norm: from.id, path: null },
    to: { norm: to.id, path: null },
    cites: whole(doc) as never,
    effective: null,
    detail: detail as never,
    reason: "The policy says it carries out the ordinance.",
    proposal: null,
  });
}

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:x1q2wf — A relation is answered only to a viewer who may see both of its ends
  "a relation's detail is answered with each part resting on a passage or an event the caller may not see withheld":
    async (s) => {
      const w = await world(s);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const lifted = await hiddenEvent(w);
      const { policy, law, doc } = await ends(w);
      const detail = { lone: whole(hidden), list: [whole(doc), whole(hidden)], when: lifted.id, words: "kept" };
      const withheld = { lone: null, list: [whole(doc)], when: null, words: "kept" };
      const written = value(await implementsLaw(w, w.ctx.ann, policy, law, doc, detail));
      assert.deepEqual(written.detail, detail, "Ann, who wrote it, is answered it whole");
      const page = (ctx: CallContext) =>
        act(
          w,
          relationsOf,
          { norm: law.id, set: "referential", side: "both", withdrawn: false, after: null, limit: 10 },
          ctx,
        );
      assert.deepEqual(
        value(await page(w.ctx.bo)).items.map((one) => one.detail),
        [withheld],
        "relationsOf",
      );
      assert.deepEqual(
        value(relationsAt(w.norms, w.ctx.bo, policy.id, "referential")).map((one) => one.detail),
        [withheld],
        "relationsAt",
      );
      assert.deepEqual(
        value(await page(w.ctx.ann)).items.map((one) => one.detail),
        [detail],
      );
      assert.deepEqual(
        value(relationsAt(w.norms, w.ctx.ann, law.id, "referential")).map((one) => one.detail),
        [detail],
      );
    },

  // canon:13aqb8 — A relation cites a passage of the "from" norm the viewer may read, and a relation from a portion to itself is refused
  "a relation whose detail names a passage or an event the caller may not see is refused": async (s) => {
    const w = await world(s);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const lifted = await hiddenEvent(w);
    const { policy, law, doc } = await ends(w);
    refusedWith(await implementsLaw(w, w.ctx.bo, policy, law, doc, { lone: whole(hidden) }), "relation_uncited");
    refusedWith(await implementsLaw(w, w.ctx.bo, policy, law, doc, { list: [whole(hidden)] }), "relation_uncited");
    refusedWith(await implementsLaw(w, w.ctx.bo, policy, law, doc, { when: lifted.id }), "event_unknown");
    refusedWith(await implementsLaw(w, w.ctx.ann, policy, law, doc, { when: "EVT-2026-9999" }), "event_unknown");
    assert.deepEqual(value(await implementsLaw(w, w.ctx.bo, policy, law, doc, { lone: whole(doc) })).detail, {
      lone: whole(doc),
    });
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a norm's detail naming an event is refused to a caller who may not see it, and withheld from one when read": async (
    s,
  ) => {
    const w = await world(s);
    const lifted = await hiddenEvent(w);
    const args = declaration(whole(captured(w)), {
      kind: "policy",
      citation: "HSO 4/21",
      detail: { when: lifted.id, words: "kept" },
    });
    refusedWith(await act(w, declareNorm, args, w.ctx.bo), "event_unknown");
    const n = await wrote(w, declareNorm, args);
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, n.id)).detail, { when: null, words: "kept" });
    assert.deepEqual(value(normOf(w.norms, w.ctx.ann, n.id)).detail, { when: lifted.id, words: "kept" });
  },

  // canon:efsctg — Force, of a provision
  "a force's detail naming an event, or a part naming no event's id, is the layer's defect and throws": async (s) => {
    const w = await world(s);
    const lifted = await hiddenEvent(w);
    const doc = captured(w);
    const n = await norm(w, { kind: "policy", citation: "HSO 4/21" }, doc);
    await wrote(w, holdPortion, { norm: n.id, path: "1", passage: whole(doc), requires: [] });
    await assert.rejects(
      async () =>
        act(w, recordForce, {
          norm: n.id,
          path: "1",
          force: "discretionary",
          cites: whole(doc),
          detail: { when: lifted.id },
          reason: "The order leaves it to the harbour master.",
        }),
      TypeError,
    );
    const declare = (parts: unknown) =>
      act(
        w,
        declareNorm,
        declaration(whole(captured(w)), { kind: "policy", citation: "HSO 4/22", detail: { parts, list: [1] } }),
      );
    for (const events of [[""], [7], "EVT-2026-0001"])
      await assert.rejects(
        async () => declare([{ at: ["list", 0], rests: [], events }]),
        TypeError,
        JSON.stringify(events),
      );
    const held = await wrote(
      w,
      declareNorm,
      declaration(whole(captured(w)), {
        kind: "policy",
        citation: "HSO 4/23",
        detail: { parts: [{ at: ["list", 0], rests: [], events: [lifted.id] }], list: [1, 2] },
      }),
    );
    const whole_ = held.detail as Record<string, unknown>;
    assert.deepEqual(value(normOf(w.norms, w.ctx.bo, held.id)).detail, { ...whole_, list: [2] });
    assert.deepEqual(value(normOf(w.norms, w.ctx.ann, held.id)).detail, whole_);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:s291f9 — A proposal may name the project it is made for, and is listed only to a viewer who may fully see that project
  "a relation proposed is held with the parts its detail names, and answered only to a viewer who may see them all":
    async (s) => {
      const w = await world(s);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const lifted = await hiddenEvent(w);
      const { policy, law, doc } = await ends(w);
      const kinds = roleKinds(w.norms) as Record<string, string>;
      const implementsKind = kinds.implements as string;
      const propose = (n: number, detail: unknown, ctx: CallContext = w.ctx.ann) =>
        act(
          w,
          proposeToNorms,
          { request: requestId(n), proposal: relationProposed(implementsKind, policy, law, doc, detail) },
          ctx,
        );
      const byEvent = value(await propose(1, { when: lifted.id })).proposal;
      const byPassage = value(await propose(2, { list: [whole(doc), whole(hidden)] })).proposal;
      const open = value(await propose(3, { lone: whole(doc) })).proposal;
      for (const id of [byEvent, byPassage])
        refusedWith(await act(w, readProposal, { proposal: id }, w.ctx.bo), "proposal_unknown", id);
      assert.deepEqual(value(await act(w, readProposal, { proposal: open }, w.ctx.bo)).proposal, {
        relation: relationProposed(implementsKind, policy, law, doc, { lone: whole(doc) }).relation,
      });
      const listed = async (ctx: CallContext) =>
        value(await act(w, proposals, { project: null, state: "all", after: null, limit: 50 }, ctx)).items.map(
          (one) => one.id,
        );
      assert.deepEqual(await listed(w.ctx.bo), [open]);
      assert.deepEqual(await listed(w.ctx.ann), [byEvent, byPassage, open]);
      assert.deepEqual(value(await act(w, readProposal, { proposal: byEvent })).proposal, {
        relation: relationProposed(implementsKind, policy, law, doc, { when: lifted.id }).relation,
      });
      // Another proposal of the same request is held with its own detail's parts, and changes who sees neither.
      const later = value(await propose(3, { when: lifted.id })).proposal;
      refusedWith(await act(w, readProposal, { proposal: later }, w.ctx.bo), "proposal_unknown", "its own parts");
      assert.deepEqual(await listed(w.ctx.bo), [open]);
      assert.deepEqual(await listed(w.ctx.ann), [byEvent, byPassage, open, later]);
    },

  "a relation proposed is refused where its layer refuses its detail or it names a passage the proposer may not see":
    async (s) => {
      const w = await world(s);
      const hidden = captured(w, { restrictedTo: [PROJECT_A] });
      const { policy, law, doc } = await ends(w);
      const standard = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} });
      const kinds = roleKinds(w.norms) as Record<string, string>;
      const propose = (n: number, kind: string, to: Norm, detail: unknown, ctx: CallContext) =>
        act(
          w,
          proposeToNorms,
          { request: requestId(n), proposal: relationProposed(kind, policy, to, doc, detail) },
          ctx,
        );
      refusedWith(
        await propose(1, kinds.implements as string, law, { lone: whole(hidden) }, w.ctx.bo),
        "passage_unknown",
      );
      refusedWith(await propose(2, kinds.incorporates as string, standard, null, w.ctx.ann), "detail_refused");
      refusedWith(await propose(3, "court_interprets", law, { any: 1 }, w.ctx.ann), "detail_not_taken");
      value(await propose(4, kinds.implements as string, law, { lone: whole(hidden) }, w.ctx.ann));
    },
});
