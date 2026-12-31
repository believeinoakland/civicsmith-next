// Starting obligations; the slots it declares, closed at the first call it serves; what it offers the slots of lower
// packages; the obligations arising in a matter; and obligations as the one exploration walks them.
import assert from "node:assert/strict";
import { derivedRelationshipId, neighbours, rederive } from "@civicsmith/kernel-dimension";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareBenchmark, recordImposition, whomItBinds } from "@civicsmith/substrate-norm-binding";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  arisingIn,
  bindingReader,
  commitmentsReader,
  everyDutyMet,
  linkUse,
  MODALITIES,
  matchOccurrence,
  OBLIGATIONS_PACKAGE,
  OBLIGATIONS_WORK_KINDS,
  OCCURRENCE_STATES,
  obligationKinds,
  occurrencesOf,
  readObligation,
  registerHypothesisTest,
  registerOccurrenceEvidence,
  registerProceedingReader,
  registerTriggerSource,
  SOURCE_KINDS,
  startObligations,
  TRANSITION_CAUSES,
  withdrawObligation,
} from "../../contract.ts";
import {
  act,
  captured,
  contractClause,
  day,
  declared,
  entity,
  event,
  fields,
  inForceNorm,
  looked,
  norm,
  page,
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
  "obligations registers once: a second start is refused, naming the kernel package that refused it": async (s) => {
    let again: ReturnType<typeof startObligations> | null = null;
    await world(s, {
      before: (_o, start) => {
        again = startObligations(start);
      },
    });
    assert.deepEqual(again, {
      ok: false,
      code: "registration_refused",
      kernel: "record",
      kernelCode: "row_kind_taken",
    });
    assert.deepEqual(MODALITIES, ["duty", "prohibition", "power"]);
    assert.deepEqual(SOURCE_KINDS, ["norm", "court", "recommendation", "practice", "dependency", "clause"]);
    assert.deepEqual(OCCURRENCE_STATES, ["met", "met_late", "overdue", "pending", "discharged", "undetermined"]);
    assert.deepEqual(TRANSITION_CAUSES, [
      ...["first_derived", "due_passed", "due_may_have_passed", "matched", "evidence_read", "source_changed"],
    ]);
    assert.equal(OBLIGATIONS_PACKAGE.scope, "meaning");
    assert.equal(OBLIGATIONS_WORK_KINDS.length, 2);
  },

  "a start the dimension registry or the scheduler refuses names that kernel and its code": async (s) => {
    let dimension: ReturnType<typeof startObligations> | null = null;
    let scheduler: ReturnType<typeof startObligations> | null = null;
    await world(s, {
      before: (_o, start, fresh) => {
        dimension = startObligations({ ...start, record: fresh.record() });
        scheduler = startObligations({ ...start, record: fresh.record(), dimension: fresh.dimension() });
      },
    });
    assert.deepEqual(dimension, {
      ok: false,
      code: "registration_refused",
      kernel: "dimension",
      kernelCode: "dimension_registered",
    });
    assert.deepEqual(scheduler, {
      ok: false,
      code: "registration_refused",
      kernel: "scheduler",
      kernelCode: "consumer_name_taken",
    });
  },

  "the slots take one filler, or one per name, and close at the first call obligations serves": async (s) => {
    const w = await world(s, {
      before: (o) => {
        refusedWith(
          registerHypothesisTest(o, () => false),
          "slot_closed",
        );
        refusedWith(
          registerProceedingReader(o, () => false),
          "slot_closed",
        );
        refusedWith(
          registerTriggerSource(o, "requests", () => ({ ok: true, value: [] })),
          "source_name_taken",
        );
        refusedWith(
          registerTriggerSource(o, "Not Words", () => ({ ok: true, value: [] })),
          "source_name_taken",
        );
        refusedWith(
          registerOccurrenceEvidence(o, "analysis", () => ({ ok: true, value: { evidence: [], removed: [] } })),
          "source_name_taken",
        );
        value(registerTriggerSource(o, "filings", () => ({ ok: true, value: [] })));
      },
    });
    // The first call served closes the slots.
    refusedWith(await act(w, readObligation, { obligation: "DUT-x", at: "2026-03-01" }), "obligation_unknown");
    refusedWith(
      registerTriggerSource(w.obligations, "more", () => ({ ok: true, value: [] })),
      "slot_closed",
    );
    refusedWith(
      registerOccurrenceEvidence(w.obligations, "more", () => ({ ok: true, value: { evidence: [], removed: [] } })),
      "slot_closed",
    );
    const kinds = obligationKinds(w.obligations);
    assert.deepEqual(Object.keys(kinds).sort(), ["holdsPower", "metBy", "owedTo", "owes", "usedIn"]);
  },

  // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
  // canon:f85s4t — Every fact about a person lives with its one owner
  "organisations reads what binds a person through obligations' reader: in force or undetermined on the date": async (
    s,
  ) => {
    const w = await world(s);
    const filer = await entity(w, "person", "A Filer");
    const doc = captured(w);
    const law = await norm(w, { period: STATED("2020-01-01", "2026-06-30", doc) });
    const owed = await norm(w, { citation: "P.E.B.L. § 13" });
    // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
    const statute = await inForceNorm(w, { kind: "statute", citation: "Licensing Act s. 3" });
    await wrote(w, recordImposition, {
      takes: { whole: true },
      norm: law.id,
      body: filer,
      by: { norm: statute.id, path: null },
      cites: statute.held.state === "text" ? statute.held.text[0] : null,
      reason: "The Act binds each licensee to the bylaw.",
    });
    const bound = await declared(w, fields(filer, law));
    const owedTo = await declared(w, fields(await entity(w), owed, { obligee: filer }));
    const read = (date: string) => value(bindingReader(w.obligations)(w.ctx.ann, filer, day(date) as never));
    assert.deepEqual(
      read("2026-03-01"),
      [
        { obligation: bound, as: "obligor" },
        { obligation: owedTo, as: "obligee" },
      ].sort((a, b) => (a.obligation < b.obligation ? -1 : 1)),
    );
    assert.deepEqual(read("2026-07-01"), [{ obligation: owedTo, as: "obligee" }], "no longer in force");
    await wrote(w, withdrawObligation, { obligation: owedTo, reason: "repealed" });
    assert.deepEqual(read("2026-07-01"), []);
    // A person owing under a law whose binding of them is undetermined is answered; once the law is declared a
    // benchmark for them, it does not bind them, and is not.
    // canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
    const holder = await entity(w, "person", "A Holder");
    const licence = await inForceNorm(w, { citation: "P.E.B.L. § 14" });
    const held = await declared(w, fields(await entity(w), licence, { obligor: holder }));
    const readFor = () => value(bindingReader(w.obligations)(w.ctx.ann, holder, day("2026-03-01") as never));
    assert.deepEqual(readFor(), [{ obligation: held, as: "obligor" }]);
    await wrote(w, declareBenchmark, {
      norm: licence.id,
      body: holder,
      reason: "Compared with, never binding on them.",
    });
    assert.deepEqual(readFor(), []);
  },

  // canon:dmshf0 — An obligation under a contract's clause binds the parties as a commitment under the contract, and a failure is never presented as unlawful unless a law or order makes it so
  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "the norms core reads commitments made to a norm under contracts through obligations' reader": async (s) => {
    const w = await world(s);
    const hauler = await entity(w, "office", "Harbour Master");
    const standard = await norm(w, { citation: "P.E.B.L. § 20" });
    const { contract, clause } = await contractClause(w);
    await declared(
      w,
      fields(hauler, standard, { source: { kind: "clause", clause, contract }, commitsTo: standard.id }),
    );
    await declared(w, fields(hauler, standard));
    // A clause of a contract whose body publishes no number is answered with the instrument naming its contract.
    const water = await contractClause(w, "the Ellery Water Board agreement for the Harbour Road main");
    assert.deepEqual(water.clause.instrument, { key: "unpublished_at_source", contract: water.contract });
    const unkeyed = await declared(
      w,
      fields(hauler, standard, {
        source: { kind: "clause", clause: water.clause, contract: water.contract },
        commitsTo: standard.id,
      }),
    );
    assert.equal(
      (await looked(w, readObligation, { obligation: unkeyed, at: "2026-03-01" })).fields.commitsTo,
      standard.id,
    );
    const { commitments } = value(commitmentsReader(w.obligations)(w.ctx.ann, standard.id));
    assert.equal(commitments.length, 2);
    const keyed = commitments.find((one) => one.contract === contract);
    assert.deepEqual(keyed?.clause, clause);
    assert.equal(keyed?.party, hauler);
    const unpublished = commitments.find((one) => one.contract === water.contract);
    assert.deepEqual(unpublished?.clause, water.clause);
    assert.equal(unpublished?.party, hauler);
    const whom = await looked(w, whomItBinds, { norm: standard.id });
    assert.ok(Array.isArray(whom.commitments) && whom.commitments.length === 2);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:2y8h8x — The read also lists commitments made to the norm under contracts, apart from adoptions and impositions
  "a commitment whose clause lies in a document the caller may not see is not read to that caller": async (s) => {
    const w = await world(s);
    const hauler = await entity(w, "office", "Harbour Master");
    const standard = await norm(w, { citation: "P.E.B.L. § 20" });
    const keyed = await contractClause(w, "Port Ellery Contract No. 2025-031", true);
    const water = await contractClause(w, "the Ellery Water Board agreement for the Harbour Road main", true);
    assert.deepEqual(water.clause.instrument, { key: "unpublished_at_source", contract: water.contract });
    for (const one of [keyed, water])
      await declared(
        w,
        fields(hauler, standard, {
          source: { kind: "clause", clause: one.clause, contract: one.contract },
          commitsTo: standard.id,
        }),
      );
    const contracts = (ctx: CallContext) =>
      value(commitmentsReader(w.obligations)(ctx, standard.id))
        .commitments.map((one) => one.contract)
        .sort();
    assert.deepEqual(contracts(w.ctx.ann), [keyed.contract, water.contract].sort());
    assert.deepEqual(contracts(w.ctx.bo), []);
    const whom = async (ctx: CallContext) =>
      ((await looked(w, whomItBinds, { norm: standard.id }, ctx)).commitments as readonly unknown[]).length;
    assert.equal(await whom(w.ctx.ann), 2);
    assert.equal(await whom(w.ctx.bo), 0);
  },

  // canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
  "the obligations arising in matters, with their occurrences; the system alone asks whether all are met, and says so only when every one is":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const report = captured(w);
      const proceeding = await entity(w, "proceeding", "In re Harbour");
      w.fakes.proceedings.set(proceeding, []);
      const one = await declared(w, fields(clerk, n, { matter: { document: report } }));
      const two = await declared(w, fields(clerk, n, { matter: { proceeding } }));
      const hiddenNorm = await norm(w, { kind: "policy", citation: "Policy 9" }, true);
      await declared(w, fields(clerk, hiddenNorm, { matter: { document: report } }));
      const asOf = "2026-03-09T16:00:00Z";
      const read = (ctx = w.ctx.ann) =>
        looked(w, arisingIn, { matters: [{ document: report }, { proceeding }], asOf }, ctx);
      const first = await read();
      const all = async (matters: unknown = [{ document: report }, { proceeding }]) =>
        value(await everyDutyMet(w.obligations, w.ctx.scheduler, { matters: matters as never, asOf: asOf as never }))
          .allMet;
      assert.equal(first.obligations.length, 3);
      assert.equal(await all(), false);
      const bo = await read(w.ctx.bo);
      assert.equal(bo.obligations.length, 2);
      assert.deepEqual(Object.keys(bo), ["obligations"], "nothing tells bo of the one hidden");
      refusedWith(
        await everyDutyMet(w.obligations, w.ctx.bo, { matters: [{ document: report as never }], asOf: asOf as never }),
        "sight_not_whole",
      );
      const answer = await event(w, "communication", "2026-02-20");
      for (const id of [one, two]) {
        const key = (await looked(w, occurrencesOf, { obligation: id, asOf, from: null, to: null })).occurrences[0]
          ?.key;
        await wrote(w, matchOccurrence, {
          obligation: id,
          occurrence: key,
          event: answer.id,
          exception: null,
          payment: null,
          reason: "answered",
        });
      }
      assert.equal(await all([{ proceeding }]), true);
      w.fakes.evidence = "source_down";
      const matched = await read(w.ctx.bo);
      assert.deepEqual(
        [await all([{ proceeding }]), matched.obligations.map((one) => one.unread.map((source) => source.source))],
        [true, [["analysis"], ["analysis"]]],
        "evidence unread leaves out no occurrence, and is stated",
      );
      w.fakes.evidence = new Map();
      assert.equal(await all(), false, "the hidden one is not met");
      const ask = (matters: unknown) => act(w, arisingIn, { matters, asOf });
      refusedWith(await ask(Array.from({ length: 201 }, () => ({ document: report }))), "matters_over");
      refusedWith(await ask([{ capture: report }]), "arguments_malformed");
      refusedWith(await ask([{ proceeding: clerk }]), "matter_unknown");
      refusedWith(await ask([{ document: "DOC-2026-nothing" }]), "matter_unknown");
      refusedWith(await act(w, arisingIn, { matters: [], asOf: "today" }), "date_malformed");
      assert.deepEqual(value(await ask([])), { obligations: [] });
      assert.equal(await all([]), false, "none arises");
      const u = await world(s, { proceedingReader: false });
      refusedWith(await act(u, arisingIn, { matters: [{ proceeding }], asOf }), "proceedings_unreadable");
    },

  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
  "a duty due before what sets it running counts among a matter's once its due date has come, and not before": async (
    s,
  ) => {
    const w = await world(s);
    const [council, report] = [await entity(w, "body", "Selectboard"), captured(w)];
    const id = await declared(
      w,
      fields(council, await norm(w), {
        matter: { document: report },
        trigger: { kind: "event", eventKind: "vote", entity: council },
        due: { basis: "dependency", lead: 3, why: "posted three days before the vote" },
      }),
    );
    const [past, next] = [
      await event(w, "vote", "2026-03-02", [council]),
      await event(w, "vote", "2026-03-22", [council]),
    ];
    await event(w, "vote", "2026-04-20", [council]);
    const asked = (asOf: string) => ({ matters: [{ document: report as never }], asOf: asOf as never });
    const isMet = async (asOf: string) => value(await everyDutyMet(w.obligations, w.ctx.scheduler, asked(asOf))).allMet;
    const [before, passed] = ["2026-03-10T16:00:00Z", "2026-03-20T16:00:00Z"];
    const read = await looked(w, occurrencesOf, { obligation: id, asOf: passed, from: null, to: null });
    assert.deepEqual([read.to, read.occurrences.map((one) => one.trigger.ref)], ["2026-03-22", [past.id, next.id]]);
    await wrote(w, matchOccurrence, {
      ...{ obligation: id, occurrence: read.occurrences[0]?.key, exception: null, payment: null },
      event: (await event(w, "publication", "2026-02-20")).id,
      reason: "posted in time",
    });
    assert.deepEqual([await isMet(before), await isMet(passed)], [true, false]);
    const { obligations } = await looked(w, arisingIn, asked(passed));
    assert.deepEqual(
      obligations[0]?.occurrences.map((one) => [one.trigger.ref, one.state]),
      [
        [past.id, "met"],
        [next.id, "overdue"],
      ],
    );
    // A power of the same matter owes nothing, so it doesn't stand in the way of the duties'.
    const power = { modality: "power", matter: { document: report } };
    await declared(w, fields(council, await norm(w), power));
    assert.equal(await isMet(before), true);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a matter's obligations say what could not be read of them, and are not all met where an occurrence may be left out":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const report = captured(w);
      const over = {
        matter: { document: report },
        trigger: { kind: "event", eventKind: "communication", entity: clerk },
        due: { basis: "window", date: day("2026-04-01") },
      };
      const id = await declared(w, fields(clerk, await norm(w), over));
      for (let n = 0; n < 501; n++) await event(w, "communication", null, [clerk]);
      const read = () => looked(w, arisingIn, { matters: [{ document: report }], asOf: "2026-03-09T16:00:00Z" });
      const [first] = (await read()).obligations;
      const measured = {
        calculation: "CALC-2026-0001",
        when: day("2026-03-01"),
        grade: null,
        current: true,
        meets: true,
      };
      w.fakes.evidence = new Map((first?.occurrences ?? []).map((one) => [one.key, [measured as never]]));
      const { obligations } = await read();
      assert.deepEqual(
        obligations.map((one) => [one.obligation, one.occurrences.length, one.unread]),
        [[id, 500, [{ source: "events", why: "truncated", code: null }]]],
      );
      assert.ok(obligations[0]?.occurrences.every((one) => one.state === "met"));
      const asked = { matters: [{ document: report as never }], asOf: "2026-03-09T16:00:00Z" as never };
      assert.equal(value(await everyDutyMet(w.obligations, w.ctx.scheduler, asked)).allMet, false);
    },

  // canon:7sqce2 — An office's powers are among what the one exploration walks, each hop cited and graded
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  "the one exploration walks who owes, who holds a power, to whom, and the events matched and used": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const group = await entity(w, "movement", "The group");
    const n = await norm(w);
    const duty = await declared(w, fields(clerk, n, { obligee: group }));
    const power = await declared(w, fields(clerk, n, { modality: "power" }));
    const kinds = obligationKinds(w.obligations);
    const page_ = (node: string, at: string | null = null) =>
      value(
        neighbours(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, {
          node: node as never,
          kinds: null,
          at: at as never,
          after: null,
          limit: 100,
        }),
      );
    const fromClerk = page_(clerk);
    assert.deepEqual(
      fromClerk.items.map((r) => [r.kind, r.from, r.to]).sort(),
      [
        [kinds.owes, clerk, duty],
        [kinds.holdsPower, clerk, power],
      ].sort(),
    );
    assert.deepEqual(
      page_(group).items.map((r) => [r.kind, r.from, r.to]),
      [[kinds.owedTo, duty, group]],
    );
    assert.equal(fromClerk.items[0]?.grounds.grade?.scale, "testimony");
    const answer = await event(w, "communication", "2026-02-20");
    const use = await event(w, "waiver", "2026-02-21");
    const key = (
      await looked(w, occurrencesOf, { obligation: duty, asOf: "2026-03-09T16:00:00Z", from: null, to: null })
    ).occurrences[0]?.key;
    await wrote(w, matchOccurrence, {
      obligation: duty,
      occurrence: key,
      event: answer.id,
      exception: null,
      payment: null,
      reason: "answered",
    });
    value(await act(w, linkUse, { obligation: power, event: use.id, linked: true, reason: "r" }));
    const at = "2026-03-10T00:00:00Z";
    const met = page_(answer.id, at).items;
    assert.deepEqual(
      met.map((r) => [r.kind, r.from, r.to]),
      [[kinds.metBy, duty, answer.id]],
    );
    const derivation = met[0]?.derivation;
    assert.ok(derivation !== undefined);
    assert.equal(met[0]?.id, derivedRelationshipId(kinds.metBy, duty as never, answer.id as never, derivation));
    assert.deepEqual(
      value(
        rederive(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, {
          kind: kinds.metBy,
          from: duty as never,
          to: answer.id as never,
          derivation,
        }),
      ),
      met[0],
    );
    assert.equal(
      value(
        rederive(w.reader, w.ctx.ann, OBLIGATIONS_PACKAGE.name, {
          kind: kinds.metBy,
          from: duty as never,
          to: answer.id as never,
          derivation: { ...derivation, asOf: "2026-03-01T00:00:00Z" },
        }),
      ),
      null,
      "not yet matched then",
    );
    assert.deepEqual(
      page_(use.id, at).items.map((r) => [r.kind, r.from, r.to]),
      [[kinds.usedIn, power, use.id]],
    );
    // canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
    const standing = page_(group, "2026-03-10T00:00:00Z").items;
    assert.deepEqual(
      standing.map((r) => [r.kind, r.undeterminedAt, r.valid.valid.from, r.valid.valid.to]),
      [[kinds.owedTo, true, "2026-03-09T16:00:00Z", null]],
      "while it stands, no end is stated",
    );
    assert.equal(standing[0]?.timeless, undefined);
    assert.deepEqual(page_(group, "2026-03-01T00:00:00Z").items, [], "not yet adopted then");
    w.clock.set(Date.parse("2026-03-12T16:00:00Z"));
    await wrote(w, withdrawObligation, { obligation: duty, reason: "repealed" });
    assert.deepEqual(page_(group, "2026-03-13T00:00:00Z").items, [], "a withdrawn obligation no longer stands");
    assert.deepEqual(
      page_(group, "2026-03-11T00:00:00Z").items.map((r) => [r.kind, r.undeterminedAt, r.valid.valid.to]),
      [[kinds.owedTo, false, "2026-03-12T16:00:00Z"]],
      "it stood before its withdrawal",
    );
    assert.deepEqual(
      page_(group).items.map((r) => r.kind),
      [kinds.owedTo],
      "asked at no moment, it stood at some",
    );
  },
});
