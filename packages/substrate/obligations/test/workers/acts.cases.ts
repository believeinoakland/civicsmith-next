// The acts on obligations: a member declares one, adopting it naming the clause; revises and withdraws it; and reads the
// generic obligation a profile's deadline gives.

import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { declareBenchmark, recordImposition } from "@civicsmith/substrate-norm-binding";
import { readFields } from "@civicsmith/substrate-obligation-forms";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptObligationsProposal,
  declareObligation,
  liveDeadlines,
  openObligationsProposals,
  overdueNoticed,
  proposeFromRule,
  proposeToObligations,
  readObligation,
  reviseObligation,
  setAsideObligationsProposal,
  transitionsOf,
  withdrawObligation,
} from "../../contract.ts";
import {
  act,
  at,
  captured,
  contractClause,
  day,
  declared,
  entity,
  fields,
  fireOnce,
  inForceNorm,
  line,
  looked,
  norm,
  PROJECT_A,
  page,
  payment,
  RULE,
  refusedWith,
  STATUS,
  sector,
  value,
  world,
  wrote,
} from "./support.ts";

const CLAUSE = "§ 12(1): answer within the rule's days";

export const Cases = casesObject({
  // canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
  "what the assistant proposes in a run over a project is told to those who see that project alone": async (s) => {
    const w = await world(s);
    const within = fields(await entity(w), await norm(w));
    const sent = { fields: within, clause: "§ 4", from: page(captured(w)), why: "It bears on what we look into." };
    const { proposal } = value(await act(w, proposeToObligations, { request: null, proposal: sent }, w.ctx.inRun));
    const told = async (ctx: CallContext) =>
      (await looked(w, openObligationsProposals, { request: null, after: null, limit: 9 }, ctx)).items.length;
    assert.deepEqual([await told(w.ctx.ann), await told(w.ctx.bo)], [1, 0]);
    const taken = { proposal, taken: { uptake: "as_proposed" } };
    refusedWith(await act(w, acceptObligationsProposal, taken, w.ctx.bo), "proposal_unknown");
    refusedWith(await act(w, setAsideObligationsProposal, { proposal, reason: null }, w.ctx.bo), "proposal_unknown");
    const why = async (ctx: CallContext, obligation: string) =>
      (await looked(w, readObligation, { obligation, at: "2026-03-01" }, ctx)).proposedBy?.why;
    const { obligation: kept } = value(await act(w, acceptObligationsProposal, taken)).written;
    assert.deepEqual([await why(w.ctx.ann, kept), await why(w.ctx.bo, kept)], [sent.why, sent.why]);
    const again = value(await act(w, proposeToObligations, { request: null, proposal: sent }, w.ctx.inRun)).proposal;
    const edited = { uptake: "edited", content: { ...sent, why: "The charter gives a day." } };
    const { obligation } = value(await act(w, acceptObligationsProposal, { proposal: again, taken: edited })).written;
    assert.deepEqual([await why(w.ctx.ann, obligation), await why(w.ctx.bo, obligation)], [sent.why, null]);
  },

  // canon:jv1xs8 — An obligation is held only by a member's act, adopting it from its source and naming the clause
  "a declaration is the member's adoption: version 1, with who, when and the clause": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const made = await wrote(w, declareObligation, { fields: fields(clerk, n), clause: `  ${CLAUSE} ` });
    assert.equal(made.version, 1);
    assert.match(made.obligation, /^DUT-/);
    const read = await looked(w, readObligation, { obligation: made.obligation, at: "2026-03-01" });
    assert.deepEqual(read.adoption, { by: "ann", at: "2026-03-09T16:00:00Z", clause: CLAUSE, inText: null });
    assert.equal(read.proposedBy, null);
    assert.equal(read.withdrawn, null);
    assert.equal(read.versions.length, 1);
    assert.deepEqual(read.fields, fields(clerk, n));
  },

  // canon:0kgfp0 — An obligation holds its modality, obligor, obligee, performance, source, trigger, exceptions, enforcer, observers, matter and reported statuses
  "a declaration reads a form as `readFields` does, and holds or refuses it alike": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const cites = page(captured(w));
    const form = (over: Record<string, unknown>) => fields(clerk, n, over);
    const taken = form({
      performance: { act: "  answer the report ", moneyFacts: [], reaches: [clerk] },
      due: { basis: "commitment", date: day("2026-03-02"), cites },
      exceptions: [{ words: " an exempt record ", cites }],
      observers: [clerk],
      matter: { document: cites.document },
      delegation: { norm: n.id, path: null },
    });
    const id = await declared(w, taken);
    assert.deepEqual((await looked(w, readObligation, { obligation: id, at: "2026-03-01" })).fields, {
      ...value(readFields(taken)),
    });
    for (const over of [
      { observers: null },
      { performance: { act: "x".repeat(2001), moneyFacts: [], reaches: [] } },
      { trigger: { kind: "whenever" } },
      { trigger: { kind: "date", date: day("2026-02-30") } },
    ]) {
      const read = readFields(form(over));
      assert.equal(read.ok, false);
      assert.deepEqual(await act(w, declareObligation, { fields: form(over), clause: CLAUSE }), read);
    }
  },

  // canon:843ch5 — Who does what with obligations: the member, the system and the assistant
  "only a member in their own session declares, revises or withdraws": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const id = await declared(w, fields(clerk, n));
    const declare = { fields: fields(clerk, n), clause: CLAUSE };
    refusedWith(await act(w, declareObligation, declare, w.ctx.sessionless), "not_a_member");
    refusedWith(await act(w, declareObligation, declare, w.ctx.assistant), "assistant_fenced");
    refusedWith(
      await act(w, reviseObligation, { obligation: id, changes: {}, reason: "r" }, w.ctx.sessionless),
      "not_a_member",
    );
    refusedWith(await act(w, withdrawObligation, { obligation: id, reason: "r" }, w.ctx.sessionless), "not_a_member");
  },

  "a declaration is refused for each fault of its arguments and fields, writing nothing": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const doc = captured(w);
    const hidden = captured(w, true);
    const declare = (over: Record<string, unknown>, clause = CLAUSE, ctx = w.ctx.ann) =>
      act(w, declareObligation, { fields: fields(clerk, n, over), clause }, ctx);
    refusedWith(await act(w, declareObligation, { fields: fields(clerk, n) }), "arguments_malformed");
    refusedWith(await declare({}, "  "), "text_malformed");
    refusedWith(await declare({ extra: 1 }), "arguments_malformed");
    refusedWith(await declare({ modality: "permission" }), "vocabulary_unknown");
    refusedWith(await declare({ source: { kind: "custom" } }), "vocabulary_unknown");
    refusedWith(await declare({ trigger: { kind: "whenever" } }), "vocabulary_unknown");
    refusedWith(await declare({ trigger: { kind: "event", eventKind: "party", entity: clerk } }), "vocabulary_unknown");
    refusedWith(await declare({ due: { basis: "stated", date: null } }), "vocabulary_unknown");
    refusedWith(await declare({ trigger: { kind: "date", date: day("2026-02-30") } }), "date_malformed");
    refusedWith(
      await declare({ performance: { act: " ", moneyFacts: [], reaches: [] } }),
      "text_malformed",
      "an act's words",
    );
    refusedWith(await declare({ obligee: "ENT-2026-nothing" }), "entity_unknown");
    refusedWith(await declare({ source: { kind: "norm", norm: "STD-2026-nothing", path: null } }), "norm_unknown");
    refusedWith(await declare({ source: { kind: "court", norm: n.id, path: null } }), "norm_unknown", "an ordinance");
    refusedWith(await declare({ source: { kind: "norm", norm: n.id, path: "9.9" } }), "portion_unknown");
    refusedWith(await declare({ commitsTo: n.id }), "commitment_refused");
    refusedWith(
      await declare({ source: { kind: "recommendation", cites: page(hidden), by: null } }, CLAUSE, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await declare({ exceptions: [{ words: "an exempt record", cites: page(hidden) }] }, CLAUSE, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await declare({ performance: { act: "pay", moneyFacts: ["MNY-2026-nothing"], reaches: [] } }),
      "fact_unknown",
    );
    refusedWith(
      await declare({ performance: { act: "pay", moneyFacts: [], reaches: [], amount: "$5" } }),
      "amount_held",
    );
    refusedWith(await declare({ exceptions: [{ words: "w", cites: page(doc), total: 3 }] }), "amount_held");
    refusedWith(
      await declare({
        trigger: { kind: "recurrence", rrule: "FREQ=HOURLY", start: day("2026-01-01"), zone: "America/Halifax" },
      }),
      "recurrence_malformed",
    );
    refusedWith(await declare({ due: { basis: "rule", rule: "no_such_rule", office: null } }), "rule_unknown");
    refusedWith(await declare({ reported: [{ status: "done", cites: page(doc) }] }), "status_unknown");
    refusedWith(await declare({ matter: { document: hidden } }, CLAUSE, w.ctx.bo), "matter_unknown");
    refusedWith(await declare({ matter: { proceeding: clerk } }), "matter_unknown");
    w.fakes.hypotheses.add("HYP-2026-0001");
    refusedWith(
      await declare({ performance: { act: "see HYP-2026-0001", moneyFacts: [], reaches: ["HYP-2026-0001"] } }),
      "hypothesis_cited",
    );
    refusedWith(await declare({}, "under HYP-2026-0001"), "hypothesis_cited", "in the clause named");
    w.fakes.hypotheses.clear();
    refusedWith(await declare({ focus: "PRJ-2026-0009" }), "focus_refused", "a project the member may not see");
    // Each control lands.
    value(
      await declare({
        reported: [{ status: STATUS, cites: page(doc) }],
        exceptions: [{ words: "w", cites: page(doc) }],
      }),
    );
    w.fakes.proceedings.set(clerk, []);
    value(await declare({ matter: { proceeding: clerk } }));
    value(await declare({ matter: { document: doc }, focus: "PRJ-2026-0001" }));
  },

  "until the proceeding reader and the hypothesis test are registered, such writes are refused": async (s) => {
    const w = await world(s, { proceedingReader: false });
    const clerk = await entity(w);
    const n = await norm(w);
    refusedWith(
      await act(w, declareObligation, { fields: fields(clerk, n, { matter: { proceeding: clerk } }), clause: CLAUSE }),
      "proceedings_unreadable",
    );
    value(
      await act(w, declareObligation, {
        fields: fields(clerk, n, { matter: { document: captured(w) } }),
        clause: CLAUSE,
      }),
    );
    const u = await world(s, { hypothesisTest: false });
    refusedWith(
      await act(u, declareObligation, { fields: fields(await entity(u), await norm(u)), clause: CLAUSE }),
      "hypotheses_unreadable",
    );
  },

  // canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
  // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
  // canon:qv4qky — A private body acting for government may owe a duty
  // canon:kvrsbe — An obligor that is not a government body names the public body it acts for and the office that enforces the duty
  // canon:tc1fjg — An organization's own policy is tracked as an obligation only where it acts for a public body; otherwise it is a norm, measured on its own terms
  "who may owe: an office or a public body; a person under a law; a private body acting for one, with its enforcer":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const council = await entity(w, "body", "Selectboard");
      await sector(w, council, "government");
      const hauler = await entity(w, "institution", "Harbour Waste Co.");
      await sector(w, hauler, "company");
      const filer = await entity(w, "person", "A Filer");
      const ordinance = await norm(w);
      const policy = await norm(w, {
        kind: "policy",
        citation: "Harbour Waste Co. Policy 3",
        issuer: { entity: hauler },
      });
      const declare = (over: Record<string, unknown>, n = ordinance) =>
        act(w, declareObligation, { fields: fields(clerk, n, over), clause: CLAUSE });
      value(await declare({ obligor: council }));
      // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
      // canon:8ghvb1 — Undetermined is a first-class answer
      // A person under a law whose binding of them is not recorded.
      value(await declare({ obligor: filer }));
      // A person bound by an ordinance a held law imposes on them by name.
      const bylaw = await inForceNorm(w);
      const statute = await inForceNorm(w, { kind: "statute", citation: "Licensing Act s. 3" });
      await wrote(w, recordImposition, {
        takes: { whole: true },
        norm: bylaw.id,
        body: filer,
        by: { norm: statute.id, path: null },
        cites: statute.held.state === "text" ? statute.held.text[0] : null,
        reason: "The Act binds each licensee to the bylaw.",
      });
      value(await declare({ obligor: filer }, bylaw));
      refusedWith(await declare({ obligor: filer }, policy), "obligor_refused", "a person under a policy");
      refusedWith(await declare({ obligor: await entity(w, "parcel", "Lot 9") }), "obligor_refused");
      refusedWith(await declare({ obligor: hauler }), "obligor_refused", "acting for no one");
      refusedWith(
        await declare({ obligor: hauler, actingFor: council, enforcer: clerk }),
        "obligor_refused",
        "no line",
      );
      await line(w, "contracts_with", council, hauler);
      refusedWith(await declare({ obligor: hauler, actingFor: council }), "enforcer_missing");
      value(await declare({ obligor: hauler, actingFor: council, enforcer: clerk }));
      refusedWith(
        await declare({ obligor: hauler, actingFor: council, enforcer: clerk }, policy),
        "obligor_refused",
        "its own policy",
      );
      const board = await entity(w, "institution", "Water Board");
      await sector(w, board, "company");
      const issued = await norm(w, { citation: "P.E.B.L. § 14", issuer: { entity: council } });
      // The source its public body issued ties it.
      value(await declare({ obligor: board, actingFor: council, enforcer: clerk }, issued));
    },

  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a refusal says which text or list it is about, how long and how long it may be, why the one named can't owe it, and what holds an amount":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const field = (code: string) => ({ name: "field", code });
      const reason = (code: string, owner?: string) => ({
        name: "reason",
        code,
        ...(owner !== undefined && { owner }),
      });
      const declare = (over: Record<string, unknown>, clause = CLAUSE, source = n) =>
        act(w, declareObligation, { fields: fields(clerk, source, over), clause });
      const refusal = async (code: string, outcome: ReturnType<typeof declare>, ...facts: readonly object[]) =>
        assert.deepEqual(await outcome, { ok: false, code, facts });

      const past = [
        { name: "size", value: 2001 },
        { name: "bound", value: 2000 },
      ];
      await refusal("text_malformed", declare({}, "x".repeat(2001)), field("clause_named"), ...past);
      const exceptions = ["an exempt record", " "].map((words) => ({ words, cites: page(doc) }));
      const second = { name: "position", value: 2 };
      await refusal("text_malformed", declare({ exceptions }), second, field("exception_words"));
      const event = { kind: "event", eventKind: "party", entity: clerk };
      await refusal("vocabulary_unknown", declare({ trigger: event }), field("event_kind"));
      await refusal("vocabulary_unknown", declare({ due: { basis: "stated", date: null } }), field("basis_kind"));
      const performance = { act: "pay", moneyFacts: [], reaches: [], amount: "$5" };
      await refusal("amount_held", declare({ performance }), field("amount"));
      const trigger = { kind: "recurrence", rrule: "FREQ=HOURLY", start: day("2026-01-01"), zone: "America/Halifax" };
      const unsupported = reason("rrule_unsupported", "@civicsmith/found-civil-time");
      const given = { name: "value", value: "FREQ=HOURLY" };
      await refusal("recurrence_malformed", declare({ trigger }), unsupported, given);

      const refused = async (why: string, over: Record<string, unknown>, source = n) =>
        refusal("obligor_refused", declare(over, CLAUSE, source), reason(why));
      const hauler = await entity(w, "institution", "Harbour Waste Co.");
      await sector(w, hauler, "company");
      const filer = await entity(w, "person", "A Filer");
      const policy = await norm(w, { kind: "policy", citation: "Policy 3", issuer: { entity: hauler } });
      await refused("person_without_law", { obligor: filer }, policy);
      const bylaw = await inForceNorm(w);
      await wrote(w, declareBenchmark, {
        norm: bylaw.id,
        body: filer,
        reason: "Compared with, never binding on them.",
      });
      await refused("person_not_bound", { obligor: filer }, bylaw);
      await refused("not_office_or_body", { obligor: await entity(w, "parcel", "Lot 9") });
      await refused("own_policy", { obligor: hauler }, policy);
      await refused("acting_for_unnamed", { obligor: hauler });
      await refused("acting_for_not_public", { obligor: hauler, actingFor: filer });
      await refused("no_tie_seen", { obligor: hauler, actingFor: clerk, enforcer: clerk });

      w.fakes.hypotheses.add("HYP-2026-0001");
      assert.deepEqual(await declare({}, "under HYP-2026-0001"), {
        ok: false,
        code: "hypothesis_cited",
        items: ["HYP-2026-0001"],
      });
    },

  // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:pb1xbd — Otherwise a law's binding is undetermined, and a law is never a benchmark by default
  "a person under a law the record does not say binds them is held with that binding undetermined and why; a benchmark refuses":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const filer = await entity(w, "person", "A Filer");
      const bylaw = await inForceNorm(w);
      const id = await declared(w, fields(clerk, bylaw, { obligor: filer }));
      const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
      assert.equal(read.obligorBinding?.answer, "undetermined");
      assert.ok(read.obligorBinding?.answer === "undetermined" && read.obligorBinding.why === "not_recorded");
      // An office's obligation states no person's binding.
      const office = await declared(w, fields(clerk, bylaw));
      assert.equal((await looked(w, readObligation, { obligation: office, at: "2026-03-01" })).obligorBinding, null);
      // Once a held law imposes the bylaw on them, every read says it binds them; nothing is stored.
      const statute = await inForceNorm(w, { kind: "statute", citation: "Licensing Act s. 3" });
      await wrote(w, recordImposition, {
        takes: { whole: true },
        norm: bylaw.id,
        body: filer,
        by: { norm: statute.id, path: null },
        cites: statute.held.state === "text" ? statute.held.text[0] : null,
        reason: "The Act binds each licensee to the bylaw.",
      });
      assert.equal(
        (await looked(w, readObligation, { obligation: id, at: "2026-03-01" })).obligorBinding?.answer,
        "binds",
      );
      // A law declared a benchmark for another person does not bind them, so they are refused as its obligor, on a
      // declaration and on a revision.
      const other = await entity(w, "person", "Another Filer");
      await wrote(w, declareBenchmark, {
        norm: bylaw.id,
        body: other,
        reason: "Compared with, never binding on them.",
      });
      refusedWith(
        await act(w, declareObligation, { fields: fields(clerk, bylaw, { obligor: other }), clause: CLAUSE }),
        "obligor_refused",
      );
      refusedWith(
        await act(w, reviseObligation, {
          obligation: id,
          changes: { obligor: other },
          reason: "Named the other filer.",
        }),
        "obligor_refused",
      );
    },

  // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
  // canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a person's binding is read on the read's date, and under a court's source as under a law": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const filer = await entity(w, "person", "A Filer");
    const bylaw = await inForceNorm(w);
    const id = await declared(w, fields(clerk, bylaw, { obligor: filer }));
    // A statute in force only from 2027 imposes the bylaw on them, so it binds them from then and not before.
    const doc = captured(w);
    const stated = (date: string) => ({ stated: true, date: day(date), cites: page(doc) });
    const statute = await norm(w, {
      kind: "statute",
      citation: "Licensing Act s. 4",
      held: { state: "text", text: [page(doc)] },
      period: { start: stated("2027-01-01"), end: stated("2030-12-31") },
    });
    await wrote(w, recordImposition, {
      takes: { whole: true },
      norm: bylaw.id,
      body: filer,
      by: { norm: statute.id, path: null },
      cites: page(doc),
      reason: "The Act binds each licensee to the bylaw from 2027.",
    });
    const on = async (date: string) =>
      (await looked(w, readObligation, { obligation: id, at: date })).obligorBinding?.answer;
    assert.equal(await on("2026-06-01"), "undetermined");
    assert.equal(await on("2027-06-01"), "binds");
    // A court's decision is a law: a person under it is held, their binding undetermined with why.
    const decision = await inForceNorm(w, { kind: "court", citation: "In re Harbour, 2025" });
    const ordered = await declared(
      w,
      fields(clerk, decision, { obligor: filer, source: { kind: "court", norm: decision.id, path: null } }),
    );
    const read = await looked(w, readObligation, { obligation: ordered, at: "2026-03-01" });
    assert.equal(read.fields.source.kind, "court");
    assert.ok(read.obligorBinding?.answer === "undetermined" && read.obligorBinding.why === "not_recorded");
  },

  // canon:zwe76n — A person may be the obligor only where a law binds them by name or role
  // canon:sdy0jj — A departure is called nonconforming or violated only against a norm that binds the body; against a benchmark it is a comparison
  // canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
  "once a person's law is a benchmark for them, reads say so, Noticed and live deadlines leave it out, and only withdrawal or another obligor remains":
    async (s) => {
      const w = await world(s);
      at(w, "2026-03-01T16:00:00Z");
      const clerk = await entity(w);
      const filer = await entity(w, "person", "A Filer");
      const bylaw = await inForceNorm(w);
      const id = await declared(w, fields(clerk, bylaw, { obligor: filer }));
      const office = await declared(w, fields(clerk, bylaw));
      await fireOnce(w);
      assert.equal(value(liveDeadlines(w.obligations)(w.ctx.ann)).length, 2, "both are live deadlines while held");
      await wrote(w, declareBenchmark, {
        norm: bylaw.id,
        body: filer,
        reason: "Compared with, never binding on them.",
      });
      const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
      assert.equal(read.obligorBinding?.answer, "benchmark");
      at(w, "2026-03-20T16:00:00Z");
      await fireOnce(w);
      // The record keeps every change; what reaches members leaves the benchmark out.
      const recorded = await looked(w, transitionsOf, {
        obligation: id,
        occurrence: null,
        knownOn: null,
        after: null,
        limit: 10,
      });
      assert.deepEqual(
        recorded.items.map((t) => t.state),
        ["pending", "overdue"],
      );
      const noticed = value(overdueNoticed(w.obligations, w.ctx.ann, null, 10)).items;
      assert.deepEqual(
        noticed.map((t) => t.obligation),
        [office],
      );
      const live = value(liveDeadlines(w.obligations)(w.ctx.ann));
      assert.equal(live.length, 1, "only the office's occurrence is a live deadline");
      // A revision is judged again on its day, whatever it changes.
      refusedWith(
        await act(w, reviseObligation, { obligation: id, changes: { exceptions: [] }, reason: "Tidied." }),
        "obligor_refused",
      );
      value(
        await act(w, reviseObligation, { obligation: id, changes: { obligor: clerk }, reason: "The office owes it." }),
      );
      value(await act(w, withdrawObligation, { obligation: id, reason: "No longer tracked." }));
    },

  // canon:1gj7km — A contract an obligation arises under is held in the contracts dimension, and the obligation cites it
  // canon:qy39an — A clause is identified as the contracts dimension fixes it, and that identity is fixed before obligations are adopted from contracts
  // canon:r0sppm — A debt instrument is a contract; its authorization stays a norm
  "a clause's obligation cites the clause as contracts fixes it, and may commit its obligor to a norm": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const { contract, clause } = await contractClause(w);
    const source = { kind: "clause", clause, contract };
    value(await act(w, declareObligation, { fields: fields(clerk, n, { source, commitsTo: n.id }), clause: CLAUSE }));
    refusedWith(
      await act(w, declareObligation, {
        fields: fields(clerk, n, { source: { ...source, clause: { ...clause, path: "9.9" } } }),
        clause: CLAUSE,
      }),
      "clause_unknown",
    );
    refusedWith(
      await act(w, declareObligation, {
        fields: fields(clerk, n, { source: { ...source, contract: clerk } }),
        clause: CLAUSE,
      }),
      "clause_unknown",
      "not the named contract's",
    );
    refusedWith(
      await act(w, declareObligation, {
        fields: fields(clerk, n, { source, commitsTo: "STD-2026-nothing" }),
        clause: CLAUSE,
      }),
      "norm_unknown",
    );
  },

  // canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
  "a pay obligation cites money facts and holds no amount": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const vendor = await entity(w, "institution", "Vendor");
    const n = await norm(w);
    const fact = await payment(w, clerk, vendor);
    const id = await declared(
      w,
      fields(clerk, n, { performance: { act: "pay the fee", moneyFacts: [fact], reaches: [] } }),
    );
    const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
    assert.deepEqual(read.fields.performance.moneyFacts, [fact]);
    assert.ok(!JSON.stringify(read).includes("1,000"));
  },

  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
  "a day is held as law's only where a law or an order states it, never by a contract's clause alone, as a report's only under a recommendation, and as a contract's only under a clause":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const order = await norm(w, { kind: "court", citation: "In re Harbour, 2025" });
      const policy = await norm(w, { kind: "policy", citation: "Clerk's policy 4" });
      const { contract, clause } = await contractClause(w);
      const passage = page(captured(w));
      const law = { basis: "rule", statedBy: "law", norm: null, date: day("2026-04-01"), cites: passage };
      const report = { basis: "commitment", statedBy: "report", date: day("2026-04-01"), cites: passage };
      const under = {
        order: { kind: "court", norm: order.id, path: null },
        bylaw: { kind: "norm", norm: n.id, path: null },
        policy: { kind: "norm", norm: policy.id, path: null },
        clause: { kind: "clause", clause, contract },
        recommendation: { kind: "recommendation", cites: passage, by: null },
        practice: { kind: "practice", statement: "it replies", cites: [passage] },
      };
      const declare = (source: unknown, due: unknown) =>
        act(w, declareObligation, { fields: fields(clerk, n, { source, due }), clause: CLAUSE });
      const taken = async (due: unknown) => {
        const out: string[] = [];
        for (const [name, source] of Object.entries(under)) {
          const answer = await declare(source, due);
          if (answer.ok) out.push(name);
          else refusedWith(answer, "stated_day_refused", name);
        }
        return out;
      };
      assert.deepEqual([await taken(law), await taken(report)], [["order", "bylaw"], ["recommendation"]]);
      assert.deepEqual(await taken({ ...report, statedBy: "contract" }), ["clause"]);
      // A law that is named may state the day of any duty: a contract's, or the reply to a report.
      assert.deepEqual(await taken({ ...law, norm: order.id }), Object.keys(under));
      assert.deepEqual(await taken({ ...law, norm: policy.id }), []);
      refusedWith(await declare(under.clause, { ...law, norm: "STD-2026-nothing" }), "norm_unknown");
      refusedWith(await declare(under.recommendation, { ...report, statedBy: "law" }), "arguments_malformed");
      const id = value(await declare(under.order, law)).written.obligation;
      const revise = (changes: unknown) => act(w, reviseObligation, { obligation: id, changes, reason: "read again" });
      refusedWith(await revise({ source: under.clause }), "stated_day_refused");
      value(await revise({ source: under.clause, due: { ...report, statedBy: "contract" } }));
    },

  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:0ek1dp — A commitment's amount is a money fact that an obligation cites; an obligation never holds an amount
  "a lead given as an amount of business days is held, being no amount of money": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const due = { basis: "dependency", lead: { amount: 3, count: "business" }, why: "before the vote" };
    const id = await declared(w, fields(clerk, await norm(w), { due }));
    assert.deepEqual((await looked(w, readObligation, { obligation: id, at: "2026-03-01" })).fields.due, due);
    const paid = { ...due, lead: 3, total: "$5" };
    refusedWith(
      await act(w, declareObligation, { fields: fields(clerk, await norm(w), { due: paid }), clause: CLAUSE }),
      "amount_held",
    );
  },

  "a revision holds the next version, checked again, every earlier kept": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const group = await entity(w, "movement", "The group");
    const n = await norm(w);
    const id = await declared(w, fields(clerk, n));
    const revised = await wrote(w, reviseObligation, {
      obligation: id,
      changes: { obligee: group },
      reason: " owed to the group ",
    });
    assert.deepEqual(revised, { obligation: id, version: 2, removed: [] });
    const read = await looked(w, readObligation, { obligation: id, at: "2026-03-01" });
    assert.equal(read.version, 2);
    assert.equal(read.fields.obligee, group);
    assert.deepEqual(
      read.versions.map((v) => [v.version, v.reason, v.fields.obligee]),
      [
        [1, null, null],
        [2, "owed to the group", group],
      ],
    );
    refusedWith(
      await act(w, reviseObligation, { obligation: id, changes: { colour: 1 }, reason: "r" }),
      "arguments_malformed",
    );
    refusedWith(await act(w, reviseObligation, { obligation: id, changes: {}, reason: " " }), "text_malformed");
    refusedWith(
      await act(w, reviseObligation, { obligation: id, changes: { obligee: "ENT-2026-nothing" }, reason: "r" }),
      "entity_unknown",
    );
    refusedWith(
      await act(w, reviseObligation, { obligation: "DUT-x", changes: {}, reason: "r" }),
      "obligation_unknown",
    );
    await wrote(w, withdrawObligation, { obligation: id, reason: "repealed" });
    refusedWith(await act(w, reviseObligation, { obligation: id, changes: {}, reason: "r" }), "obligation_withdrawn");
  },

  "a withdrawal keeps the obligation, shown withdrawn with who, when and why": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const id = await declared(w, fields(clerk, n));
    refusedWith(await act(w, withdrawObligation, { obligation: id, reason: "" }), "text_malformed");
    // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
    refusedWith(
      await act(w, withdrawObligation, { obligation: id, reason: "https://paid.example/search?q=clerk shows it" }),
      "text_malformed",
      "a reason that begins with a web address, which nothing could cut later",
    );
    refusedWith(await act(w, withdrawObligation, { obligation: "DUT-x", reason: "r" }), "obligation_unknown");
    refusedWith(await act(w, withdrawObligation, { obligation: id }), "arguments_malformed");
    const done = await wrote(w, withdrawObligation, { obligation: id, reason: "the ordinance was repealed" });
    const withdrawn = { by: "ann", at: "2026-03-09T16:00:00Z", reason: "the ordinance was repealed" };
    assert.deepEqual(done, { obligation: id, withdrawn });
    assert.deepEqual((await looked(w, readObligation, { obligation: id, at: "2026-03-10" })).withdrawn, withdrawn);
    refusedWith(await act(w, withdrawObligation, { obligation: id, reason: "again" }), "obligation_withdrawn");
  },

  // canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
  "a profile's deadline gives a generic obligation for a member to adopt, and writes nothing": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const n = await norm(w);
    const court = await norm(w, { kind: "court", citation: "In re Harbour, 2025" });
    const proposed = await looked(w, proposeFromRule, { office: clerk, rule: RULE, norm: n.id, source: "requests" });
    assert.equal(proposed.rule, RULE);
    assert.equal(proposed.fields.obligor, clerk);
    assert.deepEqual(proposed.fields.trigger, { kind: "source", source: "requests" });
    assert.deepEqual(proposed.fields.due, { basis: "rule", rule: RULE, office: clerk });
    assert.deepEqual(proposed.fields.source, { kind: "norm", norm: n.id, path: null });
    const fromCourt = await looked(w, proposeFromRule, {
      office: clerk,
      rule: RULE,
      norm: court.id,
      source: "requests",
    });
    assert.equal(fromCourt.fields.source.kind, "court");
    value(await act(w, declareObligation, { fields: proposed.fields, clause: CLAUSE }));
    const ask = (over: Record<string, unknown>) =>
      act(w, proposeFromRule, { office: clerk, rule: RULE, norm: n.id, source: "requests", ...over });
    refusedWith(await ask({ source: "Not Words" }), "arguments_malformed");
    refusedWith(await ask({ office: "ENT-2026-nothing" }), "entity_unknown");
    refusedWith(await ask({ rule: "no_such_rule" }), "rule_unknown");
    refusedWith(await ask({ norm: "STD-2026-nothing" }), "norm_unknown");
    value(
      await act(w, proposeFromRule, { office: clerk, rule: RULE, norm: n.id, source: "requests" }, w.ctx.assistant),
    );
  },
  // canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
  "a revision by one who may not see the project named as focus keeps that focus, and says nothing of it": async (
    s,
  ) => {
    const w = await world(s);
    const clerk = await entity(w);
    const group = await entity(w, "movement", "The group");
    const n = await norm(w);
    const id = await declared(w, fields(clerk, n, { focus: PROJECT_A }));
    const focus = async () =>
      (await looked(w, readObligation, { obligation: id, at: "2026-03-01" }, w.ctx.ada)).fields.focus;
    assert.deepEqual(
      await wrote(
        w,
        reviseObligation,
        { obligation: id, changes: { observers: [group] }, reason: "they watch" },
        w.ctx.bo,
      ),
      { obligation: id, version: 2, removed: [] },
    );
    assert.equal(await focus(), PROJECT_A);
    value(await act(w, reviseObligation, { obligation: id, changes: { focus: null }, reason: "no focus" }, w.ctx.bo));
    assert.equal(await focus(), PROJECT_A, "a focus withheld from the reviser is not erased");
    // canon:m3nb22 — A count is a disclosure
    const plain = await declared(w, fields(clerk, n));
    for (const [named, code] of [
      ["PRJ-2026-0777", "focus_refused"],
      [7, "arguments_malformed"],
    ] as const)
      for (const one of [id, plain])
        refusedWith(
          await act(w, reviseObligation, { obligation: one, changes: { focus: named }, reason: "r" }, w.ctx.bo),
          code,
          "a focus named is judged alike whether one is withheld or none is held",
        );
    value(await act(w, reviseObligation, { obligation: id, changes: { focus: null }, reason: "no focus" }));
    assert.equal(await focus(), null, "one who may see it may change it");
    refusedWith(
      await act(w, reviseObligation, { obligation: id, changes: { focus: PROJECT_A }, reason: "r" }, w.ctx.bo),
      "focus_refused",
      "a project the reviser may not see is not theirs to name",
    );
  },

  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
  "a project is named as focus only by who has joined it, whatever custody shows them, and a proposal's only to who sees it":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const within = fields(clerk, n, { focus: PROJECT_A });
      const id = await declared(w, within);
      const proposal = { fields: within, clause: "§ 4", from: page(doc), why: "it says so" };
      const send = () => act(w, proposeToObligations, { request: null, proposal });
      const { proposal: first } = value(await send());
      const { proposal: second } = value(await send());
      for (const position of ["invited", "uninvited"] as const) {
        w.fakes.positions.set(`ann ${PROJECT_A}`, position);
        refusedWith(await act(w, declareObligation, { fields: within, clause: CLAUSE }), "focus_refused", position);
        refusedWith(await send(), "focus_refused", position);
        const take = { proposal: first, taken: { uptake: "as_proposed" } };
        refusedWith(await act(w, acceptObligationsProposal, take), "focus_refused", position);
      }
      // What leaves the focus as it stands names no project.
      const revised = { obligation: id, changes: { obligee: clerk }, reason: "it is owed them" };
      assert.equal((await wrote(w, reviseObligation, revised)).version, 2);
      w.fakes.positions.set(`ann ${PROJECT_A}`, "owner");
      value(await act(w, acceptObligationsProposal, { proposal: first, taken: { uptake: "as_proposed" } }));
      // Bo, who may not see the project, reads the proposal and takes it up as one that names none.
      const open = await looked(w, openObligationsProposals, { request: null, after: null, limit: 10 }, w.ctx.bo);
      assert.deepEqual(
        open.items.map((one) => [one.id, one.proposal.fields.focus]),
        [[second, null]],
      );
      const taken = await act(
        w,
        acceptObligationsProposal,
        { proposal: second, taken: { uptake: "as_proposed" } },
        w.ctx.bo,
      );
      const { obligation } = value(taken).written;
      assert.equal((await looked(w, readObligation, { obligation, at: "2026-03-01" })).fields.focus, null);
    },
});
