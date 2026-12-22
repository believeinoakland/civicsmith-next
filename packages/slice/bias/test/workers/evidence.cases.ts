// Evidence accruing to statements: the measure computed on its cadence, reported whichever way it cuts; a fall raised
// once and kept with a reason; and nothing in any of it that tells of an adoption the caller may not see.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  debtsRaised,
  type EvidenceFeedPosition,
  evidenceFallen,
  keepStatement,
  lensFor,
  MEASURE_CADENCE_HOURS,
  moveBiasSet,
  type Observation,
  reviseBiasSet,
  type SetWritten,
  type StatementEvidence,
  stampLens,
  statementEvidence,
  withdrawBiasAdoption,
} from "../../contract.ts";
import {
  act,
  adopt,
  adoptedSet,
  BUDGET,
  content,
  finished,
  fireOnce,
  inForce,
  metered,
  nth,
  OVERSIGHT,
  refusedWith,
  statement,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const MEASURE = {
  kind: "late_stage",
  scope: { entity: "ENT-2026-0900", progression: null },
  since: "2026-01-01",
  asks: { days: 21, stage: "minutes" },
};
const measured = (over: Record<string, unknown> = {}) =>
  statement({ text: "This office publishes minutes late.", measure: MEASURE, ...over });
const CADENCE = MEASURE_CADENCE_HOURS * 3_600_000;

const read = async (w: World, set: string, ctx = w.ctx.ann, n = 1) =>
  value(await act(w, statementEvidence, { set, statement: nth(n), after: null, limit: 10 }, ctx));
const evidence = async (w: World, set: string, ctx = w.ctx.ann): Promise<StatementEvidence> =>
  (await read(w, set, ctx)).evidence;
/** Computes the measure again a cadence on, with the figures given. */
async function computed(w: World, holds: number, of: number, undetermined = 0): Promise<void> {
  w.measures.figures = { holds, of, undetermined };
  w.clock.advance(CADENCE);
  await fireOnce(w);
}
const fallen = (w: World, ctx = w.ctx.ann, after: EvidenceFeedPosition | null = null) =>
  evidenceFallen(w.bias, ctx, after, 10);
const told = (w: World, ctx = w.ctx.ann) => fallen(w, ctx).fallen.map((one) => one.statement.set);
const keep = async (w: World, set: SetWritten, over: Record<string, unknown> = {}, ctx = w.ctx.ann) => {
  const { latest } = await evidence(w, set.set, w.ctx.ada);
  const args = {
    set: set.set,
    statement: nth(1),
    seen: latest?.at ?? "2026-12-21T17:30:00Z",
    reason: "It still holds.",
    ...over,
  };
  return act(w, keepStatement, args, ctx);
};

export const Cases = casesObject({
  // canon:xrdpye — A member's standing question that runs without a member's act only reads
  "reading what was raised or fell writes nothing, the first time a position is made included": async (given) => {
    const { state, rowsWritten } = metered(given);
    const w = await world(state);
    const old = stampLens(w.bias, w.ctx.scheduler, null);
    await inForce(w, [measured()]);
    finished(w, "r1", old);
    await fireOnce(w);
    await computed(w, 1, 41);
    const before = rowsWritten();
    assert.ok(before > 0);
    const [debts, evidence] = [debtsRaised(w.bias, w.ctx.ann, null, 5), fallen(w)];
    assert.deepEqual([debts.debts.length, evidence.fallen.length], [1, 1]);
    assert.ok(debts.next !== null && evidence.next !== null);
    assert.equal(rowsWritten(), before);
  },

  // canon:q38tsa — A measure is reported whichever way it cuts
  // canon:s8eqge — A measure never edits the statement
  "a measure is computed once its set is adopted, and again on its cadence, both standings shown": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [measured(), statement()]);
    const lens = lensFor(w.bias, w.ctx.ann, null);
    const at = { set: set.set, statement: nth(1) };
    const asked = { statement: at, asked: MEASURE, readable: true, fallen: false, kept: null };
    assert.deepEqual(await evidence(w, set.set), { ...asked, first: null, latest: null });
    await fireOnce(w);
    const first = { holds: 38, of: 41, undetermined: 0, at: (await evidence(w, set.set)).first?.at };
    assert.deepEqual(await evidence(w, set.set), { ...asked, first, latest: first });
    assert.deepEqual((await fireOnce(w)).ran, []);
    await computed(w, 45, 46);
    const risen = await evidence(w, set.set);
    assert.deepEqual([risen.first, risen.latest?.holds, risen.latest?.of, risen.fallen], [first, 45, 46, false]);
    assert.deepEqual(lensFor(w.bias, w.ctx.ann, null), lens);
    refusedWith(
      await act(w, statementEvidence, { set: set.set, statement: nth(2), after: null, limit: 1 }),
      "evidence_unknown",
    );
  },

  "a measure that cannot be computed says so and keeps its last standing; one that breaks stops no other": async (
    state,
  ) => {
    const w = await world(state);
    const set = await inForce(w, [measured()]);
    await fireOnce(w);
    w.measures.figures = null;
    w.clock.advance(CADENCE);
    await fireOnce(w);
    const unread = await evidence(w, set.set);
    assert.deepEqual([unread.readable, unread.latest?.holds], [false, 38]);
    w.measures.figures = "throws";
    const other = await inForce(w, [measured({ text: "This office answers late." })]);
    w.clock.advance(CADENCE);
    w.measures.computed.length = 0;
    assert.deepEqual((await fireOnce(w)).threw, ["bias-measures"]);
    assert.equal(w.measures.computed.length, 2);
    // Each is tried again only a cadence on.
    assert.deepEqual((await fireOnce(w)).ran, []);
    await computed(w, 3, 4);
    assert.equal((await evidence(w, other.set)).first?.of, 4);
  },

  // canon:aexa3z — A measure has fallen when the share of cases bearing the statement out is lower than when its words were adopted
  "a measure has fallen when the share of settled cases is lower than at the first, and not otherwise": async (
    state,
  ) => {
    const w = await world(state);
    const set = await inForce(w, [measured()]);
    w.measures.figures = { holds: 6, of: 10, undetermined: 2 };
    await fireOnce(w);
    for (const [holds, of, undetermined, fell] of [
      [3, 4, 0, false],
      [3, 5, 1, false],
      [74, 100, 0, true],
      [0, 5, 5, false],
      [0, 5, 4, true],
    ] as const) {
      await computed(w, holds, of, undetermined);
      const { latest, fallen } = await evidence(w, set.set);
      assert.deepEqual([latest?.holds, fallen], [holds, fell], `${holds} of ${of}, ${undetermined} untold`);
    }
  },

  // canon:ews8td — Decay is loud and never blocking
  // canon:fq134w — A member is not asked the same question twice
  "a fall is raised, kept with a reason at the figures read, and raised again only when the share falls below": async (
    state,
  ) => {
    const w = await world(state);
    const set = await inForce(w, [measured()]);
    await fireOnce(w);
    assert.deepEqual(told(w), []);
    refusedWith(await keep(w, set), "nothing_fallen");
    await computed(w, 30, 41);
    assert.deepEqual(told(w), [set.set]);
    refusedWith(await keep(w, set, {}, w.ctx.sessionless), "not_a_member");
    refusedWith(await keep(w, set, {}, w.ctx.assistant), "assistant_fenced");
    refusedWith(await keep(w, set, {}, w.ctx.cy), "capability_missing");
    refusedWith(await keep(w, set, { statement: nth(9) }), "evidence_unknown");
    refusedWith(await keep(w, set, { seen: "2026-12-20T00:00:00Z" }), "standing_stale");
    refusedWith(await keep(w, set, { seen: "yesterday" }), "arguments_malformed");
    refusedWith(await keep(w, set, { reason: "" }), "reason_missing");
    refusedWith(await keep(w, set, { reason: "x".repeat(2001) }), "reason_over");
    const { kept, fallen: still } = value(await keep(w, set)).written;
    assert.deepEqual([kept?.by, kept?.reason, kept?.standing.holds, still], ["ann", "It still holds.", 30, true]);
    assert.deepEqual(told(w), []);
    refusedWith(await keep(w, set), "nothing_fallen");
    await computed(w, 31, 41);
    assert.deepEqual(told(w), []);
    await computed(w, 29, 41);
    assert.deepEqual(told(w), [set.set]);
  },

  "new words start their evidence afresh, and words that come back keep their first standing": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [measured()]);
    await fireOnce(w);
    await computed(w, 30, 41);
    const revise = (from: number, over: Record<string, unknown>) =>
      wrote(
        w,
        reviseBiasSet,
        {
          set: set.set,
          from,
          content: content([measured({ id: nth(1), ...over })]),
          standsAt: "adopted",
          reason: "Clearer.",
        },
        w.ctx.ada,
      );
    await revise(1, { justification: "Counted by hand as well." });
    assert.equal((await evidence(w, set.set)).first?.holds, 38);
    await revise(2, { text: "This office publishes its minutes very late." });
    const fresh = await evidence(w, set.set);
    assert.deepEqual([fresh.first, fresh.latest, fresh.fallen], [null, null, false]);
    assert.deepEqual(told(w), []);
    const { next } = fallen(w);
    await revise(3, {});
    assert.deepEqual([(await evidence(w, set.set)).first?.holds, told(w)], [38, [set.set]]);
    assert.equal(fallen(w, w.ctx.ann, next).fallen.length, 1);
    await wrote(w, moveBiasSet, { set: set.set, revision: 4, to: "retired", reason: "Done." }, w.ctx.ada);
    assert.deepEqual(told(w), []);
    w.clock.advance(CADENCE);
    assert.deepEqual((await fireOnce(w)).ran.map(String).includes("bias-measures"), false);
  },

  // canon:67za9c — A project the viewer may not see answers as a project with no lens
  "a standing is the same whoever adopted the set, and a fall is told only where the caller sees it in force": async (
    state,
  ) => {
    const w = await world(state);
    const set = await adoptedSet(w, [measured()]);
    await fireOnce(w);
    const unadopted = await evidence(w, set.set);
    assert.equal(unadopted.first?.holds, 38);
    await computed(w, 30, 41);
    await adopt(w, set.set, BUDGET);
    assert.deepEqual(await evidence(w, set.set), await evidence(w, set.set, w.ctx.bo));
    assert.deepEqual([told(w), told(w, w.ctx.bo)], [[], [set.set]]);
    // Ann, who read before, is told once the team adopts it, and once only.
    const { next } = fallen(w);
    assert.equal(next, null);
    await adopt(w, set.set);
    const now = fallen(w);
    assert.equal(now.fallen.length, 1);
    await adopt(w, set.set, BUDGET);
    assert.deepEqual(fallen(w, w.ctx.ann, now.next), { fallen: [], next: now.next });
    assert.deepEqual(fallen(w), now);
    await wrote(w, withdrawBiasAdoption, { set: set.set, project: null, reason: "Not for us." }, w.ctx.ada);
    assert.deepEqual([told(w), told(w, w.ctx.bo)], [[], [set.set]]);
  },

  "a statement a project overrides is told of where it still stands": async (state) => {
    const w = await world(state);
    const team = await adoptedSet(w, [measured()]);
    await adopt(w, team.set, OVERSIGHT);
    await fireOnce(w);
    await computed(w, 30, 41);
    assert.deepEqual(told(w), [team.set]);
    const named = { overrides: { set: team.set, statement: nth(1) }, text: null };
    await inForce(w, [statement(named)], OVERSIGHT);
    assert.deepEqual(told(w), []);
  },

  // canon:ews8td — Decay is loud and never blocking
  // canon:67za9c — A project the viewer may not see answers as a project with no lens
  "a statement already fallen is told of anew when the words a level pinned are adopted, and there alone": async (
    state,
  ) => {
    const w = await world(state);
    const [pinned, other] = [await adoptedSet(w, [measured()]), await adoptedSet(w, [measured()])];
    const offer = async (from: number) => {
      const next = content([measured({ id: nth(1) })], { title: `Offered after ${from}` });
      await wrote(w, reviseBiasSet, { set: pinned.set, from, content: next, standsAt: "proposed", reason: "Better." });
    };
    const promote = (revision: number) =>
      wrote(w, moveBiasSet, { set: pinned.set, revision, to: "adopted", reason: "Agreed." }, w.ctx.ada);
    await offer(1);
    await adopt(w, pinned.set, BUDGET, 2);
    await fireOnce(w);
    await computed(w, 30, 41);
    await adopt(w, other.set);
    const [anns, bos] = [fallen(w), fallen(w, w.ctx.bo)];
    assert.deepEqual([told(w), told(w, w.ctx.bo)], [[other.set], [other.set]]);
    await promote(2);
    assert.deepEqual(
      fallen(w, w.ctx.bo, bos.next).fallen.map((one) => one.statement.set),
      [pinned.set],
    );
    assert.deepEqual(fallen(w, w.ctx.ann, anns.next), { fallen: [], next: anns.next });
    // Words in force all along are not told of again for being written anew.
    const { next } = fallen(w, w.ctx.bo);
    await offer(2);
    await promote(3);
    assert.deepEqual(fallen(w, w.ctx.bo, next), { fallen: [], next });
  },

  // canon:ews8td — Decay is loud and never blocking
  "a statement already fallen is told of anew whichever way what overrode it goes": async (state) => {
    const w = await world(state);
    const [team, other] = [await adoptedSet(w, [measured()]), await adoptedSet(w, [measured()])];
    await adopt(w, team.set, OVERSIGHT);
    const named = { overrides: { set: team.set, statement: nth(1) }, text: null };
    const over = await inForce(w, [statement(named)], OVERSIGHT);
    await fireOnce(w);
    await computed(w, 30, 41);
    await adopt(w, other.set);
    let { next } = fallen(w);
    const toldAfter = async (act: Promise<unknown>) => {
      await act;
      const read = fallen(w, w.ctx.ann, next);
      next = read.next;
      return read.fallen.map((one) => one.statement.set);
    };
    const revise = (from: number, statements: readonly unknown[]) =>
      wrote(
        w,
        reviseBiasSet,
        { set: over.set, from, content: content(statements), standsAt: "adopted", reason: "Clearer." },
        w.ctx.ada,
      );
    const reason = "Not for us.";
    assert.deepEqual(await toldAfter(Promise.resolve()), []);
    assert.deepEqual(
      await toldAfter(wrote(w, withdrawBiasAdoption, { set: over.set, project: OVERSIGHT, reason }, w.ctx.ada)),
      [team.set],
    );
    assert.deepEqual(await toldAfter(adopt(w, over.set, OVERSIGHT)), []);
    assert.deepEqual(await toldAfter(revise(1, [statement()])), [team.set]);
    assert.deepEqual(await toldAfter(revise(2, [statement({ id: nth(1), ...named })])), []);
    assert.deepEqual(
      await toldAfter(wrote(w, moveBiasSet, { set: over.set, revision: 3, to: "retired", reason }, w.ctx.ada)),
      [team.set],
    );
  },

  // canon:wvx380 — Revising a project's work needs a joined participant; adopting a bias set, an owner
  "a project's statement is kept by who joined it, and unseen it is one that is none": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [measured()], OVERSIGHT);
    await fireOnce(w);
    await computed(w, 30, 41);
    refusedWith(await keep(w, set, {}, w.ctx.eve), "not_a_participant");
    refusedWith(await keep(w, set, {}, w.ctx.bo), "evidence_unknown");
    const args = { set: set.set, statement: nth(1), after: null, limit: 1 };
    refusedWith(await act(w, statementEvidence, args, w.ctx.bo), "evidence_unknown");
    value(await keep(w, set));
  },

  // canon:mqr6sw — Observations the record generates attach to the statements they bear on
  "the cases a measure counts are answered beside it, a page at a time": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [measured()]);
    w.measures.cases = [
      { item: "EVT-2026-0001", bears: "out" },
      { item: "EVT-2026-0002", bears: "against" },
    ] as unknown as readonly Observation[];
    assert.deepEqual((await read(w, set.set, w.ctx.assistant)).observations, { items: w.measures.cases, next: null });
    const args = { set: set.set, statement: nth(1), limit: 1 };
    refusedWith(await act(w, statementEvidence, { ...args, after: "elsewhere" }), "position_malformed");
    refusedWith(await act(w, statementEvidence, { ...args, after: null, limit: 0 }), "arguments_malformed");
  },
});
