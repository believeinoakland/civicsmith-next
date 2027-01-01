// A contract's money as `substrate/contracts` reads it, a debt instrument's schedule, and the amount checks.
import assert from "node:assert/strict";
import { declareProgression, placeInStage } from "@civicsmith/substrate-calendar";
import type { MoneyChosenAsked } from "@civicsmith/substrate-contracts";
import { actInSet, createSet, withdrawFact } from "@civicsmith/substrate-money";
import { chooseGoverning, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractChecks, contractMoneyReader, flowChecks, stateCheckParameter } from "../../contract.ts";
import {
  act,
  document,
  entity,
  event,
  fact,
  issued,
  looked,
  onPage,
  refusedWith,
  relate,
  said as sayWhether,
  value,
  valueOf,
  type World,
  world,
  wrote,
} from "./support.ts";

/** A contract with an award event and a change order amending it, both concerning it. */
async function awarded(w: World) {
  const contract = await entity(w, "contract", "Paving contract");
  const award = await event(w, "award", "2026-01-20", [contract]);
  const order = await event(w, "other", "2026-04-02", [contract]);
  await relate(w, order.id, award.id, "amends");
  return { contract, award: award.id, order: order.id };
}

const encumbered = { kind: "expenditure", phase: "actual", stage: "encumbered" };
const paid = { kind: "expenditure", phase: "actual", stage: "paid" };

const NOTHING = { states: null, facts: [], resolution: { by: "natural" } };

/** A check's answer with nothing chosen: what it counted, and what it says. */
const told = (check: string, counted: readonly string[], more: object) => ({
  check,
  chosen: NOTHING,
  counted,
  leftOut: [],
  shareRemoved: [],
  removed: [],
  ...more,
});
const undetermined = (check: string, why: string, counted: readonly string[] = []) =>
  told(check, counted, { undetermined: why, waitsOn: [], suggested: null });

