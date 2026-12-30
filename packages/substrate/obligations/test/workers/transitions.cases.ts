// Each change of an occurrence's state, recorded append-only by the consumer `obligation-transitions` alone, and the
// reads of what was recorded: by date, the feed that reaches members once as "Noticed", and the live deadlines.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  append,
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  read,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { factsDue } from "@civicsmith/substrate-calendar";
import type { Page } from "@civicsmith/substrate-entities";
import { attest, chooseGoverning, holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeLimits,
  liveDeadlines,
  type MeasuredEvidence,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  type ObligationId,
  type OccurrenceKey,
  type OverduePosition,
  occurrencesOf,
  overdueNoticed,
  reviseObligation,
  stateKnownOn,
  type Transition,
  transitionsFor,
  transitionsOf,
  withdrawObligation,
} from "../../contract.ts";
import { RUN, TRANSITION } from "../../src/tables.ts";
import {
  act,
  actor,
  at,
  day,
  declared,
  entity,
  event,
  fields,
  fireOnce,
  firePass,
  heldApart,
  heldFact,
  hiddenFact,
  looked,
  norm,
  PROJECT_A,
  PROJECT_B,
  PROJECTS_BETWEEN,
  payment,
  RULE,
  refusedWith,
  staleWhen,
  value,
  type World,
  world,
  writing,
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

/** A notice due three days before each vote of the selectboard, and its vote of 22 March. */
async function noticeOfVote(w: World) {
  const council = await entity(w, "body", "Selectboard");
  const vote = await event(w, "vote", "2026-03-22", [council]);
  const id = await declared(
    w,
    fields(council, await norm(w), {
      source: { kind: "dependency", why: "the notice must precede the vote" },
      trigger: { kind: "event", eventKind: "vote", entity: council },
      due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
    }),
  );
  return { id, vote };
}

const all = async (w: World, over: Record<string, unknown> = {}, ctx = w.ctx.ann) =>
  (
    await looked(
      w,
      transitionsOf,
      {
        obligation: null,
        occurrence: null,
        knownOn: null,
        after: null,
        limit: 500,
        ...over,
      },
      ctx,
    )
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
    assert.equal(
      value(
        stateKnownOn(
          w.obligations,
          w.ctx.ann,
          early as ObligationId,
          `OCC-${"0".repeat(32)}` as OccurrenceKey,
          "2026-03-05",
        ),
      ),
      null,
      "an occurrence with nothing recorded",
    );
    refusedWith(
      stateKnownOn(w.obligations, w.ctx.ann, early as ObligationId, "OCC-x" as OccurrenceKey, "2026-03-05"),
      "occurrence_unknown",
    );
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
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
    // A position is what the change says of itself, and one naming a change Bo may not see is one never made.
    const [first] = page.items;
    assert.deepEqual(JSON.parse(String(page.next)), [first?.obligation, first?.occurrence, first?.state, first?.asOf]);
    const whole = await all(w);
    const at = whole.findIndex((t) => t.obligation === hidden);
    const [one] = (await all(w, { obligation: hidden })) as [Transition];
    const withheld = JSON.stringify([one.obligation, one.occurrence, one.state, one.asOf]);
    assert.equal((await all(w, { after: withheld })).length, whole.length - at - 1);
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
    for (const after of ["first", "1", "[]", JSON.stringify([early, "OCC-x", "pending", first?.asOf])])
      refusedWith(await ask({ after }), "position_malformed");
    refusedWith(await ask({ after: withheld }, w.ctx.bo), "position_malformed");
    refusedWith(await ask({ obligation: hidden }, w.ctx.bo), "obligation_unknown");
    value(await ask({ obligation: hidden }));
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  // canon:m3nb22 — A count is a disclosure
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
    const [told] = first.items;
    assert.deepEqual(JSON.parse(String(first.next)), [told?.obligation, told?.occurrence, "overdue", told?.asOf]);
    const [begun] = await all(w, { obligation: late });
    const pending = JSON.stringify([begun?.obligation, begun?.occurrence, begun?.state, begun?.asOf]);
    assert.equal(begun?.state, "pending");
    for (const position of ["1", "x", pending])
      refusedWith(overdueNoticed(w.obligations, w.ctx.ann, position as OverduePosition, 10), "position_malformed");
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
  "changes of one occurrence recorded in the same second are each read once, a page at a time": async (s) => {
    const w = await world(s);
    const { early } = await twoDuties(w);
    await fireOnce(w);
    const [row] = value(read(heldApart(s), sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${early}`));
    assert.ok(row);
    const { write_order: _, ...begun } = row;
    writing(s, (tx) => {
      for (const [state, as_of] of [
        ["overdue", "2026-03-04T16:00:00Z"],
        ["pending", "2026-03-04T16:00:01Z"],
        ["overdue", "2026-03-04T16:00:02Z"],
      ] as const)
        value(append(tx, TRANSITION, { ...begun, state, as_of, recorded_at: "2026-03-04T16:00:03Z" }));
    });
    const whole = await all(w);
    assert.equal(whole.length, 5);
    const paged: Transition[] = [];
    for (let after: string | null = null; paged.length <= whole.length; ) {
      const page: Page<Transition> = await looked(w, transitionsOf, {
        obligation: null,
        occurrence: null,
        knownOn: null,
        after,
        limit: 1,
      });
      paged.push(...page.items);
      after = page.next;
      if (after === null) break;
    }
    assert.deepEqual(paged, whole);
    const first = value(overdueNoticed(w.obligations, w.ctx.ann, null, 1));
    const second = value(overdueNoticed(w.obligations, w.ctx.ann, first.next, 1));
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.asOf),
      ["2026-03-04T16:00:00Z", "2026-03-04T16:00:02Z"],
    );
    assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.ann, second.next, 1)).items, []);
  },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
  "a recurring duty adopted years ago still derives its latest occurrences, and one overdue still reaches members":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const [clerk, n] = [await entity(w), await norm(w)];
      const recurring = (rrule: string) => {
        const trigger = { kind: "recurrence", rrule, start: day("2026-01-15"), zone: "America/Halifax" };
        return declared(w, fields(clerk, n, { trigger, due: { basis: "window", date: null } }));
      };
      const monthly = await recurring("FREQ=MONTHLY;BYMONTHDAY=15");
      const daily = await recurring("FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR");
      at(w, "2030-02-15T16:00:00Z");
      const latest: (OccurrenceKey | undefined)[] = [];
      for (const [id, from] of [
        [monthly, "2028-02-17"],
        [daily, "2029-02-15"],
      ] as const) {
        const asked = { obligation: id, asOf: "2030-02-15T16:00:00Z", from: null, to: null };
        const read = await looked(w, occurrencesOf, asked);
        assert.deepEqual([read.from, read.unread], [from, []]);
        assert.equal(read.occurrences.at(-1)?.trigger.ref, "2030-02-15");
        latest.push(read.occurrences.find((one) => one.trigger.ref === "2030-01-15")?.key);
      }
      await firePass(w);
      const { items } = value(overdueNoticed(w.obligations, w.ctx.ann, null, 500));
      assert.ok(items.some((one) => one.occurrence === latest[0]));
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  "a notice due three days before a vote is a live deadline before it, and told overdue as its day passes, once":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-10T16:00:00Z");
      const { id, vote } = await noticeOfVote(w);
      await fireOnce(w);
      const live = () => value(liveDeadlines(w.obligations)(w.ctx.ann)).map((one) => one.ask);
      assert.deepEqual(live(), [
        { basis: "dependency", precedes: vote.id, lead: 3, why: "posted three days before the vote" },
      ]);
      const told = () => value(overdueNoticed(w.obligations, w.ctx.ann, null, 500)).items;
      assert.deepEqual(told(), []);
      at(w, "2026-03-20T16:00:00Z");
      await firePass(w);
      assert.deepEqual(
        told().map((one) => [one.obligation, one.cause, one.asOf, one.derivation.dueDate?.value]),
        [[id, "due_passed", "2026-03-20T16:00:00Z", "2026-03-19"]],
      );
      at(w, "2026-03-23T16:00:00Z");
      await firePass(w);
      assert.equal(told().length, 1, "the vote's own day tells nothing more");
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  "a duty due on a day stated before its vote, or years ahead of it, is a live deadline and told as that day passes":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-10T16:00:00Z");
      const [council, board, n] = [
        await entity(w, "body", "Selectboard"),
        await entity(w, "body", "Board"),
        await norm(w),
      ];
      await event(w, "vote", "2026-03-25", [council]);
      await event(w, "vote", "2028-10-01", [board]);
      const duty = (entity: string, due: unknown) =>
        declared(w, fields(council, n, { trigger: { kind: "event", eventKind: "vote", entity }, due }));
      const stated = await duty(council, { basis: "window", date: day("2026-03-19") });
      const long = await duty(board, { basis: "dependency", lead: 900, why: "the works must be done by the vote" });
      await firePass(w);
      assert.equal(value(liveDeadlines(w.obligations)(w.ctx.ann)).length, 2);
      const told = () => value(overdueNoticed(w.obligations, w.ctx.ann, null, 500)).items.map((one) => one.obligation);
      at(w, "2026-03-20T16:00:00Z");
      await firePass(w);
      assert.deepEqual(told(), [stated]);
      at(w, "2026-04-20T16:00:00Z");
      await firePass(w);
      assert.deepEqual(told(), [stated, long]);
    },

  // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
  "an occurrence recorded overdue before its vote is recorded anew once its rule counts on from the vote": async (
    s,
  ) => {
    const w = await world(s);
    at(w, "2026-03-20T16:00:00Z");
    const { id } = await noticeOfVote(w);
    await firePass(w);
    await wrote(w, reviseObligation, {
      obligation: id,
      changes: { due: { basis: "rule", rule: RULE, office: null } },
      reason: "The duty is to answer the vote.",
    });
    at(w, "2026-03-21T16:00:00Z");
    await firePass(w);
    assert.deepEqual(
      (await all(w, { obligation: id })).map((one) => [one.state, one.cause]),
      [
        ["overdue", "first_derived"],
        ["pending", "source_changed"],
      ],
    );
  },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a vote moved once its notice was recorded: the notice is told overdue by the vote's new day alone": async (s) => {
    const w = await world(s);
    at(w, "2026-03-10T16:00:00Z");
    const { id, vote } = await noticeOfVote(w);
    await fireOnce(w);
    const moved = await wrote(w, attest, {
      event: vote.id,
      attestation: { testimony: { basis: "The new agenda says so.", date: "2026-04-20" } },
    });
    const attestation = moved.attestations.find((one) => !one.governs)?.id;
    await wrote(w, chooseGoverning, { event: vote.id, attestation, reason: "The later agenda." });
    const states = async () =>
      (await all(w, { obligation: id })).map((one) => [one.state, one.derivation.dueDate?.value]);
    at(w, "2026-03-23T16:00:00Z");
    await firePass(w);
    assert.deepEqual(await states(), [["pending", "2026-03-19"]]);
    assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.ann, null, 500)).items, []);
    at(w, "2026-04-18T16:00:00Z");
    await firePass(w);
    assert.deepEqual(await states(), [
      ["pending", "2026-03-19"],
      ["overdue", "2026-04-17"],
    ]);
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
      // Calendar reads them through its slot, and none refused.
      assert.deepEqual(value(await act(w, factsDue, { after: null, limit: 10 }, w.ctx.ada)).read.refused, []);
    },
  // canon:y3fgrd — The recorded changes let a plan step wait on what was known on a day
  "an occurrence just derived, with nothing recorded yet, is known as nothing": async (s) => {
    const w = await world(s);
    const { early } = await twoDuties(w);
    const key = (
      await looked(w, occurrencesOf, { obligation: early, asOf: "2026-03-01T16:00:00Z", from: null, to: null })
    ).occurrences[0]?.key as OccurrenceKey;
    assert.equal(value(stateKnownOn(w.obligations, w.ctx.ann, early as ObligationId, key, "2026-03-01")), null);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
  // canon:35b01g — Transition, of an occurrence
  "a recorded change is answered only to a call that may see what it rests on: the match and the trigger": async (
    s,
  ) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const clerk = await entity(w);
    const vendor = await entity(w, "institution", "Harbour Waste Co.");
    const n = await norm(w);
    const term = await payment(w, clerk, vendor, "$5,000.00");
    const pay = await declared(
      w,
      fields(clerk, n, { performance: { act: "pay the hauler", moneyFacts: [term], reaches: [] } }),
    );
    await fireOnce(w);
    const key = (await all(w, { obligation: pay }))[0]?.occurrence as OccurrenceKey;
    // Paid from a document restricted to project A, which Ann sees and Bo does not; matched in the same second as the
    // last recorded change.
    const paid = await event(w, "payment", "2026-02-25", []);
    const fact = await payment(w, clerk, vendor, "$5,000.00", [paid.id], true);
    await wrote(w, matchOccurrence, {
      obligation: pay,
      occurrence: key,
      event: null,
      exception: null,
      payment: [fact],
      reason: "the warrant",
    });
    await fireOnce(w);
    assert.deepEqual(
      (await all(w, { obligation: pay })).map((t) => [t.state, t.cause]),
      [
        ["pending", "first_derived"],
        ["met", "matched"],
      ],
    );
    assert.deepEqual(
      (await all(w, { obligation: pay }, w.ctx.bo)).map((t) => t.state),
      ["pending"],
      "the payment Bo may not see is not shown through what was recorded",
    );
    const known = (ctx = w.ctx.ann) => value(stateKnownOn(w.obligations, ctx, pay as ObligationId, key, "2026-03-01"));
    assert.equal(known()?.state, "met");
    assert.equal(known(w.ctx.bo)?.state, "pending");
    at(w, "2026-03-04T16:00:00Z");
    const read = (ctx = w.ctx.ann) =>
      looked(w, occurrencesOf, { obligation: pay, asOf: "2026-03-04T16:00:00Z", from: null, to: null }, ctx);
    const bo = (await read(w.ctx.bo)).occurrences[0];
    assert.deepEqual([bo?.state, bo?.match], ["overdue", null]);
    assert.deepEqual(
      bo?.transitions.map((t) => t.state),
      ["pending"],
    );
    assert.deepEqual(
      (await read()).occurrences[0]?.transitions.map((t) => t.state),
      ["pending", "met"],
    );
    // A request Bo may not see triggers a duty to respond; what is recorded of it is withheld from him.
    w.fakes.requests = [{ ref: "REQ-1" as never, when: day("2026-02-02") as never, label: "request 1" }];
    w.fakes.withheldFrom.add("bo");
    const respond = await declared(w, fields(clerk, n, { trigger: { kind: "source", source: "requests" } }));
    await fireOnce(w);
    assert.deepEqual(
      (await all(w, { obligation: respond })).map((t) => t.state),
      ["overdue"],
    );
    assert.deepEqual(await all(w, { obligation: respond }, w.ctx.bo), []);
    // Whom something may go to by that change turns on the request too, which is named for whoever chooses.
    const [change = assert.fail("no change")] = await all(w, { obligation: respond });
    assert.deepEqual(changeLimits(w.obligations, w.ctx.ada, change), { limitedTo: [], item: "REQ-1" });
    const feed = value(overdueNoticed(w.obligations, w.ctx.ann, null, 500));
    assert.deepEqual(
      feed.items.map((t) => t.obligation),
      [respond],
    );
    assert.deepEqual(
      value(overdueNoticed(w.obligations, w.ctx.bo, null, 500)).items.map((t) => [t.obligation, t.cause]),
      [[pay, "due_passed"]],
      "to Bo it is overdue, and he is told so as anybody is",
    );
    assert.deepEqual(
      value(liveDeadlines(w.obligations)(w.ctx.ann)).map((one) => one.deadline),
      [(await all(w, { obligation: respond }))[0]?.occurrence],
    );
    assert.deepEqual(
      value(liveDeadlines(w.obligations)(w.ctx.bo)).map((one) => one.deadline),
      [key],
      "the payment hidden from Bo doesn't take the deadline from him",
    );
    // A position naming a transition Bo may not see is not one made for him.
    refusedWith(overdueNoticed(w.obligations, w.ctx.bo, feed.next, 500), "position_malformed");
    assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.ann, feed.next, 500)).items, []);
  },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a match taken back leaves a duty as it stood, told to whoever saw the match, and nothing of either act to whoever didn't":
    async (s) => {
      const w = await world(s);
      const { early, late } = await twoDuties(w);
      const { id: hidden } = await wrote(w, holdEvent, {
        kind: "communication",
        status: "scheduled",
        attestation: { datedFact: await hiddenFact(w, "2026-02-25"), passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      const read = async (obligation: string, asOf: string, ctx = w.ctx.ann) => {
        const { occurrences } = await looked(w, occurrencesOf, { obligation, asOf, from: null, to: null }, ctx);
        return occurrences[0] ?? assert.fail("no occurrence");
      };
      const seenByBo = async (obligation: string, asOf: string) => ({
        occurrence: await read(obligation, asOf, w.ctx.bo),
        changes: await all(w, { obligation }, w.ctx.bo),
        noticed: value(overdueNoticed(w.obligations, w.ctx.bo, null, 500)).items,
        live: value(liveDeadlines(w.obligations)(w.ctx.bo)),
      });
      const states = async (obligation: string) => (await all(w, { obligation })).map((t) => [t.state, t.cause]);
      const matching = (obligation: string, occurrence: string) => {
        const call = { obligation, occurrence, exception: null, payment: null };
        return {
          matched: { ...call, event: hidden, reason: "answered by letter" },
          back: { ...call, event: null, reason: "that letter answered another report" },
        };
      };

      // Taken back once its day had passed.
      await fireOnce(w);
      at(w, "2026-03-04T16:00:00Z");
      await fireOnce(w);
      const asOf = "2026-03-05T16:00:00Z";
      const before = await seenByBo(early, asOf);
      const { key } = before.occurrence;
      const { matched, back } = matching(early, key);
      refusedWith(await act(w, matchOccurrence, back), "nothing_matched");
      at(w, "2026-03-04T17:00:00Z");
      const match = await wrote(w, matchOccurrence, matched);
      await fireOnce(w);
      assert.equal((await read(early, asOf)).state, "met");
      assert.deepEqual(await seenByBo(early, asOf), before);
      refusedWith(await act(w, matchOccurrence, back, w.ctx.bo), "nothing_matched");
      at(w, "2026-03-04T18:00:00Z");
      const taken = await wrote(w, matchOccurrence, back);
      assert.deepEqual(taken, { match, reason: back.reason, by: "ann", at: "2026-03-04T18:00:00Z" });
      await fireOnce(w);
      await fireOnce(w);
      const now = await read(early, asOf);
      assert.deepEqual([now.state, now.match, now.matchTakenBack], ["overdue", null, taken]);
      assert.deepEqual(await states(early), [
        ["pending", "first_derived"],
        ["overdue", "due_passed"],
        ["met", "matched"],
        ["overdue", "source_changed"],
      ]);
      assert.deepEqual(await seenByBo(early, asOf), before);
      refusedWith(await act(w, matchOccurrence, back), "nothing_matched");

      // Taken back before its day: Bo is told once, as that passes.
      const pending = await seenByBo(late, asOf);
      const other = matching(late, pending.occurrence.key);
      await wrote(w, matchOccurrence, other.matched);
      await fireOnce(w);
      at(w, "2026-03-04T19:00:00Z");
      await wrote(w, matchOccurrence, other.back);
      await fireOnce(w);
      assert.deepEqual(await seenByBo(late, asOf), pending);
      at(w, "2026-03-22T16:00:00Z");
      await fireOnce(w);
      await fireOnce(w);
      const passed = await seenByBo(late, "2026-03-22T16:00:00Z");
      assert.deepEqual(
        passed.changes.map((t) => [t.state, t.cause]),
        [
          ["pending", "first_derived"],
          ["overdue", "due_passed"],
        ],
      );
      assert.deepEqual(
        passed.noticed.map((t) => t.obligation),
        [early, late],
      );
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "each is told what a duty comes to by the matches that they see, once, and nothing of another's: a match hidden, opened, taken back or over one they see":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const [clerk, n] = [await entity(w), await norm(w)];
      const duties = {
        opened: await declared(w, fields(clerk, n)),
        backBefore: await declared(w, fields(clerk, n)),
        backAsItPasses: await declared(w, fields(clerk, n)),
        backAfter: await declared(w, fields(clerk, n)),
        overSeen: await declared(w, fields(clerk, n)),
        overTakenBack: await declared(w, fields(clerk, n)),
        dated: await declared(w, fields(clerk, n)),
      };
      type Name = keyof typeof duties;
      const hidden = async () => ({ datedFact: await hiddenFact(w, "2026-02-25"), passage: null });
      const inConfidence = async () =>
        (
          await wrote(w, holdEvent, {
            ...{ kind: "communication", status: "scheduled", attestation: await hidden() },
            ...{ where: null, concerns: [], within: null },
          })
        ).id;
      const [letter, other] = [await inConfidence(), await inConfidence()];
      const open = (await event(w, "communication", "2026-02-26")).id;
      // In time by a document of Ann's project alone, and late by what all see.
      const late = (await event(w, "communication", "2026-03-03")).id;
      const { attestations } = await wrote(w, attest, { event: late, attestation: await hidden() });
      const attestation = attestations.find(({ by }) => "datedFact" in by)?.id;
      await wrote(w, chooseGoverning, { event: late, attestation, reason: "It tells the day." });

      const short: Record<string, string> = { pending: "p", met: "m", met_late: "l", overdue: "o" };
      const told = async (name: Name, ctx = w.ctx.ann) => {
        const changes = await all(w, { obligation: duties[name] }, ctx);
        const isLive = value(liveDeadlines(w.obligations)(ctx)).some((one) => one.deadline === changes[0]?.occurrence);
        const { items } = value(overdueNoticed(w.obligations, ctx, null, 500));
        const noticed = items.filter((one) => one.obligation === duties[name]).length;
        return `${changes.map((one) => short[one.state]).join("")} ${isLive ? "live" : "over"} ${noticed}`;
      };
      const after = async (now: string) => {
        at(w, now);
        await firePass(w);
        const both: Record<string, string[]> = {};
        for (const name of Object.keys(duties) as Name[]) both[name] = [await told(name), await told(name, w.ctx.bo)];
        return both;
      };
      const matching = async (name: Name, matched: string | null, ctx = w.ctx.ann) => {
        const occurrence = (await all(w, { obligation: duties[name] }))[0]?.occurrence;
        const call = { obligation: duties[name], occurrence, event: matched, exception: null, payment: null };
        await wrote(w, matchOccurrence, { ...call, reason: "As I read it." }, ctx);
      };

      const pending = ["p live 0", "p live 0"];
      assert.deepEqual(await after("2026-03-01T16:00:00Z"), {
        ...{ opened: pending, backBefore: pending, backAsItPasses: pending, backAfter: pending },
        ...{ overSeen: pending, overTakenBack: pending, dated: pending },
      });
      await matching("opened", other);
      for (const name of ["backBefore", "backAsItPasses", "backAfter"] as const) await matching(name, letter);
      for (const name of ["overSeen", "overTakenBack"] as const) await matching(name, open);
      const before = await after("2026-03-01T17:00:00Z");
      const [hers, both] = [
        ["pm over 0", "p live 0"],
        ["pm over 0", "pm over 0"],
      ];
      const matched = { opened: hers, backBefore: hers, backAsItPasses: hers, backAfter: hers };
      assert.deepEqual(before, { ...matched, overSeen: both, overTakenBack: both, dated: pending });

      await matching("backBefore", null);
      for (const name of ["overSeen", "overTakenBack"] as const) await matching(name, letter);
      assert.deepEqual(await after("2026-03-01T18:00:00Z"), { ...before, backBefore: ["pmp live 0", "p live 0"] });

      // The day passes, and one is taken back before the pass that finds it so.
      at(w, "2026-03-04T16:00:00Z");
      await matching("backAsItPasses", null);
      const [apart, passed] = [["pm over 0", "po live 1"], "po live 1"];
      const due = { opened: apart, backBefore: ["pmpo live 1", passed], backAsItPasses: apart, backAfter: apart };
      const asDue = { ...due, overSeen: both, overTakenBack: both, dated: [passed, passed] };
      assert.deepEqual(await after("2026-03-04T16:00:00Z"), asDue);
      const taken = ["pmo live 1", passed];
      const second = await after("2026-03-04T16:00:01Z");
      assert.deepEqual(second, { ...asDue, backAsItPasses: taken }, "told a second later, not to be of one instant");

      const testimony = { basis: "I have it too.", date: "2026-02-25" };
      await wrote(w, attest, { event: other, attestation: { testimony } });
      await matching("backAfter", null);
      await matching("overSeen", null, w.ctx.bo);
      await matching("overTakenBack", null);
      await matching("dated", late);
      const last = {
        ...{ opened: ["pm over 0", "pom over 1"], backBefore: ["pmpo live 1", passed] },
        ...{ backAsItPasses: taken, backAfter: taken },
        ...{ overSeen: ["pm over 0", "pmo live 1"], overTakenBack: ["pmo live 1", "pm over 0"] },
        dated: ["pom over 1", "pol over 1"],
      };
      assert.deepEqual(await after("2026-03-04T17:00:00Z"), last);
      const causes = async (name: Name, ctx = w.ctx.ann) =>
        (await all(w, { obligation: duties[name] }, ctx)).flatMap((one) => (one.state === "overdue" ? one.cause : []));
      const [change, day_] = [["source_changed"], ["due_passed"]];
      assert.deepEqual(
        [await causes("backBefore"), await causes("backAsItPasses"), await causes("backAfter")],
        [day_, change, change],
      );
      assert.deepEqual([await causes("backAsItPasses", w.ctx.bo), await causes("overSeen", w.ctx.bo)], [day_, change]);

      // While the days of the letter are worked out again it reads as if nobody saw it, and nothing is recorded by that.
      const putBack = staleWhen(s, letter);
      await after("2026-03-04T18:00:00Z");
      putBack();
      assert.deepEqual(await after("2026-03-04T19:00:00Z"), last);
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "nobody is told that a duty is late against what they see met it, or twice: in a fifth project, or where a table doesn't tell whom its payment is limited to":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
      const n = await norm(w);
      const eve = { ...w.ctx.bo, sight: { projects: [PROJECT_B], skeleton: [], administers: false } } as CallContext;
      const report = await declared(w, fields(clerk, n));
      const term = await payment(w, clerk, vendor);
      const paying = fields(clerk, n, { performance: { act: "pay", moneyFacts: [term], reaches: [] } });
      const [pay, paid] = [await declared(w, paying), await declared(w, paying)];
      const told = async (obligation: ObligationId, ...readers: CallContext[]) => {
        const out: unknown[] = [];
        for (const ctx of readers) {
          const { items } = value(overdueNoticed(w.obligations, ctx, null, 500));
          const asked = { obligation, occurrence: null, knownOn: null, after: null, limit: 50 };
          const changes = value(await transitionsFor(w.obligations, ctx, asked)).items;
          const states = changes.map((one) => one.state).join(" ");
          out.push([states, items.filter((one) => one.obligation === obligation).length]);
        }
        return out;
      };
      await firePass(w);
      const by = async (project: Id<string>) => ({
        datedFact: await heldFact(w, "2026-02-25", project),
        passage: null,
      });
      const seenIn = async (first: Id<string>, ...others: readonly Id<string>[]) => {
        const { id } = await wrote(
          w,
          holdEvent,
          {
            ...{ kind: "communication", status: "scheduled", attestation: await by(first) },
            ...{ where: null, concerns: [], within: null },
          },
          w.ctx.ada,
        );
        for (const one of others) await wrote(w, attest, { event: id, attestation: await by(one) }, w.ctx.ada);
        return id;
      };
      const matching = async (obligation: ObligationId, met: { event?: string; payment?: string[] }) => {
        const occurrence = (await all(w, { obligation }))[0]?.occurrence;
        const call = { obligation, occurrence, event: null, exception: null, payment: null, ...met };
        await wrote(w, matchOccurrence, { ...call, reason: "It did." }, w.ctx.ada);
      };
      await matching(report, { event: await seenIn(PROJECT_B) });
      await matching(report, { event: await seenIn(PROJECT_A, ...PROJECTS_BETWEEN) });
      const table = "c".repeat(64);
      const source = { tableRow: { table, row: "1", binding: "b".repeat(64) } };
      const ledger = await payment(w, clerk, vendor, "$1,000.00", [], false, undefined, source);
      await matching(pay, { payment: [await payment(w, clerk, vendor, "$1,000.00", [], true)] });
      await matching(pay, { payment: [ledger] });
      await matching(paid, { payment: [term] });
      w.fakes.boundIn.set(table, PROJECT_B);
      for (const now of ["2026-03-01T17:00:00Z", "2026-03-04T16:00:00Z", "2026-03-04T17:00:00Z"]) {
        at(w, now);
        await firePass(w);
      }
      assert.deepEqual(await told(report, w.ctx.ann, eve, w.ctx.bo), [
        ["pending met", 0],
        ["pending", 0],
        ["pending overdue", 1],
      ]);
      // Whoever doesn't see the table's payment is told nothing, since who does can't be told.
      assert.deepEqual(await told(pay, w.ctx.ada, eve, w.ctx.bo), [
        ["pending met", 0],
        ["pending met", 0],
        ["pending", 0],
      ]);

      // It is taken back, matched and taken back again; and once where another, that all see, stands under it.
      const [met, none] = [{ payment: [ledger] }, {}];
      const acts = [
        [none, met],
        [met, none],
        [none, null],
      ] as const;
      for (const [at_, [ofPay, ofPaid]] of acts.entries()) {
        at(w, `2026-03-04T18:0${at_}:00Z`);
        await matching(pay, ofPay);
        if (ofPaid !== null) await matching(paid, ofPaid);
        await firePass(w);
      }
      assert.deepEqual(await told(pay, w.ctx.ada, eve, w.ctx.bo), [
        ["pending met overdue", 1],
        ["pending met overdue met overdue", 2],
        ["pending overdue", 1],
      ]);
      assert.deepEqual(await told(paid, w.ctx.ada, eve, w.ctx.bo), [
        ["pending met overdue", 1],
        ["pending met overdue", 1],
        ["pending met", 0],
      ]);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a change recorded because the matching event was put off is answered only to a call that may see it said so": async (
    s,
  ) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const [clerk, vendor] = [await entity(w), await entity(w, "institution", "Harbour Waste Co.")];
    const n = await norm(w);
    const answered = await declared(w, fields(clerk, n));
    const term = await payment(w, clerk, vendor, "$5,000.00");
    const performance = { act: "pay the hauler", moneyFacts: [term], reaches: [] };
    const paid = await declared(w, fields(clerk, n, { performance }));
    await fireOnce(w);
    const on = [await event(w, "meeting", "2026-02-25"), await event(w, "payment", "2026-02-25")];
    const fact = await payment(w, clerk, vendor, "$5,000.00", [on[1]?.id ?? ""]);
    for (const [id, by] of [
      [answered, { event: on[0]?.id, payment: null }],
      [paid, { event: null, payment: [fact] }],
    ] as const) {
      const occurrence = (await all(w, { obligation: id }))[0]?.occurrence;
      await wrote(w, matchOccurrence, { obligation: id, occurrence, exception: null, reason: "It did.", ...by });
    }
    w.clock.set(Date.parse("2026-03-01T18:00:00Z"));
    await fireOnce(w);
    const hidden = { datedFact: await hiddenFact(w, "2026-02-25"), passage: null };
    for (const one of on) await wrote(w, setStatus, { event: one.id, status: "postponed", attestation: hidden });
    w.clock.set(Date.parse("2026-03-01T20:00:00Z"));
    await fireOnce(w);
    for (const id of [answered, paid]) {
      const states = async (ctx = w.ctx.ann) => (await all(w, { obligation: id }, ctx)).map((t) => t.state);
      assert.deepEqual((await states()).slice(-2), ["met", "undetermined"]);
      assert.equal((await states(w.ctx.bo)).at(-1), "met", "Bo may not see that it was put off");
    }
  },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  // canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
  // canon:yref5t — A body's duty to respond is triggered by the team's own request
  "a request whose date moves once its receipt is recorded still shows what was recorded of it before, and only to who may see it":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const request = (value: string) => [{ ref: "REQ-1" as never, when: day(value) as never, label: null }];
      w.fakes.requests = request("2026-02-02");
      const respond = await declared(w, fields(clerk, n, { trigger: { kind: "source", source: "requests" } }));
      await fireOnce(w);
      const states = async (ctx = w.ctx.ann) =>
        (await all(w, { obligation: respond }, ctx)).map((one) => [one.state, one.derivation.triggerDate]);
      assert.deepEqual(await states(), [["overdue", day("2026-02-02")]]);
      w.fakes.requests = request("2026-02-20");
      assert.deepEqual(await states(), [["overdue", day("2026-02-02")]]);
      w.fakes.withheldFrom.add("bo");
      assert.deepEqual(await states(w.ctx.bo), []);
      // One the source no longer holds is one the call may not see.
      w.fakes.requests = [];
      assert.deepEqual(await states(), []);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  // canon:35b01g — Transition, of an occurrence
  "the causes: measured evidence came to count, or the source changed what is derived; evidence out of sight withholds the change":
    async (s) => {
      const w = await world(s);
      const { early, late } = await twoDuties(w);
      await fireOnce(w);
      const key = (await all(w, { obligation: early }))[0]?.occurrence as OccurrenceKey;
      const measured: MeasuredEvidence = {
        calculation: "CAL-2026-0001" as never,
        when: day("2026-02-20") as never,
        grade: { scale: "capture", letter: "B" } as never,
        current: true,
      };
      w.fakes.evidence = new Map([[key, [measured]]]);
      w.fakes.withheldFrom.add("bo");
      // No act marks the consumer due; its next pass is an interval on.
      at(w, "2026-03-01T17:00:01Z");
      await fireOnce(w);
      assert.deepEqual(
        (await all(w, { obligation: early })).map((t) => [t.state, t.cause]),
        [
          ["pending", "first_derived"],
          ["met", "evidence_read"],
        ],
      );
      assert.deepEqual(
        (await all(w, { obligation: early }, w.ctx.bo)).map((t) => t.state),
        ["pending"],
        "the evidence Bo may not see is not shown through what was recorded",
      );
      at(w, "2026-03-22T16:00:00Z");
      await fireOnce(w);
      assert.equal((await all(w, { obligation: late })).at(-1)?.state, "overdue");
      await wrote(w, reviseObligation, {
        obligation: late,
        changes: { due: { basis: "window", date: day("2026-04-30") } },
        reason: "the team's own date",
      });
      await fireOnce(w);
      assert.deepEqual(
        (await all(w, { obligation: late })).map((t) => [t.state, t.cause]),
        [
          ["pending", "first_derived"],
          ["overdue", "due_passed"],
          ["pending", "source_changed"],
        ],
      );
    },

  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a withdrawn obligation is no longer adopted: nothing more is recorded for it, and its overdue leaves the feed":
    async (s) => {
      const w = await world(s);
      const { early, late } = await twoDuties(w);
      await fireOnce(w);
      await wrote(w, withdrawObligation, { obligation: early, reason: "repealed" });
      at(w, "2026-03-22T16:00:00Z");
      await fireOnce(w);
      assert.deepEqual(
        (await all(w, { obligation: early })).map((t) => t.state),
        ["pending"],
      );
      assert.deepEqual(
        value(overdueNoticed(w.obligations, w.ctx.ann, null, 500)).items.map((t) => t.obligation),
        [late],
      );
      await wrote(w, withdrawObligation, { obligation: late, reason: "repealed" });
      assert.deepEqual(value(overdueNoticed(w.obligations, w.ctx.ann, null, 500)).items, []);
    },

  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a part left of one obligation's events is not taken for another's once that one is withdrawn": async (s) => {
    const w = await world(s);
    at(w, "2026-03-01T16:00:00Z");
    const [clerk, n] = [await entity(w), await norm(w)];
    const trigger = { kind: "event", eventKind: "communication", entity: clerk };
    const ids = [await declared(w, fields(clerk, n, { trigger })), await declared(w, fields(clerk, n, { trigger }))];
    const [first, second] = ids.sort() as [ObligationId, ObligationId];
    for (let i = 0; i < 201; i++) {
      if (i % 20 === 0) await new Promise((resolve) => setTimeout(resolve, 0));
      await event(w, "communication", "2026-02-10", [clerk]);
    }
    await fireOnce(w);
    assert.deepEqual([(await all(w, { obligation: first })).length, await all(w, { obligation: second })], [200, []]);
    await wrote(w, withdrawObligation, { obligation: first, reason: "Held twice." });
    await firePass(w);
    assert.deepEqual(
      [(await all(w, { obligation: first })).length, (await all(w, { obligation: second })).length],
      [200, 201],
    );
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "a pass that an earlier release left under way goes on from the obligation it had finished": async (s) => {
    const first = value(declareTable({ ...RUN, migrations: RUN.migrations.slice(0, 1) } as never));
    const tables = OBLIGATIONS_PACKAGE.tables.map((one) => (one === RUN ? first : one));
    const store = value(
      openStore(s.storage, value(parseStoreName("ellery-team")), { now: () => 0 }, { fill: (bytes) => bytes }),
    );
    const before = value(bindPackage(store, { ...OBLIGATIONS_PACKAGE, tables }));
    const by = { producedBy: { component: OBLIGATIONS_PACKAGE.name, version: "test" }, actor: actor("ann") };
    value(
      transact(before, by, (tx) =>
        run(tx, sql`INSERT INTO ${first} (one, cursor, due, last_ms) VALUES (1, ${"DUT-2026-0"}, 0, 0)`),
      ),
    );
    const w = await world(s);
    const { early, late } = await twoDuties(w);
    await firePass(w);
    assert.deepEqual((await all(w)).map((one) => one.obligation).sort(), [early, late].sort());
  },
});
