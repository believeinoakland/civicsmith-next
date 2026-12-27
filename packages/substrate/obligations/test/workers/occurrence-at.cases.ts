// One occurrence read by its key, as the package that keeps questions reads it for a leg resting on one: the same
// occurrence a window's read gives, with what its trigger's date and its obligation's source rest on.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import { holdEvent, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  matchOccurrence,
  type OccurrenceRead,
  type Occurrences,
  occurrenceAt,
  occurrencesFor,
  occurrencesOf,
  reviseObligation,
  startedBy,
  transitionsFor,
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
  event,
  fields,
  fireOnce,
  hiddenFact,
  looked,
  norm,
  page,
  periodIn,
  portion,
  refusedWith,
  staleWhen,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const AS_OF = "2026-03-09T16:00:00Z";

const listed = (w: World, obligation: string, over: object = {}): Promise<Occurrences> =>
  looked(w, occurrencesOf, { obligation, asOf: AS_OF, from: "2026-01-01", to: "2026-03-31", ...over });

const read = (w: World, obligation: string, occurrence: string, ctx: CallContext = w.ctx.ann, asOf = AS_OF) =>
  occurrenceAt(w.obligations, ctx, { obligation, occurrence, asOf });

/** The one occurrence a window's read gives of the obligation, read by its key. */
async function only(w: World, obligation: string): Promise<OccurrenceRead> {
  const [one, ...more] = (await listed(w, obligation)).occurrences;
  assert.ok(one !== undefined && more.length === 0);
  const found = value(await read(w, obligation, one.key));
  assert.deepEqual(found.occurrence, one);
  return found;
}

/** An event attested by a dated fact of a document's first page, graded B. */
async function stated(w: World, kind: string, date: string, concerns: readonly string[], doc: string) {
  const asking = { document: doc, requestedBy: captured(w, false, [doc]) };
  const one = { passage: page(doc), kind: "meeting", value: date, method: "a member's reading", grade: "B" };
  const [fact] = await wrote(w, recordDatedFacts, { ...asking, facts: [one] });
  const attestation = { datedFact: fact?.id, passage: null };
  return wrote(w, holdEvent, { kind, status: "scheduled", attestation, where: null, concerns, within: null });
}

const bare = ({ document, extent }: ReturnType<typeof page>) => ({ document, extent });

