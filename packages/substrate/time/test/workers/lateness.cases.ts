// How often a stage was met late: the cases a progression's instances hold, what belongs to each, and which way each
// bears, counted over what the whole team may see; and every event listed in the order of its id.
import assert from "node:assert/strict";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attest,
  chooseGoverning,
  declareProgression,
  type Event,
  eventsListed,
  holdEvent,
  LATE_STAGE,
  type LateStageAsked,
  lateStage,
  mergeEvents,
  placeInStage,
  recordDatedFacts,
  relateEvents,
  setStatus,
} from "../../contract.ts";
import {
  datedFact,
  document,
  entity,
  event,
  finding,
  onPage,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const ASOF = "2026-12-21T17:30:00Z" as Instant;

const stage = (key: string, after: readonly string[] = []) => ({
  key,
  name: key,
  after,
  holds: "any",
  timing: null,
  required: "always",
});

/** Declares the flow of a body's meetings and their minutes. */
const flow = (w: World) =>
  wrote(w, declareProgression, {
    key: "meetings",
    name: "Meetings",
    follows: ["body"],
    stages: [stage("meeting"), stage("minutes", ["meeting"]), stage("audit", ["meeting", "minutes"])],
    basis: null,
    revises: null,
  });

const place = (w: World, body: string, at: string, item: string) =>
  wrote(w, placeInStage, { progression: "meetings", entity: body, stage: at, item, reason: "It is so." });

const asked = (entityId: string | null, since: string | null = null, days: unknown = 21): LateStageAsked =>
  ({ scope: { entity: entityId, progression: "meetings" }, since, asks: { stage: "minutes", days } }) as never;

/** Holds a meeting of the body on the date and, where one is given, its minutes published on another, both placed. */
async function met(w: World, body: string, on: unknown, published: unknown = null): Promise<Event> {
  const meeting = await event(w, "meeting", on);
  await place(w, body, "meeting", meeting.id);
  if (published !== null) {
    const minutes = await event(w, "publication", published, [meeting.id]);
    await place(w, body, "minutes", minutes.id);
  }
  return meeting;
}

const count = (w: World, what: LateStageAsked, ctx: CallContext = w.ctx.ann, asOf = ASOF) => {
  const read = lateStage(w.time).measure(ctx, what, asOf);
  return read === null ? null : [read.holds, read.of, read.undetermined];
};

const cases = (w: World, what: LateStageAsked, ctx: CallContext = w.ctx.ann) =>
  Object.fromEntries(
    value(lateStage(w.time).observations(ctx, what, null, 100)).items.map((one) => [one.item, one.bears]),
  );

export const Cases = casesObject({
  // canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
  // canon:q38tsa — A measure is reported whichever way it cuts
  // canon:fb5vpr — Lateness and anomalies of sequence are calculations with a denominator from the registry, raised as "Noticed", never as violations
  "of a body's meetings since a day, those whose minutes appeared after the last day are counted late, the last day itself on time":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const other = await entity(w, "body", "Port Board");
      const early = await met(w, council, "2025-01-10", "2025-06-01");
      const onTime = await met(w, council, "2026-02-01", "2026-02-22");
      const late = await met(w, council, "2026-03-01", "2026-03-23");
      const elsewhere = await met(w, other, "2026-04-01", "2026-08-01");
      assert.equal(LATE_STAGE, "late_stage");
      assert.deepEqual(count(w, asked(council, "2026-01-01")), [1, 2, 0]);
      assert.deepEqual(count(w, asked(council)), [2, 3, 0]);
      assert.deepEqual(count(w, asked(null, "2026-01-01")), [2, 3, 0]);
      assert.deepEqual(count(w, asked(council, "2026-01-01", 22)), [0, 2, 0]);
      assert.deepEqual(cases(w, asked(null)), {
        [early.id]: "out",
        [onTime.id]: "against",
        [late.id]: "out",
        [elsewhere.id]: "out",
      });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  // canon:r6qz6p — A statement of absence names the search level it was found at
  "a meeting with nothing placed for it, no date, a date before it or a band across the last day cannot be told":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const held = [
        await met(w, council, "2026-01-05"),
        await met(w, council, null, "2026-02-01"),
        await met(w, council, "2026-02-05", "2026-02-01"),
        await met(w, council, "2026-02-10", { value: "2026-03", precision: "edtf", zone: "America/Los_Angeles" }),
        await met(w, council, "2026-05-01", "2027-01-15"),
      ];
      const straddling = await met(
        w,
        council,
        { value: "2026-01", precision: "edtf", zone: "America/Los_Angeles" },
        "2026-06-01",
      );
      const read = cases(w, asked(council, "2026-01-03"));
      for (const one of [...held, straddling]) assert.equal(read[one.id], "undetermined");
      assert.deepEqual(count(w, asked(council, "2026-01-03")), [0, 6, 6]);
      assert.equal(cases(w, asked(council))[straddling.id], "out");
      assert.deepEqual(count(w, asked(council, "2026-05-01"), w.ctx.ann, "2027-02-01T12:00:00Z" as Instant), [1, 2, 1]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a meeting canceled, still to come, or merged into another is no case of its own, and one put off cannot be told":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const canceled = await event(w, "meeting", "2026-02-01", [], "canceled");
      await place(w, council, "meeting", canceled.id);
      await met(w, council, "2027-03-01");
      const kept = await met(w, council, "2026-03-01", "2026-05-01");
      const again = await met(w, council, "2026-03-01");
      await wrote(w, mergeEvents, { keep: kept.id, absorb: again.id, reason: "One meeting." });
      assert.deepEqual(count(w, asked(council)), [1, 1, 0]);
      const board = await entity(w, "body", "Port Board");
      const postponed = await event(w, "meeting", "2026-02-01", [], "postponed");
      await place(w, board, "meeting", postponed.id);
      const minutes = await event(w, "publication", "2026-06-10");
      await place(w, board, "minutes", minutes.id);
      assert.deepEqual(count(w, asked(board)), [0, 1, 1], "put off, its day may be the old one, so it cannot be told");
      const notice = testimony("The new notice.", "2026-03-01");
      const told = await wrote(w, setStatus, { event: postponed.id, status: "rescheduled", attestation: notice });
      assert.deepEqual(count(w, asked(board)), [0, 1, 1], "rescheduled, it still holds the day it was put off from");
      const governs = told.attestations.at(-1)?.id;
      await wrote(w, chooseGoverning, { event: postponed.id, attestation: governs, reason: "The later notice." });
      assert.deepEqual(count(w, asked(board)), [1, 1, 0]);
      const harbor = await entity(w, "body", "Harbor Board");
      const moved = await event(w, "meeting", "2027-02-01", [], "postponed");
      await place(w, harbor, "meeting", moved.id);
      assert.deepEqual(count(w, asked(harbor)), [0, 1, 1], "put off from a day to come, it may have been held since");
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "minutes whose publication was put off or canceled did not appear on the day it holds, on time or late": async (
    s,
  ) => {
    const w = await world(s);
    await flow(w);
    const council = await entity(w, "body", "Harbor Council");
    for (const [published, bears] of [
      ["2026-02-10", "against"],
      ["2026-06-10", "out"],
    ] as const) {
      const meeting = await event(w, "meeting", "2026-02-01");
      const minutes = await event(w, "publication", published, [meeting.id]);
      await place(w, council, "meeting", meeting.id);
      await place(w, council, "minutes", minutes.id);
      assert.equal(cases(w, asked(council))[meeting.id], bears);
      for (const status of ["postponed", "canceled"]) {
        await wrote(w, setStatus, { event: minutes.id, status, attestation: testimony("The notice says so.") });
        assert.equal(cases(w, asked(council))[meeting.id], "undetermined", `${published} ${status}`);
      }
    }
  },

  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  "minutes belong to the meeting they concern, answer or attest, or to an instance's only one, and to none otherwise":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const board = await entity(w, "body", "Port Board");
      const answered = await met(w, council, "2026-02-01");
      const reply = await event(w, "publication", "2026-04-01");
      await wrote(w, relateEvents, {
        from: reply.id,
        to: answered.id,
        kind: "answers",
        attestation: testimony("They say so."),
      });
      await place(w, council, "minutes", reply.id);
      const doc = document(w);
      const attested = await met(w, council, "2026-02-03");
      const said = await datedFact(w, doc, "2026-02-03");
      await wrote(w, attest, { event: attested.id, attestation: { datedFact: said.id, passage: null } });
      await place(w, council, "minutes", doc);
      const alone = await met(w, council, "2026-02-05");
      const stray = await event(w, "publication", "2026-02-06");
      await place(w, council, "minutes", stray.id);
      assert.deepEqual(cases(w, asked(council)), {
        [answered.id]: "out",
        [attested.id]: "undetermined",
        [alone.id]: "undetermined",
      });
      await datedFact(w, doc, "2026-02-10", "published", "B", 2);
      assert.equal(cases(w, asked(council))[attested.id], "against");
      const only = await met(w, board, "2026-02-01");
      await place(w, board, "minutes", stray.id);
      assert.equal(cases(w, asked(board))[only.id], "against");
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the count is the same whoever asks, and nothing a restricted document alone states moves it": async (s) => {
    const w = await world(s);
    await flow(w);
    const council = await entity(w, "body", "Harbor Council");
    const open = await met(w, council, "2026-02-01", "2026-02-10");
    const secret = document(w, true);
    const before = count(w, asked(council));
    assert.deepEqual(before, [0, 1, 0]);
    const fact = await datedFact(w, secret, "2026-03-01");
    const hidden = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    await place(w, council, "meeting", hidden.id);
    await place(w, council, "minutes", secret);
    for (const ctx of [w.ctx.ann, w.ctx.bo, w.ctx.scheduler]) {
      assert.deepEqual(count(w, asked(council), ctx), before);
      assert.deepEqual(cases(w, asked(council), ctx), { [open.id]: "against" });
    }
    // Nor does a member's choice that rests the meeting's own date on the restricted document: the count is by the date
    // open to the team.
    const other = await wrote(w, attest, { event: open.id, attestation: { datedFact: fact.id, passage: null } });
    const governs = other.attestations.find((one) => "datedFact" in one.by)?.id;
    await wrote(w, chooseGoverning, { event: open.id, attestation: governs, reason: "The notice says so." });
    assert.deepEqual(count(w, asked(council)), before);
    // Nor a meeting's first date, stated by the restricted document, once an open attestation dates the meeting.
    await wrote(w, attest, { event: hidden.id, attestation: testimony("I was there.", "2026-03-01") });
    const minutes = await event(w, "publication", "2026-06-01", [hidden.id]);
    await place(w, council, "minutes", minutes.id);
    for (const ctx of [w.ctx.ann, w.ctx.bo, w.ctx.scheduler])
      assert.deepEqual(cases(w, asked(council), ctx), { [open.id]: "against", [hidden.id]: "out" });
  },

  // canon:jh23xx — A measured pattern: the legitimate form of what a verdict would be
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what names an event that is no case says nothing of the instance's only one, be it an event or a document that names it":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const board = await entity(w, "body", "Port Board");
      const elsewhere = await event(w, "meeting", "2026-05-01");
      const theirs = await event(w, "publication", "2026-05-10", [elsewhere.id]);
      const ours = await met(w, council, "2026-02-01");
      await place(w, council, "minutes", theirs.id);
      assert.deepEqual(cases(w, asked(council)), { [ours.id]: "undetermined" });
      const doc = document(w);
      await datedFact(w, doc, "2026-05-10", "published");
      const said = await datedFact(w, doc, "2026-05-01", "meeting", "B", 2);
      const boards = await met(w, board, "2026-02-01");
      await place(w, board, "minutes", doc);
      assert.deepEqual(cases(w, asked(board)), { [boards.id]: "out" });
      await wrote(w, attest, { event: elsewhere.id, attestation: { datedFact: said.id, passage: null } });
      assert.deepEqual(cases(w, asked(board)), { [boards.id]: "undetermined" });
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "minutes that name no event are no meeting's where the instance holds another that is no case, canceled or outside the dates":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const board = await entity(w, "body", "Port Board");
      const stray = await event(w, "publication", "2026-06-10");
      const canceled = await event(w, "meeting", "2026-02-01", [], "canceled");
      await place(w, council, "minutes", stray.id);
      await place(w, council, "meeting", canceled.id);
      assert.deepEqual(count(w, asked(council)), [0, 0, 0]);
      const held = await met(w, council, "2026-02-08");
      assert.deepEqual(cases(w, asked(council)), { [held.id]: "undetermined" });
      await met(w, board, "2026-01-08");
      const later = await met(w, board, "2026-02-08");
      await place(w, board, "minutes", stray.id);
      assert.deepEqual(cases(w, asked(board, "2026-02-01")), { [later.id]: "undetermined" });
    },

  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a document that states two days it was published settles nothing where they lie on either side of the last day":
    async (s) => {
      const w = await world(s);
      await flow(w);
      const council = await entity(w, "body", "Harbor Council");
      const meeting = await met(w, council, "2026-02-01");
      const doc = document(w);
      await place(w, council, "minutes", doc);
      assert.equal(cases(w, asked(council))[meeting.id], "undetermined");
      // A day drawn for a finding kept to a project counts as any other of a document open to the team.
      // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
      const drawn = { passage: onPage(doc, 9), kind: "published", value: "2026-06-10", method: "read", grade: "B" };
      const secret = { document: doc, requestedBy: finding(w, [doc], true), facts: [drawn] };
      await wrote(w, recordDatedFacts, secret);
      assert.equal(cases(w, asked(council))[meeting.id], "out");
      await datedFact(w, doc, "2026-07-10", "published", "B", 2);
      assert.equal(cases(w, asked(council))[meeting.id], "out");
      await datedFact(w, doc, "2026-02-10", "published", "B", 3);
      assert.deepEqual(count(w, asked(council)), [0, 1, 1]);
    },

  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  "a document in the earlier stage is counted from the day it states it was published": async (s) => {
    const w = await world(s);
    await flow(w);
    const council = await entity(w, "body", "Harbor Council");
    const doc = document(w);
    await place(w, council, "meeting", doc);
    await place(w, council, "minutes", (await event(w, "publication", "2026-06-10")).id);
    assert.deepEqual(cases(w, asked(council)), { [doc]: "undetermined" });
    await datedFact(w, doc, "2026-02-01", "published");
    assert.deepEqual(cases(w, asked(council)), { [doc]: "out" });
    assert.deepEqual(count(w, asked(council, "2026-05-01")), [0, 0, 0]);
  },

  "at most 2,000 cases are counted, past which none are, and at most 500 answered a page": async (s) => {
    const w = await world(s);
    await flow(w);
    // Placing answers the whole instance, so the cases are spread over many.
    for (let n = 0; n < 100; n += 1) {
      const body = await entity(w, "body", `Harbor Board ${n}`);
      for (let m = 0; m < 20; m += 1) await place(w, body, "meeting", document(w));
      // Storage commits only between turns: thousands of writes in one turn outlast its timeout on a slow machine.
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
    const read = lateStage(w.time).observations;
    assert.deepEqual(count(w, asked(null)), [0, 2000, 2000]);
    const page = value(read(w.ctx.ann, asked(null), null, 501));
    assert.equal(page.items.length, 500);
    assert.equal(page.next, page.items.at(-1)?.item);
    assert.equal(value(read(w.ctx.ann, asked(null), null, 0)).items.length, 1);
    await place(w, await entity(w, "body", "Harbor Council"), "meeting", document(w));
    assert.equal(count(w, asked(null)), null);
    assert.deepEqual(value(read(w.ctx.ann, asked(null), null, 500)), { items: [], next: null });
  },

  // canon:s0whc2 — A measure's scope is defined by the registry, never hand-picked
  "what cannot be counted is judged so, counted as null and shown as no case": async (s) => {
    const w = await world(s);
    await flow(w);
    const council = await entity(w, "body", "Harbor Council");
    const person = await entity(w, "person", "Pat Lee");
    await met(w, council, "2026-02-01", "2026-05-01");
    const good = asked(council);
    const measure = lateStage(w.time);
    assert.equal(measure.judge(w.ctx.ann, good), true);
    const bad: readonly LateStageAsked[] = [
      { ...good, scope: { entity: council, progression: null } },
      { ...good, scope: { entity: council, progression: "audits" } },
      { ...good, scope: { entity: person, progression: "meetings" } },
      { ...good, scope: { entity: "ENT-2026-9999" as never, progression: "meetings" } },
      { ...good, since: "2026-02-30" },
      { ...good, asks: { stage: "meeting", days: 21 } },
      { ...good, asks: { stage: "audit", days: 21 } },
      { ...good, asks: { stage: "minutes" } },
      { ...good, asks: { stage: "minutes", days: 21, unit: "days" } },
      ...[-1, 1.5, 3651, "21"].map((days) => asked(council, null, days)),
    ];
    for (const one of bad) {
      assert.equal(measure.judge(w.ctx.ann, one), false, JSON.stringify(one));
      assert.equal(count(w, one), null);
      assert.deepEqual(cases(w, one), {});
    }
  },

  "the cases are read a page at a time in the order of their ids": async (s) => {
    const w = await world(s);
    await flow(w);
    const council = await entity(w, "body", "Harbor Council");
    const ids: string[] = [];
    for (let day = 1; day <= 5; day += 1) ids.push((await met(w, council, `2026-02-0${day}`)).id);
    const read = lateStage(w.time).observations;
    const first = value(read(w.ctx.ann, asked(council), null, 3));
    const second = value(read(w.ctx.ann, asked(council), first.next, 3));
    assert.deepEqual(
      [...first.items, ...second.items].map((one) => one.item),
      ids.sort(),
    );
    assert.equal(second.next, null);
    refusedWith(read(w.ctx.ann, asked(council), "not a position", 3), "position_malformed");
  },

  // canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "every standing event the call sees is listed in the order of its id, a page at a time": async (s) => {
    const w = await world(s);
    const held: string[] = [];
    for (let day = 1; day <= 5; day += 1) held.push((await event(w, "meeting", `2026-02-0${day}`)).id);
    const gone = held.pop() as string;
    await wrote(w, mergeEvents, { keep: held[0], absorb: gone, reason: "One meeting." });
    const fact = await datedFact(w, document(w, true), "2026-03-01");
    const hidden = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    const all = (ctx: CallContext): readonly string[] => {
      const ids: string[] = [];
      let after: string | null = null;
      do {
        const page: { readonly items: readonly Event[]; readonly next: string | null } = value(
          eventsListed(w.time, ctx, after, 2),
        );
        assert.ok(page.items.length <= 2);
        ids.push(...page.items.map((one) => one.id));
        after = page.next;
      } while (after !== null);
      return ids;
    };
    assert.deepEqual(all(w.ctx.ann), [...held, hidden.id].sort());
    assert.deepEqual(all(w.ctx.bo), [...held].sort());
    refusedWith(eventsListed(w.time, w.ctx.ann, "ENT-2026-0001", 2), "position_malformed");
    for (const limit of [0, 1001, 1.5])
      refusedWith(eventsListed(w.time, w.ctx.ann, null, limit), "arguments_malformed");
  },
});
