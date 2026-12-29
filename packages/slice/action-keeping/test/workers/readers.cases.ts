// What the packages beneath and above are told: the feeds, and the readers the composition root hands on.
import assert from "node:assert/strict";
import { declareObligation } from "@civicsmith/substrate-obligations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, id, MINE, TIPS, value, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  ACTION_KEEPING_READINGS,
  actionKeepingRebuild,
  actionsChangedAfter,
  actionsNaming,
  actionsResting,
  actionTimeline,
  entryOf,
  linkedTo,
  noneExistsReader,
  ownActsReader,
  ownSendingCheck,
  repliesMarked,
  requestsPursued,
  requestsSent,
  responseOf,
  responsesAfter,
} from "../../contract.ts";
import { day, heldOf, opened, recorded, removedFrom, shown, words, world, wrote } from "./world.ts";

const NONE_EXISTS = {
  outcome: "none_stated",
  officeSays: null,
  status: null,
  exemptions: null,
  noneExists: true,
} as const;
const other = async (w: World, given: Parameters<typeof opened>[2] = {}) =>
  opened(w, await entity(w, "office", "Town Clerk"), given);

export const Cases = casesObject({
  // canon:dswz3g — Each recorded response sets off a re-examination of every action with the same or a linked project as its focus
  // canon:j4zh0b — A response that may itself be an infraction becomes a new suspected matter, linked both ways
  // canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
  "the feeds tell every act, each reply that stands with the projects linked, and the marks as they are": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const held = heldOf(w);
    const action = await opened(w, office);
    const elsewhere = await opened(w, office, { project: DUES });
    const reply = await recorded(w, action, "received", "2026-05-20");
    const note = words("The third time.");
    value(await wrote(w, action, { write: "pressure", entry: reply, pressure: { kind: "legal" as never, note } }));
    value(await wrote(w, action, { write: "arisen", entry: reply, arisen: { project: DUES } }));
    const all = actionsChangedAfter(held, null, 50);
    assert.deepEqual(
      all.changes.map((one) => [one.action, one.project, one.did, one.entry, one.pressure]),
      [
        [action, TIPS, "started", null, null],
        [elsewhere, DUES, "started", null, null],
        [action, TIPS, "recorded", reply, null],
        [action, TIPS, "pressure_marked", reply, "legal"],
        [action, TIPS, "linked", reply, null],
      ],
    );
    assert.deepEqual(actionsChangedAfter(held, all.next, 5), { changes: [], next: all.next });
    assert.deepEqual([linkedTo(held, TIPS), linkedTo(held, DUES), linkedTo(held, MINE)], [[DUES], [TIPS], []]);
    const second = await recorded(w, elsewhere, "received", "2026-05-21", {
      saidBy: { undetermined: words("Unsigned.") },
    });
    const first = responsesAfter(held, null, 1);
    assert.deepEqual(
      first.responses.map((one) => [one.entry, one.linked, one.by]),
      [[reply, [DUES], "ann"]],
    );
    assert.deepEqual(responsesAfter(held, first.next, 5).responses, [responseOf(held, second)]);
    assert.deepEqual(repliesMarked(held, null, 5), {
      marked: [{ entry: reply, action, project: TIPS, kind: "legal" }],
      next: null,
    });

    value(await wrote(w, action, { write: "take_back", entry: reply, why: words("It was another matter's.") }));
    assert.deepEqual([repliesMarked(held, null, 5).marked, responseOf(held, reply)], [[], null]);
    assert.deepEqual(
      responsesAfter(held, null, 5).responses.map((one) => one.entry),
      [second],
    );
    // What arose from it stays.
    assert.deepEqual(linkedTo(held, DUES), [TIPS]);
  },
  // canon:zs5006 — The body's response is evidence, and the team's own act never is
  // canon:xjcen7 — The team's own confirming letter is not the body's confirmation
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a letter the team sent is its own act, a reply never is, and both name their documents": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const held = heldOf(w);
    const [asked, came] = [await bring(w, "We ask for every lease."), await bring(w, "There are none.")];
    const action = await opened(w, office);
    const sent = await recorded(w, action, "sent", "2026-05-01", { held: { document: asked.document as never } });
    const reply = await recorded(w, action, "received", "2026-05-20", { held: { document: came.document as never } });
    const things = [action, sent, reply, asked.document, came.document].map((one) => id(one));
    assert.deepEqual(ownActsReader(held)(things), [true, true, false, true, false]);
    const ctx = await w.as("dee");
    const from = () => [asked, came].map(({ document }) => ownSendingCheck(held)(ctx, document as never));
    assert.deepEqual(from(), ["team_sending", null]);
    // canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
    // A passage went from the letter: its entry still names it, and says so; a reply's says nothing of its document's.
    const gone = { came: "a digest" as never, removedOn: ["2026-05-21", "2026-06-02"] };
    for (const { document } of [asked, came]) removedFrom(w).set(document, gone);
    const ann = await w.as("ann");
    const told = [sent, reply].map((one) => value(entryOf(held, ann, one)));
    assert.deepEqual(
      told.map((one) => [one.held, one.passageRemoved]),
      [
        [{ document: asked.document }, gone],
        [{ document: came.document }, null],
      ],
    );
    const rests = (within: readonly (typeof TIPS)[]) =>
      actionsResting(held)([came.document], within, [TIPS, DUES, MINE]);
    assert.deepEqual([rests([TIPS]), rests([DUES])], [[], [action]]);

    value(await wrote(w, action, { write: "take_back", entry: sent, why: words("It never went.") }));
    // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
    assert.deepEqual(value(entryOf(held, ann, sent)).passageRemoved, { ...gone, came: null });
    assert.deepEqual(
      [ownActsReader(held)(things), from()],
      [
        [true, false, false, false, false],
        [null, null],
      ],
    );
    // It stays readable, so its document is still named.
    assert.deepEqual(actionsNaming(held, asked.document), [{ action, project: TIPS }]);
  },
  // canon:yref5t — A body's duty to respond is triggered by the team's own request
  // canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
  // canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
  "a duty to answer is started by what the obligor was sent, on the day it was received": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const { document } = await bring(w, "The office answers each request in five days.");
    const source = { kind: "recommendation", cites: { document, extent: paragraph(0) }, by: null };
    const fields = {
      ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, source, commitsTo: null },
      performance: { act: "answer a request", moneyFacts: [], reaches: [] },
      due: { basis: "rule", rule: "records_answer", office: null },
      trigger: { kind: "source", source: "requests_sent" },
      ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
      ...{ reviews: null, focus: null },
    };
    const duty = await w.done("ann", declareObligation, { fields, clause: "five days" });
    const action = await opened(w, office);
    await recorded(w, await opened(w, office, { kind: "claim" as never }), "sent", "2026-05-01");
    await recorded(w, await other(w), "sent", "2026-05-01");
    const sent = await recorded(w, action, "sent", "2026-05-01");
    const ask = { obligation: duty.obligation, from: "2026-05-01", to: "2026-05-31", ref: null };
    const read = async (over: Partial<typeof ask> = {}) =>
      value(requestsSent(heldOf(w))(await w.as("bo"), { ...ask, ...over }));
    assert.deepEqual(await read(), [{ ref: sent, when: null, label: null }]);
    const receipt = { at: day("2026-05-04"), how: "received", means: null, on: null } as const;
    value(
      await wrote(w, action, {
        write: "receipt",
        entry: sent,
        receipt: { ...receipt, held: { document: document as never } },
      }),
    );
    assert.deepEqual(await read(), [{ ref: sent, when: day("2026-05-04"), label: null, documents: [document] }]);
    assert.deepEqual(await read({ from: "2026-05-05" }), []);
    assert.equal((await read({ from: "2026-05-05", ref: id(sent) as never })).length, 1);
    assert.deepEqual(value(requestsSent(heldOf(w))(await w.as("cy"), ask)), []);
    // A reminder and a request to waive the fee start no duty of their own; a second request does.
    const reminder = await recorded(w, action, "sent", "2026-05-10");
    await recorded(w, action, "sent", "2026-05-11", { stage: "fee_waiver_request" });
    assert.deepEqual(await read({ ref: id(reminder) as never }), []);
    const again = await recorded(w, action, "sent", "2026-05-12", { stage: "request" });
    assert.deepEqual(
      (await read()).map(({ ref }) => ref),
      [sent, again],
    );
  },
  // canon:yref5t — A body's duty to respond is triggered by the team's own request
  "a duty to decide an appeal is started by the appeal, and one that names no rule by a request of any kind": async (
    state,
    env,
  ) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const office = await entity(w, "office", "Harbour Master");
    const { document } = await bring(w, "The office answers each request.");
    const cites = { document, extent: paragraph(0) };
    const started = async (due: unknown) => {
      const fields = {
        ...{ modality: "duty", obligor: office, obligee: null, actingFor: null, commitsTo: null },
        source: { kind: "recommendation", cites, by: null },
        performance: { act: "answer", moneyFacts: [], reaches: [] },
        ...{ due, trigger: { kind: "source", source: "requests_sent" } },
        ...{ exceptions: [], enforcer: null, observers: [], matter: null, reported: [], delegation: null },
        ...{ reviews: null, focus: null },
      };
      const { obligation } = await w.done("ann", declareObligation, { fields, clause: "each request" });
      const ask = { obligation, from: "2026-05-01", to: "2026-05-31", ref: null };
      return value(requestsSent(heldOf(w))(await w.as("bo"), ask)).map(({ ref }) => ref);
    };
    const action = await opened(w, office, { kind: "federal_records_request" as never });
    const request = await recorded(w, action, "sent", "2026-05-01");
    const appeal = await recorded(w, action, "sent", "2026-05-20", { stage: "reconsideration" });
    assert.deepEqual(await started({ basis: "rule", rule: "foia_appeal_response", office: null }), [appeal]);
    assert.deepEqual(await started({ basis: "commitment", date: day("2026-05-30"), cites }), [request]);
  },
  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  // canon:z0917b — Pursuit record
  // canon:htx6k7 — A confidential act is seen inside the team and never in anything published
  "what the team did is read on its own day, and the requests it made by the projects asked": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const held = heldOf(w);
    const seeks = [{ progression: "lease" as never, of: id(office) as never, stage: "notice" }];
    const [asked, secret, own] = [
      await opened(w, office, { seeks }),
      await opened(w, office, { confidential: true }),
      await opened(w, office, { project: MINE }),
    ];
    await opened(w, office);
    const sent = await recorded(w, asked, "sent", "2026-05-01");
    await recorded(w, secret, "sent", "2026-05-01");
    await recorded(w, own, "sent", "2026-05-10");
    const reply = await recorded(w, asked, "received", "2026-05-20", { decided: NONE_EXISTS });
    const [bo, ann] = [await w.as("bo"), await w.as("ann")];
    const lane = (from: string | null, to: string | null) =>
      value(actionTimeline(held)(bo, { over: [id(office)], from, to })).map((one) => [
        one.id,
        one.kind,
        one.lane,
        one.concerns,
      ]);
    const [first, second] = [
      [sent, "sent", "what_we_did", [office]],
      [reply, "received", "what_we_did", [office]],
    ];
    assert.deepEqual(lane(null, null), [first, second]);
    assert.deepEqual([lane("2026-05-02", null), lane(null, "2026-05-01")], [[second], [first]]);

    const none = { progression: "lease" as never, of: id(office) as never, stage: "notice" };
    assert.deepEqual(
      noneExistsReader(held)(bo, none)?.map((one) => one.request),
      [asked],
    );
    assert.deepEqual(noneExistsReader(held)(await w.as("cy"), none), []);
    assert.deepEqual(noneExistsReader(held)(bo, { ...none, stage: "hearing" }), []);

    const pursued = async (ctx: typeof bo, before: string | null, limit: number) =>
      (
        await requestsPursued(held)(ctx, {
          aspiration: "ASP-1" as never,
          projects: [TIPS, MINE],
          before: before as never,
          limit,
        })
      )?.map((one) => ("of" in one ? one.of : null));
    assert.deepEqual(await pursued(ann, null, 1), [own]);
    // Those of one instant are never parted.
    assert.deepEqual(await pursued(bo, null, 1), [asked, secret]);
    const [{ at: when } = { at: "" }] =
      (await requestsPursued(held)(ann, { aspiration: "ASP-1" as never, projects: [MINE], before: null, limit: 1 })) ??
      [];
    assert.deepEqual(await pursued(ann, when, 5), [asked, secret]);
  },
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back reads the same, and its feeds go on past the last position given": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const held = heldOf(w);
    const action = await opened(w, office, { replyOwed: true });
    const sent = await recorded(w, action, "sent", "2026-05-01");
    await recorded(w, action, "received", "2026-05-20", {
      pressure: { kind: "legal" as never, note: words("They threaten.") },
    });
    value(await wrote(w, action, { write: "take_back", entry: sent, why: words("It never went.") }));
    await other(w);
    const read = async () => [await shown(w, action), repliesMarked(held, null, 5)];
    const [before, feed] = [await read(), actionsChangedAfter(held, null, 50)];
    await w.pass(DAY);
    const { rebuild, tables } = actionKeepingRebuild(held);
    for (let at = rebuild(null); at !== null; ) at = rebuild(at);
    assert.deepEqual(await read(), before);
    const again = actionsChangedAfter(held, feed.next, 50);
    const plain = (all: typeof feed) => all.changes.map(({ position: _position, ...one }) => one);
    assert.deepEqual(plain(again), plain(feed));
    assert.deepEqual(
      Object.keys(ACTION_KEEPING_READINGS.tables).filter((one) => tables.includes(one)),
      [],
    );
  },
});
