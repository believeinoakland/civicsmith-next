// Each change of an occurrence's state, recorded append-only by the consumer `obligation-transitions` alone, and the
// reads of what was recorded: by date, the feed that reaches members once as "Noticed", and the live deadlines.
import assert from "node:assert/strict";
import { factsDue } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  liveDeadlines,
  matchOccurrence,
  type ObligationId,
  type OccurrenceKey,
  type OverduePosition,
  occurrencesOf,
  overdueNoticed,
  stateKnownOn,
  type Transition,
  transitionsOf,
  withdrawObligation,
} from "../../contract.ts";
import {
  act,
  at,
  declared,
  entity,
  event,
  fields,
  fireOnce,
  looked,
  norm,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** A duty triggered on 2 February and one on 20 February, both due 28 days on, declared on 1 March. */
async function twoDuties(w: World) {
  at(w, "2026-03-01T16:00:00Z");
  const clerk = await entity(w);
  const n = await norm(w);
  const early = await declared(w, fields(clerk, n));
  const late = await declared(
    w,
    fields(clerk, n, {
      trigger: { kind: "date", date: { value: "2026-02-20", precision: "day", zone: "America/Halifax" } },
    }),
  );
  return { clerk, n, early, late };
}

const all = async (w: World, over: Record<string, unknown> = {}) =>
  (
    await looked(w, transitionsOf, {
      obligation: null,
      occurrence: null,
      knownOn: null,
      after: null,
      limit: 500,
      ...over,
    })
  ).items;

export const Cases = casesObject({
  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:843ch5 — Who does what with obligations: the member, the system and the assistant
  "the consumer records each change of state once, by the system, and a firing repeated records nothing": async (s) => {
    const w = await world(s);
    const { early, late } = await twoDuties(w);
    await fireOnce(w);
    const first = await all(w);
    assert.deepEqual(
      first.map((t) => [t.obligation, t.state, t.cause]).sort(),
      [
        [early, "pending", "first_derived"],
        [late, "pending", "first_derived"],
      ].sort(),
    );
    assert.ok(first.every((t) => t.by === "scheduler" && t.asOf === "2026-03-01T16:00:00Z"));
    await fireOnce(w);
    assert.equal((await all(w)).length, 2);
    at(w, "2026-03-04T16:00:00Z");
    await fireOnce(w);
    const after = await all(w);
    assert.equal(after.length, 3);
    const passed = after.at(-1) as Transition;
    assert.deepEqual([passed.obligation, passed.state, passed.cause], [early, "overdue", "due_passed"]);
    assert.equal(passed.derivation.dueDate?.value, "2026-03-02");
    // What was recorded appears with the occurrence it belongs to.
    const read = await looked(w, occurrencesOf, {
      obligation: early,
      asOf: "2026-03-04T16:00:00Z",
      from: null,
      to: null,
    });
    assert.deepEqual(
      read.occurrences[0]?.transitions.map((t) => t.state),
      ["pending", "overdue"],
    );
  },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
  "overdue as known on a day stays readable beside a later match": async (s) => {
    const w = await world(s);
    const { early } = await twoDuties(w);
    await fireOnce(w);
    at(w, "2026-03-04T16:00:00Z");
    await fireOnce(w);
    const answer = await event(w, "communication", "2026-03-03", []);
    const key = (await all(w, { obligation: early }))[0]?.occurrence as OccurrenceKey;
    at(w, "2026-03-06T16:00:00Z");
    await wrote(w, matchOccurrence, {
      obligation: early,
      occurrence: key,
      event: answer.id,
      exception: null,
      payment: null,
      reason: "the answer came late",
    });
    await fireOnce(w);
    const recorded = await all(w, { obligation: early });
    assert.deepEqual(
      recorded.map((t) => [t.state, t.cause]),
      [
        ["pending", "first_derived"],
        ["overdue", "due_passed"],
        ["met_late", "matched"],
      ],
    );
    const known = (day: string) => value(stateKnownOn(w.obligations, w.ctx.ann, early as ObligationId, key, day));
    assert.equal(known("2026-03-05")?.state, "overdue");
    assert.equal(known("2026-03-06")?.state, "met_late");
    assert.equal(known("2026-02-28"), null);
    assert.deepEqual(
      (await all(w, { knownOn: "2026-03-05", obligation: early })).map((t) => t.state),
      ["pending", "overdue"],
    );
    refusedWith(stateKnownOn(w.obligations, w.ctx.ann, early as ObligationId, key, "5 March"), "date_malformed");
    refusedWith(
      stateKnownOn(w.obligations, w.ctx.ann, "DUT-x" as ObligationId, key, "2026-03-05"),
      "obligation_unknown",
    );
    refusedWith(
      stateKnownOn(
        w.obligations,
        w.ctx.ann,
        early as ObligationId,
        `OCC-${"0".repeat(32)}` as OccurrenceKey,
        "2026-03-05",
      ),
      "occurrence_unknown",
    );
  },

  "the transitions are read a page at a time, of an obligation and an occurrence, as the call may see them": async (
    s,
  ) => {
    const w = await world(s);
    const { early } = await twoDuties(w);
    const clerk = await entity(w, "office", "Treasurer");
    const hidden = await declared(w, fields(clerk, await norm(w, { kind: "policy", citation: "Policy 9" }, true)));
    await fireOnce(w);
    assert.equal((await all(w)).length, 3);
    assert.equal((await all(w)).filter((t) => t.obligation === hidden).length, 1);
    const bo = (
      await looked(
        w,
        transitionsOf,
        { obligation: null, occurrence: null, knownOn: null, after: null, limit: 500 },
        w.ctx.bo,
      )
    ).items;
    assert.equal(bo.length, 2, "the hidden obligation's transition is neither answered nor counted");
    const page = await looked(w, transitionsOf, {
      obligation: null,
      occurrence: null,
      knownOn: null,
      after: null,
      limit: 1,
    });
    assert.equal(page.items.length, 1);
    assert.notEqual(page.next, null);
    const rest = await all(w, { after: page.next });
    assert.equal(rest.length, 2);
    const key = (await all(w, { obligation: early }))[0]?.occurrence;
    assert.equal((await all(w, { occurrence: key })).length, 1);
    const ask = (over: Record<string, unknown>, ctx = w.ctx.ann) =>
      act(
        w,
        transitionsOf,
        { obligation: null, occurrence: null, knownOn: null, after: null, limit: 10, ...over },
        ctx,
      );
    refusedWith(await ask({ limit: 0 }), "arguments_malformed");
    refusedWith(await ask({ knownOn: "2026-3-5" }), "date_malformed");
    refusedWith(await ask({ after: "first" }), "position_malformed");
    refusedWith(await ask({ obligation: hidden }, w.ctx.bo), "obligation_unknown");
    value(await ask({ obligation: hidden }));
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  "an overdue occurrence reaches the feed once, as the call may see it": async (s) => {
    const w = await world(s);
    const { early, late } = await twoDuties(w);
    await fireOnce(w);
    at(w, "2026-03-04T16:00:00Z");
    await fireOnce(w);
    await fireOnce(w);
    const first = value(overdueNoticed(w.obligations, w.ctx.ann, null, 500));
    assert.deepEqual(
      first.items.map((t) => [t.obligation, t.state]),
      [[early, "overdue"]],
    );
    assert.notEqual(first.next, null);
    const none = value(overdueNoticed(w.obligations, w.ctx.ann, first.next, 500));
    assert.deepEqual(none.items, []);
    assert.equal(none.next, first.next);
    at(w, "2026-03-22T16:00:00Z");
    await fireOnce(w);
    const next = value(overdueNoticed(w.obligations, w.ctx.ann, first.next, 500));
    assert.deepEqual(
      next.items.map((t) => t.obligation),
      [late],
    );
    refusedWith(overdueNoticed(w.obligations, w.ctx.ann, null, 0), "arguments_malformed");
    refusedWith(overdueNoticed(w.obligations, w.ctx.ann, null, 501), "arguments_malformed");
    refusedWith(overdueNoticed(w.obligations, w.ctx.ann, 99_999 as OverduePosition, 10), "position_malformed");
    refusedWith(overdueNoticed(w.obligations, w.ctx.ann, -1 as OverduePosition, 10), "position_malformed");
  },

  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  "the live deadlines are the recorded occurrences left pending, overdue or undetermined, with what each is counted from":
    async (s) => {
      const w = await world(s);
      const { early, late } = await twoDuties(w);
      assert.deepEqual(value(liveDeadlines(w.obligations)(w.ctx.ann)), [], "nothing recorded, nothing live");
      await fireOnce(w);
      const live = value(liveDeadlines(w.obligations)(w.ctx.ann));
      assert.equal(live.length, 2);
      for (const one of live) {
        assert.match(one.deadline, /^OCC-/);
        assert.equal(one.ask.basis, "rule");
      }
      const key = (await all(w, { obligation: early }))[0]?.occurrence;
      const answer = await event(w, "communication", "2026-02-25", []);
      await wrote(w, matchOccurrence, {
        obligation: early,
        occurrence: key,
        event: answer.id,
        exception: null,
        payment: null,
        reason: "answered",
      });
      await fireOnce(w);
      assert.deepEqual(
        value(liveDeadlines(w.obligations)(w.ctx.ann)).map((one) => one.deadline),
        [(await all(w, { obligation: late }))[0]?.occurrence],
      );
      await wrote(w, withdrawObligation, { obligation: late, reason: "repealed" });
      assert.deepEqual(value(liveDeadlines(w.obligations)(w.ctx.ann)), []);
      // Time reads them through its slot, and none refused.
      assert.deepEqual(value(await act(w, factsDue, { after: null, limit: 10 }, w.ctx.ada)).read.refused, []);
    },
});
