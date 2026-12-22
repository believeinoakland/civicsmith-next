// The reads of obligations: one as read on a date, an entity's by its place, and one for the packages above; whether it
// is in force, derived on each read; and what the call's sight lets it see.
import assert from "node:assert/strict";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { obligationOf, obligationsOf, readObligation, withdrawObligation } from "../../contract.ts";
import {
  act,
  captured,
  contractClause,
  day,
  declared,
  entity,
  fields,
  looked,
  norm,
  page,
  portion,
  refusedWith,
  value,
  world,
  wrote,
} from "./support.ts";

const STATED = (from: string, to: string, doc: string) => ({
  start: { stated: true, date: day(from), cites: page(doc) },
  end: { stated: true, date: day(to), cites: page(doc) },
});

export const Cases = casesObject({
  // canon:shee42 — "In force" is the held norm's or order's answer on the date; practice, a dependency and a recommendation are held as what they are
  // canon:6jqt37 — Whether an obligation is in force is derived, never stored
  "in force is the norm's answer on the date read; practice, a dependency and a recommendation are held as such":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const doc = captured(w);
      const n = await norm(w, { period: STATED("2020-01-01", "2026-06-30", doc) });
      await portion(w, n, "12(1)");
      const id = await declared(w, fields(clerk, n, { source: { kind: "norm", norm: n.id, path: "12(1)" } }));
      const on = async (date: string) => (await looked(w, readObligation, { obligation: id, at: date })).inForce;
      const inForce = await on("2026-03-01");
      assert.equal(inForce.source, "norm");
      assert.equal("answer" in inForce ? inForce.answer.answer : null, "in_force");
      const after = await on("2026-07-01");
      assert.equal("answer" in after ? after.answer.answer : null, "not_in_force");
      const held = async (source: Record<string, unknown>) =>
        (
          await looked(w, readObligation, {
            obligation: await declared(w, fields(clerk, n, { source })),
            at: "2026-03-01",
          })
        ).inForce;
      assert.deepEqual(await held({ kind: "practice", statement: "posts within a week", cites: [page(doc)] }), {
        source: "practice",
        heldAs: "practice",
      });
      assert.deepEqual(await held({ kind: "dependency", why: "before the vote" }), {
        source: "dependency",
        heldAs: "dependency",
      });
      assert.deepEqual(await held({ kind: "recommendation", cites: page(doc), by: null }), {
        source: "recommendation",
        heldAs: "recommendation",
      });
    },

  // canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
  // canon:hyr2sg — Duties from orders, decrees, grand jury reports and audits are obligations, and a body's reported status is quoted, never graded
  "a court's or an agency's order is a court source, read with its in-force answer": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const doc = captured(w);
    for (const kind of ["court", "agency"]) {
      const order = await norm(w, {
        kind,
        citation: `In re Harbour (${kind})`,
        period: STATED("2025-01-01", "2027-01-01", doc),
      });
      const id = await declared(w, fields(clerk, order, { source: { kind: "court", norm: order.id, path: null } }));
      const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
      assert.equal(read.inForce.source, "court");
      assert.equal("answer" in read.inForce ? read.inForce.answer.answer : null, "in_force");
    }
  },

  // canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
  // canon:dmshf0 — An obligation under a contract's clause binds the parties as a commitment under the contract, and a failure is never presented as unlawful unless a law or order makes it so
  "a clause's obligation is read held under the contract, with the contract's period beside it where the call reads it":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const { contract, clause } = await contractClause(w);
      const id = await declared(w, fields(clerk, n, { source: { kind: "clause", clause, contract } }));
      const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
      assert.equal(read.inForce.source, "clause");
      assert.ok("heldAs" in read.inForce && read.inForce.heldAs === "clause");
      assert.ok("period" in read.inForce && read.inForce.period !== null);
      assert.deepEqual("period" in read.inForce ? read.inForce.period?.start : null, { stated: false });
      const forPackages = value(obligationOf(w.obligations, w.ctx.ann, id, "2026-03-01"));
      assert.deepEqual(forPackages.inForce, { source: "clause", heldAs: "clause", period: null });
    },

  // canon:kv68j0 — Obligation
  "the read for the packages above answers as the op does, or refuses": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const id = await declared(w, fields(clerk, n));
    const op = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
    assert.deepEqual(value(obligationOf(w.obligations, w.ctx.ann, id, "2026-03-01")), op);
    refusedWith(obligationOf(w.obligations, w.ctx.ann, 7, "2026-03-01"), "arguments_malformed");
    refusedWith(obligationOf(w.obligations, w.ctx.ann, id, "2026-13-01"), "date_malformed");
    refusedWith(obligationOf(w.obligations, w.ctx.ann, "DUT-x", "2026-03-01"), "obligation_unknown");
    refusedWith(await act(w, readObligation, { obligation: id, at: "today" }), "date_malformed");
    refusedWith(await act(w, readObligation, { obligation: id }), "arguments_malformed");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
  "an obligation follows the sight of what it rests on; a project named as focus is shown only to who may see it":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const confidential = await norm(w, { kind: "policy", citation: "Harbour Policy 4" }, true);
      const hidden = await declared(w, fields(clerk, confidential));
      value(await act(w, readObligation, { obligation: hidden, at: "2026-03-01" }));
      refusedWith(
        await act(w, readObligation, { obligation: hidden, at: "2026-03-01" }, w.ctx.bo),
        "obligation_unknown",
      );
      assert.equal(heldAndVisible(w.intake.hold, w.ctx.ann, hidden as never).ok, true, "a row kind the record answers");
      assert.equal(heldAndVisible(w.intake.hold, w.ctx.bo, hidden as never).ok, false);
      // A public document a hidden project captured is held team-wide, and every member sees what rests on it.
      const n = await norm(w);
      const focused = await declared(
        w,
        fields(clerk, n, { focus: "PRJ-2026-0001", matter: { document: captured(w) } }),
      );
      assert.equal(
        (await looked(w, readObligation, { obligation: focused, at: "2026-03-01" })).fields.focus,
        "PRJ-2026-0001",
      );
      const bo = await looked(w, readObligation, { obligation: focused, at: "2026-03-01" }, w.ctx.bo);
      assert.equal(bo.fields.focus, null);
      assert.equal(bo.versions[0]?.fields.focus, null);
    },

  "an entity's obligations by its place, modalities, withdrawn or not, a page at a time": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const group = await entity(w, "movement", "The group");
    const n = await norm(w);
    const a = await declared(w, fields(clerk, n, { obligee: group }));
    const b = await declared(w, fields(clerk, n, { modality: "power" }));
    const c = await declared(w, fields(clerk, n, { modality: "prohibition", enforcer: group }));
    await wrote(w, withdrawObligation, { obligation: c, reason: "repealed" });
    const of = (over: Record<string, unknown>) =>
      looked(w, obligationsOf, {
        entity: clerk,
        as: "obligor",
        modalities: null,
        at: "2026-03-01",
        withdrawn: false,
        after: null,
        limit: 500,
        ...over,
      });
    assert.deepEqual((await of({})).items.map((o) => o.id).sort(), [a, b].sort());
    assert.deepEqual((await of({ withdrawn: true })).items.map((o) => o.id).sort(), [a, b, c].sort());
    assert.deepEqual(
      (await of({ modalities: ["power"] })).items.map((o) => o.id),
      [b],
    );
    assert.deepEqual(
      (await of({ entity: group, as: "obligee" })).items.map((o) => o.id),
      [a],
    );
    assert.deepEqual(
      (await of({ entity: group, as: "enforcer", withdrawn: true })).items.map((o) => o.id),
      [c],
    );
    const first = await of({ limit: 1 });
    assert.equal(first.items.length, 1);
    assert.notEqual(first.next, null);
    const second = await of({ limit: 1, after: first.next });
    assert.equal(second.items.length, 1);
    assert.equal(second.next, null);
    assert.notEqual(second.items[0]?.id, first.items[0]?.id);
    assert.equal((await of({ modalities: ["power"] })).items[0]?.uses, 0);
    assert.equal((await of({ modalities: ["duty"] })).items[0]?.uses, null);
    const ask = (over: Record<string, unknown>) =>
      act(w, obligationsOf, {
        entity: clerk,
        as: "obligor",
        modalities: null,
        at: "2026-03-01",
        withdrawn: false,
        after: null,
        limit: 10,
        ...over,
      });
    refusedWith(await ask({ as: "observer" }), "vocabulary_unknown");
    refusedWith(await ask({ modalities: ["duty", "permission"] }), "vocabulary_unknown");
    refusedWith(await ask({ at: "2026-02-31" }), "date_malformed");
    refusedWith(await ask({ entity: "ENT-2026-nothing" }), "entity_unknown");
    refusedWith(await ask({ after: "not a position" }), "position_malformed");
    refusedWith(await ask({ limit: 501 }), "arguments_malformed");
  },
});
