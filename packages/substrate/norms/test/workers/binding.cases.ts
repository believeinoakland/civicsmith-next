// Whether a norm binds a body on a date, computed from the record at each read; whom a norm binds, with the
// commitments under contracts read through the slot; and whether a norm is a measure.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptionsOf,
  binds,
  bindsAt,
  declareBenchmark,
  declareNorm,
  isMeasure,
  type Norm,
  recordAdoption,
  recordImposition,
  registerCommitmentsReader,
  roleKinds,
  whomItBinds,
  withdrawFact,
  writeRelation,
} from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  declaration,
  entity,
  event,
  norm,
  on,
  PROJECT_A,
  page,
  refusedWith,
  released,
  stated,
  UNSTATED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

const period = (doc: string, start: string | null, end: string | null) => ({
  start: start === null ? UNSTATED : on(start, page(doc, 0)),
  end: end === null ? UNSTATED : on(end, page(doc, 0)),
});

const bound = (w: World, n: Norm, body: string, date: string) =>
  value(binds(w.norms, w.ctx.ann, { norm: n.id, body: body as never, date }));

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body issued or adopted it, a binding norm incorporates it, or a held law imposes it
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a norm binds the body that issued it while it is in force; another body by its kind's default": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const other = await entity(w, "body", "Marlow County Commission");
    const doc = captured(w);
    const n = await norm(w, { issuer: { entity: board }, period: period(doc, "2020-01-01", "2024-12-31") }, doc);
    assert.deepEqual(bound(w, n, board, "2022-01-01"), { answer: "binds", restsOn: [{ issued: true }] });
    // canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
    assert.deepEqual(bound(w, n, other, "2022-01-01"), {
      answer: "undetermined",
      why: "not_recorded",
      restsOn: [{ kindDefault: "undetermined" }],
    });
    assert.deepEqual(bound(w, n, board, "2025-06-01"), {
      answer: "undetermined",
      why: "not_recorded",
      restsOn: [{ issued: true }, { kindDefault: "undetermined" }],
    });
    const open = await norm(
      w,
      { issuer: { entity: board }, citation: "Harbour notice 1", period: period(doc, "2020-01-01", null) },
      doc,
    );
    assert.deepEqual(bound(w, open, board, "2022-01-01"), {
      answer: "undetermined",
      why: "in_force_undetermined",
      restsOn: [{ issued: true }],
    });
  },

  // canon:jkdhqp — Otherwise a policy, a commitment included, or a standard is a benchmark, labeled "not binding on" the body
  // canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
  "unbound, a policy is a benchmark by its kind; a law only by a member's declaration, which never makes it bind":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const doc = captured(w);
      const policy = await norm(
        w,
        { kind: "policy", citation: "HSO 4/21", period: period(doc, "2020-01-01", "2030-12-31") },
        doc,
      );
      assert.deepEqual(bound(w, policy, board, "2022-01-01"), {
        answer: "benchmark",
        restsOn: [{ kindDefault: "benchmark" }],
      });
      const law = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
      const declared = await wrote(w, declareBenchmark, { norm: law.id, body: board, reason: "Compared against it." });
      assert.deepEqual(bound(w, law, board, "2022-01-01"), {
        answer: "benchmark",
        restsOn: [{ benchmark: declared.id }],
      });
      await wrote(w, withdrawFact, { fact: declared.id, reason: "No longer compared." });
      assert.equal(bound(w, law, board, "2022-01-01").answer, "undetermined");
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption binds from its start while the version is in force; before it, the kind's default; an undated start is undetermined":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const doc = captured(w);
      const actDoc = captured(w);
      const code = await norm(
        w,
        { kind: "standard", citation: "MHS 101", detail: {}, period: period(doc, "2010-01-01", "2030-12-31") },
        doc,
      );
      const resolution = await norm(w, { issuer: { entity: board }, citation: "Harbour notice 2" }, actDoc);
      const adoption = await wrote(w, recordAdoption, {
        norm: code.id,
        body: null,
        act: { norm: resolution.id },
        cites: whole(actDoc),
        from: { date: "2025-01-01" },
        detail: null,
        reason: "Adopted by resolution.",
      });
      assert.deepEqual(bound(w, code, board, "2025-01-01"), { answer: "binds", restsOn: [{ adoption: adoption.id }] });
      assert.deepEqual(bound(w, code, board, "2024-12-31"), {
        answer: "benchmark",
        restsOn: [{ adoption: adoption.id }, { kindDefault: "benchmark" }],
      });
      assert.equal(bound(w, code, board, "2031-01-01").answer, "benchmark");
      const undated = await event(w, null, "vote");
      const second = await wrote(w, recordAdoption, {
        norm: code.id,
        body: null,
        act: { norm: resolution.id },
        cites: whole(actDoc),
        from: { event: undated.id },
        detail: null,
        reason: "Adopted again at a meeting not yet dated.",
      });
      assert.deepEqual(bound(w, code, board, "2024-12-31"), {
        answer: "undetermined",
        why: "date_undetermined",
        restsOn: [{ adoption: adoption.id }, { adoption: second.id }],
      });
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption from a meeting that was put off or canceled binds from no day until the meeting's day is known": async (
    s,
  ) => {
    const w = await world(s);
    const board = await entity(w);
    const actDoc = captured(w);
    const code = await norm(w, { kind: "standard", citation: "MHS 100", detail: {} });
    const vote = await attestedEvent(w, actDoc, "2025-01-01", "vote");
    const adopting = {
      norm: code.id,
      body: board,
      act: { event: vote.id },
      cites: whole(actDoc),
      from: { event: vote.id },
      detail: null,
      reason: "Adopted at the meeting.",
    };
    const adoption = await wrote(w, recordAdoption, adopting);
    const days = () => value(adoptionsOf(w.norms, w.ctx.ann, code.id)).map((one) => one.start);
    assert.deepEqual(days(), [{ first: "2025-01-01", last: "2025-01-01" }]);
    const before = bound(w, code, board, "2025-02-01");
    for (const status of ["postponed", "canceled"] as const) {
      await stated(w, vote.id, status);
      assert.deepEqual(days(), [null]);
      assert.deepEqual(bound(w, code, board, "2025-02-01"), {
        answer: "undetermined",
        why: "date_undetermined",
        restsOn: [{ adoption: adoption.id }],
      });
      refusedWith(await act(w, recordAdoption, { ...adopting, from: { date: "2025-01-01" } }), "adopting_act_refused");
    }
    await stated(w, vote.id, "scheduled");
    assert.deepEqual(bound(w, code, board, "2025-02-01"), before);
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption stated to start on a day binds from it only while the meeting that adopts is not put off": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const [doc, actDoc] = [captured(w), captured(w)];
    const code = await norm(
      w,
      { kind: "standard", citation: "MHS 100", detail: {}, period: period(doc, "2010-01-01", "2030-12-31") },
      doc,
    );
    const vote = await attestedEvent(w, actDoc, "2025-01-01", "vote");
    const adoption = await wrote(w, recordAdoption, {
      norm: code.id,
      body: board,
      act: { event: vote.id },
      cites: whole(actDoc),
      from: { date: "2025-01-15" },
      detail: null,
      reason: "Adopted at the meeting.",
    });
    const days = () => value(adoptionsOf(w.norms, w.ctx.ann, code.id)).map((one) => one.start);
    const answers = () => ["2025-01-10", "2025-02-01"].map((day) => bound(w, code, board, day));
    const before = answers();
    assert.deepEqual([days(), before[1]?.answer], [[{ first: "2025-01-15", last: "2025-01-15" }], "binds"]);
    await stated(w, vote.id, "postponed");
    assert.deepEqual(days(), [null]);
    assert.deepEqual(answers(), [
      before[0],
      { answer: "undetermined", why: "date_undetermined", restsOn: [{ adoption: adoption.id }] },
    ]);
    await stated(w, vote.id, "scheduled");
    assert.deepEqual(answers(), before);
  },

  // canon:m1nrdd — An imposition binds from the imposing law's own in-force date
  "an imposition binds while both the imposing law and the norm are in force": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const lawDoc = captured(w);
    const code = await norm(
      w,
      { kind: "standard", citation: "MHS 101", detail: {}, period: period(doc, "2010-01-01", "2030-12-31") },
      doc,
    );
    const law = await norm(
      w,
      { kind: "statute", citation: "Harbour Act s. 4", period: period(lawDoc, "2022-01-01", "2030-12-31") },
      lawDoc,
    );
    const imposed = await wrote(w, recordImposition, {
      norm: code.id,
      body: board,
      by: { norm: law.id, path: null },
      cites: whole(lawDoc),
      reason: "The Act requires it.",
    });
    assert.deepEqual(bound(w, code, board, "2023-01-01"), { answer: "binds", restsOn: [{ imposition: imposed.id }] });
    assert.equal(bound(w, code, board, "2021-01-01").answer, "benchmark");
  },

  "a norm incorporated by a norm that binds the body binds it while its own version is in force": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const lawDoc = captured(w);
    const code = await norm(
      w,
      { kind: "standard", citation: "MHS 101", detail: {}, period: period(doc, "2010-01-01", "2030-12-31") },
      doc,
    );
    const bylaw = await norm(
      w,
      { issuer: { entity: board }, period: period(lawDoc, "2020-01-01", "2030-12-31") },
      lawDoc,
    );
    const relation = value(
      await writeRelation(w.layers.standards, w.ctx.ann, {
        kind: roleKinds(w.norms).incorporates as never,
        from: { norm: bylaw.id, path: null },
        to: { norm: code.id, path: null },
        cites: whole(lawDoc),
        effective: null,
        detail: { edition: "2018" },
        reason: "The bylaw incorporates the standard.",
        proposal: null,
      }),
    );
    assert.deepEqual(bound(w, code, board, "2022-01-01"), {
      answer: "binds",
      restsOn: [{ incorporatedBy: { relation: relation.id, norm: bylaw.id, restsOn: [{ issued: true }] } }],
    });
    assert.equal(bound(w, code, board, "2019-01-01").answer, "benchmark");
  },

  "binds and bindsAt refuse an unknown norm, an unknown body and a malformed date": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const n = await norm(w);
    refusedWith(
      binds(w.norms, w.ctx.ann, { norm: "STD-2026-9999" as never, body: board, date: "2025-01-01" }),
      "norm_unknown",
    );
    refusedWith(
      binds(w.norms, w.ctx.ann, { norm: n.id, body: "ENT-2026-9999" as never, date: "2025-01-01" }),
      "entity_unknown",
    );
    refusedWith(binds(w.norms, w.ctx.ann, { norm: n.id, body: board, date: "soon" }), "date_malformed");
    const answered = value(await act(w, bindsAt, { norm: n.id, body: board, date: "2025-01-01" }, w.ctx.assistant));
    assert.equal(answered.answer, "undetermined");
    refusedWith(await act(w, bindsAt, { norm: n.id, body: board }), "arguments_malformed");
    refusedWith(await act(w, bindsAt, { norm: n.id, body: board, date: "2025-1-1" }), "date_malformed");
  },

  // canon:t780te — Every norm's read lists whom it binds: each adoption, each imposition and each benchmark declaration
  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "whom a norm binds lists its adoptions, impositions and benchmarks, and commitments unread until the slot is filled":
    async (s) => {
      const w = await world(s);
      const board = await entity(w);
      const doc = captured(w);
      const actDoc = captured(w);
      const code = await norm(w, { kind: "standard", citation: "MHS 101", detail: {} }, doc);
      const resolution = await norm(
        w,
        { issuer: { entity: board }, kind: "statute", citation: "Harbour Act s. 5" },
        actDoc,
      );
      const adoption = await wrote(w, recordAdoption, {
        norm: code.id,
        body: null,
        act: { norm: resolution.id },
        cites: whole(actDoc),
        from: { date: "2025-01-01" },
        detail: null,
        reason: "Adopted.",
      });
      const imposition = await wrote(w, recordImposition, {
        norm: code.id,
        body: board,
        by: { norm: resolution.id, path: null },
        cites: whole(actDoc),
        reason: "Imposed.",
      });
      const benchmark = await wrote(w, declareBenchmark, { norm: code.id, body: board, reason: "Compared." });
      const whom = value(await act(w, whomItBinds, { norm: code.id }));
      assert.deepEqual(
        whom.adoptions.map((one) => one.id),
        [adoption.id],
      );
      assert.deepEqual(
        whom.impositions.map((one) => one.id),
        [imposition.id],
      );
      assert.deepEqual(
        whom.benchmarks.map((one) => one.id),
        [benchmark.id],
      );
      assert.deepEqual(whom.commitments, { unread: true });
      refusedWith(await act(w, whomItBinds, { norm: "STD-2026-9999" }), "norm_unknown");
      refusedWith(await act(w, whomItBinds, {}), "arguments_malformed");
    },

  "commitments are read through the registered reader, its refusal answered as refused": async (s) => {
    let closed: string | null = null;
    const w = await world(s, {
      before: (norms) =>
        value(
          registerCommitmentsReader(norms, (_ctx, n) =>
            n === closed ? { ok: false, code: "commitments_closed" as ForeignCode } : { ok: true, value: [] },
          ),
        ),
    });
    const doc = captured(w);
    const first = await norm(w, {}, doc);
    const second = await norm(w, {}, doc);
    const read = async (n: Norm) => value(await act(w, whomItBinds, { norm: n.id })).commitments;
    closed = first.id;
    const answers = [await read(first), await read(second)];
    assert.ok(answers.some((one) => "refused" in one && one.refused === "commitments_closed"));
    assert.ok(answers.some((one) => Array.isArray(one)));
  },

  // canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
  "an adoption whose act is a norm the viewer may not see is neither read nor listed": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const code = await norm(
      w,
      { kind: "standard", citation: "MHS 101", detail: {}, period: period(doc, "2010-01-01", "2030-12-31") },
      doc,
    );
    const policy = await norm(
      w,
      { kind: "policy", citation: "HSO 4/21", issuer: { entity: board }, restrictedTo: [PROJECT_A] },
      hidden,
    );
    await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: policy.id },
      cites: whole(hidden),
      from: { date: "2025-01-01" },
      detail: null,
      reason: "Adopted by the confidential order.",
    });
    assert.equal(value(await act(w, whomItBinds, { norm: code.id })).adoptions.length, 1);
    assert.equal(value(await act(w, whomItBinds, { norm: code.id }, w.ctx.bo)).adoptions.length, 0);
    // The layers' synchronous read answers the same adoptions, to each as its sight allows.
    const seen = value(adoptionsOf(w.norms, w.ctx.ann, code.id));
    assert.deepEqual(
      seen.map((one) => [one.adoption.act, one.start]),
      [[{ norm: policy.id }, { first: "2025-01-01", last: "2025-01-01" }]],
    );
    assert.deepEqual(value(adoptionsOf(w.norms, w.ctx.bo, code.id)), []);
    refusedWith(adoptionsOf(w.norms, w.ctx.bo, policy.id), "norm_unknown");
    const first = seen[0];
    if (first === undefined) assert.fail("an adoption is read");
    await wrote(w, withdrawFact, { fact: first.adoption.id, reason: "Recorded in error." });
    assert.deepEqual(value(adoptionsOf(w.norms, w.ctx.ann, code.id)), []);
    await wrote(w, recordAdoption, {
      norm: code.id,
      body: null,
      act: { norm: policy.id },
      cites: whole(hidden),
      from: { date: "2025-01-01" },
      detail: null,
      reason: "Adopted by the confidential order.",
    });
    assert.equal(bound(w, code, board, "2025-06-01").answer, "binds");
    const toBo = value(binds(w.norms, w.ctx.bo, { norm: code.id, body: board, date: "2025-06-01" }));
    assert.deepEqual(toBo, { answer: "benchmark", restsOn: [{ kindDefault: "benchmark" }] });
  },

  // canon:3by4rc — Measure
  // canon:rp75ea — A norm is a measure only when its text is held and the viewer may read it, and whatever judges an act asks that first
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  "a norm is a measure only when its text is held and the viewer may read it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const hidden = captured(w, { restrictedTo: [PROJECT_A] });
    const n = await norm(w, {}, doc);
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.bo, n.id)), { measure: true });
    const cited = await wrote(w, declareNorm, declaration([], { held: { state: "cited", citedBy: whole(doc) } }));
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.ann, cited.id)), { measure: false, why: "text_not_held" });
    const fenced = await released(w, whole(hidden));
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.ann, fenced.id)), { measure: true });
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.bo, fenced.id)), { measure: false, why: "text_unread" });
    const room = await norm(w, { kind: "standard", citation: "MHS 101", detail: { access: "reading_room" } }, doc);
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.bo, room.id)), { measure: true });
    assert.deepEqual(value(isMeasure(w.norms, w.ctx.assistant, room.id)), { measure: false, why: "text_unread" });
    refusedWith(isMeasure(w.norms, w.ctx.ann, "STD-2026-9999" as never), "norm_unknown");
  },
});
