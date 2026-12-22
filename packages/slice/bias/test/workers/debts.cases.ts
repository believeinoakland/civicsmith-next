// Bias debt: raised, restated and settled by the consumer; settled by a member and by work re-made; how a read tells
// work not yet compared from work that owes nothing; and what a caller who may not see the work is told.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type BiasDebt,
  biasDebtSettlements,
  biasDebts,
  type DebtFeedPosition,
  type DebtStands,
  debtOf,
  debtsRaised,
  judgeRemake,
  type LensStamp,
  moveBiasSet,
  readBiasDebt,
  registerWorkOrder,
  remakeFinished,
  resolveBiasDebt,
  reviseBiasSet,
  type SetWritten,
  stampLens,
  withdrawBiasAdoption,
  workFinished,
} from "../../contract.ts";
import {
  act,
  adopt,
  adoptedSet,
  BUDGET,
  content,
  expungeWords,
  finished,
  fireOnce,
  inForce,
  metered,
  nth,
  OVERSIGHT,
  RUN,
  refusedWith,
  statement,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const run = (id: string) => ({ kind: RUN, id });
const owed = (w: World, id: string, ctx = w.ctx.ann) => debtOf(w.bias, ctx, run(id));
const stands = (w: World, id: string): DebtStands | undefined => owed(w, id)?.stands;
function debt(w: World, id: string, ctx = w.ctx.ann): BiasDebt {
  const held = owed(w, id, ctx)?.debt ?? null;
  if (held === null) assert.fail("the work has a debt");
  return held;
}
const stamp = (w: World, project: Id<string> | null = null) => stampLens(w.bias, w.ctx.scheduler, project);
/** Gives the set's one statement new words, which moves every lens it is in; the same words give the same lens. */
async function reword(w: World, set: SetWritten, from: number, text: string): Promise<LensStamp> {
  const next = content([statement({ id: nth(1), text })]);
  await wrote(
    w,
    reviseBiasSet,
    { set: set.set, from, content: next, standsAt: "adopted", reason: "Clearer." },
    w.ctx.ada,
  );
  return stamp(w);
}
const withdraw = (w: World, set: string) =>
  wrote(w, withdrawBiasAdoption, { set, project: null, reason: "Not for us." }, w.ctx.ada);
const markOf = ({ lens }: LensStamp) => (lens.inForce === true ? lens.fingerprint : null);
const resolve = (w: World, id: string, now: LensStamp, over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
  act(w, resolveBiasDebt, { ...run(id), now: markOf(now), reason: "It does not bear on this.", ...over }, ctx);
const settlements = (w: World, id: string) => debt(w, id).settlements.map((one) => one.settled);
/** Fires until neither consumer has work. */
async function settleAll(w: World): Promise<number> {
  for (let n = 1; n < 50; n++) if ((await fireOnce(w)).ran.length === 0) return n - 1;
  assert.fail("the consumers come to rest");
}

const ONE = "Read this office's figures beside the audited ones.";

export const Cases = casesObject({
  // canon:gsevcv — When a lens changes, existing work carries bias debt
  // canon:kgyv0r — Old work stays honest as written because it cites its manifest
  "a lens that changes raises a debt on the work made under it, with how the two lenses differ": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [
      statement(),
      statement({ text: "Look twice." }),
      statement({ text: "Look thrice." }),
    ]);
    const then = stamp(w);
    finished(w, "r1", then);
    await settleAll(w);
    assert.deepEqual(owed(w, "r1"), { stands: "none", debt: null });
    const next = content([
      statement({ id: nth(1), text: "Read them against the audit." }),
      statement({ id: nth(2), text: "Look twice." }),
      statement({ text: "Ask who signed." }),
    ]);
    await wrote(
      w,
      reviseBiasSet,
      { set: set.set, from: 1, content: next, standsAt: "adopted", reason: "Clearer." },
      w.ctx.ada,
    );
    // Until the pass has compared it, it is never told as owing nothing.
    assert.deepEqual(owed(w, "r1"), { stands: "not_compared", debt: null });
    const raisedAt = w.clock.now();
    await settleAll(w);
    assert.equal(stands(w, "r1"), "open");
    const at = (n: number) => ({ set: set.set, statement: nth(n) });
    const held = debt(w, "r1");
    assert.deepEqual([held.then, held.now, held.open, held.settlements], [then, stamp(w), true, []]);
    assert.deepEqual(held.difference, { added: [at(4)], removed: [at(3)], changed: [at(1)] });
    assert.equal(Date.parse(held.raisedAt), raisedAt);
    assert.deepEqual(value(await act(w, readBiasDebt, run("r1"))), { stands: "open", debt: held });
  },

  // canon:thxehm — A sweep over unchanged lenses changes nothing
  "a pass over unchanged lenses changes nothing, and an idle instance is not woken": async (state) => {
    const w = await world(state);
    assert.equal(await settleAll(w), 0);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    await reword(w, set, 1, "Other words.");
    await settleAll(w);
    const before = debtsRaised(w.bias, w.ctx.ann, null, 10);
    assert.equal(before.debts.length, 1);
    assert.deepEqual((await fireOnce(w)).ran, []);
    await workFinished(w.bias);
    assert.deepEqual((await fireOnce(w)).ran, []);
    assert.deepEqual(debtsRaised(w.bias, w.ctx.ann, null, 10), before);
    assert.deepEqual(debtsRaised(w.bias, w.ctx.ann, before.next, 10), { debts: [], next: before.next });
  },

  // canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
  "work whose lens was not recorded is undetermined, unfinished work says so, and neither owes": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "unstamped", null);
    finished(w, "unknown", { project: null, lens: { inForce: null } });
    finished(w, "open", stamp(w), { finished: false });
    await reword(w, set, 1, "Other words.");
    await settleAll(w);
    assert.deepEqual(owed(w, "unstamped"), { stands: "undetermined", debt: null });
    assert.deepEqual(owed(w, "unknown"), { stands: "undetermined", debt: null });
    assert.deepEqual(owed(w, "open"), { stands: "unfinished", debt: null });
  },

  // canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
  // canon:hwvywx — Every settlement is appended, never rewritten
  "a lens that moves back settles the debt by nobody's act, and one that moves on raises a new one": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    await reword(w, set, 1, "Other words.");
    await settleAll(w);
    const first = debt(w, "r1").raisedAt;
    // Moved again while open, it is restated and keeps its age.
    w.clock.advance(1000);
    const third = await reword(w, set, 2, "Third words.");
    assert.equal(stands(w, "r1"), "not_compared");
    await settleAll(w);
    assert.deepEqual([debt(w, "r1").raisedAt, debt(w, "r1").now], [first, third]);
    w.clock.advance(1000);
    const back = await reword(w, set, 3, ONE);
    await settleAll(w);
    assert.equal(stands(w, "r1"), "settled");
    const [settled] = debt(w, "r1").settlements;
    assert.deepEqual(settled, { at: settled?.at, then: debt(w, "r1").then, now: back, settled: "lens_returned" });
    w.clock.advance(1000);
    await reword(w, set, 4, "Third words.");
    await settleAll(w);
    const again = debt(w, "r1");
    assert.deepEqual([again.open, settlements(w, "r1")], [true, ["lens_returned"]]);
    assert.ok(again.raisedAt > first);
  },

  "no lens in force is a lens like any other to compare with": async (state) => {
    const w = await world(state);
    finished(w, "before", stamp(w));
    const set = await inForce(w, [statement()]);
    finished(w, "after", stamp(w));
    await settleAll(w);
    assert.deepEqual([stands(w, "before"), stands(w, "after")], ["open", "none"]);
    assert.deepEqual(debt(w, "before").difference?.added, [{ set: set.set, statement: nth(1) }]);
    await withdraw(w, set.set);
    await settleAll(w);
    assert.deepEqual([stands(w, "before"), stands(w, "after")], ["settled", "open"]);
    assert.equal(value(await resolve(w, "after", stamp(w))).written.open, false);
  },

  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  // canon:e25vqf — A debt goes to the work product's member and its project's owners
  "a member it goes to resolves a debt with a reason; others are refused by name": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w, OVERSIGHT), { project: OVERSIGHT });
    finished(w, "nobody", stamp(w), { member: null });
    finished(w, "unowed", null);
    const now = await reword(w, set, 1, "Other words.");
    await settleAll(w);
    assert.deepEqual(debt(w, "r1").to, ["ann", "ada"]);
    assert.deepEqual(debt(w, "nobody").to, []);
    refusedWith(await resolve(w, "r1", now, {}, w.ctx.sessionless), "not_a_member");
    refusedWith(await resolve(w, "r1", now, {}, w.ctx.assistant), "assistant_fenced");
    refusedWith(await resolve(w, "r1", now, {}, w.ctx.eve), "debt_not_yours");
    refusedWith(await resolve(w, "r1", now, {}, w.ctx.bo), "debt_unknown");
    refusedWith(await resolve(w, "unowed", now), "debt_unknown");
    refusedWith(await resolve(w, "never", now), "debt_unknown");
    refusedWith(await resolve(w, "r1", { project: null, lens: { inForce: false } }), "debt_restated");
    refusedWith(await resolve(w, "r1", now, { reason: " " }), "reason_missing");
    refusedWith(await resolve(w, "r1", now, { reason: "x".repeat(4001) }), "reason_over");
    refusedWith(await act(w, resolveBiasDebt, run("r1")), "arguments_malformed");
    // One who has left is sent nothing.
    w.inactive.add("ann");
    assert.deepEqual(debt(w, "r1").to, ["ada"]);
    w.inactive.delete("ann");
    const settled = value(await resolve(w, "r1", now, { reason: "x".repeat(4000) })).written;
    assert.equal(settled.open, false);
    const [one] = settled.settlements;
    assert.deepEqual(one?.settled === "resolved" && [one.by, one.reason.length], ["ann", 4000]);
    refusedWith(await resolve(w, "r1", now), "debt_settled");
    // What goes to nobody, any member who sees it may settle; and an administrator may settle what they see.
    assert.equal(value(await resolve(w, "nobody", now, {}, w.ctx.bo)).written.open, false);
  },

  // canon:d3m8t0 — Where a work's lens was not recorded or cannot be read, nothing is raised or settled
  "while the lens now in force cannot be read, a debt is undetermined and nobody settles it": async (state) => {
    const w = await world(state);
    finished(w, "r1", stamp(w));
    const set = await inForce(w, [statement()]);
    const now = stamp(w);
    await settleAll(w);
    assert.equal(stands(w, "r1"), "open");
    await expungeWords(w, set.set);
    await settleAll(w);
    assert.equal(stands(w, "r1"), "undetermined");
    assert.deepEqual([debt(w, "r1").open, debt(w, "r1").settlements, debt(w, "r1").difference], [true, [], null]);
    refusedWith(await resolve(w, "r1", now), "lens_unreadable");
  },

  // canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
  "an administrator settles a debt they may see that goes to somebody else": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    const now = await reword(w, set, 1, "Other words.");
    await settleAll(w);
    assert.deepEqual(debt(w, "r1").to, ["ann"]);
    refusedWith(await resolve(w, "r1", now, {}, w.ctx.bo), "debt_not_yours");
    const [one] = value(await resolve(w, "r1", now, {}, w.ctx.ada)).written.settlements;
    assert.equal(one?.settled === "resolved" && one.by, "ada");
  },

  // canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
  "a lens that came back is nobody's to resolve, before the pass has recorded it too": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    const second = await reword(w, set, 1, "Second words.");
    await settleAll(w);
    refusedWith(await resolve(w, "r1", await reword(w, set, 2, ONE)), "debt_settled");
    await settleAll(w);
    assert.deepEqual(settlements(w, "r1"), ["lens_returned"]);
    // Nor is one that came back to a difference resolved already.
    await reword(w, set, 3, "Second words.");
    await settleAll(w);
    value(await resolve(w, "r1", second));
    await reword(w, set, 4, "Third words.");
    await settleAll(w);
    refusedWith(await resolve(w, "r1", await reword(w, set, 5, "Second words.")), "debt_settled");
    await settleAll(w);
    assert.deepEqual(settlements(w, "r1"), ["lens_returned", "resolved", "lens_returned"]);
  },

  // canon:fq134w — A member is not asked the same question twice
  "a difference a member resolved is not asked again, though the lens moved on and came back": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    const second = await reword(w, set, 1, "Second words.");
    await settleAll(w);
    value(await resolve(w, "r1", second));
    await reword(w, set, 2, "Third words.");
    await settleAll(w);
    assert.deepEqual([stands(w, "r1"), settlements(w, "r1")], ["open", ["resolved"]]);
    await reword(w, set, 3, "Second words.");
    await settleAll(w);
    assert.deepEqual([stands(w, "r1"), settlements(w, "r1")], ["settled", ["lens_returned", "resolved"]]);
  },

  // canon:tqsw90 — Three recorded acts settle a bias debt, and none clears it silently
  "work re-made under the lens now in force settles the debt, once, and no other does": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    const old = stamp(w);
    finished(w, "r1", old);
    const now = await reword(w, set, 1, "Other words.");
    const told = (id: string) => value(remakeFinished(w.bias, run(id)));
    const not = (why: string) => ({ discharged: false, why });
    finished(w, "same", now, { remakes: "r1" });
    assert.deepEqual(told("same"), not("no_open_debt"));
    w.works.held.length = 1;
    await settleAll(w);
    finished(w, "plain", now);
    finished(w, "running", now, { remakes: "r1", finished: false });
    finished(w, "elsewhere", old, { remakes: "r1" });
    finished(w, "unknown", null, { remakes: "r1" });
    finished(w, "other", now, { remakes: "r1", over: "INQ-2026-0002" as Id<string> });
    assert.deepEqual(told("plain"), not("remade_nothing"));
    assert.deepEqual(told("running"), not("not_finished"));
    assert.deepEqual(told("elsewhere"), not("other_lens"));
    assert.deepEqual(told("unknown"), not("lens_undetermined"));
    assert.equal(told("other").discharged, false);
    refusedWith(remakeFinished(w.bias, run("never")), "work_product_unknown");
    refusedWith(remakeFinished(w.bias, { kind: "report" as typeof RUN, id: "r1" }), "work_product_unknown");
    assert.equal(stands(w, "r1"), "open");
    finished(w, "again", now, { remakes: "r1" });
    assert.deepEqual(told("again"), { discharged: true, remade: run("r1") });
    assert.deepEqual(told("again"), not("no_open_debt"));
    const [settled] = debt(w, "r1").settlements;
    assert.deepEqual(settled, { at: settled?.at, then: old, now, settled: "rerun", by: run("again") });
    // To who may not see the work that settled it, it was settled by a rerun and not by which.
    w.works.unseen.add("ann:again");
    const [unsaid] = debt(w, "r1").settlements;
    assert.deepEqual(unsaid?.settled === "rerun" && unsaid.by, null);
    await settleAll(w);
    assert.deepEqual(settlements(w, "r1"), ["rerun"]);
  },

  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "work re-made that nobody told of is found by the pass, before or after the debt is raised": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    const old = stamp(w);
    finished(w, "r1", old);
    finished(w, "r2", old);
    const now = await reword(w, set, 1, "Other words.");
    finished(w, "again1", now, { remakes: "r1" });
    await settleAll(w);
    assert.deepEqual([settlements(w, "r1"), stands(w, "r1"), stands(w, "r2")], [["rerun"], "settled", "open"]);
    finished(w, "again2", now, { remakes: "r2" });
    await settleAll(w);
    assert.deepEqual([settlements(w, "r2"), stands(w, "r2")], [["rerun"], "settled"]);
  },

  // canon:p45szj — The re-run link is the opener's own word, and its refusals are named
  "the link to the work re-made is refused by name: itself, one not seen, and one made elsewhere": async (state) => {
    const w = await world(state);
    const over = "INQ-2026-0001" as Id<string>;
    finished(w, "r1", null);
    finished(w, "hidden", null, { project: BUDGET });
    const opening = { kind: RUN, id: "r2", over, project: null, remakes: "r1" };
    const judge = (change: Partial<typeof opening> | { project: typeof OVERSIGHT }) =>
      judgeRemake(w.bias, w.ctx.ann, { ...opening, ...change });
    assert.deepEqual(judge({}), { ok: true, value: true });
    refusedWith(judge({ id: "r1" }), "remakes_itself");
    for (const remakes of ["hidden", "never"]) refusedWith(judge({ remakes }), "remade_unknown");
    refusedWith(judge({ kind: "report" as typeof RUN }), "remade_unknown");
    refusedWith(judge({ over: "INQ-2026-0002" as Id<string> }), "remade_elsewhere");
    refusedWith(judge({ project: OVERSIGHT }), "remade_elsewhere");
  },

  // canon:bws1me — A debt a viewer may not see answers as absent
  "a debt on work out of sight is absent from every read, uncounted, and answers as work not held": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "team", stamp(w), { member: null });
    finished(w, "hidden", stamp(w, BUDGET), { project: BUDGET, member: null });
    finished(w, "ours", stamp(w, OVERSIGHT), { project: OVERSIGHT });
    await reword(w, set, 1, "Other words.");
    await settleAll(w);
    assert.equal(owed(w, "hidden"), null);
    for (const id of ["hidden", "never"]) {
      refusedWith(await act(w, readBiasDebt, run(id)), "work_product_unknown");
      const args = { ...run(id), after: null, limit: 5 };
      refusedWith(await act(w, biasDebtSettlements, args), "work_product_unknown");
    }
    refusedWith(await act(w, readBiasDebt, { kind: "report", id: "team" }), "work_product_unknown");
    const list = async (project: string | null, ctx = w.ctx.ann) => {
      const seen: string[] = [];
      let after: string | null = null;
      do {
        const answer: { readonly items: readonly BiasDebt[]; readonly next: string | null } = value(
          await act(w, biasDebts, { project, open: true, after, limit: 1 }, ctx),
        );
        seen.push(...answer.items.map((one) => one.product.id));
        after = answer.next;
      } while (after !== null);
      return seen;
    };
    assert.deepEqual(await list(null), ["ours", "team"]);
    assert.deepEqual(await list(null, w.ctx.bo), ["hidden", "team"]);
    assert.deepEqual(await list(BUDGET), []);
    assert.deepEqual(await list(OVERSIGHT), ["ours"]);
    const feed = debtsRaised(w.bias, w.ctx.ann, null, 1);
    const rest = debtsRaised(w.bias, w.ctx.ann, feed.next, 5);
    assert.deepEqual(
      [...feed.debts, ...rest.debts].map((one) => one.product.id),
      ["team", "ours"],
    );
    // A position tells nothing, and one no longer known reads from the start.
    assert.doesNotMatch(String(feed.next), /^[0-9]+$/);
    assert.equal(debtsRaised(w.bias, w.ctx.ann, "1" as DebtFeedPosition, 5).debts.length, 2);
    refusedWith(await act(w, biasDebts, { project: null, open: true, after: "1", limit: 1 }), "position_malformed");
    refusedWith(await act(w, biasDebts, { project: null, open: true, after: null, limit: 0 }), "arguments_malformed");
  },

  "every settlement is paged, newest first, past those a debt is read with": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    let revision = 1;
    for (let n = 0; n < 3; n++)
      for (const text of [`Words ${n}.`, ONE]) {
        await reword(w, set, revision++, text);
        await settleAll(w);
      }
    const read = async (after: string | null) =>
      value(await act(w, biasDebtSettlements, { ...run("r1"), after, limit: 2 }));
    const first = await read(null);
    const rest = await read(first.next);
    assert.deepEqual([first.items.length, rest.items.length, rest.next], [2, 1, null]);
    assert.deepEqual([...first.items, ...rest.items], debt(w, "r1").settlements);
    refusedWith(await act(w, biasDebtSettlements, { ...run("r1"), after: "x", limit: 2 }), "position_malformed");
    refusedWith(await act(w, biasDebtSettlements, { ...run("r1"), after: null, limit: 201 }), "arguments_malformed");
    const settled = value(await act(w, biasDebts, { project: null, open: false, after: null, limit: 5 }));
    assert.deepEqual(
      settled.items.map((one) => one.product.id),
      ["r1"],
    );
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
  // canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
  "more work than a firing takes is compared over several, an open gap's first, and none is missed": async (state) => {
    const w = await world(state, {
      before: (bias) => {
        const serves = (over: string) =>
          over.endsWith("9") ? "objective_gap" : over.endsWith("8") ? "aspiration" : null;
        value(registerWorkOrder(bias, serves));
      },
    });
    const set = await inForce(w, [statement()]);
    const old = stamp(w);
    for (let n = 0; n < 230; n++)
      finished(w, `r${n}`, old, { over: `INQ-2026-000${n >= 220 ? 9 : n >= 210 ? 8 : 1}` as Id<string> });
    await reword(w, set, 1, "Other words.");
    await fireOnce(w);
    const raised = () => debtsRaised(w.bias, w.ctx.ann, null, 500).debts.map((one) => Number(one.product.id.slice(1)));
    assert.deepEqual(raised(), [
      ...Array.from({ length: 10 }, (_, n) => 220 + n),
      ...Array.from({ length: 10 }, (_, n) => 210 + n),
      ...raised().slice(20),
    ]);
    assert.equal(raised().length, 100);
    // What waited past a whole cadence goes ahead of work that serves a gap and came later.
    w.clock.advance(3_600_001);
    for (let n = 230; n < 250; n++) finished(w, `r${n}`, old, { over: "INQ-2026-0009" as Id<string> });
    await fireOnce(w);
    assert.ok(raised().every((n) => n < 230));
    assert.equal(await settleAll(w), 1);
    assert.deepEqual(
      [...raised()].sort((a, b) => a - b),
      Array.from({ length: 250 }, (_, n) => n),
    );
  },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a pass stopped between two writes, or before its mark, is taken up again and raises nothing twice": async (
    state,
  ) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    const old = stamp(w);
    for (let n = 0; n < 5; n++) finished(w, `r${n}`, old);
    await reword(w, set, 1, "Other words.");
    const stopAt = async (what: "page" | "piece", n: number) => {
      let left = n;
      w.works.asked = (asked) => {
        if (asked === what && --left < 0) throw new Error("stopped");
      };
      w.clock.advance(1000);
      assert.deepEqual((await fireOnce(w)).threw, ["bias-debt"]);
      w.works.asked = () => {};
    };
    const raised = () => debtsRaised(w.bias, w.ctx.ann, null, 10).debts.map((one) => one.product.id);
    await stopAt("piece", 2);
    assert.deepEqual(raised(), ["r0", "r1"]);
    const first = debtsRaised(w.bias, w.ctx.ann, null, 2);
    // The page asked for second is the one that says nothing is unread, just before the pass is marked complete.
    await stopAt("page", 1);
    assert.deepEqual(raised(), ["r0", "r1", "r2", "r3", "r4"]);
    w.clock.advance(1000);
    assert.equal((await fireOnce(w)).ran.map(String).includes("bias-debt"), true);
    assert.deepEqual(raised(), ["r0", "r1", "r2", "r3", "r4"]);
    assert.deepEqual(debtsRaised(w.bias, w.ctx.ann, null, 2), first);
    assert.equal(await settleAll(w), 0);
  },

  // canon:aqe6nw — What a consumer costs a team
  "what a firing and a page read does not grow with the work that waits or the debts held": async (given) => {
    const { state, rowsRead } = metered(given);
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    const old = stamp(w);
    for (let n = 0; n < 1200; n++) finished(w, `r${n}`, old);
    await reword(w, set, 1, "Other words.");
    const reading = async (work: () => unknown) => {
      const before = rowsRead();
      await work();
      return rowsRead() - before;
    };
    const firings: number[] = [];
    for (let n = 0; n < 12; n++) firings.push(await reading(() => fireOnce(w)));
    assert.equal(await settleAll(w), 0);
    const list = (project: string | null) =>
      reading(() => act(w, biasDebts, { project, open: true, after: null, limit: 1 }, w.ctx.ada));
    // A firing compares a hundred at some seven rows each, among the last as among the first.
    assert.ok(Math.max(...firings) < 1000, `rows read by each firing: ${firings.join(" ")}`);
    const pages = [
      await list(null),
      await list(OVERSIGHT),
      await reading(() => debtsRaised(w.bias, w.ctx.ann, null, 1)),
    ];
    assert.ok(Math.max(...pages) < 100, `rows read by a page of one: ${pages.join(" ")}`);
  },

  "a lens that moves while a pass is under way is compared from the start again": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    const old = stamp(w);
    for (let n = 0; n < 150; n++) finished(w, `r${n}`, old);
    await reword(w, set, 1, "Other words.");
    await fireOnce(w);
    const third = await reword(w, set, 2, "Third words.");
    await settleAll(w);
    const { debts } = debtsRaised(w.bias, w.ctx.ann, null, 500);
    assert.equal(debts.length, 150);
    for (const id of ["r0", "r149"]) assert.deepEqual([stands(w, id), debt(w, id).now], ["open", third]);
  },

  // canon:vdjs5z — Bias debt marks the work and never blocks it
  // canon:b85yvp — Nothing is refused because a lens exists or changed; only a set's own structure is
  "work that owes may be re-made, and sets written, adopted and retired, as any other": async (state) => {
    const w = await world(state);
    const set = await inForce(w, [statement()]);
    finished(w, "r1", stamp(w));
    await reword(w, set, 1, "Other words.");
    await settleAll(w);
    const over = "INQ-2026-0001" as Id<string>;
    const opening = { kind: RUN, id: null, over, project: null, remakes: "r1" };
    assert.deepEqual(judgeRemake(w.bias, w.ctx.ann, opening), { ok: true, value: true });
    const other = await adoptedSet(w, [statement()]);
    await adopt(w, other.set);
    await wrote(w, moveBiasSet, { set: other.set, revision: 1, to: "retired", reason: "Done." }, w.ctx.ada);
  },
});
