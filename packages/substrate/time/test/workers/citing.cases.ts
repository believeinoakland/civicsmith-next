// A document is cited only while it is released for use, and a passage only inside its document: every act of time that
// takes a citation asks the record first, admits what the record cannot tell as unchecked, and what is held already is
// read whatever became of its document since.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptTimeProposal,
  addParticipant,
  attest,
  chooseGoverning,
  type DatedFactId,
  datedFactsFor,
  declareProgression,
  dischargeStage,
  holdEvent,
  holdRecurrence,
  openTimeProposals,
  placeInStage,
  proposeToTime,
  readEvent,
  readInstance,
  readProgression,
  recordDatedFacts,
  relateEvents,
  setStatus,
  setWhere,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  finding,
  OUTSIDE,
  onPage,
  refusedWith,
  testimony,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "./support.ts";

type Answered = Promise<Parameters<typeof refusedWith<unknown, string, object>>[0]>;

/** Every act that cites, each citing the first page of a document, or the document alone; what they write rests on
 *  nothing else that could be refused. */
async function citing(w: World, doc: string) {
  const council = await entity(w, "body", "Harbor Council");
  const contract = await entity(w, "contract", "Dredging");
  const fact = await datedFact(w, doc, "2026-12-01");
  const [a, b] = [await event(w, "meeting", null), await event(w, "vote", null)];
  const request = finding(w, [doc]);
  const passage = onPage(doc, 1);
  const attestation = { datedFact: fact.id, passage };
  await wrote(w, declareProgression, {
    key: "award",
    name: "Award",
    follows: [],
    stages: ["bid", "award", "contract"].map((key, i, all) => ({
      key,
      name: key,
      after: i === 0 ? [] : [all[i - 1]],
      holds: "any",
      timing: null,
      required: "always",
    })),
    basis: null,
    revises: null,
  });
  const place = { progression: "award", entity: contract };
  const passages: Record<string, () => Answered> = {
    recordDatedFacts: () =>
      act(w, recordDatedFacts, {
        document: doc,
        requestedBy: request,
        facts: [{ passage, kind: "adopted", value: "2026-12-02", method: "read" }],
      }),
    holdEvent: () =>
      act(w, holdEvent, { kind: "vote", status: "scheduled", attestation, where: null, concerns: [], within: null }),
    attest: () => act(w, attest, { event: a.id, attestation }),
    setWhere: () => act(w, setWhere, { event: b.id, where: { stated: "Town Hall" }, attestation }),
    setStatus: () => act(w, setStatus, { event: b.id, status: "postponed", attestation }),
    relateEvents: () => act(w, relateEvents, { from: a.id, to: b.id, kind: "authorizes", attestation }),
    declareProgression: () =>
      act(w, declareProgression, {
        key: "minutes",
        name: "Minutes",
        follows: [],
        stages: [{ key: "meeting", name: "Meeting", after: [], holds: "one", timing: null, required: "always" }],
        basis: { statement: "The council's rules.", cites: passage },
        revises: null,
      }),
    dischargeStage: () => act(w, dischargeStage, { ...place, stage: "award", document: passage, reason: "Emergency." }),
    holdRecurrence: () =>
      act(w, holdRecurrence, {
        body: council,
        rule: "FREQ=WEEKLY;BYDAY=MO",
        start: "2026-01-05",
        zone: "America/Los_Angeles",
        from: { observed: passage },
      }),
    proposeToTime: () =>
      act(
        w,
        proposeToTime,
        { request: null, proposal: { event: { kind: "vote", passage, concerns: [] } } },
        w.ctx.assistant,
      ),
  };
  const documents: Record<string, () => Answered> = {
    placeInStage: () => act(w, placeInStage, { ...place, stage: "contract", item: doc, reason: "It is so." }),
    dischargeStage: () => act(w, dischargeStage, { ...place, stage: "award", document: doc, reason: "Emergency." }),
    attest: () => act(w, attest, { event: a.id, attestation: { datedFact: fact.id, passage: null } }),
  };
  return { council, contract, fact, a, b, passages, documents };
}