export const Cases = casesObject({
  // canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
  // canon:ff7mcn — What was paid on a contract is the paid actual money facts concerning it, and those a member counted toward it
  // canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
  "committed is the award's and its change orders' encumbered facts, paid the contract's paid facts and those attributed to it":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const { contract, award, order } = await awarded(w);
      const atAward = await fact(w, doc, { ...encumbered, figure: "$2,000,000", concerns: [award] });
      const byOrder = await fact(w, doc, { ...encumbered, figure: "$600,000", concerns: [order] });
      const direct = await fact(w, doc, { ...paid, figure: "$3,000,000", concerns: [contract] });
      const loose = await fact(w, doc, { ...paid, figure: "$400,000" });
      const budget = await fact(w, doc, {
        kind: "expenditure",
        phase: "adopted",
        stage: null,
        figure: "$9",
        concerns: [contract],
      });
      const { set } = await wrote(w, createSet, {
        purpose: "attribution",
        label: "x",
        concerns: contract,
        focus: null,
        reason: "To follow it.",
      });
      await wrote(w, actInSet, { set, fact: loose, act: "include", reason: "the invoice names the job" });
      await wrote(w, actInSet, { set, fact: budget, act: "include", reason: "not a payment" });
      const reader = contractMoneyReader(w.sums);
      assert.deepEqual(value(reader.money(w.ctx.ann, contract as never, null)), {
        chosen: NOTHING,
        committed: {
          sum: { value: "2600000", sign: "+", precision: "exact", currency: "USD" },
          facts: [atAward, byOrder],
          leftOut: [],
        },
        paid: {
          sum: { value: "3400000", sign: "+", precision: "exact", currency: "USD" },
          facts: [direct, loose],
          leftOut: [],
        },
        removed: [],
      });
      await fact(w, doc, { ...paid, figure: "€5", concerns: [contract] });
      const refused = value(reader.money(w.ctx.ann, contract as never, null)).paid;
      assert.deepEqual("refused" in refused ? [refused.refused, refused.facts.length] : null, [
        "sum_mixed_currency",
        3,
      ]);
      const city = await entity(w, "body", "Town of Harbor");
      refusedWith(reader.money(w.ctx.ann, city as never, null), "not_a_contract");
    },

  // canon:g2kmmr — What was committed on a contract is the encumbered actual money facts concerning its award, and its change orders
  "a change order is an event that amends the award, never one the award amends": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { contract, award, order } = await awarded(w);
    const earlier = await event(w, "other", "2025-11-01", [contract]);
    await relate(w, award, earlier.id, "amends");
    const atAward = await fact(w, doc, { ...encumbered, figure: "$2,000,000", concerns: [award] });
    const byOrder = await fact(w, doc, { ...encumbered, figure: "$600,000", concerns: [order] });
    await fact(w, doc, { ...encumbered, figure: "$50,000", concerns: [earlier.id] });
    assert.deepEqual(value(contractMoneyReader(w.sums).money(w.ctx.ann, contract as never, null)).committed, {
      sum: { value: "2600000", sign: "+", precision: "exact", currency: "USD" },
      facts: [atAward, byOrder],
      leftOut: [],
    });
  },

  // canon:m6svhy — A money fact follows its source's visibility
  // canon:zdtd89 — Each side's sum is computed under the summation rule and never stored, and a refused sum is answered as the refusal
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "each side reads with the call's sight, and a side of no fact it may see is answered as none held, never zero":
    async (s) => {
      const w = await world(s);
      const hidden = document(w, true);
      const { contract } = await awarded(w);
      await fact(w, hidden, { ...paid, concerns: [contract] });
      const reader = contractMoneyReader(w.sums);
      assert.deepEqual(value(reader.money(w.ctx.bo, contract as never, null)), {
        chosen: NOTHING,
        committed: { refused: "no_committed_held", facts: [], leftOut: [], waitsOn: [] },
        paid: { refused: "no_paid_held", facts: [], leftOut: [], waitsOn: [] },
        removed: [],
      });
      assert.equal(value(reader.money(w.ctx.ann, contract as never, null)).paid.facts.length, 1);
    },

  // canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
  "a debt instrument's schedule groups its debt facts by the date of the event each concerns, principal and interest apart":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const bond = await entity(w, "contract", "2026 bonds");
      const july = await event(w, "payment", "2026-07-01");
      const january = await event(w, "payment", "2027-01-01");
      const debt = (figure: string, part: string, when: string) =>
        fact(w, doc, { kind: "debt", phase: "adopted", stage: null, figure, debtPart: part, concerns: [bond, when] });
      const p1 = await debt("$100", "principal", july.id);
      const i1 = await debt("$10", "interest", july.id);
      const i2 = await debt("$9", "interest", january.id);
      const e2 = await debt("€1", "interest", january.id);
      const loose = await fact(w, doc, {
        kind: "debt",
        phase: "adopted",
        stage: null,
        debtPart: "principal",
        concerns: [bond],
      });
      const { rows, undated } = value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null));
      assert.deepEqual(rows, [
        {
          due: { value: "2026-07-01", precision: "day", zone: "America/Los_Angeles" },
          principal: {
            sum: { value: "100", sign: "+", precision: "exact", currency: "USD" },
            facts: [p1],
            leftOut: [],
          },
          interest: { sum: { value: "10", sign: "+", precision: "exact", currency: "USD" }, facts: [i1], leftOut: [] },
          facts: [p1, i1].sort(),
        },
        {
          due: { value: "2027-01-01", precision: "day", zone: "America/Los_Angeles" },
          principal: null,
          interest: { refused: "sum_mixed_currency", facts: [i2, e2].sort(), leftOut: [], waitsOn: [] },
          facts: [i2, e2].sort(),
        },
      ]);
      assert.deepEqual(undated, [{ fact: loose, why: "no_dated_event" }]);
      // A figure is due once: a state that names no date goes with the one that does, and two dates make each row wait.
      const later = document(w);
      const again = (concerns: readonly string[]) =>
        fact(w, later, {
          kind: "debt",
          phase: "adopted",
          stage: null,
          figure: "$100",
          debtPart: "principal",
          concerns,
        });
      const schedule = (chosen: MoneyChosenAsked | null = null) =>
        value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, chosen));
      const p2 = await again([bond]);
      await sayWhether(w, true, [p1, p2]);
      const [first] = schedule().rows;
      const due = first?.principal != null && "sum" in first.principal ? first.principal : null;
      assert.deepEqual([first?.facts, due?.facts.length, due && valueOf(due.sum)], [[p1, i1, p2].sort(), 1, "100"]);
      assert.deepEqual(schedule().undated, undated);
      const p3 = await again([bond, january.id]);
      await sayWhether(w, true, [p1, p3]);
      const states = [p1, p2, p3].sort();
      assert.deepEqual(
        schedule().rows.map(({ principal }) =>
          principal !== null && "refused" in principal
            ? [
                principal.refused,
                principal.facts,
                principal.leftOut,
                principal.waitsOn.map((one) => [one.why, "states" in one && one.states.map(({ fact }) => fact)]),
              ]
            : principal,
        ),
        [1, 2].map(() => ["states_to_choose", states, [], [["choice_needed", states]]]),
      );
      // A choice tells its date, and the figure is due once, on that one alone.
      const { chosen, rows: settled } = schedule({ states: null, facts: [p3], resolution: null });
      assert.deepEqual(chosen, { ...NOTHING, facts: [p3] });
      assert.deepEqual(
        settled.map(({ due, principal, facts }) => [
          due.value,
          principal !== null && "sum" in principal
            ? [valueOf(principal.sum), [...principal.facts, ...principal.leftOut.map(({ fact }) => fact)].sort()]
            : principal,
          facts,
        ]),
        [
          ["2026-07-01", null, [i1]],
          ["2027-01-01", ["100", states], [i2, e2, ...states].sort()],
        ],
      );
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "a payment put off or canceled dates no amount: apart from the schedule's rows, until its day is known": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const bond = await entity(w, "contract", "2026 bonds");
    const july = await event(w, "payment", "2026-07-01");
    const owed = { kind: "debt", phase: "adopted", stage: null, debtPart: "principal" };
    const id = await fact(w, doc, { ...owed, concerns: [bond, july.id] });
    const due = () => {
      const { rows, undated } = value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null));
      return [rows.map((row) => row.due.value), undated];
    };
    assert.deepEqual(due(), [["2026-07-01"], []]);
    const said = (date: string | null) => ({ testimony: { basis: "The notice says so.", date } });
    for (const [status, why] of [
      ["canceled", "event_canceled"],
      ["postponed", "event_put_off"],
    ]) {
      await wrote(w, setStatus, { event: july.id, status, attestation: said(null) });
      assert.deepEqual(due(), [[], [{ fact: id, why }]]);
    }
    const moved = await wrote(w, setStatus, {
      event: july.id,
      status: "rescheduled",
      attestation: said("2026-08-03"),
    });
    const governs = moved.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: july.id, attestation: governs, reason: "The later notice." });
    assert.deepEqual(due(), [["2026-08-03"], []]);

    // Another state of the figure, dated by an event that is canceled: the row stands by the one that is due.
    const off = await event(w, "payment", "2026-09-01");
    const gone = await fact(w, document(w), { ...owed, figure: "$1,100", concerns: [bond, off.id] });
    await sayWhether(w, true, [id, gone]);
    await wrote(w, setStatus, { event: off.id, status: "canceled", attestation: said(null) });
    const { rows, undated } = value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null));
    assert.deepEqual(
      [rows.map((row) => [row.principal?.facts, row.principal !== null && "sum" in row.principal, row.facts]), undated],
      [[[[id], true, [id]]], [{ fact: gone, why: "event_canceled" }]],
    );
  },

  // canon:h8fhyy — Resolution, way of combining and standing are chosen for each calculation, and show with its result
  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a debt's schedule adds the state chosen and no other in its place, on its own date alone, and an adjustment goes with it":
    async (s) => {
      const w = await world(s);
      const bond = await entity(w, "contract", "2026 bonds");
      const day = async (date: string) => (await event(w, "payment", date)).id;
      const [july, january, fall] = [await day("2026-07-01"), await day("2027-01-01"), await day("2026-09-01")];
      const owed = { kind: "debt", phase: "adopted", stage: null, debtPart: "principal" };
      const debt = async (issuedOn: string, figure: string, on: readonly string[], adjusts: string | null = null) =>
        fact(w, await issued(w, issuedOn), { ...owed, figure, concerns: [bond, ...on], adjusts });
      const latest = { states: { by: "latest" }, facts: [], resolution: null };
      const byItself = (id: string) => ({ states: null, facts: [id], resolution: null });
      /** Each row's date, its sum or why it has none, and what it leaves out. */
      const rows = (chosen: MoneyChosenAsked | null) =>
        value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, chosen)).rows.map(
          ({ due, principal }) => {
            assert.ok(principal !== null);
            const out = Object.fromEntries(principal.leftOut.map((one) => [one.fact, one.why]));
            const waits = "waitsOn" in principal ? principal.waitsOn.map(({ why }) => why) : [];
            return [due.value, "sum" in principal ? valueOf(principal.sum) : principal.refused, out, waits];
          },
        );

      // The state chosen is put off: the other isn't summed in its place.
      const a = await debt("2026-01-01", "$1,000", [july]);
      const b = await debt("2026-02-01", "$1,100", [fall]);
      await sayWhether(w, true, [a, b]);
      for (const chosen of [latest, byItself(b)])
        assert.deepEqual(rows(chosen), [
          ["2026-09-01", "1100", { [a]: chosen === latest ? "earlier_state" : "other_state" }, []],
        ]);
      const attestation = { testimony: { basis: "The notice says so.", date: null } };
      await wrote(w, setStatus, { event: fall, status: "postponed", attestation });
      assert.deepEqual(rows(latest), [["2026-07-01", "nothing_counts", { [a]: "earlier_state" }, []]]);
      assert.deepEqual(rows(byItself(b)), [["2026-07-01", "nothing_counts", { [a]: "other_state" }, []]]);
      assert.deepEqual(rows(byItself(a)), [["2026-07-01", "1000", {}, []]]);

      // An adjustment, due on another day, goes with the amount that it adjusts, and waits while that one does.
      const change = await debt("2026-01-01", "$20", [january], a);
      assert.deepEqual(rows(byItself(a)).at(-1), ["2027-01-01", "20", {}, []]);
      assert.deepEqual(rows(latest).at(-1), ["2027-01-01", "nothing_counts", { [change]: "adjusted_left_out" }, []]);
      const third = await debt("2026-01-15", "$1,050", [july]);
      await sayWhether(w, true, [a, b, third]);
      assert.deepEqual(rows(null).at(-1), ["2027-01-01", "states_to_choose", {}, ["choice_needed"]]);
      for (const id of [change, third]) await wrote(w, withdrawFact, { fact: id, reason: "read off the wrong page" });

      // The latest state concerns no dated event: no other state's date is joined to its amount.
      const d = await debt("2026-02-15", "$1,000", [january]);
      const c = await debt("2026-03-01", "$1,200", []);
      await sayWhether(w, true, [a, b, d, c]);
      for (const chosen of [latest, byItself(c)])
        assert.deepEqual(
          rows(chosen),
          ["2026-07-01", "2027-01-01"].map((due) => [due, "states_to_choose", {}, ["choice_meets_none"]]),
        );
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "a payment put off or canceled leaves its amount undated, never dated by another event the fact concerns": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const bond = await entity(w, "contract", "2026 bonds");
    const july = await event(w, "payment", "2026-07-01");
    const signing = await event(w, "signing", "2020-01-15");
    const owed = { kind: "debt", phase: "adopted", stage: null, debtPart: "principal" };
    await fact(w, doc, { ...owed, concerns: [bond, july.id, signing.id] });
    const read = () =>
      value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null)).rows.map((row) => row.due.value);
    assert.deepEqual(read(), ["2026-07-01"]);
    const said = { testimony: { basis: "The notice says so.", date: null } };
    for (const status of ["postponed", "canceled"]) {
      await wrote(w, setStatus, { event: july.id, status, attestation: said });
      assert.deepEqual(read(), [], status);
    }
  },

  // canon:g5cxf1 — A check's threshold or share is a cited parameter of its definition, never a default
  "a check's parameter is stated with its citation, for one contract or all, the contract's own governing": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const { contract } = await awarded(w);
    const stated = await wrote(w, stateCheckParameter, {
      check: "change_orders_against_award",
      name: "share",
      value: "10%",
      cites: { passage: onPage(doc) },
      contract: null,
    });
    assert.deepEqual(
      [stated.value, stated.contract, stated.by],
      [{ value: "0.10", sign: "+", precision: "exact" }, null, "ann"],
    );
    const own = await wrote(w, stateCheckParameter, {
      check: "change_orders_against_award",
      name: "share",
      value: "0.25",
      cites: { memberWord: "The council's usual limit." },
      contract,
    });
    assert.deepEqual([valueOf(own.value), own.contract], ["0.25", contract]);
    const base = {
      check: "change_orders_against_award",
      name: "share",
      value: "10%",
      cites: { memberWord: "x" },
      contract: null,
    };
    refusedWith(await act(w, stateCheckParameter, { ...base, check: "overpaid" }), "vocabulary_unknown");
    for (const inherited of ["constructor", "toString", "__proto__"])
      refusedWith(await act(w, stateCheckParameter, { ...base, check: inherited }), "vocabulary_unknown", inherited);
    refusedWith(await act(w, stateCheckParameter, { ...base, check: "committed_against_paid" }), "parameter_unknown");
    refusedWith(await act(w, stateCheckParameter, { ...base, name: "threshold" }), "parameter_unknown");
    refusedWith(await act(w, stateCheckParameter, { ...base, value: "$5" }), "figure_malformed");
    refusedWith(await act(w, stateCheckParameter, { ...base, value: "-5%" }), "figure_malformed");
    refusedWith(
      await act(w, stateCheckParameter, { ...base, cites: { passage: onPage(hidden) } }, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(await act(w, stateCheckParameter, { ...base, cites: "my word" }), "arguments_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, stateCheckParameter, { ...base, cites: { memberWord: "https://a.example/search?q=a+name" } }),
      "text_malformed",
    );
    refusedWith(await act(w, stateCheckParameter, { ...base, contract: "ENT-2026-9999" }), "not_a_contract");
    refusedWith(await act(w, stateCheckParameter, base, w.ctx.sessionless), "not_a_member");
    w.hypotheses.add("HYP-2026-0001");
    refusedWith(
      await act(w, stateCheckParameter, { ...base, cites: { memberWord: "HYP-2026-0001" } }),
      "hypothesis_cited",
    );
    const unread = await world(s, { hypothesisTest: false });
    refusedWith(await act(unread, stateCheckParameter, base), "hypotheses_unreadable");
  },

  // canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
  // canon:gdeste — An amount check compares held facts on one contract or one declared flow
  // canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
  // canon:183v1s — Committed against paid states what was found and at what level, and concludes nothing
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a contract's checks are derived on read: noticed with the facts read, nothing noticed, or undetermined with why":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const { contract, award, order } = await awarded(w);
      const empty = await looked(w, contractChecks, { contract, chosen: null });
      assert.deepEqual(empty, [
        undetermined("committed_against_paid", "no_paid_held"),
        undetermined("signed_against_award", "no_signed_held"),
        undetermined("change_orders_against_award", "no_threshold_stated"),
      ]);
      const signed = await fact(w, doc, { ...encumbered, figure: "$2,000,000", concerns: [award] });
      const changed = await fact(w, doc, { ...encumbered, figure: "$600,000", concerns: [order] });
      const adopted = await fact(w, doc, {
        kind: "expenditure",
        phase: "adopted",
        stage: null,
        basis: "budgetary",
        figure: "$1,900,000",
        concerns: [award],
      });
      const pay = await fact(w, doc, { ...paid, figure: "$3,400,000", concerns: [contract] });
      await wrote(w, stateCheckParameter, {
        check: "change_orders_against_award",
        name: "share",
        value: "20%",
        cites: { memberWord: "The charter's limit." },
        contract,
      });
      const checks = await looked(w, contractChecks, { contract, chosen: null });
      const noticed = {
        noticed: {
          check: "committed_against_paid",
          version: null,
          subject: contract,
          derivation: "paid=USD +3400000;committed=USD +2600000;relation=higher",
          denominator: "committed",
          facts: [signed, changed, pay],
          level: "meaning",
          found: null,
        },
        compared: {
          first: { value: "3400000", sign: "+", precision: "exact", currency: "USD" },
          against: { value: "2600000", sign: "+", precision: "exact", currency: "USD" },
          relation: "higher",
        },
      };
      assert.deepEqual(checks[0], told("committed_against_paid", [pay, signed, changed], noticed));
      assert.deepEqual(checks[1] !== undefined && "noticed" in checks[1] ? checks[1].noticed?.facts : null, [
        adopted,
        signed,
      ]);
      assert.deepEqual(checks[2] !== undefined && "noticed" in checks[2] ? checks[2].noticed?.facts : null, [
        signed,
        changed,
      ]);
      assert.ok(JSON.stringify(checks).match(/violation|overpaid|breach|suspicious/) === null);
      await fact(w, doc, {
        ...paid,
        figure: "$5",
        concerns: [contract],
        source: { passage: onPage(document(w, true)) },
      });
      const shown = async () =>
        (await looked(w, contractChecks, { contract, chosen: null }, w.ctx.bo)).map((one) => one.check);
      assert.deepEqual(await shown(), ["signed_against_award", "change_orders_against_award"]);
      // Another state of a figure that they read, out of sight.
      const source = { passage: onPage(document(w, true)) };
      const unseen = await fact(w, doc, { ...encumbered, figure: "$2,000,000", concerns: [award], source });
      await sayWhether(w, true, [signed, unseen]);
      assert.deepEqual(await shown(), []);
      const { committed } = value(contractMoneyReader(w.sums).money(w.ctx.bo, contract as never, null));
      assert.deepEqual(committed.facts, [signed, changed], "a sum of what the call may see tells of no other");
      refusedWith(
        await act(w, contractChecks, { contract: await entity(w, "body", "Town"), chosen: null }),
        "not_a_contract",
      );
    },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a change order goes with the award that it adjusts, on the check's other side too, and with none is held but doesn't count":
    async (s) => {
      const w = await world(s);
      const [first, second] = [document(w), document(w)];
      const { contract, award, order } = await awarded(w);
      const standing = (is: string, doc: string) => ({
        standing: { standing: is, words: is, passage: onPage(doc, 2) },
      });
      const signed = { ...encumbered, concerns: [award] };
      const early = await fact(w, first, { ...signed, figure: "$1,000", ...standing("preliminary", first) });
      const late = await fact(w, second, { ...signed, figure: "$1,200", ...standing("final", second) });
      const change = await fact(w, first, { ...encumbered, figure: "$200", concerns: [order], adjusts: early });
      await sayWhether(w, true, [early, late]);
      const check = "change_orders_against_award";
      const cites = { memberWord: "The charter's limit." };
      await wrote(w, stateCheckParameter, { check, name: "share", value: "10%", cites, contract: null });
      const asked = async (is: string | null) => {
        const states = is === null ? null : { by: "standing", standing: is };
        const chosen = { states, facts: [], resolution: { by: "natural" } };
        const answers = await looked(w, contractChecks, { contract, chosen });
        const one = answers.find((answer) => answer.check === check);
        assert.ok(one !== undefined);
        const why = Object.fromEntries(one.leftOut.map((left) => [left.fact, left.why]));
        return ["undetermined" in one ? one.undetermined : one.noticed?.derivation, one.counted, why];
      };
      assert.deepEqual(await asked("final"), [
        "nothing_counts",
        [late],
        { [early]: "other_standing", [change]: "adjusted_left_out" },
      ]);
      assert.deepEqual(await asked("preliminary"), [
        "change_orders=USD +200;share_of_award=USD +100.00;relation=higher",
        [change, early],
        { [late]: "other_standing" },
      ]);
      // The contract's own sides answer a choice as its checks do, and one waits with the amount that it rests on.
      const bill = await fact(w, first, { ...paid, figure: "$900", concerns: [contract] });
      const back = await fact(w, first, { ...paid, figure: "$100", concerns: [contract], adjusts: early });
      const paidFor = (is: string | null) => {
        const chosen = { states: is === null ? null : { by: "standing", standing: is }, facts: [], resolution: null };
        const { paid: one } = value(contractMoneyReader(w.sums).money(w.ctx.ann, contract as never, chosen));
        return ["sum" in one ? valueOf(one.sum) : one.refused, one.facts, one.leftOut];
      };
      assert.deepEqual(paidFor("final"), ["900", [bill], [{ fact: back, why: "adjusted_left_out" }]]);
      assert.deepEqual(paidFor("preliminary"), ["1000", [bill, back].sort(), []]);
      assert.deepEqual(paidFor(null), ["states_to_choose", [bill, back].sort(), []]);
      for (const id of [early, late]) await wrote(w, withdrawFact, { fact: id, reason: "read off the wrong page" });
      const { committed } = value(contractMoneyReader(w.sums).money(w.ctx.ann, contract as never, null));
      assert.deepEqual(committed, {
        refused: "nothing_counts",
        facts: [change],
        leftOut: [{ fact: change, why: "adjusted_left_out" }],
        waitsOn: [],
      });
    },

  // canon:gdeste — An amount check compares held facts on one contract or one declared flow
  "a declared flow's checks read the instance's award and signing events, and its amendments against a stated share":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const contract = await entity(w, "contract", "Paving contract");
      const award = await event(w, "award", "2026-01-20");
      const signing = await event(w, "signing", "2026-02-01");
      const amendment = await event(w, "other", "2026-05-01");
      await relate(w, amendment.id, award.id, "amends");
      const stage = (key: string, after: readonly string[]) => ({
        key,
        name: key,
        after,
        holds: "any",
        timing: null,
        required: "always",
      });
      await wrote(w, declareProgression, {
        key: "procurement",
        name: "Procurement",
        follows: ["contract"],
        stages: [stage("award", []), stage("signing", ["award"])],
        basis: null,
        revises: null,
      });
      await wrote(w, placeInStage, {
        progression: "procurement",
        entity: contract,
        stage: "award",
        item: award.id,
        reason: "It is so.",
      });
      await wrote(w, placeInStage, {
        progression: "procurement",
        entity: contract,
        stage: "signing",
        item: signing.id,
        reason: "It is so.",
      });
      const awarded = await fact(w, doc, { ...encumbered, figure: "$1,000", concerns: [award.id] });
      await fact(w, doc, { ...encumbered, figure: "$1,200", concerns: [signing.id] });
      const amended = await fact(w, doc, { ...encumbered, figure: "$50", concerns: [amendment.id] });
      const checks = await looked(w, flowChecks, { progression: "procurement", entity: contract, chosen: null });
      assert.equal(
        checks[0] !== undefined && "noticed" in checks[0] ? checks[0].noticed?.derivation : null,
        "signed=USD +1200;award=USD +1000;relation=higher",
      );
      assert.deepEqual(
        checks[1],
        undetermined("flow_amendments_against_award", "no_threshold_stated", [amended, awarded]),
      );
      await wrote(w, stateCheckParameter, {
        check: "flow_amendments_against_award",
        name: "share",
        value: "10%",
        cites: { memberWord: "x" },
        contract: null,
      });
      const after = await looked(w, flowChecks, { progression: "procurement", entity: contract, chosen: null });
      assert.deepEqual(after[1], told("flow_amendments_against_award", [amended, awarded], { noticed: null }));
      refusedWith(
        await act(w, flowChecks, { progression: "elections", entity: contract, chosen: null }),
        "instance_unknown",
      );
      refusedWith(await act(w, flowChecks, { progression: "procurement" }), "arguments_malformed");
    },

  // canon:1h6fmx — A debt-service schedule is money facts read over its debt instrument
  // canon:w1n2k5 — The period is the accounting period only; the date a payment happened is the event's
  "a debt fact concerning two dated events is placed at the first it names, whatever their ids": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const bond = await entity(w, "contract", "2026 bonds");
    const july = await event(w, "payment", "2026-07-01");
    const january = await event(w, "payment", "2027-01-01");
    const debt = (concerns: readonly string[]) =>
      fact(w, doc, { kind: "debt", phase: "adopted", stage: null, debtPart: "principal", concerns });
    const late = await debt([bond, january.id, july.id]);
    const early = await debt([bond, july.id, january.id]);
    const { rows } = value(contractMoneyReader(w.sums).debtService(w.ctx.ann, bond as never, null));
    assert.deepEqual(
      rows.map((row) => [row.due.value, row.facts]),
      [
        ["2026-07-01", [early]],
        ["2027-01-01", [late]],
      ],
    );
  },

  // canon:r6qz6p — A statement of absence names the search level it was found at
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  "a contract concerned by more events than time's hub bound reads committed and its checks as cut, never as none held":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const { contract, award } = await awarded(w);
      await fact(w, doc, { ...encumbered, figure: "$1,000", concerns: [award] });
      await fact(w, doc, { ...paid, figure: "$400", concerns: [contract] });
      for (let n = 0; n < 1000; n++) await event(w, "other", "2026-02-01", [contract]);
      const money = value(contractMoneyReader(w.sums).money(w.ctx.ann, contract as never, null));
      assert.deepEqual(money.committed, {
        refused: "concerning_events_cut",
        facts: [],
        leftOut: [],
        waitsOn: [],
      });
      assert.equal("sum" in money.paid, true);
      assert.deepEqual(await looked(w, contractChecks, { contract, chosen: null }), [
        undetermined("committed_against_paid", "concerning_events_cut"),
        undetermined("signed_against_award", "concerning_events_cut"),
        undetermined("change_orders_against_award", "concerning_events_cut"),
      ]);
    },
});
