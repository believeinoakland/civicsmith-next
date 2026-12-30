// Powers read as the instruments that grant them, the events members link to them as uses, and money set against an
// obligation.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import { writeOverride } from "@civicsmith/substrate-norms";
import { mergeEvents, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  heldUses,
  linkUse,
  liveDeadlines,
  OBLIGATIONS_PACKAGE,
  type ObligationId,
  obligationKinds,
  occurrencesOf,
  overdueNoticed,
  overdueNow,
  powersOf,
  readObligation,
  reviseObligation,
  setAgainst,
  transitionsOf,
  usesOfPower,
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
  fireOnce,
  inForceNorm,
  looked,
  norm,
  page,
  payment,
  portion,
  refusedWith,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const period = (from: string, to: string, doc: string) => ({
  start: { stated: true, date: day(from), cites: page(doc) },
  end: { stated: true, date: day(to), cites: page(doc) },
});

/** An office with a power in force, one whose instrument's force is undetermined, one no longer in force and a duty. */
async function powers(w: World) {
  const clerk = await entity(w);
  const doc = captured(w);
  const inForce = await norm(w, { period: period("2020-01-01", "2099-12-31", doc) });
  const undetermined = await norm(w, { citation: "P.E.B.L. § 13" });
  const lapsed = await norm(w, { citation: "P.E.B.L. § 15", period: period("2010-01-01", "2015-12-31", doc) });
  const delegation = { norm: undetermined.id, path: null };
  const power = (n: typeof inForce, over: Record<string, unknown> = {}) =>
    fields(clerk, n, { modality: "power", performance: { act: "waive a fee", moneyFacts: [], reaches: [] }, ...over });
  return {
    clerk,
    held: await declared(w, power(inForce, { delegation })),
    undetermined: await declared(w, power(undetermined)),
    lapsed: await declared(w, power(lapsed)),
    duty: await declared(w, fields(clerk, inForce)),
  };
}

const link = (w: World, obligation: string, ev: string, linked = true, ctx = w.ctx.ann) =>
  act(w, linkUse, { obligation, event: ev, linked, reason: "the waiver cites the section" }, ctx);

export const Cases = casesObject({
  // canon:acxg6s — A power is read as the instruments that grant it, as of a date, with any instrument of delegation that is held
  // canon:yjypnv — Powers are never read by walking reporting lines as if they were delegation
  // canon:hsx9r2 — The system never answers "within powers" or "not within powers"
  "an office's powers are read as their instruments on a date, those undetermined apart": async (s) => {
    const w = await world(s);
    const p = await powers(w);
    const read = await looked(w, powersOf, { office: p.clerk, at: "2026-03-01" });
    assert.deepEqual(
      read.powers.map((one) => one.obligation),
      [p.held],
    );
    assert.deepEqual(
      read.undetermined.map((one) => one.obligation),
      [p.undetermined],
    );
    const held = read.powers[0];
    assert.equal(held?.act, "waive a fee");
    assert.equal(held?.instrument.kind, "norm");
    assert.notEqual(held?.delegation, null);
    assert.equal(held?.uses, 0);
    const text = JSON.stringify(read).toLowerCase();
    for (const word of ["within", "ultra vires", "authorized"]) assert.ok(!text.includes(word), word);
    at(w, "2026-03-10T16:00:00Z");
    await wrote(w, withdrawObligation, { obligation: p.held, reason: "the section was repealed" });
    assert.deepEqual((await looked(w, powersOf, { office: p.clerk, at: "2026-03-11" })).powers, []);
    assert.equal((await looked(w, powersOf, { office: p.clerk, at: "2026-03-09" })).powers.length, 1);
    refusedWith(await act(w, powersOf, { office: p.clerk, at: "March" }), "date_malformed");
    refusedWith(await act(w, powersOf, { office: "ENT-2026-nothing", at: "2026-03-01" }), "entity_unknown");
    refusedWith(
      await act(w, powersOf, { office: await entity(w, "body", "Selectboard"), at: "2026-03-01" }),
      "not_an_office",
    );
    refusedWith(await act(w, powersOf, { office: p.clerk }), "arguments_malformed");
  },

  // canon:a1s848 — Power
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "a power falls due by no event and on no day, and once a duty is made one, what was recorded of it is no live deadline":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const law = await inForceNorm(w);
      const window = { due: { basis: "window", date: null } };
      const byEvent = { trigger: { kind: "event", eventKind: "discretion", entity: clerk }, ...window };
      const asked = async (id: ObligationId) => {
        const read = await looked(w, occurrencesOf, {
          obligation: id,
          asOf: "2026-03-09T16:00:00Z",
          from: null,
          to: null,
        });
        const recorded = await looked(w, transitionsOf, {
          ...{ obligation: id, occurrence: null, knownOn: null, after: null, limit: 10 },
        });
        const overdue = value(await overdueNow(w.obligations, w.ctx.ann, { obligation: id, after: null, limit: 10 }));
        return [
          read.occurrences.length + read.undated.length,
          recorded.items.length,
          overdue.items.length,
          value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items.length,
          value(liveDeadlines(w.obligations)(w.ctx.ann)).length,
        ];
      };
      await event(w, "discretion", "2026-02-02", [clerk]);
      const ids = [
        await declared(w, fields(clerk, law, { modality: "power", ...byEvent })),
        await declared(w, fields(clerk, law, { modality: "power", ...window })),
      ];
      await fireOnce(w);
      for (const id of ids) assert.deepEqual(await asked(id), [0, 0, 0, 0, 0]);
      const duty = await declared(w, fields(clerk, law, byEvent));
      await fireOnce(w);
      assert.deepEqual(await asked(duty), [1, 1, 1, 1, 1], "the same of a duty is overdue");
      await wrote(w, reviseObligation, { obligation: duty, changes: { modality: "power" }, reason: "It only may." });
      await fireOnce(w);
      const [now, , overdue, noticed, live] = await asked(duty);
      assert.deepEqual([now, overdue, noticed, live], [0, 0, 0, 0]);
    },

  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  // canon:s45pxs — Discretion is followed through the powers an office holds and the events that use them, and patterns across those events are calculations
  "a member links an event of discretion, waiver or assessment to a power; an unlink keeps the link, shown unlinked":
    async (s) => {
      const w = await world(s);
      const p = await powers(w);
      const waiver = await event(w, "waiver", "2026-02-10");
      const linked = value(await link(w, p.held, waiver.id));
      assert.deepEqual(linked.written, {
        event: waiver.id,
        linked: true,
        by: "ann",
        at: "2026-03-09T16:00:00Z",
        reason: "the waiver cites the section",
      });
      refusedWith(await link(w, p.held, waiver.id), "act_standing");
      assert.equal((await looked(w, readObligation, { obligation: p.held, at: "2026-03-01" })).uses, 1);
      value(await link(w, p.held, waiver.id, false));
      refusedWith(await link(w, p.held, waiver.id, false), "act_standing");
      const uses = await looked(w, usesOfPower, { obligation: p.held, from: null, to: null, after: null, limit: 10 });
      assert.deepEqual(
        uses.items.map((one) => [one.event, one.linked]),
        [[waiver.id, false]],
      );
      assert.equal((await looked(w, readObligation, { obligation: p.held, at: "2026-03-01" })).uses, 0);
      refusedWith(await link(w, p.held, (await event(w, "meeting", "2026-02-11")).id), "not_a_use");
      refusedWith(await link(w, p.held, "EVT-2026-nothing"), "event_unknown");
      refusedWith(await link(w, p.duty, waiver.id), "not_a_power");
      refusedWith(await link(w, "DUT-x", waiver.id), "obligation_unknown");
      refusedWith(await link(w, p.held, waiver.id, true, w.ctx.sessionless), "not_a_member");
      refusedWith(await link(w, p.held, waiver.id, true, w.ctx.assistant), "assistant_fenced");
      refusedWith(
        await act(w, linkUse, { obligation: p.held, event: waiver.id, linked: true, reason: "" }),
        "text_malformed",
      );
      refusedWith(await act(w, linkUse, { obligation: p.held, event: waiver.id, reason: "r" }), "arguments_malformed");
      w.fakes.hypotheses.add(waiver.id);
      refusedWith(await link(w, p.held, waiver.id), "hypothesis_cited");
    },

  "until the hypothesis test is registered, a link is refused": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    refusedWith(await link(w, "DUT-x", "EVT-x"), "hypotheses_unreadable");
  },

  "a power's uses are read a page at a time, oldest first, those placed nowhere last": async (s) => {
    const w = await world(s);
    const p = await powers(w);
    const later = await event(w, "discretion", "2026-02-20");
    const earlier = await event(w, "assessment", "2026-01-05");
    const nowhere = await event(w, "waiver", null);
    for (const one of [later, earlier, nowhere]) value(await link(w, p.held, one.id));
    const read = (over: Record<string, unknown>) =>
      looked(w, usesOfPower, { obligation: p.held, from: null, to: null, after: null, limit: 10, ...over });
    assert.deepEqual(
      (await read({})).items.map((one) => one.event),
      [earlier.id, later.id, nowhere.id],
    );
    assert.deepEqual(
      (await read({ from: "2026-02-01" })).items.map((one) => one.event),
      [later.id, nowhere.id],
    );
    const first = await read({ limit: 1 });
    assert.equal(first.next, earlier.id);
    assert.deepEqual(
      (await read({ after: first.next })).items.map((one) => one.event),
      [later.id, nowhere.id],
    );
    const ask = (over: Record<string, unknown>) =>
      act(w, usesOfPower, { obligation: p.held, from: null, to: null, after: null, limit: 10, ...over });
    refusedWith(await ask({ after: "EVT-x" }), "position_malformed");
    refusedWith(await ask({ to: "2026-13-01" }), "date_malformed");
    refusedWith(await ask({ obligation: p.duty }), "not_a_power");
    refusedWith(await ask({ obligation: "DUT-x" }), "obligation_unknown");
    refusedWith(await ask({ limit: 0 }), "arguments_malformed");
  },

  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "the held uses of powers are read for a table, an office's or every one, oldest first, with whether more were held":
    async (s) => {
      const w = await world(s);
      const p = await powers(w);
      const a = await event(w, "waiver", "2026-02-10");
      const b = await event(w, "discretion", "2026-01-10");
      value(await link(w, p.held, a.id));
      value(await link(w, p.undetermined, b.id));
      const read = value(heldUses(w.obligations, w.ctx.ann, { office: p.clerk, from: null, to: null, limit: 10 }));
      assert.deepEqual(read.uses, [
        { power: p.undetermined, office: p.clerk, event: b.id, kind: "discretion" },
        { power: p.held, office: p.clerk, event: a.id, kind: "waiver" },
      ]);
      assert.equal(read.more, false);
      const one = value(heldUses(w.obligations, w.ctx.ann, { office: null, from: "2026-02-01", to: null, limit: 1 }));
      assert.deepEqual(
        one.uses.map((u) => u.event),
        [a.id],
      );
      assert.equal(
        value(heldUses(w.obligations, w.ctx.ann, { office: null, from: null, to: null, limit: 1 })).more,
        true,
      );
      // By a power alone, one that the limit would else leave out is found.
      const its = { office: null, powers: [p.held], from: null, to: null, limit: 1 };
      assert.deepEqual(value(heldUses(w.obligations, w.ctx.ann, its)), { uses: read.uses.slice(1), more: false });
      refusedWith(
        heldUses(w.obligations, w.ctx.ann, { office: null, from: "Feb", to: null, limit: 1 }),
        "date_malformed",
      );
      refusedWith(
        heldUses(w.obligations, w.ctx.ann, { office: "ENT-2026-nothing" as never, from: null, to: null, limit: 1 }),
        "entity_unknown",
      );
      // Events that were each linked to one power, once merged, are one use of it.
      const again = await event(w, "waiver", "2026-02-10");
      value(await link(w, p.held, again.id));
      const all = { office: null, from: null, to: null, limit: 2 };
      assert.equal(value(heldUses(w.obligations, w.ctx.ann, all)).more, true);
      await wrote(w, mergeEvents, { keep: a.id, absorb: again.id, reason: "One waiver." });
      const merged = value(heldUses(w.obligations, w.ctx.ann, all));
      assert.deepEqual([merged.uses.map((u) => u.event), merged.more], [[b.id, a.id], false]);
    },

  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  // canon:ka8qc0 — Each exercise of discretion and each waiver a team can see is an event of the power used
  "two events linked to a power and merged since are one use of it, wherever its uses are read, and unlinked as one":
    async (s) => {
      const w = await world(s);
      const p = await powers(w);
      const [first, second] = [await event(w, "waiver", "2026-02-10"), await event(w, "waiver", "2026-02-10")];
      for (const one of [first, second]) value(await link(w, p.held, one.id));
      await wrote(w, mergeEvents, { keep: second.id, absorb: first.id, reason: "One waiver." });
      const uses = () =>
        value(heldUses(w.obligations, w.ctx.ann, { office: null, from: null, to: null, limit: 10 })).uses;
      const stands = async () => {
        const asked = { obligation: p.held, from: null, to: null, after: null, limit: 10 };
        const page = await looked(w, usesOfPower, asked);
        const { uses } = await looked(w, readObligation, { obligation: p.held, at: "2026-03-01" });
        const kinds = [obligationKinds(w.obligations).usedIn];
        const ask = { node: second.id, kinds, at: null, after: null, limit: 10 };
        const walked = value(neighbours(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, ask)).items;
        return [page.items.map((one) => [one.event, one.linked]), uses, walked.map((one) => one.to)];
      };
      assert.deepEqual(await stands(), [[[second.id, true]], 1, [second.id]]);
      value(await link(w, p.held, first.id, false));
      assert.deepEqual([uses(), await stands()], [[], [[[second.id, false]], 0, []]]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:2pb6vf — A member may freeze the held uses of powers they may see, or the acts that a duty covers, into a table, one row per act; a machine never does
  "a use put off or canceled is placed nowhere: read whatever the days asked, after every dated one": async (s) => {
    const w = await world(s);
    const p = await powers(w);
    const off = await event(w, "waiver", "2026-02-10");
    const march = await event(w, "waiver", "2026-03-10");
    for (const one of [off, march]) value(await link(w, p.held, one.id));
    const said = { testimony: { basis: "The notice says so.", date: null } };
    const both = async (from: string | null, to: string | null) => {
      const page = await looked(w, usesOfPower, { obligation: p.held, from, to, after: null, limit: 10 });
      const held = value(heldUses(w.obligations, w.ctx.ann, { office: null, from, to, limit: 10 }));
      return [page.items.map((one) => one.event), held.uses.map((one) => one.event)];
    };
    const [dated, alone] = [[march.id, off.id], [off.id]];
    for (const status of ["postponed", "canceled"]) {
      await wrote(w, setStatus, { event: off.id, status, attestation: said });
      assert.deepEqual(await both(null, null), [dated, dated]);
      assert.deepEqual(await both("2026-03-01", "2026-03-31"), [dated, dated]);
      assert.deepEqual(await both("2026-02-10", "2026-02-10"), [alone, alone]);
    }
  },

  // canon:9dbf4x — Setting a flow against a rule or commitment raises a question, never a violation, and never "overpaid"
  "money set against a prohibition's terms: each fact of what it reaches compared with each term, never a verdict":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const vendor = await entity(w, "institution", "Harbour Waste Co.");
      const n = await norm(w);
      const cap = await payment(w, clerk, vendor, "$2,000.00");
      const id = await declared(
        w,
        fields(clerk, n, {
          modality: "prohibition",
          performance: { act: "pay no vendor more than the cap", moneyFacts: [cap], reaches: [vendor] },
        }),
      );
      const small = await payment(w, clerk, vendor, "$1,500.00");
      const large = await payment(w, clerk, vendor, "$2,500.00");
      const read = await looked(w, setAgainst, { obligation: id, period: null });
      assert.deepEqual(
        read.items.map((one) => [one.fact, one.comparison]).sort(),
        [
          [small, "lower"],
          [large, "higher"],
        ].sort(),
      );
      assert.ok(read.items.every((one) => one.entity === vendor && one.term === cap));
      assert.deepEqual(read.unread, []);
      const text = JSON.stringify(read).toLowerCase();
      for (const word of ["overpaid", "violation", "breach"]) assert.ok(!text.includes(word), word);
      // A cap that ended before either was paid was no rule for them.
      const ended = await norm(w, {
        citation: "P.E.B.L. § 16",
        period: period("2010-01-01", "2026-02-28", captured(w)),
      });
      const performance = { act: "pay no vendor more than the cap", moneyFacts: [cap], reaches: [vendor] };
      const old = await declared(w, fields(clerk, ended, { modality: "prohibition", performance }));
      assert.deepEqual((await looked(w, setAgainst, { obligation: old, period: null })).items, []);
      const inPeriod = await looked(w, setAgainst, {
        obligation: id,
        period: { period: day("2026-03-01"), fiscal: null },
      });
      assert.equal(inPeriod.items.length, 2);
      refusedWith(
        await act(w, setAgainst, { obligation: id, period: { period: day("2026-02-31"), fiscal: null } }),
        "date_malformed",
      );
      refusedWith(await act(w, setAgainst, { obligation: id, period: { when: "now" } }), "arguments_malformed");
      refusedWith(await act(w, setAgainst, { obligation: "DUT-x", period: null }), "obligation_unknown");
      refusedWith(
        await act(w, setAgainst, { obligation: await declared(w, fields(clerk, n)), period: null }),
        "not_set_against",
      );
    },
  // canon:acxg6s — A power is read as the instruments that grant it, as of a date, with any instrument of delegation that is held
  // canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
  "a power whose granting portion another norm overrides on the date is not held then, nor undetermined": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const target = await inForceNorm(w, { citation: "Harbour notice 11" });
    await portion(w, target, "2");
    // The office's own order, which binds it.
    const order = await inForceNorm(w, { kind: "policy", citation: "HSO 4/21", issuer: { entity: clerk } });
    await portion(w, order, "1");
    const power = await declared(
      w,
      fields(clerk, target, {
        modality: "power",
        performance: { act: "waive a fee", moneyFacts: [], reaches: [] },
        source: { kind: "norm", norm: target.id, path: "2" },
      }),
    );
    const before = await looked(w, powersOf, { office: clerk, at: "2026-03-01" });
    assert.deepEqual(
      before.powers.map((one) => one.obligation),
      [power],
    );
    value(
      await writeOverride(w.policies, w.ctx.ann, {
        by: { norm: order.id, path: "1" as never },
        target: { norm: target.id, path: "2" as never },
        until: { revision: true },
        cites: order.held.state === "text" ? (order.held.text[0] as never) : (null as never),
        reason: "The standing order displaces the notice's paragraph 2.",
      }),
    );
    const read = await looked(w, powersOf, { office: clerk, at: "2026-03-01" });
    assert.deepEqual([read.powers, read.undetermined], [[], []]);
  },
});