const itemsOf = (outcome: Awaited<Answered>) => ("items" in outcome ? outcome.items : undefined);

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "no act cites a document held out of use, by a passage or by the document alone, and each names it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { passages, documents } = await citing(w, doc);
    w.outOfUse.add(doc);
    for (const [name, cite] of [...Object.entries(passages), ...Object.entries(documents)]) {
      const outcome = await cite();
      assert.deepEqual(
        outcome,
        { ok: false, code: "document_not_in_use", items: [doc], heldFor: "scan_pending" },
        name,
      );
    }
    w.outOfUse.clear();
    for (const [name, cite] of Object.entries(documents)) assert.ok((await cite()).ok, name);
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no act cites a passage outside its document, and one naming only the document is not refused for it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { passages, documents } = await citing(w, doc);
    w.passages.set(doc, "outside");
    for (const [name, cite] of Object.entries(passages)) {
      const outcome = await cite();
      assert.deepEqual(outcome, { ok: false, code: "passage_outside", items: [doc], outside: OUTSIDE }, name);
    }
    for (const [name, cite] of Object.entries(documents)) assert.ok((await cite()).ok, name);
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a passage the record cannot tell of is cited, and the fact says it is unchecked wherever it is read": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { contract, a, passages, documents } = await citing(w, doc);
    w.passages.set(doc, "untold");
    const written: Record<string, unknown> = {};
    for (const [name, cite] of Object.entries(passages)) {
      const outcome = value(await cite()) as { readonly written?: unknown };
      written[name] = outcome.written ?? outcome;
    }
    assert.deepEqual((written.holdRecurrence as { unchecked?: object }).unchecked, UNCHECKED);
    assert.deepEqual((written.proposeToTime as { unchecked?: object }).unchecked, UNCHECKED);
    value(await (documents.placeInStage as () => Answered)());
    w.passages.clear();
    assert.deepEqual(
      value(await act(w, datedFactsFor, { document: doc })).map((fact) => [fact.kind, fact.unchecked]),
      [
        ["meeting", undefined],
        ["adopted", UNCHECKED],
      ],
    );
    const read = value(await act(w, readEvent, { event: a.id }));
    assert.deepEqual(
      read.attestations.map((one) => ["testimony" in one.by, one.unchecked]),
      [
        [true, undefined],
        [false, UNCHECKED],
      ],
    );
    const { basis } = value(await act(w, readProgression, { key: "minutes", version: null }));
    assert.deepEqual("statement" in basis && basis.unchecked, UNCHECKED);
    const instance = async (ctx = w.ctx.ann) =>
      value(await act(w, readInstance, { progression: "award", entity: contract }, ctx)).stages[1];
    assert.deepEqual([(await instance())?.state, (await instance())?.unchecked], ["skipped_with_exception", UNCHECKED]);
  },

  "that an exception document went unchecked is told only to a caller who may see it": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const { contract, passages } = await citing(w, hidden);
    w.passages.set(hidden, "untold");
    value(await (passages.dischargeStage as () => Answered)());
    value(
      await act(w, placeInStage, {
        progression: "award",
        entity: contract,
        stage: "contract",
        item: document(w),
        reason: "It is so.",
      }),
    );
    const stage = async (ctx = w.ctx.ann) =>
      value(await act(w, readInstance, { progression: "award", entity: contract }, ctx)).stages[1];
    assert.deepEqual((await stage())?.unchecked, UNCHECKED);
    const unseen = await stage(w.ctx.bo);
    assert.deepEqual([unseen?.state, unseen !== undefined && "unchecked" in unseen], ["skipped_with_exception", false]);
  },

  "with no passage reader registered no passage is cited, and an act resting on testimony is done": async (s) => {
    const w = await world(s, { passageReader: false });
    const doc = document(w);
    const facts = [{ passage: onPage(doc, 1), kind: "adopted", value: "2026-12-02", method: "read" }];
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: finding(w, [doc]), facts }),
      "passages_unreadable",
    );
    assert.deepEqual(value(await act(w, datedFactsFor, { document: doc })), []);
    await event(w);
  },

  "a document the call may not see is refused as unknown, whether or not it is in use": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    w.outOfUse.add(hidden);
    const held = await event(w);
    const recurrence = {
      body: await entity(w, "body", "Harbor Council"),
      rule: "FREQ=WEEKLY;BYDAY=MO",
      start: "2026-01-05",
      zone: "America/Los_Angeles",
      from: { observed: whole(hidden) },
    };
    refusedWith(await act(w, holdRecurrence, recurrence, w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, holdRecurrence, recurrence), "document_not_in_use");
    const attestation = { datedFact: "0".repeat(32) as DatedFactId, passage: whole(hidden) };
    refusedWith(await act(w, attest, { event: held.id, attestation }, w.ctx.bo), "part_unknown");
  },

  "a document withdrawn from use keeps what was drawn from it read": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { a, passages } = await citing(w, doc);
    value(await (passages.attest as () => Answered)());
    w.outOfUse.add(doc);
    assert.equal(value(await act(w, datedFactsFor, { document: doc })).length, 1);
    assert.equal(value(await act(w, readEvent, { event: a.id })).attestations.length, 2);
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a proposal's passage is judged again when it is taken up, and one refused stays open": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { passages } = await citing(w, doc);
    const { proposal } = value(await (passages.proposeToTime as () => Answered)()) as { readonly proposal: string };
    const accept = { proposal, taken: { uptake: "as_proposed" } };
    w.outOfUse.add(doc);
    refusedWith(await act(w, acceptTimeProposal, accept), "document_not_in_use");
    const open = { request: null, after: null, limit: 10 };
    assert.equal(value(await act(w, openTimeProposals, open)).items.length, 1);
    w.outOfUse.clear();
    w.passages.set(doc, "untold");
    const { made } = await wrote(w, acceptTimeProposal, accept);
    const read = value(await act(w, readEvent, { event: made }));
    // The passage proposed is the dated fact's own, which the attestation does not repeat.
    assert.deepEqual(
      read.attestations.map((one) => "datedFact" in one.by && [one.by.passage, one.unchecked]),
      [[null, undefined]],
    );
    assert.equal(value(await act(w, openTimeProposals, open)).items.length, 0);
  },

  "of two acceptances of one proposal at once, one is done and the other finds it taken": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { passages } = await citing(w, doc);
    const { proposal } = value(await (passages.proposeToTime as () => Answered)()) as { readonly proposal: string };
    const accept = { proposal, taken: { uptake: "as_proposed" } };
    const [first, second] = await Promise.all([act(w, acceptTimeProposal, accept), act(w, acceptTimeProposal, accept)]);
    assert.deepEqual([first.ok, second.ok].sort(), [false, true]);
    refusedWith(first.ok ? second : first, "proposal_unknown");
  },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  "the scheduler draws dated facts for a member's request, and only for one": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const facts = [{ passage: onPage(doc, 1), kind: "adopted", value: "2026-12-02", method: "read" }];
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: finding(w, []), facts }, w.ctx.scheduler),
      "document_not_requested",
    );
    const [held] = await wrote(
      w,
      recordDatedFacts,
      { document: doc, requestedBy: finding(w, [doc]), facts },
      w.ctx.scheduler,
    );
    assert.equal(held?.kind, "adopted");
    refusedWith(
      await act(
        w,
        holdEvent,
        {
          kind: "vote",
          status: "scheduled",
          attestation: testimony("x"),
          where: null,
          concerns: [],
          within: null,
        },
        w.ctx.scheduler,
      ),
      "class_refused",
    );
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "no act rests anew on an attestation, named by its id, of a document held out of use": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { council, a, passages } = await citing(w, doc);
    const held = value(await (passages.attest as () => Answered)()) as {
      readonly written: { readonly attestations: readonly { readonly id: string }[] };
    };
    const attestation = held.written.attestations[1]?.id;
    const named: readonly (() => Answered)[] = [
      () => act(w, setWhere, { event: a.id, where: { stated: "Town Hall" }, attestation }),
      () => act(w, addParticipant, { event: a.id, entity: council, role: "present", attestation, vote: null }),
      () => act(w, chooseGoverning, { event: a.id, attestation, reason: "The minutes say so." }),
    ];
    w.outOfUse.add(doc);
    const before = value(await act(w, readEvent, { event: a.id }));
    for (const cite of named) {
      const outcome = await cite();
      refusedWith(outcome, "document_not_in_use");
      assert.deepEqual(itemsOf(outcome), [doc]);
    }
    assert.deepEqual(value(await act(w, readEvent, { event: a.id })), before);
    w.outOfUse.clear();
    for (const cite of named) value(await cite());
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  "a proposal whose passage the record could not check says so where a member finds it": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const { passages } = await citing(w, doc);
    value(await (passages.proposeToTime as () => Answered)());
    w.passages.set(doc, "untold");
    value(await (passages.proposeToTime as () => Answered)());
    w.passages.clear();
    const { items } = value(await act(w, openTimeProposals, { request: null, after: null, limit: 10 }));
    assert.deepEqual(
      items.map((one) => one.unchecked),
      [undefined, UNCHECKED],
    );
  },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "an act naming two documents held out of use names both, and says of neither why it is held": async (s) => {
    const w = await world(s);
    const [dates, states] = [document(w), document(w)];
    const held = await event(w);
    const attestation = { datedFact: (await datedFact(w, dates, "2026-12-01")).id, passage: onPage(states, 1) };
    for (const one of [dates, states]) w.outOfUse.add(one);
    assert.deepEqual(await act(w, attest, { event: held.id, attestation }), {
      ok: false,
      code: "document_not_in_use",
      items: [dates, states],
    });
  },
});
