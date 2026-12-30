// The reads of obligations: one as read on a date, an entity's by its place, and one for the packages above; whether it
// is in force, derived on each read; and what the call's sight lets it see.
import assert from "node:assert/strict";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { holdClause, holdTerms, recordContract, setPeriod } from "@civicsmith/substrate-contracts";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  namesOfObligations,
  obligationOf,
  obligationsOf,
  readObligation,
  reviseObligation,
  transitionsOf,
  withdrawObligation,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  day,
  declared,
  entity,
  fields,
  fireOnce,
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
  "a clause's obligation is read held under the contract, with the contract's period beside it for every caller":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const clerk = await entity(w);
      const n = await norm(w);
      // Terms over a public page holding clause 4.2 and a page only Ann may see holding clause 9.1; the period starts
      // under 4.2 and ends under 9.1.
      const contract = await entity(w, "contract", "Harbour waste franchise");
      await wrote(w, recordContract, { contract, kind: "franchise", reason: "It is so." });
      const doc = captured(w);
      const hidden = captured(w, true);
      await wrote(w, holdTerms, {
        contract,
        citation: "Port Ellery Contract No. 2025-031",
        text: [page(doc, 3), page(hidden, 0)],
        amendedBy: null,
        follows: null,
      });
      const clause = await wrote(w, holdClause, {
        contract,
        version: 1,
        path: "4.2",
        passage: page(doc, 3),
        requires: [],
      });
      const ending = await wrote(w, holdClause, {
        contract,
        version: 1,
        path: "9.1",
        passage: page(hidden, 0),
        requires: [],
      });
      const period = await wrote(w, setPeriod, {
        contract,
        start: { value: day("2025-07-01"), cites: { version: 1, path: "4.2" } },
        end: { value: day("2030-06-30"), cites: { version: 1, path: "9.1" } },
        longestExtension: null,
      });
      assert.deepEqual(period.end, { stated: true, value: day("2030-06-30"), cites: ending });
      const id = await declared(w, fields(clerk, n, { source: { kind: "clause", clause, contract } }));
      const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
      assert.deepEqual(read.inForce, { source: "clause", heldAs: "clause", period });
      // The read for the packages above, and the scheduler's consumer, read the period too, each with its own sight.
      for (const ctx of [w.ctx.ann, w.ctx.scheduler])
        assert.deepEqual(value(obligationOf(w.obligations, ctx, id, "2026-03-01")).inForce, read.inForce);
      const asBo = value(obligationOf(w.obligations, w.ctx.bo, id, "2026-03-01")).inForce;
      assert.ok(asBo.source === "clause" && asBo.period?.end.stated === "withheld", "Bo may not see clause 9.1");
      // The period decides no state, so each is told the change with the period as they read it.
      await fireOnce(w);
      const recorded = await looked(w, transitionsOf, {
        obligation: id,
        occurrence: null,
        knownOn: null,
        after: null,
        limit: 10,
      });
      assert.equal(recorded.items.length, 1);
      assert.deepEqual(recorded.items[0]?.derivation.sourceInForce, read.inForce);
      const bo = await looked(
        w,
        transitionsOf,
        { obligation: id, occurrence: null, knownOn: null, after: null, limit: 10 },
        w.ctx.bo,
      );
      assert.deepEqual(
        bo.items.map((one) => [one.state, one.derivation.sourceInForce]),
        [[recorded.items[0]?.state, asBo]],
      );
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

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what a short name is made of comes in the order asked, and one hidden is told as one that is none": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const owed = await declared(w, fields(clerk, n));
    const performance = { act: "post the minutes", moneyFacts: [], reaches: [] };
    await wrote(w, reviseObligation, { obligation: owed, changes: { performance }, reason: "It says so." });
    const report = { kind: "recommendation", cites: page(captured(w, true)), by: null };
    const hidden = await declared(w, fields(clerk, n, { modality: "prohibition", source: report }));
    await wrote(w, withdrawObligation, { obligation: hidden, reason: "It was dropped." });
    const ids = [hidden, "DUT-x", owed, clerk, "no id", owed];
    const first = { modality: "duty", obligor: clerk, act: "post the minutes", source: "norm", withdrawn: false };
    const said = "answer the examiner's report";
    const second = { modality: "prohibition", obligor: clerk, act: said, source: "recommendation", withdrawn: true };
    const named = (names: readonly unknown[]) => ids.map((id, i) => ({ id, name: names[i] }));
    assert.deepEqual(await looked(w, namesOfObligations, { ids }), named([second, null, first, null, null, first]));
    assert.deepEqual(
      await looked(w, namesOfObligations, { ids }, w.ctx.bo),
      named([null, null, first, null, null, first]),
    );
    const many = Array.from({ length: 501 }, () => "DUT-x");
    assert.equal((await looked(w, namesOfObligations, { ids: many.slice(1) })).length, 500);
    refusedWith(await act(w, namesOfObligations, { ids: many }), "arguments_malformed");
    refusedWith(await act(w, namesOfObligations, { ids: [owed, 7] }), "arguments_malformed");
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
