// What a member cites of a flow, a stage or a recurrence: a document only while it is released for use, and a passage
// only inside its document; what the record cannot tell is admitted as unchecked.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  declareProgression,
  dischargeStage,
  holdRecurrence,
  placeInStage,
  readInstance,
  readProgression,
} from "../../../contract.ts";
import {
  act,
  document,
  entity,
  OUTSIDE,
  onPage,
  refusedWith,
  UNCHECKED,
  value,
  type World,
  whole,
  world,
  wrote,
} from "../support.ts";

type Answered = Promise<Parameters<typeof refusedWith<unknown, string, object>>[0]>;

/** Every act on what is due or expected that cites, each citing the first page of a document, or the document alone; what
 *  they write rests on nothing else that could be refused. */
async function citing(w: World, doc: string) {
  const council = await entity(w, "body", "Harbor Council");
  const contract = await entity(w, "contract", "Dredging");
  const passage = onPage(doc, 1);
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
  };
  const documents: Record<string, () => Answered> = {
    placeInStage: () => act(w, placeInStage, { ...place, stage: "contract", item: doc, reason: "It is so." }),
    dischargeStage: () => act(w, dischargeStage, { ...place, stage: "award", document: doc, reason: "Emergency." }),
  };
  return { contract, passages, documents };
}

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
    const { contract, passages, documents } = await citing(w, doc);
    w.passages.set(doc, "untold");
    const written: Record<string, unknown> = {};
    for (const [name, cite] of Object.entries(passages)) {
      const outcome = value(await cite()) as { readonly written?: unknown };
      written[name] = outcome.written ?? outcome;
    }
    assert.deepEqual((written.holdRecurrence as { unchecked?: object }).unchecked, UNCHECKED);
    value(await (documents.placeInStage as () => Answered)());
    w.passages.clear();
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

  "a document the call may not see is refused as unknown, whether or not it is in use": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    w.outOfUse.add(hidden);
    const recurrence = {
      body: await entity(w, "body", "Harbor Council"),
      rule: "FREQ=WEEKLY;BYDAY=MO",
      start: "2026-01-05",
      zone: "America/Los_Angeles",
      from: { observed: whole(hidden) },
    };
    refusedWith(await act(w, holdRecurrence, recurrence, w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, holdRecurrence, recurrence), "document_not_in_use");
  },
});
