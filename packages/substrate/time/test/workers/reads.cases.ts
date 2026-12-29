// The reads of dated facts and events: a document's dated facts, one event under the call's sight, an entity's events
// and statements, who was sent, the order of two events, the timeline's two lanes, and time's relationships as the
// one exploration walks them.

import assert from "node:assert/strict";
import { countIn, findIn, recordedAtIn } from "@civicsmith/kernel-dimension";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { walk } from "@civicsmith/substrate-traverse";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  addParticipant,
  attest,
  type DocumentDated,
  datedFactOf,
  datedFactsFor,
  type Event,
  eventDocuments,
  eventKinds,
  eventOf,
  eventsFor,
  eventsListed,
  holdEvent,
  markDatedFactsStale,
  mergeEvents,
  ownDaysOf,
  readEvent,
  recordDatedFacts,
  registerTimelineSource,
  relateEvents,
  sequence,
  statedOrder,
  statementsOf,
  TIME_PACKAGE,
  timeline,
  whoWasSent,
} from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  finding,
  onPage,
  refusedWith,
  testimony,
  value,
  world,
  wrote,
} from "./support.ts";

export const Cases = casesObject({
  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:gfac3f — A dated fact is one of a closed list of kinds
  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "dated facts are held for a document a member requested, each once, with precision, zone, method and grade": async (
    s,
  ) => {
    const w = await world(s);
    const doc = document(w);
    const request = finding(w, [doc]);
    const facts = await wrote(w, recordDatedFacts, {
      document: doc,
      requestedBy: request,
      facts: [
        {
          passage: onPage(doc, 1),
          kind: "adopted",
          value: "2026-11-04",
          method: "the reader's heading field",
          grade: "A",
        },
        {
          passage: onPage(doc, 1),
          kind: "effective",
          value: { value: "2027-01~", precision: "edtf", zone: "America/New_York" },
          method: "a member's reading",
        },
      ],
    });
    assert.deepEqual(
      facts.map((f) => [f.kind, f.value, f.method, f.grade]),
      [
        [
          "adopted",
          { value: "2026-11-04", precision: "day", zone: "America/Los_Angeles" },
          "the reader's heading field",
          { scale: "capture", letter: "A" },
        ],
        [
          "effective",
          { value: "2027-01~", precision: "edtf", zone: "America/New_York" },
          "a member's reading",
          { scale: "capture", letter: null },
        ],
      ],
    );
    assert.deepEqual(
      facts.map((f) => f.drawnFor),
      [[{ asked: request }], [{ asked: request }]],
    );
    const again = await wrote(w, recordDatedFacts, {
      document: doc,
      requestedBy: request,
      facts: [
        {
          passage: onPage(doc, 1),
          kind: "adopted",
          value: "2026-11-04",
          method: "the reader's heading field",
          grade: "A",
        },
      ],
    });
    assert.deepEqual(again, [facts[0]], "a fact already held is answered, not held twice");
    assert.deepEqual(value(await act(w, datedFactsFor, { document: doc })), facts);
  },

  // canon:h9qzv4 — Reading a capture again replaces its units, and content resting on it is marked stale and still resolves
  "a dated fact a new reading no longer gives is marked stale, as is what it attests, still reads, and is unmarked once drawn again":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const [gone, kept] = [await datedFact(w, doc, "2026-11-04"), await datedFact(w, doc, "2026-11-05", "signed")];
      const elsewhere = await datedFact(w, document(w), "2026-11-04");
      const held = await wrote(w, holdEvent, {
        kind: "meeting",
        status: "scheduled",
        attestation: { datedFact: gone.id, passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      const mark = (facts: readonly unknown[], ctx = w.ctx.scheduler) =>
        act(w, markDatedFactsStale, { document: doc, facts }, ctx);
      const marked = value(await mark([gone.id, elsewhere.id, "no-such-fact"])).written;
      assert.deepEqual(marked, { document: doc, marked: 1 }, "one of another document is passed over");
      assert.equal(value(await mark([gone.id])).written.marked, 0);
      const marks = async () =>
        value(await act(w, datedFactsFor, { document: doc })).map((fact) => [fact.id, typeof fact.stale]);
      assert.deepEqual(await marks(), [
        [gone.id, "string"],
        [kept.id, "undefined"],
      ]);
      const read = async () => value(await act(w, readEvent, { event: held.id }));
      const attested = await read();
      assert.deepEqual([attested.when?.value, typeof attested.attestations[0]?.stale], ["2026-11-04", "string"]);
      assert.deepEqual((await datedFact(w, doc, "2026-11-04")).id, gone.id);
      assert.deepEqual((await marks())[0], [gone.id, "undefined"]);
      assert.equal((await read()).attestations[0]?.stale, undefined);
      refusedWith(await mark([4]), "arguments_malformed");
      const secret = document(w, true);
      refusedWith(await act(w, markDatedFactsStale, { document: secret, facts: [] }, w.ctx.bo), "passage_unknown");
    },

  // canon:a864g2 — An attestation from a captured document cites the dated fact and never copies the date
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "one dated fact is read by its id as its document's read gives it, where the call sees the document": async (s) => {
    const w = await world(s);
    const doc = document(w, true);
    const { id } = await datedFact(w, doc, "2026-11-04");
    await wrote(w, markDatedFactsStale, { document: doc, facts: [id] });
    const [listed] = value(await act(w, datedFactsFor, { document: doc }));
    assert.ok(listed?.stale !== undefined);
    assert.deepEqual(datedFactOf(w.time, w.ctx.ann, id), listed);
    assert.equal(datedFactOf(w.time, w.ctx.scheduler, id)?.grade.letter, "B", "whatever the call's class");
    assert.equal(datedFactOf(w.time, w.ctx.bo, id), null);
    assert.equal(datedFactOf(w.time, w.ctx.ann, "df-404" as typeof id), null);
  },

  // canon:0f45ks — Earlier and later states of the same figure are linked, in the order of their sources' dates, and never added together
  "a member's date orders a document only while it states none of its own making that the call sees": async (s) => {
    const w = await world(s);
    type Side = DocumentDated["document"];
    const undated = document(w) as Side;
    const other = document(w) as Side;
    const issued = document(w) as Side;
    const hidden = document(w, true) as Side;
    const said = (of: Side, on: string): DocumentDated => ({
      document: of,
      byMember: { value: on, precision: "day", zone: "America/Los_Angeles" },
    });
    await datedFact(w, issued, "2026-11-10", "issued");
    await datedFact(w, hidden, "2026-11-20", "issued");
    const order = () => statedOrder(w.time, w.ctx.bo, [undated, other, issued, hidden]);
    const read = order();
    assert.equal(read(said(undated, "2026-11-05"), issued), "earlier");
    assert.equal(read(issued, said(undated, "2026-11-05")), "later");
    assert.equal(read(said(undated, "2026-11-05"), said(other, "2026-11-01")), "later");
    assert.equal(read(said(issued, "2026-11-01"), said(undated, "2026-11-05")), "later");
    assert.equal(read(said(hidden, "2026-11-01"), said(undated, "2026-11-05")), "earlier");
    await datedFact(w, undated, "2026-11-15", "issued");
    assert.equal(order()(said(undated, "2026-11-05"), issued), "later");
  },

  // canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a document's own day is the one day that all its dates of its making name, and none where the call may not see it":
    async (s) => {
      const w = await world(s);
      const edtf = (value: string) => ({ value, precision: "edtf", zone: "America/Los_Angeles" });
      const evening = { value: "2026-11-04T19:30", precision: "minute", zone: "America/Los_Angeles" };
      const rows: [readonly (readonly [unknown, string])[], string | null][] = [
        [[], null],
        [[["2026-11-04", "issued"]], "2026-11-04"],
        [
          [
            ["2026-11-04", "adopted"],
            [evening, "issued"],
            ["2026-07-01", "effective"],
          ],
          "2026-11-04",
        ],
        [
          [
            ["2026-11-04", "adopted"],
            ["2026-11-05", "published"],
          ],
          null,
        ],
        [[[edtf("2026-11"), "issued"]], null],
        [[[edtf("2026-11-04~"), "issued"]], null],
        [[["2026-07-01", "effective"]], null],
      ];
      const documents: DocumentDated["document"][] = [];
      for (const [dates] of rows) {
        const doc = document(w);
        for (const [date, kind] of dates) await datedFact(w, doc, date, kind);
        documents.push(doc as DocumentDated["document"]);
      }
      const expected = rows.map(([, day]) => day);
      assert.deepEqual(ownDaysOf(w.time, w.ctx.bo, documents), expected);
      const [reread, hidden] = [document(w), document(w, true)] as DocumentDated["document"][];
      assert.ok(reread !== undefined && hidden !== undefined);
      const { id } = await datedFact(w, reread, "2026-11-04", "issued");
      await wrote(w, markDatedFactsStale, { document: reread, facts: [id] });
      await datedFact(w, hidden, "2026-11-20", "issued");
      assert.deepEqual(ownDaysOf(w.time, w.ctx.bo, [reread, hidden]), [null, null]);
      assert.deepEqual(ownDaysOf(w.time, w.ctx.ann, [hidden]), ["2026-11-20"]);
    },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a date drawn for a finding a member may not see is read, searched and cited by whoever sees its document, and tells them nothing of the finding":
    async (s) => {
      const w = await world(s);
      const doc = document(w);
      const drawn = (kind: string) => ({
        passage: onPage(doc, 1),
        kind,
        value: "2026-11-04",
        method: "read",
        grade: "A",
      });
      const secret = finding(w, [doc], true);
      const [adopted, signed] = await wrote(w, recordDatedFacts, {
        document: doc,
        requestedBy: secret,
        facts: [drawn("adopted"), drawn("signed")],
      });
      assert.ok(adopted !== undefined && signed !== undefined);
      const read = async (ctx = w.ctx.bo) =>
        value(await act(w, datedFactsFor, { document: doc }, ctx)).map((fact) => [fact.kind, fact.drawnFor]);
      const ask = { types: null, terms: null, entities: null, documents: [doc] as never, fields: [], on: null };
      const found = (ctx = w.ctx.bo) => {
        const { n, undetermined } = value(countIn(w.reader, ctx, TIME_PACKAGE.name, ask));
        const extents = [onPage(doc, 1).extent] as never;
        const at = recordedAtIn(w.reader, ctx, TIME_PACKAGE.name, { document: doc as never, extents, limit: 10 });
        return [n + undetermined, value(at).items.length];
      };
      // Who drew each, and when, as a search tells it, as it counts what Ann drew, and as "find in this" tells it.
      const drawnBy = (ctx = w.ctx.bo) => {
        const drawnOnly = { ...ask, types: ["dated_fact"] as never, order: null, after: null, limit: 10 };
        const page = value(findIn(w.reader, ctx, TIME_PACKAGE.name, drawnOnly));
        const parts = page.items.map(({ shown }) =>
          ["kind", "by", "recorded"].map((name) => shown.find((one) => one.part === name)?.value),
        );
        const by = { ...ask, fields: [{ field: "by", is: "=", value: "ann" }] as never };
        const { n, undetermined } = value(countIn(w.reader, ctx, TIME_PACKAGE.name, by));
        const extents = [onPage(doc, 1).extent] as never;
        const at = recordedAtIn(w.reader, ctx, TIME_PACKAGE.name, { document: doc as never, extents, limit: 10 });
        return [
          parts.sort(),
          [n, undetermined],
          value(at)
            .items.map((one) => one.recordedBy)
            .sort(),
        ];
      };
      const drawnAt = "2026-12-21T17:30:00.250Z";
      assert.deepEqual(await read(w.ctx.ann), [
        ["adopted", [{ asked: secret }]],
        ["signed", [{ asked: secret }]],
      ]);
      assert.deepEqual(await read(), [
        ["adopted", []],
        ["signed", []],
      ]);
      assert.deepEqual(
        [found(w.ctx.ann), found()],
        [
          [2, 2],
          [2, 2],
        ],
      );
      assert.deepEqual(drawnBy(w.ctx.ann), [
        [
          ["adopted", "ann", drawnAt],
          ["signed", "ann", drawnAt],
        ],
        [2, 0],
        ["ann", "ann"],
      ]);
      assert.deepEqual(
        drawnBy(),
        [
          [
            ["adopted", null, null],
            ["signed", null, null],
          ],
          [0, 2],
          [null, null],
        ],
        "that somebody was looking, and when, is not told",
      );
      const holding = (fact: string) => ({
        kind: "adoption",
        status: "scheduled",
        attestation: { datedFact: fact, passage: null },
        where: null,
        concerns: [],
        within: null,
      });
      const held = value(await act(w, holdEvent, holding(adopted.id), w.ctx.bo)).written;
      assert.equal(held.when?.value, "2026-11-04");
      refusedWith(await act(w, holdEvent, holding("no-such-fact"), w.ctx.bo), "part_unknown");
      // Bo's own request, a row the record holds and no bundle, draws one of them again: it is held once, for both, and
      // what is answered to him names his own alone.
      const row = await event(w);
      w.clock.advance(60_000);
      const again = { document: doc, requestedBy: row.id, facts: [drawn("signed")] };
      const answered = value(await act(w, recordDatedFacts, again, w.ctx.bo)).written;
      assert.deepEqual(answered, [{ ...signed, drawnFor: [{ asked: row.id }] }]);
      assert.deepEqual((await read())[1], ["signed", [{ asked: row.id }]]);
      assert.deepEqual((await read(w.ctx.ann))[1], ["signed", [{ asked: secret }, { asked: row.id }]]);
      assert.deepEqual(
        drawnBy()[0],
        [
          ["adopted", null, null],
          ["signed", "bo", "2026-12-21T17:31:00.250Z"],
        ],
        "he is told of his own drawing, not of the first",
      );
      const mark = { document: doc, facts: [adopted.id] };
      assert.equal(value(await act(w, markDatedFactsStale, mark, w.ctx.bo)).written.marked, 1);
    },

  // canon:f49wsh — A dated fact is drawn out only for a capture a member cites or requests
  // canon:9prx0w — A day-precision fact is never an exact midnight, and a civil date is never a bare instant or accepted on its shape alone
  "drawing refuses an unseen document, an unrequested one, a date not real, and a fact not of its shape": async (s) => {
    const w = await world(s);
    const doc = document(w);
    const hidden = document(w, true);
    const request = finding(w, [doc]);
    const fact = (value: unknown, extra: Record<string, unknown> = {}) => ({
      passage: onPage(doc, 1),
      kind: "signed",
      value,
      method: "read",
      ...extra,
    });
    refusedWith(await act(w, recordDatedFacts, { document: doc, requestedBy: request }), "arguments_malformed");
    refusedWith(
      await act(w, recordDatedFacts, { document: hidden, requestedBy: request, facts: [] }, w.ctx.bo),
      "passage_unknown",
    );
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: doc, facts: [] }),
      "document_not_requested",
    );
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: "DOC-2026-9999", facts: [] }),
      "document_not_requested",
    );
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: document(w), facts: [] }),
      "document_not_requested",
      "a bundle that neither cites nor requests the document is not its request",
    );
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: finding(w, [hidden]), facts: [] }),
      "document_not_requested",
      "a finding citing another document is not this one's request",
    );
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: request, facts: [fact("2026-02-31")] }),
      "date_malformed",
    );
    refusedWith(
      await act(w, recordDatedFacts, { document: doc, requestedBy: request, facts: [fact("2026-02-01T25:00")] }),
      "date_malformed",
    );
    refusedWith(
      await act(w, recordDatedFacts, {
        document: doc,
        requestedBy: request,
        facts: [fact("2026-02-01", { kind: "birthday" })],
      }),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, recordDatedFacts, {
        document: doc,
        requestedBy: request,
        facts: [fact("2026-02-01", { grade: "D" })],
      }),
      "arguments_malformed",
    );
    refusedWith(
      await act(
        w,
        recordDatedFacts,
        { document: doc, requestedBy: request, facts: [fact("2026-02-01", { passage: onPage(hidden, 1) })] },
        w.ctx.bo,
      ),
      "passage_unknown",
    );
    refusedWith(await act(w, datedFactsFor, { document: hidden }, w.ctx.bo), "passage_unknown");
    refusedWith(await act(w, datedFactsFor, { document: "DOC 1" }), "arguments_malformed");
  },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "an event is read only through attestations the call may see; one it may see none of is unknown to it": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const fact = await datedFact(w, hidden, "2026-12-01");
    const held = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    assert.equal(value(await act(w, readEvent, { event: held.id })).id, held.id);
    refusedWith(await act(w, readEvent, { event: held.id }, w.ctx.bo), "event_unknown");
    refusedWith(eventOf(w.time, w.ctx.bo, held.id), "event_unknown");
    assert.equal(value(eventOf(w.time, w.ctx.ann, held.id)).id, held.id);
    refusedWith(eventOf(w.time, w.ctx.ann, 4), "arguments_malformed");
    refusedWith(await act(w, readEvent, { event: "EVT-2026-zzzzzzzzzzzzzzzz" }), "event_unknown");
    const shared = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: testimony("I was there.", "2026-12-02"),
      where: null,
      concerns: [],
      within: null,
    });
    const both = await wrote(w, relateEvents, {
      from: shared.id,
      to: held.id,
      kind: "answers",
      attestation: testimony("x"),
    });
    assert.equal(both.kind, "answers");
    const seen = value(await act(w, readEvent, { event: shared.id }, w.ctx.bo));
    assert.equal(seen.attestations.length, 1);
  },

  // canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
  "an event's documents are those its attestations cite that the call may see, each once; testimony cites none": async (
    s,
  ) => {
    const w = await world(s);
    const open = document(w);
    const stating = document(w);
    const hidden = document(w, true);
    const fact = await datedFact(w, open, "2026-12-01");
    const held = await wrote(w, holdEvent, {
      kind: "adoption",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: onPage(stating, 2) },
      where: null,
      concerns: [],
      within: null,
    });
    assert.deepEqual(value(eventDocuments(w.time, w.ctx.ann, held.id)), [open, stating].sort());
    const again = await datedFact(w, open, "2026-12-01", "meeting", "B", 3);
    await wrote(w, attest, { event: held.id, attestation: { datedFact: again.id, passage: null } });
    const secret = await datedFact(w, hidden, "2026-12-01");
    await wrote(w, attest, { event: held.id, attestation: { datedFact: secret.id, passage: null } });
    await wrote(w, attest, { event: held.id, attestation: testimony("I was there.", "2026-12-01") });
    assert.deepEqual(value(eventDocuments(w.time, w.ctx.ann, held.id)), [open, stating, hidden].sort());
    assert.deepEqual(value(eventDocuments(w.time, w.ctx.bo, held.id)), [open, stating].sort());
    const told = await event(w);
    assert.deepEqual(value(eventDocuments(w.time, w.ctx.ann, told.id)), []);
    refusedWith(eventDocuments(w.time, w.ctx.ann, "EVT-2026-zzzzzzzzzzzzzzzz"), "event_unknown");
    refusedWith(eventDocuments(w.time, w.ctx.ann, 4), "arguments_malformed");
    const unseen = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: secret.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    refusedWith(eventDocuments(w.time, w.ctx.bo, unseen.id), "event_unknown");
  },

  // canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
  "an entity's events, of the kinds and days asked, come in the order of their whens, a page at a time": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const later = await event(w, "meeting", "2026-12-08", [council]);
    const earlier = await event(w, "vote", "2026-12-01", [council]);
    const undated = await event(w, "statement", null, [council]);
    await event(w, "meeting", "2026-12-03");
    const all = value(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 2 }),
    );
    assert.deepEqual(
      all.items.map((e) => e.id),
      [earlier.id, later.id],
    );
    assert.equal(all.asOf, "2026-12-21T17:30:00.250Z" as Instant);
    const rest = value(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: all.next, limit: 2 }),
    );
    assert.deepEqual(
      rest.items.map((e) => e.id),
      [undated.id],
      "an undated event comes last",
    );
    assert.equal(rest.next, null);
    const meetings = value(
      await act(w, eventsFor, {
        entity: council,
        kinds: ["meeting"],
        from: "2026-12-02",
        to: "2026-12-31",
        after: null,
        limit: 10,
      }),
    );
    assert.deepEqual(
      meetings.items.map((e) => e.id),
      [later.id],
    );
    assert.deepEqual([meetings.from, meetings.to], ["2026-12-02", "2026-12-31"]);
    refusedWith(
      await act(w, eventsFor, { entity: council, kinds: ["party"], from: null, to: null, after: null, limit: 10 }),
      "vocabulary_unknown",
    );
    refusedWith(
      await act(w, eventsFor, {
        entity: council,
        kinds: null,
        from: "2026-12-31",
        to: "2026-12-01",
        after: null,
        limit: 10,
      }),
      "date_malformed",
    );
    refusedWith(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: "page two", limit: 10 }),
      "position_malformed",
    );
    refusedWith(
      await act(w, eventsFor, { entity: "ENT-2026-9999", kinds: null, from: null, to: null, after: null, limit: 10 }),
      "entity_unknown",
    );
    refusedWith(
      await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after: null, limit: 501 }),
      "arguments_malformed",
    );
  },

  // canon:84kats — An imprecise date is held as a band, graded, and never guessed
  "events before the year 0 and after 9999 come in the order of their whens, and a page that ends on one is taken up from its next":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const dates = ["../1985", "-0050", "-0044-03-15", "-0044-04-01", "0044", "2026", "Y17000", "Y100000", null];
      const held = new Map<string, string | null>();
      for (const written of [...dates].reverse()) {
        const date = written === null ? null : { value: written, precision: "edtf", zone: "UTC" };
        held.set((await event(w, "meeting", date, [council])).id, written);
      }
      const read: (string | null | undefined)[] = [];
      let after: string | null = null;
      do {
        const page: { readonly items: readonly { readonly id: string }[]; readonly next: string | null } = value(
          await act(w, eventsFor, { entity: council, kinds: null, from: null, to: null, after, limit: 1 }),
        );
        read.push(...page.items.map((one) => held.get(one.id)));
        after = page.next;
      } while (after !== null && read.length <= dates.length);
      assert.deepEqual(read, dates);
    },

  // canon:2jtrhx — Who was sent or shown something is stated as "sent to", "copied" or "present", never "knew"
  // canon:aat24v — How far events reach: six rungs
  "who was sent, copied or present, and an entity's statements in order": async (s) => {
    const w = await world(s);
    const clerk = await entity(w, "person", "Robin Clerk");
    const mayor = await entity(w, "person", "Alex Mayor");
    const letter = await event(w, "communication", "2026-12-02");
    const att = letter.attestations[0]?.id;
    for (const [who, role] of [
      [clerk, "sender"],
      [mayor, "recipient"],
      [clerk, "copied"],
    ] as const)
      await wrote(w, addParticipant, { event: letter.id, entity: who, role, attestation: att, vote: null });
    const sent = value(await act(w, whoWasSent, { event: letter.id }));
    assert.deepEqual(
      sent.sentTo.map((p) => p.entity),
      [mayor],
    );
    assert.deepEqual(
      sent.copied.map((p) => p.entity),
      [clerk],
    );
    assert.deepEqual(sent.present, []);
    refusedWith(await act(w, whoWasSent, { event: "EVT-2026-zzzzzzzzzzzzzzzz" }), "event_unknown");
    const speech = await event(w, "statement", "2026-11-20");
    await wrote(w, addParticipant, {
      event: speech.id,
      entity: clerk,
      role: "speaker",
      attestation: speech.attestations[0]?.id,
      vote: null,
    });
    const said = value(await act(w, statementsOf, { entity: clerk, from: null, to: null, limit: 10 }));
    assert.deepEqual(
      said.items.map((e) => e.id),
      [speech.id, letter.id],
    );
    refusedWith(
      await act(w, statementsOf, { entity: clerk, from: "2026-02-30", to: null, limit: 10 }),
      "date_malformed",
    );
    refusedWith(
      await act(w, statementsOf, { entity: "ENT-2026-9999", from: null, to: null, limit: 10 }),
      "entity_unknown",
    );
  },

  // canon:89d5wc — Sequence is never stored; it is computed from the events' dates each time
  // canon:25jh66 — Comparison is three-valued: before, after or undetermined
  // canon:tfvt4k — Where dates leave a pair undetermined, a standing "precedes" joining the two directly answers the order as cited
  "sequence is computed from dates each time; a direct precedes answers only where the dates do not, two that disagree answering undetermined":
    async (s) => {
      const w = await world(s);
      const a = await event(w, "meeting", "2026-12-01");
      const b = await event(w, "meeting", "2026-12-03");
      assert.deepEqual(value(await act(w, sequence, { a: a.id, b: b.id })), {
        order: "before",
        by: "dates",
        precedes: null,
      });
      assert.deepEqual(value(await act(w, sequence, { a: b.id, b: a.id })), {
        order: "after",
        by: "dates",
        precedes: null,
      });
      const band = await event(w, "statement", "2026-12-01T10:00");
      assert.deepEqual(
        value(await act(w, sequence, { a: a.id, b: band.id })),
        { order: "undetermined", by: null, precedes: null },
        "a day against a minute in it",
      );
      const p = await wrote(w, relateEvents, {
        from: band.id,
        to: a.id,
        kind: "precedes",
        attestation: testimony("The statement opened the meeting."),
      });
      assert.deepEqual(value(await act(w, sequence, { a: a.id, b: band.id })), {
        order: "after",
        by: "precedes",
        precedes: { relation: p.id, agrees: null },
      });
      const q = await wrote(w, relateEvents, {
        from: a.id,
        to: band.id,
        kind: "precedes",
        attestation: testimony("No, the other way."),
      });
      assert.deepEqual(value(await act(w, sequence, { a: a.id, b: band.id })), {
        order: "undetermined",
        by: null,
        precedes: { relation: p.id, agrees: null },
      });
      assert.ok(q.id !== p.id);
      refusedWith(await act(w, sequence, { a: a.id, b: "EVT-2026-zzzzzzzzzzzzzzzz" }), "event_unknown");
    },

  // canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
  // canon:v6yft8 — The two lanes are never interleaved as one
  // canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
  "a timeline reads its set's events and every source's items in their two lanes, undated items last, refusing sources named":
    async (s) => {
      let asked: unknown = null;
      const w = await world(s, {
        before: (time) => {
          value(
            registerTimelineSource(time, "team_acts", (_ctx, ask) => {
              asked = ask;
              return {
                ok: true,
                value: [
                  {
                    id: "NOTE-2026-0001" as Id<string>,
                    lane: "what_we_did",
                    kind: "note",
                    when: { value: "2026-12-02", precision: "day", zone: "UTC" },
                    cites: [],
                    concerns: [],
                    source: "team_acts",
                  },
                  {
                    id: "FACT-2026-0001" as Id<string>,
                    lane: "what_they_did",
                    kind: "payment",
                    when: null,
                    cites: [],
                    concerns: [],
                    source: "team_acts",
                  },
                ],
              };
            }),
          );
          value(registerTimelineSource(time, "broken", () => ({ ok: false, code: "money_closed" as never })));
        },
      });
      const council = await entity(w, "body", "Harbor Council");
      const meeting = await event(w, "meeting", "2026-12-08", [council]);
      const vote = await event(w, "vote", "2026-12-01");
      await wrote(w, relateEvents, {
        from: vote.id,
        to: meeting.id,
        kind: "within",
        attestation: testimony("Item 3."),
      });
      const undated = await event(w, "statement", null, [council]);
      const read = value(await act(w, timeline, { over: [council], from: null, to: null, limit: 10 }));
      assert.equal(read.whatTheyDid[0]?.id, meeting.id);
      assert.deepEqual(new Set(read.whatTheyDid.slice(1).map((i) => i.id)), new Set(["FACT-2026-0001", undated.id]));
      assert.deepEqual(
        read.whatWeDid.map((i) => i.id),
        ["NOTE-2026-0001"],
      );
      assert.deepEqual(read.refused, [{ source: "broken", code: "money_closed" }]);
      assert.deepEqual(asked, { over: [council], from: null, to: null });
      assert.equal(read.whatTheyDid[0]?.source, "time");
      assert.equal(read.whatTheyDid[0]?.lane, "what_they_did");
      const around = value(
        await act(w, timeline, { over: [meeting.id], from: "2026-11-01", to: "2026-11-30", limit: 10 }),
      );
      assert.deepEqual(
        around.whatTheyDid.map((i) => i.id),
        ["FACT-2026-0001"],
        "the days bound the placed items only",
      );
      const within = value(await act(w, timeline, { over: [meeting.id], from: null, to: null, limit: 1 }));
      assert.deepEqual(
        within.whatTheyDid.map((i) => i.id),
        [vote.id],
        "the limit is per lane, the earliest first",
      );
      refusedWith(await act(w, timeline, { over: [council], from: "2026-1-1", to: null, limit: 10 }), "date_malformed");
      refusedWith(await act(w, timeline, { over: ["a b"], from: null, to: null, limit: 10 }), "arguments_malformed");
    },

  // canon:rypd6q — Every relationship the record holds is presented in one shape, each owner registering its kinds
  "time's participations and concerns are walked by the one exploration, each hop graded on the connection scale":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const member = await entity(w, "person", "Sam Ortiz");
      const doc = document(w, true);
      const fact = await datedFact(w, doc, "2026-12-01");
      const held = await wrote(w, holdEvent, {
        kind: "vote",
        status: "scheduled",
        attestation: { datedFact: fact.id, passage: null },
        where: null,
        concerns: [council],
        within: null,
      });
      await wrote(w, addParticipant, {
        event: held.id,
        entity: member,
        role: "voted",
        attestation: held.attestations[0]?.id,
        vote: "aye",
      });
      const kinds = eventKinds(w.time);
      const walked = value(
        walk(w.traverse, w.ctx.ann, {
          from: member as Id<string>,
          to: council as Id<string>,
          kinds: [kinds.roles.voted, kinds.concerns],
          at: "2026-12-21T00:00:00Z" as Instant,
          depth: 3,
        }),
      );
      assert.equal(walked.reached, true);
      const [path] = walked.paths;
      assert.deepEqual(
        path?.hops.map((hop) => [hop.kind, hop.leaves, hop.reaches, hop.cites, hop.presented]),
        [
          [
            kinds.roles.voted,
            member,
            held.id,
            [doc],
            { presented: "graded", grade: { scale: "connection", letter: "B" }, ends: null },
          ],
          [
            kinds.concerns,
            held.id,
            council,
            [],
            { presented: "graded", grade: { scale: "connection", letter: "B" }, ends: null },
          ],
        ],
      );
      const hidden = value(
        walk(w.traverse, w.ctx.bo, {
          from: member as Id<string>,
          to: null,
          kinds: [kinds.roles.voted],
          at: "2026-12-21T00:00:00Z" as Instant,
          depth: 1,
        }),
      );
      assert.deepEqual(hidden.paths, [], "a hop resting on a document the call may not see is withheld");
    },

  // canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
  "whether an attestation rests on a dated fact is looked up, never sought through every attestation": async (s) => {
    await world(s);
    const plan = s.storage.sql.exec(
      "EXPLAIN QUERY PLAN SELECT form, passage FROM meaning__substrate_time__attestation WHERE dated_fact = 'x'",
    );
    const steps = [...plan].map((step) => String(step.detail));
    assert.ok(steps.length > 0 && steps.every((step) => step.startsWith("SEARCH ")), steps.join("; "));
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
