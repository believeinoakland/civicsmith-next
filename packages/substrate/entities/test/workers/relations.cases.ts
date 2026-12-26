// Declared relations: authored, justified, citable, never graded, withdrawn beside what they withdraw, and reaching
// exactly as far as declared.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declaredReach,
  declareRelation,
  RELATION_KINDS,
  reachedFrom,
  relationsOf,
  withdrawRelation,
} from "../../contract.ts";
import { act, entity, refusedWith, value, whole, world } from "./support.ts";

export const Cases = casesObject({
  "the scheduler reads an entity's relations, each with its kind and its ends": async (s) => {
    const w = await world(s);
    const [from, to] = [await entity(w, "person", "Pat Lee"), await entity(w, "body", "Harbor Board")];
    value(await act(w, declareRelation, { from, to, kind: "member_of", justification: "sits on it", cites: null }));
    const read = value(await act(w, relationsOf, { entity: to }, w.ctx.scheduler));
    assert.deepEqual(
      read.map((one) => [one.kind, one.from, one.to]),
      [["member_of", from, to]],
    );
  },

  // canon:pmmj9c — A relation the team declares between two entities is constitutive, not evidentiary
  // canon:rzgax3 — The registry holds relations no source identifier could derive
  "a relation is declared with its author, instant, justification and citation, and carries no grade": async (s) => {
    const w = await world(s);
    assert.deepEqual(RELATION_KINDS, ["proxy_for", "member_of", "overlaps"]);
    const movement = await entity(w, "movement", "Harbor Forward");
    const leader = await entity(w, "person", "Pat Lee");
    const answer = value(
      await act(w, declareRelation, {
        from: leader,
        to: movement,
        kind: "member_of",
        justification: " leads it ",
        cites: whole("DOC-2026-0001"),
      }),
    );
    assert.match(answer.written.relation, /^REL-2026-\d{4,}$/);
    const [relation] = value(await act(w, relationsOf, { entity: movement }));
    assert.deepEqual(relation, {
      id: answer.written.relation,
      from: leader,
      to: movement,
      kind: "member_of",
      by: "ann",
      at: "2026-12-21T09:30:00.250Z",
      justification: "leads it",
      cites: whole("DOC-2026-0001"),
      removed: [],
    });
    assert.ok(!("grade" in (relation ?? {})), "no grade is held or answered");
    value(
      await act(w, declareRelation, {
        from: movement,
        to: leader,
        kind: "proxy_for",
        justification: "speaks for",
        cites: null,
      }),
    );
    assert.deepEqual(
      value(await act(w, relationsOf, { entity: leader })).map((r) => [r.kind, r.cites]),
      [
        ["member_of", whole("DOC-2026-0001")],
        ["proxy_for", null],
      ],
      "both directions, in id order",
    );
  },

  "declaring refuses a malformed citation, an unknown end naming it, an unknown kind, a self relation, then a blank justification":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "person", "A");
      const b = await entity(w, "person", "B");
      const base = { from: a, to: b, kind: "overlaps", justification: "why", cites: null };
      refusedWith(await act(w, declareRelation, { ...base, cites: "DOC-2026-0001" }), "arguments_malformed");
      refusedWith(
        await act(w, declareRelation, {
          ...base,
          cites: { document: "DOC-2026-0001", extent: { kind: "web-region", ref: "x" } },
        }),
        "arguments_malformed",
      );
      refusedWith(await act(w, declareRelation, { ...base, to: "ENT-2026-0404" }), "entity_unknown", ["ENT-2026-0404"]);
      refusedWith(await act(w, declareRelation, { ...base, kind: "same_as" }), "relation_kind_unknown");
      refusedWith(await act(w, declareRelation, { ...base, to: a }), "relation_self");
      refusedWith(await act(w, declareRelation, { ...base, justification: "  " }), "text_malformed");
      refusedWith(await act(w, declareRelation, { ...base, justification: "x".repeat(2001) }), "text_malformed");
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(
        await act(w, declareRelation, { ...base, justification: "https://db.example.com/?q=jane doe" }),
        "text_malformed",
      );
      assert.deepEqual(value(await act(w, relationsOf, { entity: a })), []);
    },

  // canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
  "a citation must name a document the record holds and the caller may see, and is read only by a call that may see it":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "person", "A");
      const b = await entity(w, "person", "B");
      const base = { from: a, to: b, kind: "overlaps", justification: "why", cites: whole("DOC-2026-0002") };
      refusedWith(
        await act(w, declareRelation, { ...base, cites: whole("DOC-2099-0001") }),
        "document_unknown",
        undefined,
        "a document the record does not hold",
      );
      w.hidden.add("DOC-2026-0002");
      refusedWith(await act(w, declareRelation, base, w.ctx.bo), "document_unknown", undefined, "an unseen document");
      value(await act(w, declareRelation, base));
      assert.deepEqual(
        value(await act(w, relationsOf, { entity: a })).map((r) => r.cites),
        [whole("DOC-2026-0002")],
      );
      assert.deepEqual(
        value(await act(w, relationsOf, { entity: a }, w.ctx.bo)).map((r) => r.cites),
        [null],
        "the citation is left out for a call that may not see its document",
      );
    },

  // canon:me5rsg — Registry entries carry aliases and authored, justified relations
  "a withdrawn relation stops being read and reaching; it cannot be withdrawn twice": async (s) => {
    const w = await world(s);
    const a = await entity(w, "body", "Council");
    const b = await entity(w, "person", "Member");
    const relation = value(
      await act(w, declareRelation, { from: b, to: a, kind: "member_of", justification: "seated", cites: null }),
    ).written.relation;
    refusedWith(await act(w, withdrawRelation, { relation, reason: "" }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, withdrawRelation, { relation, reason: "https://db.example.com/?q=jane doe" }),
      "text_malformed",
    );
    refusedWith(await act(w, withdrawRelation, { relation: "REL-2026-0404", reason: "wrong" }), "relation_unknown");
    refusedWith(await act(w, withdrawRelation, { relation: "nonsense", reason: "wrong" }), "relation_unknown");
    assert.deepEqual(value(await act(w, withdrawRelation, { relation, reason: "left the council" })).written, {
      relation,
    });
    assert.deepEqual(value(await act(w, relationsOf, { entity: a })), []);
    assert.deepEqual(value(await act(w, declaredReach, { entity: a })), { entity: a, reaches: [] });
    refusedWith(await act(w, withdrawRelation, { relation, reason: "again" }), "relation_unknown");
  },

  // canon:w9cfn5 — Mechanical equivalence between subjects goes exactly as far as the registry declares
  "a statement about an entity reaches the entities its standing relations join to it, one step, and no further":
    async (s) => {
      const w = await world(s);
      const a = await entity(w, "movement", "A");
      const b = await entity(w, "person", "B");
      const c = await entity(w, "institution", "C");
      const ab = value(
        await act(w, declareRelation, { from: a, to: b, kind: "proxy_for", justification: "j", cites: null }),
      );
      value(await act(w, declareRelation, { from: b, to: c, kind: "member_of", justification: "j", cites: null }));
      assert.deepEqual(value(await act(w, declaredReach, { entity: a })), {
        entity: a,
        reaches: [{ entity: b, through: ab.written.relation }],
      });
      assert.deepEqual(
        value(await act(w, declaredReach, { entity: b })).reaches.map((r) => r.entity),
        [a, c],
        "both directions",
      );
      refusedWith(await act(w, declaredReach, { entity: "ENT-2026-0404" }), "entity_unknown");
      for (const id of [a, b, c])
        assert.deepEqual(
          value(reachedFrom(w.entities, w.ctx.ann, id)),
          value(await act(w, declaredReach, { entity: id })),
          "the handle's read answers as the op does",
        );
      refusedWith(reachedFrom(w.entities, w.ctx.ann, "ENT-2026-0404"), "entity_unknown");
      refusedWith(reachedFrom(w.entities, w.ctx.ann, 3), "arguments_malformed");
      refusedWith(await act(w, relationsOf, { entity: "ENT-2026-0404" }), "entity_unknown");
    },
});
