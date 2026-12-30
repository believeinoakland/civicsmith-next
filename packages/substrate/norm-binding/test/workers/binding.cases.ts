// Whether a norm binds a body on a date, computed from the record at each read; whom a norm binds, with the
// commitments under contracts read through the slot.
import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { declareNorm, type Norm, roleKinds, writeRelation } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptionsOf,
  bindingTurnsOn,
  binds,
  bindsAt,
  bindsWithout,
  bodiesBound,
  declareBenchmark,
  recordAdoption,
  recordImposition,
  registerCommitmentsReader,
  whomItBinds,
  withdrawBinding,
} from "../../contract.ts";
import {
  act,
  attestedEvent,
  captured,
  declaration,
  entity,
  event,
  expunged,
  givesWay,
  norm,
  on,
  PROJECT_A,
  page,
  refusedWith,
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

const bound = (w: World, n: Norm, body: string, date: string) => {
  const { removed, ...answered } = value(
    binds(w.bindings, w.ctx.ann, { path: null, norm: n.id, body: body as never, date }),
  );
  assert.deepEqual(removed, []);
  return answered;
};

/** Records that one norm incorporates another, citing the first's text, and answers the relation's id. */
async function takesIn(w: World, from: Norm, to: Norm): Promise<string> {
  const text = from.held.state === "text" ? from.held.text : [];
  const written = await writeRelation(w.layers.standards, w.ctx.ann, {
    kind: roleKinds(w.norms).incorporates as never,
    from: { norm: from.id, path: null },
    to: { norm: to.id, path: null },
    cites: text[0] as never,
    effective: null,
    detail: { edition: "2018" },
    reason: "It takes the other in.",
    proposal: null,
  });
  return value(written).id;
}

/** A board, a bylaw of its own that is in force, and a maker of standards in force from 2010 to the day given. */
async function chain(w: World) {
  const board = await entity(w);
  const dated = async (over: Record<string, unknown>, start: string, end: string): Promise<Norm> => {
    const doc = captured(w);
    return norm(w, { ...over, period: period(doc, start, end) }, doc);
  };
  return {
    board,
    bylaw: await dated({ issuer: { entity: board } }, "2020-01-01", "2030-12-31"),
    code: (citation: string, end = "2030-12-31") =>
      dated({ kind: "standard", citation, detail: {} }, "2010-01-01", end),
  };
}

export const Cases = casesObject({
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "a norm binds the body that issued it while it is in force; of another body that is undetermined": async (s) => {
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

  // canon:jkdhqp — Otherwise whether a policy or a standard binds the body is undetermined, and it is a benchmark only where the record shows that or a member declared it one
  // canon:0fxjfx — A member may declare a comparison a benchmark, and a declaration never makes a norm bind
  "nothing recorded, whether a policy or a law binds is undetermined; either is a benchmark by a member's declaration alone, which never makes it bind":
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
        answer: "undetermined",
        why: "not_recorded",
        restsOn: [{ kindDefault: "undetermined" }],
      });
      const law = await norm(w, { period: period(doc, "2020-01-01", "2030-12-31") }, doc);
      for (const { id } of [policy, law]) {
        const answer = () =>
          value(binds(w.bindings, w.ctx.ann, { path: null, norm: id, body: board, date: "2022-01-01" }));
        const declared = await wrote(w, declareBenchmark, { norm: id, body: board, reason: "Compared against it." });
        assert.deepEqual(answer(), { answer: "benchmark", restsOn: [{ benchmark: declared.id }], removed: [] });
        await wrote(w, withdrawBinding, { fact: declared.id, reason: "No longer compared." });
        assert.equal(answer().answer, "undetermined");
      }
    },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption binds from its start while the version is in force; before it, and once the version ended, nothing recorded does; an undated start is undetermined":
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
        takes: { whole: true },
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
        answer: "undetermined",
        why: "not_recorded",
        restsOn: [{ adoption: adoption.id }, { kindDefault: "undetermined" }],
      });
      const later = bound(w, code, board, "2031-01-01");
      assert.equal(later.answer === "undetermined" && later.why, "not_recorded");
      const undated = await event(w, null, "vote");
      const second = await wrote(w, recordAdoption, {
        takes: { whole: true },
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
      takes: { whole: true },
      norm: code.id,
      body: board,
      act: { event: vote.id },
      cites: whole(actDoc),
      from: { event: vote.id },
      detail: null,
      reason: "Adopted at the meeting.",
    };
    const adoption = await wrote(w, recordAdoption, adopting);
    const days = () => value(adoptionsOf(w.bindings, w.ctx.ann, code.id)).map((one) => one.start);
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
      takes: { whole: true },
      norm: code.id,
      body: board,
      act: { event: vote.id },
      cites: whole(actDoc),
      from: { date: "2025-01-15" },
      detail: null,
      reason: "Adopted at the meeting.",
    });
    const days = () => value(adoptionsOf(w.bindings, w.ctx.ann, code.id)).map((one) => one.start);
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

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "an adoption whose event is dated only as by a day binds from that day": async (s) => {
    const w = await world(s);
    const { board, bylaw, code: standard } = await chain(w);
    const code = await standard("MHS 100");
    const by = await event(w, { value: "../2020-06-01", precision: "edtf", zone: "America/Halifax" } as never, "vote");
    await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: bylaw.id },
      cites: bylaw.held.state === "text" ? bylaw.held.text[0] : null,
      from: { event: by.id },
      detail: null,
      reason: "Adopted some time before June 2020.",
    });
    assert.deepEqual(
      ["2020-05-31", "2020-06-01", "2025-01-01"].map((day) => bound(w, code, board, day).answer),
      ["undetermined", "binds", "binds"],
    );
    const [held] = value(adoptionsOf(w.bindings, w.ctx.ann, code.id));
    assert.deepEqual(held?.start, { first: null, last: "2020-06-01" });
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
      takes: { whole: true },
      norm: code.id,
      body: board,
      by: { norm: law.id, path: null },
      cites: whole(lawDoc),
      reason: "The Act requires it.",
    });
    assert.deepEqual(bound(w, code, board, "2023-01-01"), { answer: "binds", restsOn: [{ imposition: imposed.id }] });
    assert.equal(bound(w, code, board, "2021-01-01").answer, "undetermined");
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
    assert.equal(bound(w, code, board, "2019-01-01").answer, "undetermined");
  },

  "binds and bindsAt refuse an unknown norm, an unknown body and a malformed date": async (s) => {
    const w = await world(s);
    const board = await entity(w);
    const n = await norm(w);
    refusedWith(
      binds(w.bindings, w.ctx.ann, { path: null, norm: "STD-2026-9999" as never, body: board, date: "2025-01-01" }),
      "norm_unknown",
    );
    refusedWith(
      binds(w.bindings, w.ctx.ann, { path: null, norm: n.id, body: "ENT-2026-9999" as never, date: "2025-01-01" }),
      "entity_unknown",
    );
    refusedWith(binds(w.bindings, w.ctx.ann, { path: null, norm: n.id, body: board, date: "soon" }), "date_malformed");
    const answered = value(await act(w, bindsAt, { norm: n.id, body: board, date: "2025-01-01" }, w.ctx.assistant));
    assert.equal(answered.answer, "undetermined");
    refusedWith(await act(w, bindsAt, { norm: n.id, body: board }), "arguments_malformed");
    refusedWith(await act(w, bindsAt, { norm: n.id, body: board, date: "2025-1-1" }), "date_malformed");
  },

  // canon:t780te — Every norm's read lists whom it binds: each adoption, imposition, reliance and benchmark declaration, and each office outside it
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
        takes: { whole: true },
        norm: code.id,
        body: null,
        act: { norm: resolution.id },
        cites: whole(actDoc),
        from: { date: "2025-01-01" },
        detail: null,
        reason: "Adopted.",
      });
      const imposition = await wrote(w, recordImposition, {
        takes: { whole: true },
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
      before: (bindings) =>
        value(
          registerCommitmentsReader(bindings, (_ctx, n) =>
            n === closed
              ? { ok: false, code: "commitments_closed" as ForeignCode }
              : { ok: true, value: { commitments: [], removed: [] } },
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
      takes: { whole: true },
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
    const seen = value(adoptionsOf(w.bindings, w.ctx.ann, code.id));
    assert.deepEqual(
      seen.map((one) => [one.adoption.act, one.start]),
      [[{ norm: policy.id }, { first: "2025-01-01", last: "2025-01-01" }]],
    );
    assert.deepEqual(value(adoptionsOf(w.bindings, w.ctx.bo, code.id)), []);
    refusedWith(adoptionsOf(w.bindings, w.ctx.bo, policy.id), "norm_unknown");
    const first = seen[0];
    if (first === undefined) assert.fail("an adoption is read");
    await wrote(w, withdrawBinding, { fact: first.adoption.id, reason: "Recorded in error." });
    assert.deepEqual(value(adoptionsOf(w.bindings, w.ctx.ann, code.id)), []);
    await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: code.id,
      body: null,
      act: { norm: policy.id },
      cites: whole(hidden),
      from: { date: "2025-01-01" },
      detail: null,
      reason: "Adopted by the confidential order.",
    });
    assert.equal(bound(w, code, board, "2025-06-01").answer, "binds");
    const toBo = value(binds(w.bindings, w.ctx.bo, { path: null, norm: code.id, body: board, date: "2025-06-01" }));
    assert.deepEqual(toBo, {
      answer: "undetermined",
      why: "not_recorded",
      restsOn: [{ kindDefault: "undetermined" }],
      removed: [],
    });
  },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "a norm reached by two ways binds by either, whichever is read first, and its own basis is named once": async (s) => {
    const w = await world(s);
    const { board, code, bylaw } = await chain(w);
    const [ended, standing] = [await code("MHS 200", "2020-12-31"), await code("MHS 201")];
    const asked = await code("MHS 300");
    const [taken, takenToo] = [await takesIn(w, bylaw, ended), await takesIn(w, bylaw, standing)];
    const [first, second] = [await takesIn(w, ended, asked), await takesIn(w, standing, asked)];
    const by = (relation: string, from: Norm, restsOn: unknown) => ({
      incorporatedBy: { relation, norm: from.id, restsOn },
    });
    assert.deepEqual(bound(w, asked, board, "2022-01-01"), {
      answer: "binds",
      restsOn: [
        by(first, ended, [by(taken, bylaw, [{ issued: true }])]),
        by(second, standing, [by(takenToo, bylaw, null)]),
      ],
    });
  },

  // canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
  "a norm out of force on the day binds nobody, whatever adoption, law or incorporating norm can't be told": async (
    s,
  ) => {
    const w = await world(s);
    const { board, code, bylaw } = await chain(w);
    const ended = await code("MHS 200", "2020-12-31");
    const untold = await wrote(w, declareNorm, {
      ...declaration(whole(captured(w)), { citation: "Harbour Act s. 4", kind: "statute", issuer: { entity: board } }),
    });
    const [cites] = untold.held.state === "text" ? untold.held.text : [];
    const undated = await event(w, null, "vote");
    const adoption = await wrote(w, recordAdoption, {
      takes: { whole: true },
      norm: ended.id,
      body: null,
      act: { norm: untold.id },
      cites,
      from: { event: undated.id },
      detail: null,
      reason: "Adopted at a meeting not yet dated.",
    });
    const imposed = {
      takes: { whole: true },
      norm: ended.id,
      body: board,
      by: { norm: untold.id, path: null },
      cites,
      reason: "It says so.",
    };
    const imposition = await wrote(w, recordImposition, imposed);
    const relation = await takesIn(w, untold, ended);
    assert.deepEqual(bound(w, ended, board, "2022-01-01"), {
      answer: "undetermined",
      why: "not_recorded",
      restsOn: [
        { adoption: adoption.id },
        { imposition: imposition.id },
        { incorporatedBy: { relation, norm: untold.id, restsOn: [{ issued: true }] } },
        { kindDefault: "undetermined" },
      ],
    });
    const inForce = bound(w, ended, board, "2015-01-01");
    assert.equal(
      inForce.answer === "undetermined" && inForce.why,
      "date_undetermined",
      "in force, each of them decides",
    );
    // Nor does what can't be told of it reach what it incorporates.
    const further = await code("MHS 300");
    await takesIn(w, ended, further);
    const beyond = bound(w, further, board, "2022-01-01");
    assert.equal(beyond.answer === "undetermined" && beyond.why, "not_recorded");
    assert.equal(bound(w, bylaw, board, "2022-01-01").answer, "binds");
  },

  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  "norms that incorporate one another bind only by what stands outside the circle, and each names its basis once":
    async (s) => {
      const w = await world(s);
      const { board, code, bylaw } = await chain(w);
      const [one, two] = [await code("MHS 200"), await code("MHS 201")];
      const there = await takesIn(w, one, two);
      const back = await takesIn(w, two, one);
      const by = (relation: string, from: Norm, restsOn: unknown) => ({
        incorporatedBy: { relation, norm: from.id, restsOn },
      });
      assert.deepEqual(bound(w, one, board, "2022-01-01"), {
        answer: "undetermined",
        why: "not_recorded",
        restsOn: [by(back, two, [by(there, one, null)]), { kindDefault: "undetermined" }],
      });
      const relation = await takesIn(w, bylaw, one);
      assert.deepEqual(bound(w, one, board, "2022-01-01"), {
        answer: "binds",
        restsOn: [by(back, two, [by(there, one, null)]), by(relation, bylaw, [{ issued: true }])],
      });
      assert.deepEqual(bound(w, two, board, "2022-01-01"), {
        answer: "binds",
        restsOn: [by(there, one, [by(back, two, null), by(relation, bylaw, [{ issued: true }])])],
      });
    },

  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  "on what it turns whether a norm binds is told of the bodies meant alone, by each norm that leads there": async (
    s,
  ) => {
    const w = await world(s);
    const { board, code } = await chain(w);
    const other = await entity(w);
    const [asked, near, far] = [await code("MHS 300"), await code("MHS 301"), await code("MHS 302")];
    await takesIn(w, near, asked);
    await takesIn(w, far, near);
    await takesIn(w, asked, far);
    const doc = captured(w);
    const its = { kind: "statute", citation: "Harbour Act s. 4", period: period(doc, "2000-01-01", "2030-12-31") };
    const law = await norm(w, its, doc);
    const [cites, reason] = [whole(doc), "It says so."];
    const by = { norm: law.id, path: null };
    const imposed = await wrote(w, recordImposition, {
      takes: { whole: true },
      norm: far.id,
      body: board,
      by,
      cites,
      reason,
    });
    const { id: start } = await attestedEvent(w, doc, "2024-02-01");
    const { id: vote } = await attestedEvent(w, doc, "2024-01-10", "vote");
    const adopted = (norm: Norm, body: string) =>
      wrote(w, recordAdoption, {
        takes: { whole: true },
        norm: norm.id,
        body,
        act: { event: vote },
        cites,
        from: { event: start },
        detail: null,
        reason,
      });
    const own = await adopted(near, board);
    const elsewhere = await adopted(asked, other);
    const turns = (...bodies: readonly string[]) =>
      value(bindingTurnsOn(w.bindings, w.ctx.ann, asked.id, (body) => bodies.includes(body), []));
    type Ids = readonly string[];
    type Fact = { readonly id: string; readonly body: string; readonly imposed?: true };
    const on = ({ id }: Norm, takenBy: Norm, facts: readonly Fact[] = [], laws: Ids = [], events: Ids = []) => ({
      norm: id,
      facts: facts.map(({ id: fact, body, imposed: is }) => ({
        ...{ fact, is: is === undefined ? "adoption" : "imposition", body, allOf: null, document: doc },
      })),
      lines: [],
      // Of the norm's own force, and of the law's: each day on which it turns, and the day before.
      days: [
        ...(laws.length > 0 ? ["1999-12-31", "2000-01-01"] : []),
        ...["2009-12-31", "2010-01-01", "2030-12-31", "2031-01-01"],
      ],
      laws,
      // No portion of any is held, so each says it by the whole.
      provisions: [...laws, takenBy.id].map((by) => ({ norm: by, path: null })),
      events,
      reversals: [],
    });
    const boards = [on(near, far, [own], [], [start, vote]), on(far, asked, [{ ...imposed, imposed: true }], [law.id])];
    assert.deepEqual(turns(board), [on(asked, near), ...boards]);
    const adoptedElsewhere = on(asked, near, [elsewhere], [], [start, vote]);
    assert.deepEqual(turns(other), [adoptedElsewhere, on(near, far), on(far, asked)]);
    assert.deepEqual(turns(board, other), [adoptedElsewhere, ...boards]);

    // By the adoption alone, by the imposition alone, and by neither.
    const without = (...left: Ids) => {
      const ask = { path: null, norm: asked.id, body: board, date: "2024-06-03" };
      return value(bindsWithout(w.bindings, w.ctx.ann, ask, new Set(left))).answer;
    };
    assert.deepEqual([without(), without(own.id), without(vote), without(law.id)], Array(4).fill("binds"));
    for (const left of [[own.id, imposed.id], [vote, law.id], [near.id]]) assert.notEqual(without(...left), "binds");
    await wrote(w, withdrawBinding, { fact: elsewhere.id, reason });
    assert.deepEqual(turns(board, other), [on(asked, near), ...boards]);

    const [away, astray] = [await entity(w), await entity(w)];
    await wrote(w, declareBenchmark, { norm: asked.id, body: away, reason });
    await wrote(w, declareBenchmark, { norm: near.id, body: astray, reason });
    const { bylaw } = await chain(w);
    await takesIn(w, bylaw, far);
    const named = value(bodiesBound(w.bindings, w.ctx.ann, asked.id));
    const issuer = "entity" in bylaw.issuer ? bylaw.issuer.entity : null;
    const each = new Map(named.map(({ body, binds }) => [body, binds]));
    const all = new Map<unknown, boolean>([
      [board, true],
      [issuer, true],
      [away, false],
    ]);
    assert.deepEqual(each, all, "a benchmark counts of the norm itself");
  },

  // canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
  // canon:tnxf4b — The removal of cited material is never silent
  "what was recorded for an office counts for the one it was corrected to, and for it no more once that is taken back":
    async (s) => {
      const w = await world(s);
      const [former, office] = [await entity(w), await entity(w)];
      const [doc, letter, removing] = [captured(w), captured(w), captured(w)];
      await expunged(w, removing, { ground: "confidential" });
      const of = (over: object, held = doc) =>
        norm(w, { ...over, period: period(doc, "2010-01-01", "2030-12-31") }, held);
      const standard = (citation: string) => of({ kind: "standard", citation, detail: {} });
      const issued = await of({ issuer: { entity: former } });
      const law = await of({ kind: "statute", citation: "Harbour Act s. 4", issuer: { entity: former } }, letter);
      const [adopted, imposed, compared] = [await standard("MHS 1"), await standard("MHS 2"), await standard("MHS 3")];
      const [cites, reason] = [whole(letter), "It says so."];
      const adopting = {
        takes: { whole: true },
        act: { norm: law.id },
        cites,
        from: { date: "2025-01-01" },
        detail: null,
        reason,
      };
      const own = await wrote(w, recordAdoption, { norm: adopted.id, body: null, ...adopting });
      const by = { norm: law.id, path: null };
      const its = await wrote(w, recordImposition, {
        takes: { whole: true },
        norm: imposed.id,
        body: former,
        by,
        cites,
        reason,
      });
      await wrote(w, declareBenchmark, { norm: compared.id, body: former, reason });
      const answers = (body: string) =>
        [issued, adopted, imposed, compared].map((one) => bound(w, one, body, "2026-06-01").answer);
      const [counted, nothing] = [
        ["binds", "binds", "binds", "benchmark"],
        ["undetermined", "undetermined", "undetermined", "undetermined"],
      ];
      assert.deepEqual([answers(former), answers(office)], [counted, nothing]);
      const again = { norm: compared.id, body: office, ...adopting };
      refusedWith(await act(w, recordAdoption, again), "adopting_act_refused");

      w.corrected.set(former, office);
      assert.deepEqual([answers(former), answers(office)], [counted, counted]);
      const ask = { path: null, norm: adopted.id, body: office, date: "2026-06-01" };
      for (const left of [own.id, former])
        assert.equal(value(bindsWithout(w.bindings, w.ctx.ann, ask, new Set([left]))).answer, "undetermined");
      const byIssue = { ...ask, norm: issued.id };
      assert.equal(value(bindsWithout(w.bindings, w.ctx.ann, byIssue, new Set([former]))).answer, "undetermined");
      const turns = value(bindingTurnsOn(w.bindings, w.ctx.ann, imposed.id, (body) => body === office, []));
      assert.deepEqual(turns[0]?.facts, [
        { fact: its.id, is: "imposition", body: former, allOf: null, document: letter },
      ]);
      const adoptions = (body: EntityId) =>
        value(adoptionsOf(w.bindings, w.ctx.ann, adopted.id, body)).map(({ adoption }) => adoption.body);
      assert.deepEqual(
        [adoptions(office), adoptions(await entity(w))],
        [[former], []],
        "it names whom it was made for",
      );
      // The act's issuer is the office now, so an adoption may name it.
      assert.equal((await wrote(w, recordAdoption, again)).body, former);

      await givesWay(w, letter, removing);
      const gone = value(binds(w.bindings, w.ctx.ann, ask));
      assert.deepEqual([gone.answer, gone.removed.map(({ document }) => document)], ["undetermined", [letter]]);
      w.corrected.delete(former);
      assert.equal(bound(w, issued, office, "2026-06-01").answer, "undetermined");
      assert.deepEqual(value(binds(w.bindings, w.ctx.ann, ask)).removed, []);
    },
});
