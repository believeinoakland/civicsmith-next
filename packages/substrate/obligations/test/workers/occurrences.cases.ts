// Occurrences derived on read as of the instant named: their keys, triggers, due dates and states, and the members'
// matches that govern them.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { factOf } from "@civicsmith/substrate-money";
import { setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareObligation,
  matchOccurrence,
  type Occurrence,
  type Occurrences,
  occurrencesOf,
  reviseObligation,
  withdrawObligation,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  day,
  declared,
  entity,
  event,
  fields,
  looked,
  norm,
  page,
  payment,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const AS_OF = "2026-03-09T16:00:00Z";
const LATER = "2026-03-13T16:00:00Z";

async function occurrences(w: World, id: string, asOf = AS_OF, ctx: CallContext = w.ctx.ann): Promise<Occurrences> {
  return looked(w, occurrencesOf, { obligation: id, asOf, from: "2026-01-01", to: "2026-03-31" }, ctx);
}

/** The attestation that states an event's status, with no date. */
const said = { testimony: { basis: "The notice says so.", date: null } };

const byRef = (o: Occurrences): Record<string, Occurrence> =>
  Object.fromEntries(o.occurrences.map((one) => [one.trigger.ref, one]));

/** A reply duty of the clerk triggered by each request concerning it, with one exception held, and the requests,
 *  answers and an answer dated only to its month. */
async function requests(w: World) {
  const clerk = await entity(w);
  const group = await entity(w, "movement", "The group");
  const n = await norm(w);
  const doc = captured(w);
  const e = {
    req1: (await event(w, "communication", "2026-02-02", [clerk])).id,
    req2: (await event(w, "communication", "2026-02-09", [clerk])).id,
    req3: (await event(w, "communication", "2026-03-02", [clerk])).id,
    answer1: (await event(w, "communication", "2026-02-20", [group])).id,
    answer2: (await event(w, "communication", "2026-03-12", [group])).id,
    month: (await event(w, "communication", { value: "2026-03", precision: "edtf", zone: "America/Halifax" }, [group]))
      .id,
  };
  const id = await declared(
    w,
    fields(clerk, n, {
      obligee: group,
      trigger: { kind: "event", eventKind: "communication", entity: clerk },
      exceptions: [{ words: "a request for exempt records", cites: page(doc) }],
    }),
  );
  return { clerk, group, n, id, e };
}

export const Cases = casesObject({
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
  "an occurrence per trigger instance, dated by its event, due by the rule, its key the same on every read": async (
    s,
  ) => {
    const w = await world(s);
    const { clerk, id, e } = await requests(w);
    const read = await occurrences(w, id);
    const r = byRef(read);
    assert.deepEqual(Object.keys(r).sort(), [e.req1, e.req2, e.req3].sort());
    const first = r[e.req1] as Occurrence;
    assert.match(first.key, /^OCC-[0-9a-f]{32}$/);
    assert.deepEqual(first.trigger.when, day("2026-02-02"));
    const due = first.due as { due: unknown; basisKind: string; lawSet: boolean };
    assert.deepEqual(due.due, day("2026-03-02"));
    assert.equal(due.basisKind, "rule");
    assert.equal(due.lawSet, true);
    assert.deepEqual(
      (await occurrences(w, id)).occurrences.map((o) => o.key),
      read.occurrences.map((o) => o.key),
    );
    // Another entity's communication, or a vote concerning the clerk, starts nothing.
    await event(w, "communication", "2026-02-05", [await entity(w, "office", "Treasurer")]);
    await event(w, "vote", "2026-02-06", [clerk]);
    assert.equal((await occurrences(w, id)).occurrences.length, 3);
  },

  // canon:q8wtsn — Occurrence
  "a revision keeps every occurrence's key, so its matches stay attached": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const before = byRef(await occurrences(w, id));
    const key = (before[e.req1] as Occurrence).key;
    await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: key,
      event: e.answer1,
      exception: null,
      payment: null,
      reason: "the answer",
    });
    await wrote(w, reviseObligation, {
      obligation: id,
      changes: { performance: { act: "answer the report in writing", moneyFacts: [], reaches: [] } },
      reason: "reworded",
    });
    const after = byRef(await occurrences(w, id));
    assert.equal((after[e.req1] as Occurrence).key, key);
    assert.equal((after[e.req1] as Occurrence).state, "met");
  },

  // canon:tkkqcg — State, of an occurrence
  // canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
  "the states: met, met late, discharged, pending, overdue and undetermined": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const before = byRef(await occurrences(w, id));
    const match = (key: string, over: Record<string, unknown>) =>
      wrote(w, matchOccurrence, {
        obligation: id,
        occurrence: key,
        event: null,
        exception: null,
        payment: null,
        reason: "read in the minutes",
        ...over,
      });
    await match((before[e.req1] as Occurrence).key, { event: e.answer1 });
    await match((before[e.req2] as Occurrence).key, { event: e.answer2 });
    await match((before[e.req3] as Occurrence).key, { exception: 0 });
    const r = byRef(await occurrences(w, id, LATER));
    assert.equal(r[e.req1]?.state, "met");
    assert.deepEqual(r[e.req1]?.met, day("2026-02-20"));
    assert.equal(r[e.req2]?.state, "met_late");
    assert.equal(r[e.req3]?.state, "discharged");
    assert.equal(r[e.req3]?.met, null);
    const fresh = byRef(await occurrences(w, (await requests(w)).id, "2026-03-01T16:00:00Z"));
    assert.ok(Object.values(fresh).some((o) => o.state === "pending"));
    const late = (await occurrences(w, id, "2026-03-03T16:00:00Z")).occurrences;
    assert.ok(late.length > 0);
    // On the due day's local evening the occurrence is still due that day: the local day, not the day in UTC.
    const other = await requests(w);
    const evening = byRef(await occurrences(w, other.id, "2026-03-03T02:00:00Z"));
    assert.equal(evening[other.e.req1]?.state, "pending");
    const morning = byRef(await occurrences(w, other.id, "2026-03-03T12:00:00Z"));
    assert.equal(morning[other.e.req1]?.state, "overdue");
    assert.equal(morning[other.e.req1]?.reason, null);
  },

  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  "a match whose date straddles the due date is undetermined, never met or late": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const key = (byRef(await occurrences(w, id))[e.req3] as Occurrence).key;
    await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: key,
      event: e.month,
      exception: null,
      payment: null,
      reason: "an answer dated only March",
    });
    const read = byRef(await occurrences(w, id, "2026-04-01T16:00:00Z"))[e.req3] as Occurrence;
    assert.equal(read.state, "undetermined");
    assert.equal(read.reason, "order_unsettled");
    assert.equal(read.met, null);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a match to an event placed nowhere is undetermined; a lead before no event cannot be counted": async (s) => {
    const w = await world(s);
    const { clerk, n, id, e } = await requests(w);
    const nowhere = await event(w, "communication", null, []);
    const key = (byRef(await occurrences(w, id))[e.req1] as Occurrence).key;
    await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: key,
      event: nowhere.id,
      exception: null,
      payment: null,
      reason: "an answer with no date",
    });
    const read = byRef(await occurrences(w, id))[e.req1] as Occurrence;
    assert.deepEqual([read.state, read.reason], ["undetermined", "match_undated"]);
    const dependency = await declared(
      w,
      fields(clerk, n, { due: { basis: "dependency", lead: 3, why: "three days before" } }),
    );
    const one = (await occurrences(w, dependency)).occurrences[0] as Occurrence;
    assert.deepEqual([one.state, one.reason, one.derivation.dueDate], ["undetermined", "due_not_computed", null]);
  },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "a later match governs and the earlier is kept; as known on an earlier day, the earlier governs": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const key = (byRef(await occurrences(w, id))[e.req1] as Occurrence).key;
    at(w, "2026-03-12T12:00:00Z");
    const first = await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: key,
      event: e.answer2,
      exception: null,
      payment: null,
      reason: "the first reading",
    });
    assert.deepEqual(first, {
      occurrence: key,
      version: 1,
      event: e.answer2,
      exception: null,
      payment: null,
      reason: "the first reading",
      by: "ann",
      at: "2026-03-12T12:00:00Z",
    });
    at(w, "2026-03-13T12:00:00Z");
    await wrote(
      w,
      matchOccurrence,
      {
        obligation: id,
        occurrence: key,
        event: e.answer1,
        exception: null,
        payment: null,
        reason: "the earlier letter is the answer",
      },
      w.ctx.ada,
    );
    const now = byRef(await occurrences(w, id, "2026-03-14T00:00:00Z"))[e.req1] as Occurrence;
    assert.equal(now.state, "met");
    assert.equal(now.match?.by, "ada");
    assert.equal((byRef(await occurrences(w, id, "2026-03-12T18:00:00Z"))[e.req1] as Occurrence).state, "met_late");
    assert.equal((byRef(await occurrences(w, id, "2026-03-09T18:00:00Z"))[e.req1] as Occurrence).state, "overdue");
  },

  "a match is refused, writing nothing, for each fault in its order": async (s) => {
    const w = await world(s);
    const { clerk, group, n, id, e } = await requests(w);
    const key = (byRef(await occurrences(w, id))[e.req1] as Occurrence).key;
    const args = (over: Record<string, unknown> = {}) => ({
      obligation: id,
      occurrence: key,
      event: e.answer1,
      exception: null,
      payment: null,
      reason: "the answer",
      ...over,
    });
    refusedWith(await act(w, matchOccurrence, args({ exception: 0 })), "arguments_malformed");
    refusedWith(await act(w, matchOccurrence, args(), w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, matchOccurrence, args(), w.ctx.assistant), "assistant_fenced");
    refusedWith(await act(w, matchOccurrence, args({ reason: "  " })), "text_malformed");
    w.fakes.hypotheses.add(e.answer1);
    refusedWith(await act(w, matchOccurrence, args()), "hypothesis_cited");
    w.fakes.hypotheses.clear();
    refusedWith(await act(w, matchOccurrence, args({ obligation: "DUT-2026-nothing" })), "obligation_unknown");
    refusedWith(await act(w, matchOccurrence, args({ occurrence: "OCC-0000" })), "occurrence_unknown");
    refusedWith(await act(w, matchOccurrence, args({ occurrence: `OCC-${"0".repeat(32)}` })), "occurrence_unknown");
    refusedWith(await act(w, matchOccurrence, args({ event: "EVT-2026-nothing" })), "event_unknown");
    refusedWith(await act(w, matchOccurrence, args({ event: null, exception: 3 })), "exception_unknown");
    refusedWith(await act(w, matchOccurrence, args({ event: null, payment: ["MNY-x"] })), "not_a_pay_obligation");
    refusedWith(await act(w, matchOccurrence, args({ event: null })), "nothing_matched");
    const fact = await payment(w, clerk, group);
    const pay = await declared(
      w,
      fields(clerk, n, { performance: { act: "pay the fee", moneyFacts: [fact], reaches: [] } }),
    );
    const payKey = (await occurrences(w, pay)).occurrences[0]?.key;
    refusedWith(
      await act(w, matchOccurrence, args({ obligation: pay, occurrence: payKey, event: null, payment: ["MNY-x"] })),
      "fact_unknown",
    );
    assert.equal((byRef(await occurrences(w, id))[e.req1] as Occurrence).match, null, "nothing was written");
  },

  "until the hypothesis test is registered, a match is refused": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    refusedWith(
      await act(w, matchOccurrence, {
        obligation: "DUT-x",
        occurrence: `OCC-${"0".repeat(32)}`,
        event: "EVT-x",
        exception: null,
        payment: null,
        reason: "r",
      }),
      "hypotheses_unreadable",
    );
  },

  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  "a pay obligation's occurrence is discharged by the money facts that pay it, dated by their own dates": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const vendor = await entity(w, "institution", "Harbour Waste Co.");
    const n = await norm(w);
    const term = await payment(w, clerk, vendor, "$5,000.00");
    const id = await declared(
      w,
      fields(clerk, n, { performance: { act: "pay the hauler", moneyFacts: [term], reaches: [] } }),
    );
    const paid = await event(w, "payment", "2026-02-25", []);
    const fact = await payment(w, clerk, vendor, "$5,000.00", [paid.id]);
    const key = (await occurrences(w, id)).occurrences[0]?.key;
    await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: key,
      event: null,
      exception: null,
      payment: [fact],
      reason: "the warrant",
    });
    const read = (await occurrences(w, id)).occurrences[0] as Occurrence;
    assert.equal(read.state, "met");
    assert.deepEqual(read.met, day("2026-02-25"));
    assert.deepEqual(read.match?.payment, [fact]);
    // The payment put off, nothing is met on its old day, nor by its period or a later event the fact concerns.
    const again = await event(w, "signing", "2026-02-01", []);
    const second = await payment(w, clerk, vendor, "$5,000.00", [paid.id, again.id]);
    const match = { obligation: id, occurrence: key, event: null, exception: null, reason: "the warrant" };
    await wrote(w, matchOccurrence, { ...match, payment: [second] });
    for (const status of ["postponed", "canceled"]) {
      await wrote(w, setStatus, { event: paid.id, status, attestation: said });
      const off = (await occurrences(w, id)).occurrences[0];
      assert.deepEqual([off?.state, off?.reason, off?.met], ["undetermined", "match_undated", null], status);
    }
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a duty matched to an event put off or canceled is undetermined, never met on the day it did not happen": async (
    s,
  ) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const read = async () => byRef(await occurrences(w, id))[e.req1];
    const key = (await read())?.key;
    const match = { obligation: id, occurrence: key, exception: null, payment: null, reason: "the answer" };
    await wrote(w, matchOccurrence, { ...match, event: e.answer1 });
    assert.deepEqual([(await read())?.state, (await read())?.met], ["met", day("2026-02-20")]);
    for (const status of ["postponed", "canceled"]) {
      await wrote(w, setStatus, { event: e.answer1, status, attestation: said });
      const off = await read();
      assert.deepEqual([off?.state, off?.reason, off?.met], ["undetermined", "match_undated", null], status);
    }
  },

  // canon:yref5t — A body's duty to respond is triggered by the team's own request
  // canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
  "a registered source's items trigger occurrences; an item placed nowhere is undetermined; an unread source is said":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      w.fakes.requests = [
        { ref: "REQ-1" as never, when: day("2026-02-02") as never, label: "request 1" },
        { ref: "REQ-2" as never, when: null, label: null },
      ];
      const id = await declared(w, fields(clerk, n, { trigger: { kind: "source", source: "requests" } }));
      const r = byRef(await occurrences(w, id));
      assert.equal(r["REQ-1"]?.state, "overdue");
      assert.equal(r["REQ-1"]?.trigger.label, "request 1");
      assert.equal(r["REQ-2"]?.state, "undetermined");
      assert.equal(r["REQ-2"]?.reason, "trigger_undated");
      w.fakes.requests = "requests_unreadable";
      const refused = await occurrences(w, id);
      assert.deepEqual(refused.occurrences, []);
      assert.deepEqual(refused.unread, [{ source: "requests", why: "refused", code: "requests_unreadable" }]);
      const unregistered = await declared(w, fields(clerk, n, { trigger: { kind: "source", source: "filings" } }));
      assert.deepEqual((await occurrences(w, unregistered)).unread, [
        { source: "filings", why: "unregistered", code: null },
      ]);
    },

  // canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
  "measured evidence counts as a match only where no member's match governs, and only when current": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const r = byRef(await occurrences(w, id, LATER));
    const k1 = (r[e.req1] as Occurrence).key;
    const k2 = (r[e.req2] as Occurrence).key;
    const evidence = (when: string, current: boolean) => ({
      calculation: "CALC-2026-0001" as never,
      when: day(when) as never,
      grade: { scale: "capture", letter: "B" } as never,
      current,
      meets: true,
    });
    w.fakes.evidence = new Map([
      [k1, [evidence("2026-02-20", true)]],
      [k2, [evidence("2026-02-20", false)]],
    ]);
    await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: k1,
      event: e.answer2,
      exception: null,
      payment: null,
      reason: "the late answer",
    });
    const read = byRef(await occurrences(w, id, LATER));
    assert.equal(read[e.req1]?.state, "met_late", "the member's match governs");
    assert.deepEqual(
      read[e.req1]?.evidence.map((one) => one.source),
      ["analysis"],
    );
    assert.equal(read[e.req2]?.state, "overdue", "stale evidence is no match");
    assert.deepEqual(read[e.req1]?.derivation.evidenceRead, ["analysis"]);
    w.fakes.evidence = new Map([[k2, [evidence("2026-02-20", true)]]]);
    assert.equal(byRef(await occurrences(w, id, LATER))[e.req2]?.state, "met");
    w.fakes.evidence = "analysis_refused";
    const unread = byRef(await occurrences(w, id, LATER))[e.req2] as Occurrence;
    assert.equal(unread.state, "undetermined");
    assert.equal(unread.reason, "source_unread");
    assert.deepEqual(unread.derivation.evidenceRead, []);
  },

  // canon:dcj59h — The derivation shown names the source in force, the trigger date, the due date and the search level, for a met occurrence too
  // canon:3aaev4 — "No reply came" is an occurrence's state with its search level, never stored as an event
  "every occurrence carries its derivation, a met one too": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    const key = (byRef(await occurrences(w, id))[e.req1] as Occurrence).key;
    await wrote(w, matchOccurrence, {
      obligation: id,
      occurrence: key,
      event: e.answer1,
      exception: null,
      payment: null,
      reason: "the answer",
    });
    for (const one of (await occurrences(w, id)).occurrences) {
      assert.deepEqual(Object.keys(one.derivation).sort(), [
        "basis",
        "dueDate",
        "evidenceRead",
        "lawSet",
        "level",
        "sourceInForce",
        "triggerDate",
      ]);
      assert.equal(one.derivation.level, "meaning");
      assert.equal(one.derivation.basis, "rule");
      assert.deepEqual(one.derivation.triggerDate, one.trigger.when);
      assert.equal(one.derivation.sourceInForce.source, "norm");
    }
    const text = JSON.stringify(await occurrences(w, id)).toLowerCase();
    for (const word of ["violation", "breach", "unlawful", "within powers"]) assert.ok(!text.includes(word), word);
  },

  // canon:vv62cy — A missed dependency date is a dated fact about sequence, never a violation unless a rule also applies
  "a dependency is due a lead before its event, a date the law does not set": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Selectboard");
    const n = await norm(w);
    await event(w, "vote", "2026-03-10", [council]);
    const id = await declared(
      w,
      fields(council, n, {
        source: { kind: "dependency", why: "the report must precede the vote" },
        trigger: { kind: "event", eventKind: "vote", entity: council },
        due: { basis: "dependency", lead: 3, why: "published three days before the vote" },
      }),
    );
    const one = (await occurrences(w, id)).occurrences[0] as Occurrence;
    const due = one.due as { due: unknown; lawSet: boolean };
    assert.deepEqual(due.due, day("2026-03-07"));
    assert.equal(due.lawSet, false);
    assert.equal(one.derivation.lawSet, false);
    assert.equal(one.state, "overdue");
    assert.deepEqual(one.derivation.sourceInForce, { source: "dependency", heldAs: "dependency" });
  },

  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:fgdedr — Only a rule may be called a deadline the law sets
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a day an order states is due as law's, with its citation and nothing counted, and one a report recommends as the report's":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const order = await norm(w, { kind: "court", citation: "In re Harbour, 2025" });
      const cites = page(captured(w), 3);
      const court = { source: { kind: "court", norm: order.id, path: null } };
      const law = { basis: "rule", statedBy: "law", norm: null, cites };
      const read = async (over: Record<string, unknown>) => {
        const id = await declared(w, fields(clerk, order, over));
        const all = await occurrences(w, id);
        return [...all.occurrences, ...all.undated][0] as Occurrence;
      };
      const told = ({ due, derivation, state }: Occurrence) => {
        const { trace, ...answer } = due as unknown as Record<string, unknown>;
        const { runtime: _, ...steps } = (trace ?? {}) as Record<string, unknown>;
        const { basis, lawSet, statedBy, dueDate } = derivation;
        return { answer, steps, derived: [basis, lawSet, statedBy, dueDate?.value ?? null], state };
      };
      const day1 = day("2026-02-20");
      assert.deepEqual(told(await read({ ...court, due: { ...law, date: day1 } })), {
        answer: { due: day1, basisKind: "rule", lawSet: true, statedBy: "law" },
        steps: { basisKind: "rule", statedBy: "law", date: day1, citation: cites },
        derived: ["rule", true, "law", "2026-02-20"],
        state: "overdue",
      });
      const recommended = {
        source: { kind: "recommendation", cites, by: null },
        due: { basis: "commitment", statedBy: "report", date: null, cites },
      };
      const own = day("2026-02-02");
      assert.deepEqual(told(await read(recommended)), {
        answer: { due: own, basisKind: "commitment", lawSet: false, statedBy: "report" },
        steps: { basisKind: "commitment", statedBy: "report", date: own, citation: cites },
        derived: ["commitment", false, "report", "2026-02-02"],
        state: "overdue",
      });
      // Where the day is that of an event, the event put off or canceled leaves none, and it is still the order's.
      const hearing = await event(w, "hearing", "2026-02-10", [clerk]);
      const trigger = { kind: "event", eventKind: "hearing", entity: clerk };
      for (const [status, state] of [
        ["postponed", "undetermined"],
        ["canceled", "discharged"],
      ] as const) {
        await wrote(w, setStatus, { event: hearing.id, status, attestation: said });
        const off = told(await read({ ...court, trigger, due: { ...law, date: null } }));
        assert.deepEqual([off.derived, off.state], [["rule", true, "law", null], state]);
      }
    },

  // canon:f1g411 — Every due date carries its basis kind from the start
  "a policy's own five days after an award are counted from each award, as the body's; a law's form is refused for a policy":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const policy = await norm(w, { kind: "policy" });
      const cites = page(captured(w));
      const after = { days: 5, count: "calendar" };
      const [first, second] = [
        await event(w, "award", "2026-03-02", [clerk]),
        await event(w, "award", "2026-03-06", [clerk]),
      ];
      const due = { basis: "commitment", after, cites };
      const given = (over: Record<string, unknown>) =>
        fields(clerk, policy, { trigger: { kind: "event", eventKind: "award", entity: clerk }, due, ...over });
      const id = await declared(w, given({}));
      const posted = await event(w, "publication", "2026-03-05", []);
      const { key } = byRef(await occurrences(w, id))[first.id] as Occurrence;
      const met = { obligation: id, occurrence: key, event: posted.id, exception: null, payment: null };
      await wrote(w, matchOccurrence, { ...met, reason: "posted on the third day" });
      const read = byRef(await occurrences(w, id));
      const told = (one: Occurrence | undefined) => [
        one?.state,
        one?.derivation.dueDate?.value,
        one?.derivation.lawSet,
        one?.derivation.statedBy,
      ];
      assert.deepEqual(told(read[first.id]), ["met", "2026-03-07", false, "body"]);
      assert.deepEqual(told(read[second.id]), ["pending", "2026-03-11", false, "body"]);
      const refused = async (its: Record<string, unknown>, code: string) =>
        refusedWith(await act(w, declareObligation, { fields: given({ due: its }), clause: "§ 4" }), code);
      await refused({ ...due, basis: "rule", statedBy: "law", norm: null }, "stated_day_refused");
      await refused({ ...due, date: null }, "arguments_malformed");
    },

  "a recurrence derives an occurrence per instance, each with its own key; a window's own date its commitment's":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const id = await declared(
        w,
        fields(clerk, n, {
          trigger: {
            kind: "recurrence",
            rrule: "FREQ=MONTHLY;BYMONTHDAY=15",
            start: day("2026-01-15"),
            zone: "America/Halifax",
          },
          due: { basis: "window", date: null },
        }),
      );
      const read = await occurrences(w, id);
      assert.deepEqual(
        read.occurrences.map((o) => o.trigger.ref),
        ["2026-01-15", "2026-02-15", "2026-03-15"],
      );
      assert.equal(new Set(read.occurrences.map((o) => o.key)).size, 3);
      assert.deepEqual(
        read.occurrences.map((o) => o.state),
        ["overdue", "overdue", "pending"],
      );
    },

  // canon:4ahvgz — Every read of occurrences names the date it is read as of
  "a read names the instant it is read as of, and the window's days": async (s) => {
    const w = await world(s);
    const { id } = await requests(w);
    const read = (over: Record<string, unknown>) =>
      act(w, occurrencesOf, { obligation: id, asOf: AS_OF, from: null, to: null, ...over });
    refusedWith(await read({ asOf: "2026-03-09" }), "date_malformed");
    refusedWith(await read({ asOf: "2026-03-09T16:00:00.000Z" }), "date_malformed");
    refusedWith(await read({ from: "2026-02-30" }), "date_malformed");
    refusedWith(await read({ from: "2026-03-02", to: "2026-03-01" }), "date_malformed");
    refusedWith(await read({ obligation: "DUT-x" }), "obligation_unknown");
    refusedWith(await act(w, occurrencesOf, { obligation: id }), "arguments_malformed");
    const whole = value(await read({}));
    assert.equal(whole.from, "2025-03-09");
    assert.equal(whole.to, "2026-03-09");
    assert.equal(whole.asOf, AS_OF);
  },

  // canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
  "a withdrawn obligation derives no occurrence triggered after its withdrawal": async (s) => {
    const w = await world(s);
    const { id, e } = await requests(w);
    at(w, "2026-02-20T12:00:00Z");
    await wrote(w, withdrawObligation, { obligation: id, reason: "the duty was repealed" });
    const read = byRef(await occurrences(w, id));
    assert.deepEqual(Object.keys(read).sort(), [e.req1, e.req2].sort());
    // Their answers weren't due yet when it was withdrawn, and nothing falls due under it since.
    const since = byRef(await occurrences(w, id, LATER));
    assert.deepEqual([since[e.req1]?.state, since[e.req2]?.state], ["pending", "pending"]);
    // Nor does an answer of a later day make one late that was asked no more.
    const met = { obligation: id, occurrence: since[e.req1]?.key, event: e.answer2, exception: null, payment: null };
    const match = await wrote(w, matchOccurrence, { ...met, reason: "answered all the same" });
    const answered = byRef(await occurrences(w, id, LATER))[e.req1];
    assert.deepEqual([answered?.state, answered?.met, answered?.match], ["pending", null, match]);
  },
  // canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
  // canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
  "a payment whose accounting period money holds undetermined, on no dated event, is placed nowhere: the match is undated":
    async (s) => {
      // A jurisdiction whose profiles state no fiscal year, so a label naming no body is placed nowhere.
      const w = await world(s, { profile: ({ fiscal_year: _years, ...rest }) => rest as never });
      const clerk = await entity(w);
      const vendor = await entity(w, "institution", "Harbour Waste Co.");
      const n = await norm(w);
      const term = await payment(w, clerk, vendor, "$5,000.00");
      const id = await declared(
        w,
        fields(clerk, n, { performance: { act: "pay the hauler", moneyFacts: [term], reaches: [] } }),
      );
      const fact = await payment(w, clerk, vendor, "$5,000.00", [], false, {
        period: null,
        fiscal: { label: "FY2026", body: null },
      });
      assert.equal(value(factOf(w.money, w.ctx.ann, fact)).period.period, null, "money holds its period undetermined");
      const key = (await occurrences(w, id)).occurrences[0]?.key;
      await wrote(w, matchOccurrence, {
        obligation: id,
        occurrence: key,
        event: null,
        exception: null,
        payment: [fact],
        reason: "the warrant",
      });
      const read = (await occurrences(w, id)).occurrences[0] as Occurrence;
      assert.deepEqual([read.state, read.reason, read.met], ["undetermined", "match_undated", null]);
    },
});