export const Cases = casesObject({
  // canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
  // canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
  "an occurrence read by its key is the one a window gives, with its day's grade and passage and its source's text":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const doc = captured(w);
      const letter = await stated(w, "communication", "2026-02-02", [clerk], doc);
      const told = await event(w, "communication", "2026-02-09", [clerk]);
      const trigger = { kind: "event", eventKind: "communication", entity: clerk };
      const id = await declared(w, fields(clerk, n, { trigger }));
      const reads = async () => {
        const { occurrences } = await listed(w, id);
        assert.equal(occurrences.length, 2);
        return Promise.all(
          occurrences.map(async (one) => {
            const found = value(await read(w, id, one.key));
            assert.deepEqual(found.occurrence, one);
            assert.deepEqual([found.obligation, found.version, found.asOf, found.unread], [id, 1, AS_OF, []]);
            assert.deepEqual(found.source, {
              grade: { scale: "capture", letter: null },
              passages: n.held.state === "text" ? n.held.text.map(bare) : [],
            });
            return [one.trigger.ref, found.trigger];
          }),
        );
      };
      const expected = [
        [letter.id, { grade: { scale: "capture", letter: "B" }, passages: [bare(page(doc))] }],
        [told.id, { grade: { scale: "testimony", letter: "D", author: "ann" }, passages: [] }],
      ];
      assert.deepEqual(await reads(), expected);
      at(w, AS_OF);
      await fireOnce(w);
      assert.deepEqual(await reads(), expected, "and once its changes of state are recorded");
      const [first] = (await listed(w, id)).occurrences;
      value(await read(w, id, first?.key ?? "", w.ctx.scheduler));
      // The window too is answered a call of any class, as the op answers a member.
      const ask = { obligation: id, asOf: AS_OF, from: "2026-01-01", to: "2026-03-31" };
      assert.deepEqual(value(await occurrencesFor(w.obligations, w.ctx.scheduler, ask)), await listed(w, id));
      const other = { kind: "event", eventKind: "vote", entity: clerk };
      await wrote(w, reviseObligation, { obligation: id, changes: { trigger: other }, reason: "It runs from a vote." });
      refusedWith(await read(w, id, first?.key ?? ""), "occurrence_unknown");
      // What was recorded of it stays, and is answered a call of any class, as the op answers a member.
      const kept = { obligation: id, occurrence: first?.key ?? "", knownOn: null, after: null, limit: 10 };
      const recorded = await looked(w, transitionsOf, kept);
      assert.notEqual(recorded.items.length, 0);
      assert.deepEqual(value(await transitionsFor(w.obligations, w.ctx.scheduler, kept)), recorded);
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "an occurrence whose trigger the call may not see is unknown to it, though its changes are recorded": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const id = await declared(
      w,
      fields(clerk, await norm(w), { trigger: { kind: "event", eventKind: "communication", entity: clerk } }),
    );
    const attestation = { datedFact: await hiddenFact(w, "2026-02-02"), passage: null };
    const secret = { kind: "communication", status: "scheduled", attestation, where: null, within: null };
    await wrote(w, holdEvent, { ...secret, concerns: [clerk] });
    at(w, AS_OF);
    await fireOnce(w);
    const { key } = (await only(w, id)).occurrence;
    refusedWith(await read(w, id, key, w.ctx.bo), "occurrence_unknown");
    const report = { kind: "recommendation", cites: page(captured(w, true)), by: null };
    const hidden = await declared(w, fields(clerk, await norm(w), { source: report }));
    const own = (await only(w, hidden)).occurrence.key;
    refusedWith(await read(w, hidden, own, w.ctx.bo), "obligation_unknown");
    refusedWith(await read(w, id, own), "occurrence_unknown");
    refusedWith(await read(w, id, "OCC-1"), "occurrence_unknown");
    refusedWith(await read(w, id, key, w.ctx.ann, "2026-03-09"), "date_malformed");
  },

  // canon:cenxbq — An obligation's source is a held norm, a court's or agency's order, a recommendation, measured practice, a dependency or a contract's clause
  "each kind of source says what states it: a portion, a clause, a report, practice's passages, or a member's word":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      await portion(w, n, "1");
      const [report, notes] = [page(captured(w), 2), page(captured(w), 4)];
      const { contract, clause } = await contractClause(w);
      const ground = async (source: object) => {
        const over = { source, due: { basis: "window", date: null } };
        const found = await only(w, await declared(w, fields(clerk, n, over)));
        assert.equal(found.trigger, null, "a date the obligation states rests on its source alone");
        return [found.source.grade.letter, found.source.passages.map((one) => (one.extent as { page?: number }).page)];
      };
      assert.deepEqual(await ground({ kind: "norm", norm: n.id, path: "1" }), [null, [0]]);
      assert.deepEqual(await ground({ kind: "clause", clause, contract }), ["C", [3]]);
      assert.deepEqual(await ground({ kind: "recommendation", cites: report, by: null }), [null, [2]]);
      const practice = { kind: "practice", statement: "it replies in a week", cites: [report, notes] };
      assert.deepEqual(await ground(practice), [null, [2, 4]]);
      assert.deepEqual(await ground({ kind: "dependency", why: "it comes first" }), ["D", []]);
      const cited = { held: { state: "cited", citedBy: page(captured(w)) } };
      const unheld = await declared(w, fields(clerk, await norm(w, cited)));
      assert.deepEqual((await only(w, unheld)).source, { grade: { scale: "capture", letter: null }, passages: [] });
    },

  "a recurrence's occurrence is found from its start on, however long ago, and one after the withdrawal is unknown":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const trigger = { kind: "recurrence", rrule: "FREQ=YEARLY", start: day("2010-02-01"), zone: "America/Halifax" };
      const n = await norm(w, { period: periodIn(captured(w), "2010-01-01", "2035-12-31") });
      const given = fields(clerk, n, { trigger, due: { basis: "window", date: null } });
      const id = await declared(w, given);
      const keyIn = async (year: string) => {
        const [one] = (await listed(w, id, { from: `${year}-01-01`, to: `${year}-12-31` })).occurrences;
        assert.ok(one !== undefined);
        return one.key;
      };
      const [old, next, far] = [await keyIn("2011"), await keyIn("2027"), await keyIn("2031")];
      assert.equal(value(await read(w, id, old)).occurrence.trigger.ref, "2011-02-01");
      assert.equal(value(await read(w, id, next)).occurrence.state, "pending");
      refusedWith(await read(w, id, far), "occurrence_unknown");
      value(await read(w, id, far, w.ctx.ann, "2030-01-01T00:00:00Z"));
      await wrote(w, withdrawObligation, { obligation: id, reason: "It was repealed." });
      refusedWith(await read(w, id, next), "occurrence_unknown");
      value(await read(w, id, old));
    },

  // canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
  "what fell due while its obligation stood is still derived after the withdrawal, though its vote was still to come":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Selectboard");
      const trigger = { kind: "event", eventKind: "vote", entity: council };
      const due = { basis: "dependency", lead: 3, why: "posted three days before the vote" };
      const id = await declared(w, fields(council, await norm(w), { trigger, due }));
      for (const vote of ["2026-03-22", "2026-04-22"]) await event(w, "vote", vote, [council]);
      at(w, "2026-03-20T16:00:00Z");
      const ask = { obligation: id, asOf: "2026-03-20T16:00:00Z", from: null, to: "2026-04-30" };
      const [missed, next] = (await looked(w, occurrencesOf, ask)).occurrences.map((one) => one.key);
      await wrote(w, withdrawObligation, { obligation: id, reason: "It was repealed." });
      assert.deepEqual(
        (await looked(w, occurrencesOf, ask)).occurrences.map((one) => [one.key, one.state]),
        [[missed, "overdue"]],
      );
      value(await read(w, id, missed ?? ""));
      refusedWith(await read(w, id, next ?? ""), "occurrence_unknown");
    },

  // canon:m9j4zm — An occurrence is matched to the events that discharge or miss it
  "a member matches this month's occurrence of a recurrence, whose expansion stops at 24 months": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const trigger = { kind: "recurrence", rrule: "FREQ=MONTHLY", start: day("2010-01-15"), zone: "America/Halifax" };
    const given = fields(clerk, await norm(w), { trigger, due: { basis: "window", date: null } });
    const id = await declared(w, given);
    at(w, AS_OF);
    const { occurrences } = await listed(w, id);
    const one = occurrences.find(({ trigger: { ref } }) => ref === "2026-02-15");
    const filed = await event(w, "communication", "2026-02-10", [clerk]);
    const match = { obligation: id, occurrence: one?.key, exception: null, payment: null, reason: "They filed it." };
    await wrote(w, matchOccurrence, { ...match, event: filed.id });
    assert.equal(value(await read(w, id, one?.key ?? "")).occurrence.state, "met");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a source's item says how its date was established where the source does, and one unread is never said to be none":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const id = await declared(w, fields(clerk, await norm(w), { trigger: { kind: "source", source: "requests" } }));
      const item = { ref: "ASK-1" as never, when: day("2026-02-02") as never, label: "The first request" };
      w.fakes.requests = [item];
      const plain = await only(w, id);
      assert.deepEqual(plain.trigger, { grade: { scale: "capture", letter: null }, passages: [] });
      w.fakes.requests = [{ ...item, grade: { scale: "capture", letter: "A" } }];
      assert.deepEqual((await only(w, id)).trigger, { grade: { scale: "capture", letter: "A" }, passages: [] });
      const { key } = plain.occurrence;
      at(w, AS_OF);
      await fireOnce(w);
      w.fakes.requests = [{ ...item, when: day("2020-02-02") as never }];
      assert.equal(
        value(await read(w, id, key)).occurrence.trigger.when?.value,
        "2020-02-02",
        "found by its reference",
      );
      w.fakes.requests = "requests_closed";
      const unread = await read(w, id, key);
      refusedWith(unread, "occurrence_unread");
      assert.deepEqual(unread.ok === false && unread.unread, [
        { source: "requests", why: "refused", code: "requests_closed" },
      ]);
      w.fakes.requests = [];
      refusedWith(await read(w, id, key), "occurrence_unknown");
    },

  // canon:4ahvgz — Every read of occurrences names the date it is read as of
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "an item of a source leads to the occurrences it started, as their keys read them, and one unread is never none":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const trigger = { kind: "source", source: "requests" };
      const started = async (ctx: CallContext = w.ctx.ann, item = "ASK-1", source = "requests") => {
        const read = value(await startedBy(w.obligations, ctx, source, item as never, AS_OF));
        return { of: read.started.map((one) => one.obligation).sort(), unread: read.unread, read };
      };
      const refused = [{ source: "requests", why: "refused", code: "requests_closed" }];
      const report = { kind: "recommendation", cites: page(captured(w, true)), by: null };
      const hidden = await declared(w, fields(clerk, n, { trigger, source: report }));
      w.fakes.requests = "requests_closed";
      assert.deepEqual((await started()).unread, refused);
      assert.deepEqual((await started(w.ctx.bo)).unread, [], "a refusal would tell Bo of a duty he may not see");

      const open = await declared(w, fields(clerk, n, { trigger }));
      const other = await declared(w, fields(clerk, n, { trigger }));
      await declared(w, fields(clerk, n));
      assert.deepEqual((await started(w.ctx.bo)).unread, refused);
      const item = { ref: "ASK-1" as never, when: day("2026-02-02") as never, label: "The first request" };
      w.fakes.requests = [item, { ...item, ref: "ASK-2" as never }];
      w.fakes.evidence = "evidence_closed";
      const all = await started();
      assert.deepEqual(all.of, [hidden, open, other].sort());
      assert.deepEqual(all.unread, [{ source: "analysis", why: "refused", code: "evidence_closed" }]);
      for (const { obligation, version, occurrence } of all.read.started) {
        const byKey = value(await read(w, obligation, occurrence.key));
        assert.deepEqual([byKey.version, byKey.occurrence], [version, occurrence]);
        assert.equal(occurrence.trigger.ref, "ASK-1");
      }
      assert.deepEqual((await started(w.ctx.bo)).of, [open, other].sort());
      assert.deepEqual([(await started(w.ctx.ann, "ASK-3")).of, (await started(w.ctx.ann, "ASK-3")).unread], [[], []]);
      assert.deepEqual((await started(w.ctx.ann, "ASK-1", "filings")).unread, [
        { source: "filings", why: "unregistered", code: null },
      ]);
      refusedWith(await startedBy(w.obligations, w.ctx.ann, "requests", item.ref, "2026-03-09"), "date_malformed");

      const later = { kind: "date", date: day("2026-02-02") };
      await wrote(w, reviseObligation, { obligation: other, changes: { trigger: later }, reason: "It has a date." });
      await wrote(w, withdrawObligation, { obligation: open, reason: "It was repealed." });
      assert.deepEqual((await started()).of, [hidden, open].sort(), "started before the withdrawal");
      w.fakes.requests = [{ ...item, when: day("2031-02-02") as never }];
      assert.deepEqual((await started()).of, [hidden], "and whatever its date is now");
    },

  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  "every occurrence a window lists is read and matched by its key, however many events one day holds": async (s) => {
    const w = await world(s);
    const clerk = await entity(w);
    const trigger = { kind: "event", eventKind: "communication", entity: clerk };
    const id = await declared(w, fields(clerk, await norm(w), { trigger }));
    for (let n = 0; n < 502; n++) await event(w, "communication", "2026-02-02", [clerk]);
    const undated = await event(w, "communication", null, [clerk]);
    const all = await listed(w, id);
    assert.equal(all.occurrences.length, 502);
    assert.equal(all.undated[0]?.trigger.ref, undated.id);
    // The read by days answers five hundred of them, in the order of their ids, so the last two were past it.
    const last = all.occurrences.toSorted((a, b) => (a.trigger.ref < b.trigger.ref ? -1 : 1)).slice(-2);
    for (const one of [...last, ...all.undated])
      for (const ctx of [w.ctx.ann, w.ctx.scheduler])
        assert.deepEqual(value(await read(w, id, one.key, ctx)).occurrence, one);
    const match = { obligation: id, event: undated.id, exception: null, payment: null, reason: "They answered." };
    for (const one of last) await wrote(w, matchOccurrence, { ...match, occurrence: one.key });
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a match is refused as the read by the key is: unread where what starts them was not read, unknown past a withdrawal":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w);
      const filed = await event(w, "communication", "2026-02-10", [clerk]);
      const matched = (obligation: string, occurrence: string) => {
        const by = { event: filed.id, exception: null, payment: null, reason: "They filed it." };
        return act(w, matchOccurrence, { obligation, occurrence, ...by });
      };
      const asked = await declared(w, fields(clerk, n, { trigger: { kind: "source", source: "requests" } }));
      w.fakes.requests = [{ ref: "ASK-1" as never, when: day("2026-02-02") as never, label: "The first request" }];
      const { key } = (await only(w, asked)).occurrence;
      w.fakes.requests = "requests_closed";
      refusedWith(await read(w, asked, key), "occurrence_unread");
      refusedWith(await matched(asked, key), "occurrence_unread");
      w.fakes.requests = [];
      refusedWith(await matched(asked, key), "occurrence_unknown");

      const trigger = { kind: "recurrence", rrule: "FREQ=YEARLY", start: day("2010-02-01"), zone: "America/Halifax" };
      const yearly = await declared(w, fields(clerk, n, { trigger, due: { basis: "window", date: null } }));
      const [next] = (await listed(w, yearly, { from: "2027-01-01", to: "2027-12-31" })).occurrences;
      const [past] = (await listed(w, yearly)).occurrences;
      await wrote(w, withdrawObligation, { obligation: yearly, reason: "It was repealed." });
      refusedWith(await read(w, yearly, next?.key ?? ""), "occurrence_unknown");
      refusedWith(await matched(yearly, next?.key ?? ""), "occurrence_unknown");
      value(await matched(yearly, past?.key ?? ""));
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "one of a recurrence past what is looked through is unread, and so is one of an event whose day is worked out again":
    async (s) => {
      const w = await world(s);
      const clerk = await entity(w);
      const n = await norm(w, { period: periodIn(captured(w), "1900-01-01", "2030-12-31") });
      const start = day("1900-02-01");
      const recurs = { kind: "recurrence", rrule: "FREQ=YEARLY", start, zone: "America/Halifax" };
      const yearly = await declared(w, fields(clerk, n, { trigger: recurs, due: { basis: "window", date: null } }));
      const [old] = (await listed(w, yearly, { from: "1901-01-01", to: "1901-12-31" })).occurrences;
      const unread = async (obligation: string, key = "") => {
        const refused = await read(w, obligation, key);
        refusedWith(refused, "occurrence_unread");
        return refused.ok === false && refused.unread;
      };
      assert.deepEqual(await unread(yearly, old?.key), [{ source: "recurrence", why: "truncated", code: null }]);

      const trigger = { kind: "event", eventKind: "communication", entity: clerk };
      const id = await declared(w, fields(clerk, n, { trigger }));
      const told = await event(w, "communication", "2026-02-02", [clerk]);
      const { key } = (await only(w, id)).occurrence;
      staleWhen(s, told.id);
      assert.deepEqual(await unread(id, key), [{ source: "events", why: "refused", code: "when_stale" }]);
    },
});
