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
