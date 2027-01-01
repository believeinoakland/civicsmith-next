// Importing a followed body's own rows: the one way the machine writes events by itself, matched by the source's own
// identifier on a re-import, a moved date flagging each direct dependent.
import assert from "node:assert/strict";
import {
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  read,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attest,
  chooseGoverning,
  correctParticipant,
  importSourceRows,
  mergeEvents,
  readEvent,
  setStatus,
  setWhere,
  TIME_PACKAGE,
} from "../../contract.ts";
import { EVENT, PARTICIPANT } from "../../src/tables.ts";
import {
  act,
  actor,
  datedFact,
  document,
  entity,
  finding,
  flagged,
  HARBOR,
  jurisdiction,
  refusedWith,
  testClock,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** Imports one item of a council's meeting as the source states it, with whom it states of it. */
const reading = (w: World, body: string, key: string, participants: readonly object[]) =>
  wrote(w, importSourceRows, {
    body,
    from: "2026-12-01",
    to: "2026-12-31",
    rows: [row(key, null, { kind: "vote", participants })],
  });
const importing = (w: World, body: string, participants: readonly object[]) => reading(w, body, "I-7", participants);

/** Who takes part in an event, how, and how each voted. */
const taking = async (w: World, event: string) =>
  value(await act(w, readEvent, { event })).participants.map((one) => [one.entity, one.role, one.vote]);

const row = (key: string, date: unknown, extra: Record<string, unknown> = {}) => ({
  system: "legistar",
  key,
  kind: "meeting",
  date,
  ...extra,
});

export const Cases = casesObject({
  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "an imported row is never set within an event that lies within it": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const imported = value(
      await act(
        w,
        importSourceRows,
        {
          body: council,
          from: "2026-12-01",
          to: "2026-12-31",
          rows: [row("A", "2026-12-08", { within: "B" }), row("B", "2026-12-08", { within: "A" })],
        },
        w.ctx.scheduler,
      ),
    );
    const [a, b] = imported.written.written;
    const withins = await Promise.all([a, b].map(async (id) => value(await act(w, readEvent, { event: id })).within));
    assert.deepEqual(withins, [b, null], "A lies within B, so B is not set within A");
  },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "a followed body's rows become events attested by those rows, each concerning the body, items within their meeting":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const member = await entity(w, "person", "Sam Ortiz");
      w.follows.bodies.add(council);
      const imported = value(
        await act(
          w,
          importSourceRows,
          {
            body: council,
            from: "2026-12-01",
            to: "2026-12-31",
            rows: [
              row("E-100", "2026-12-08T18:00", { where: "Council Chamber" }),
              row("I-7", null, {
                kind: "vote",
                within: "E-100",
                participants: [{ entity: member, role: "voted", vote: "aye" }],
              }),
            ],
          },
          w.ctx.scheduler,
        ),
      );
      assert.equal(imported.by, "class:scheduler");
      const [meeting, item] = imported.written.written;
      assert.deepEqual(imported.written.moved, []);
      assert.deepEqual(imported.written.cascade, { flagged: [], named: [], unreached: [] });
      const read = value(await act(w, readEvent, { event: meeting }));
      assert.deepEqual(read.when, { value: "2026-12-08T18:00", precision: "minute", zone: "America/Los_Angeles" });
      assert.deepEqual(read.where, { stated: "Council Chamber" });
      assert.deepEqual(read.concerns, [council]);
      assert.deepEqual(read.attestations[0]?.by, { sourceRow: { system: "legistar", key: "E-100" } });
      const vote = value(await act(w, readEvent, { event: item }));
      assert.equal(vote.within, meeting);
      assert.deepEqual(
        vote.participants.map((p) => [p.entity, p.role, p.vote]),
        [[member, "voted", "aye"]],
      );
    },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "a re-import matches each row by its identifier, writes nothing twice, and flags what rests on a moved date": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const first = await wrote(w, importSourceRows, {
      body: council,
      from: "2026-12-01",
      to: "2026-12-31",
      rows: [row("E-1", "2026-12-08"), row("E-2", "2026-12-15")],
    });
    const [moving, staying] = first.written;
    const citer = finding(w, [moving ?? ""]);
    const second = await wrote(w, importSourceRows, {
      body: council,
      from: "2026-12-01",
      to: "2026-12-31",
      rows: [row("E-1", "2026-12-09"), row("E-2", "2026-12-15")],
    });
    assert.deepEqual(second.written, []);
    assert.deepEqual(second.moved, [moving]);
    assert.deepEqual(second.cascade, {
      flagged: [citer],
      named: [],
      unreached: [{ fact: moving, why: "other_scope" }],
    });
    assert.deepEqual(flagged(w), [citer]);
    assert.equal(value(await act(w, readEvent, { event: moving })).when?.value, "2026-12-09");
    assert.equal(value(await act(w, readEvent, { event: staying })).when?.value, "2026-12-15");
  },

  "rows given again under a mark are answered as the first time, and what another mark did between is told to it alone":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const member = await entity(w, "person", "Sam Ortiz");
      w.follows.bodies.add(council);
      const giving = (rows: readonly unknown[], mark?: string) => ({
        body: council,
        from: "2026-12-01",
        to: "2026-12-31",
        rows,
        ...(mark === undefined ? {} : { mark }),
      });
      const vote = (cast: string) =>
        row("I-7", null, { kind: "vote", participants: [{ entity: member, role: "voted", vote: cast }] });
      const before = await wrote(w, importSourceRows, giving([row("E-1", "2026-12-08"), vote("aye")]));
      const [meeting = "", item] = before.written;
      const one = giving([row("E-1", "2026-12-09"), vote("nay"), row("E-2", "2026-12-15")], "look 1");
      const other = giving([row("E-1", "2026-12-10"), row("E-3", "2026-12-16")], "look 2");
      const { cascade: _, ...first } = await wrote(w, importSourceRows, one);
      const [added = ""] = first.written;
      assert.deepEqual(first, { written: [added], moved: [meeting], corrected: [item] });
      const { cascade: __, ...between } = await wrote(w, importSourceRows, other);
      const [kept = ""] = between.written;
      assert.deepEqual(between, { written: [kept], moved: [meeting], corrected: [] });

      const cascade = { flagged: [], named: [], unreached: [] };
      assert.deepEqual(await wrote(w, importSourceRows, one), { ...first, cascade });
      assert.deepEqual(await wrote(w, importSourceRows, other), { ...between, cascade });
      const day = value(await act(w, readEvent, { event: meeting })).when?.value;
      assert.equal(day, "2026-12-10", "the day the other one brought stands");
      await wrote(w, mergeEvents, { keep: kept, absorb: added, reason: "They are one meeting." });
      assert.deepEqual((await wrote(w, importSourceRows, one)).written, [kept], "the mark goes along in a merge");
      refusedWith(await act(w, importSourceRows, { ...one, mark: "" }), "arguments_malformed");
    },

  "a row given again under a mark undoes nothing that another import brought since, whatever was done for it at first":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const [sam, jo] = [await entity(w, "person", "Sam Ortiz"), await entity(w, "person", "Jo Lee")];
      w.follows.bodies.add(council);
      const give = (rows: readonly unknown[], mark: string) =>
        wrote(w, importSourceRows, { body: council, from: "2026-12-01", to: "2026-12-31", rows, mark });
      const votes = (...cast: readonly (readonly [string, string])[]) =>
        row("I-7", null, {
          kind: "vote",
          participants: cast.map(([who, vote]) => ({ entity: who, role: "voted", vote })),
        });
      const meeting = (status: string, where: string) => row("E-1", "2026-12-08", { status, where });
      const day = (date: string) => row("E-2", date);
      const loop = [row("E-3", "2026-12-08", { within: "E-4" }), row("E-4", "2026-12-08", { within: "E-3" })];
      const { written } = await give([votes(), meeting("scheduled", "Hall 0"), day("2026-12-08")], "look 0");
      const one = [meeting("canceled", "Hall 1"), day("2026-12-08"), ...loop];
      const first = await give([votes([sam, "aye"], [jo, "aye"]), ...one], "look 1");
      assert.deepEqual([first.moved, first.corrected], [[], []], "a vote added, a status and a place are not told");
      await give([votes([sam, "nay"]), meeting("scheduled", "Hall 2"), day("2026-12-09")], "look 2");
      const held = async () => {
        const events = [];
        for (const event of written) events.push(value(await act(w, readEvent, { event })));
        const changes = `SELECT name FROM sqlite_master WHERE name LIKE '%event_change'`;
        const { name } = s.storage.sql.exec(changes).one();
        return { events, changes: s.storage.sql.exec(`SELECT * FROM "${name}"`).toArray() };
      };
      const before = await held();
      const again = await give([votes([jo, "aye"], [sam, "aye"]), ...one], "look 1");
      assert.deepEqual(again, { ...first, cascade: { flagged: [], named: [], unreached: [] } });
      assert.deepEqual(await held(), before, "nothing is brought in, and no change logged, a second time");
    },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a row's moved date flags what rests on the event, though a limited document governs it for whoever sees that":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      w.follows.bodies.add(council);
      const read = (date: string) =>
        wrote(w, importSourceRows, {
          body: council,
          from: "2026-12-01",
          to: "2026-12-31",
          rows: [row("E-1", date)],
        });
      const [id = ""] = (await read("2026-12-08")).written;
      const secret = await datedFact(w, document(w, true), "2026-12-01");
      const { attestations } = await wrote(w, attest, {
        event: id,
        attestation: { datedFact: secret.id, passage: null },
      });
      await wrote(w, chooseGoverning, { event: id, attestation: attestations.at(-1)?.id, reason: "It is signed." });
      const citer = finding(w, [id]);
      const { moved, cascade } = await read("2026-12-09");
      assert.deepEqual([moved, cascade.flagged], [[id], [citer]]);
      const day = async (ctx = w.ctx.ann) => value(await act(w, readEvent, { event: id }, ctx)).when?.value;
      assert.deepEqual([await day(), await day(w.ctx.bo)], ["2026-12-01", "2026-12-09"]);
    },

  "importing refuses an unknown body, a period not of days, malformed rows, and a body or period not followed": async (
    s,
  ) => {
    const w = await world(s, { followReader: false });
    const council = await entity(w, "body", "Harbor Council");
    const args = (rows: readonly unknown[], extra: Record<string, unknown> = {}) => ({
      body: council,
      from: "2026-12-01",
      to: "2026-12-31",
      rows,
      ...extra,
    });
    refusedWith(await act(w, importSourceRows, args([row("E-1", "2026-12-08")])), "follows_unreadable");
    refusedWith(await act(w, importSourceRows, args([]), w.ctx.assistant), "assistant_fenced");
    refusedWith(await act(w, importSourceRows, args([], { body: "ENT-2026-9999" })), "entity_unknown");
    refusedWith(await act(w, importSourceRows, args([], { to: "2026-11-01" })), "date_malformed");
    refusedWith(await act(w, importSourceRows, args([row("E 1", "2026-12-08")])), "arguments_malformed");
    refusedWith(
      await act(w, importSourceRows, args([row("E-1", "2026-12-08", { kind: "party" })])),
      "arguments_malformed",
    );
    refusedWith(
      await act(w, importSourceRows, args([row("E-1", "2026-12-08"), row("E-1", "2026-12-08")])),
      "arguments_malformed",
    );
    refusedWith(await act(w, importSourceRows, args([row("E-1", "2026-12-32")])), "date_malformed");
    refusedWith(
      await act(
        w,
        importSourceRows,
        args([row("E-1", null, { participants: [{ entity: "ENT-2026-9999", role: "present" }] })]),
      ),
      "entity_unknown",
    );
  },

  "a reader that refuses, a body not followed, and a row dated outside the period are refused": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    const args = (rows: readonly unknown[]) => ({ body: council, from: "2026-12-01", to: "2026-12-31", rows });
    refusedWith(await act(w, importSourceRows, args([row("E-1", "2026-12-08")])), "body_not_followed");
    w.follows.bodies.add(council);
    refusedWith(await act(w, importSourceRows, args([row("E-1", "2027-01-08")])), "body_not_followed");
    w.follows.refuses = true;
    refusedWith(await act(w, importSourceRows, args([row("E-1", "2026-12-08")])), "follows_unreadable");
  },

  // canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a re-import brings an event to the status its row now states, and flags what rests on the date it gives no more, or again":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      w.follows.bodies.add(council);
      const importing = (status: string) =>
        wrote(w, importSourceRows, {
          body: council,
          from: "2026-12-01",
          to: "2026-12-31",
          rows: [row("E-1", "2026-12-08", { status })],
        });
      const [id] = (await importing("scheduled")).written;
      const citer = finding(w, [id ?? ""]);
      for (const [status, told] of [
        ["canceled", true],
        ["canceled", false],
        ["rescheduled", false],
        ["scheduled", true],
      ] as const) {
        const { written, moved, cascade } = await importing(status);
        assert.deepEqual([written, moved, cascade.flagged], [[], [], told ? [citer] : []], status);
        assert.equal(value(await act(w, readEvent, { event: id })).status, status);
      }
    },

  // canon:32j4h4 — A canceled meeting is one event with a status, never a missing event
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a row stating the same status again leaves the one a member stated since": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const again = { body: council, from: "2026-12-01", to: "2026-12-31", rows: [row("E-1", "2026-12-08")] };
    const [event] = (await wrote(w, importSourceRows, again)).written;
    await wrote(w, setStatus, { event, status: "canceled", attestation: testimony("The notice says so.") });
    await wrote(w, importSourceRows, again);
    assert.equal(value(await act(w, readEvent, { event })).status, "canceled");
  },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  "an event whose row states the same plain date is read in the team's new zone, and has not moved": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const rows = [
      row("E-1", "2026-12-08T18:00"),
      row("E-2", "2026-12-09T18:00", { status: "rescheduled" }),
      row("E-3", { value: "2026-12-10", precision: "day", zone: "America/Los_Angeles" }),
    ];
    const importing = (given: readonly object[]) =>
      wrote(w, importSourceRows, { body: council, from: "2026-12-01", to: "2026-12-31", rows: given });
    const [plainly, putOff, zoned] = (await importing(rows)).written;
    finding(w, [plainly ?? ""]);
    w.setJurisdiction(jurisdiction({ ...HARBOR, time_zone: { ...HARBOR.time_zone, value: "America/Denver" } }));
    assert.deepEqual((await importing(rows)).moved, []);
    assert.deepEqual(flagged(w), []);
    const read = async (event: unknown) => value(await act(w, readEvent, { event }));
    assert.equal((await read(plainly)).when?.zone, "America/Denver");
    assert.equal((await read(putOff)).putOff, true, "the same day in another zone is no new day");
    assert.equal((await read(zoned)).when?.zone, "America/Los_Angeles");
    const restated = row("E-3", { value: "2026-12-10", precision: "day", zone: "America/Denver" });
    assert.deepEqual((await importing([restated])).moved, [zoned], "the row's own zone is its word");
  },

  // canon:kf1hnz — An event holds its kind, status, when, where, participants, what it concerns, the larger event it is within, and its attestations
  "a re-import brings an event to the place its row now states, and one stated again leaves a member's, though it cites that row":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      w.follows.bodies.add(council);
      const importing = (extra: Record<string, unknown>) =>
        wrote(w, importSourceRows, {
          body: council,
          from: "2026-12-01",
          to: "2026-12-31",
          rows: [row("E-1", "2026-12-08", extra)],
        });
      const [event] = (await importing({ where: "Council Chamber" })).written;
      const where = async () => value(await act(w, readEvent, { event })).where;
      assert.deepEqual((await importing({ where: "Library" })).moved, []);
      assert.deepEqual(await where(), { stated: "Library" });
      await importing({});
      assert.deepEqual(await where(), { stated: "Library" });
      await wrote(w, setWhere, {
        event,
        where: { stated: "Library, room 2" },
        attestation: value(await act(w, readEvent, { event })).attestations[0]?.id,
      });
      await importing({ where: "Library" });
      assert.deepEqual(await where(), { stated: "Library, room 2" });
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a row that states its event rescheduled leaves it put off until the row states another day, however often it is read":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      w.follows.bodies.add(council);
      const importing = async (key: string, status: string, date: string | null) => {
        const rows = [row(key, date, { status })];
        const args = { body: council, from: "2026-12-01", to: "2026-12-31", rows };
        return (await wrote(w, importSourceRows, args)).written[0];
      };
      const putOff = async (event: unknown) => value(await act(w, readEvent, { event })).putOff;
      const held = await importing("E-1", "scheduled", "2026-12-08");
      assert.equal(await putOff(held), false);
      for (const [status, date, off] of [
        ["rescheduled", "2026-12-08", true],
        ["rescheduled", "2026-12-08", true],
        ["rescheduled", "2026-12-15", false],
        ["rescheduled", "2026-12-15", false],
        ["postponed", "2026-12-15", true],
        ["rescheduled", "2026-12-15", true],
        ["scheduled", "2026-12-15", false],
        ["rescheduled", "2026-12-17", false],
        ["rescheduled", null, true],
      ] as const) {
        await importing("E-1", status, date);
        assert.equal(await putOff(held), off, `${status} ${date}`);
      }
      assert.equal(await putOff(await importing("E-2", "rescheduled", "2026-12-08")), true, "it may be the old day");
    },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  // canon:tnxf4b — The removal of cited material is never silent
  "a vote the source now states otherwise is corrected, the one before kept, and what cites either is flagged": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const [sam, kim] = [await entity(w, "person", "Sam Ortiz"), await entity(w, "person", "Kim Ray")];
    const voted = (who: string, vote: string | null) => ({ entity: who, role: "voted", vote });
    const first = await importing(w, council, [voted(sam, "aye"), voted(kim, "aye")]);
    const [event] = first.written;
    assert.ok(event !== undefined);
    const [before, other] = value(await act(w, readEvent, { event })).participants;
    const ofSam = finding(w, [before?.id ?? ""]);
    finding(w, [other?.id ?? ""]);
    const again = await importing(w, council, [voted(sam, "no"), voted(kim, null)]);
    assert.deepEqual([again.written, again.moved, again.corrected], [[], [], [event]]);
    assert.deepEqual(again.cascade.unreached, [{ fact: before?.id, why: "other_scope" }]);
    assert.deepEqual(flagged(w), [ofSam], "nobody else's vote is touched");
    assert.deepEqual(await taking(w, event), [
      [kim, "voted", "aye"],
      [sam, "voted", "no"],
    ]);
    const kept = s.storage.sql
      .exec(
        "SELECT vote, replaced_by IS NOT NULL AS replaced FROM meaning__substrate_time__participant WHERE entity = ? ORDER BY seq",
        sam,
      )
      .toArray();
    assert.deepEqual(kept, [
      { vote: "aye", replaced: 1 },
      { vote: "no", replaced: 0 },
    ]);
    // The same row again, and one that no longer lists him, change nothing.
    assert.deepEqual((await importing(w, council, [voted(sam, "no")])).corrected, []);
    assert.deepEqual((await importing(w, council, [])).corrected, []);
    assert.equal((await taking(w, event)).length, 2);
    // A row that lists one member twice does not say which vote is the later.
    const twice = [voted(sam, "aye"), voted(sam, "no")];
    assert.deepEqual((await importing(w, council, twice)).corrected, []);
    assert.deepEqual((await importing(w, council, twice)).corrected, []);
    assert.equal((await taking(w, event)).length, 3);
  },

  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a voter a member resolved to somebody the row also lists keeps their own vote, however often the row is read":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      w.follows.bodies.add(council);
      const [sam, kim] = [await entity(w, "person", "Sam Ortiz"), await entity(w, "person", "Kim Ray")];
      const voted = (who: string, vote: string) => ({ entity: who, role: "voted", vote });
      const [event] = (await importing(w, council, [voted(sam, "aye"), voted(kim, "no")])).written;
      const { participants } = value(await act(w, readEvent, { event }));
      const ofSam = participants.find((one) => one.entity === sam)?.id;
      await wrote(w, correctParticipant, { participant: ofSam, entity: kim, reason: "Another Ortiz." } as never);
      const votes = async () => (await taking(w, event as string)).map(([who, , vote]) => [who, vote]);
      for (let n = 0; n < 2; n++) {
        assert.deepEqual((await importing(w, council, [voted(sam, "aye"), voted(kim, "no")])).corrected, []);
        assert.deepEqual(await votes(), [
          [kim, "no"],
          [kim, "aye"],
        ]);
      }
      // Each vote is corrected where its own voter's row states another.
      assert.deepEqual((await importing(w, council, [voted(sam, "abstain"), voted(kim, "no")])).corrected, [event]);
      assert.deepEqual(await votes(), [
        [kim, "no"],
        [kim, "abstain"],
      ]);
      // A row put right to name whom the member named, and nobody else, is of the same participant.
      const lee = await entity(w, "person", "Lee Ray");
      const [other] = (await reading(w, council, "I-8", [voted(sam, "aye")])).written;
      const [part] = value(await act(w, readEvent, { event: other })).participants;
      await wrote(w, correctParticipant, { participant: part?.id, entity: lee, reason: "Another Ortiz." } as never);
      assert.deepEqual((await reading(w, council, "I-8", [voted(lee, "no")])).corrected, [other]);
      assert.deepEqual((await reading(w, council, "I-8", [voted(lee, "no")])).corrected, []);
      assert.deepEqual(await taking(w, other as string), [[lee, "voted", "no"]]);
    },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:tnxf4b — The removal of cited material is never silent
  "somebody a row once listed with two votes and now lists with one is left with that one": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const [sam, lee] = [await entity(w, "person", "Sam Ortiz"), await entity(w, "person", "Lee Ray")];
    const votes = (...said: readonly string[]) => said.map((vote) => ({ entity: sam, role: "voted", vote }));
    const [event] = (await importing(w, council, votes("aye", "no"))).written;
    assert.ok(event !== undefined);
    const no = value(await act(w, readEvent, { event })).participants.find((one) => one.vote === "no");
    const citing = finding(w, [no?.id ?? ""]);
    assert.deepEqual((await importing(w, council, votes("aye"))).corrected, [event]);
    assert.deepEqual([await taking(w, event), flagged(w)], [[[sam, "voted", "aye"]], [citing]]);
    assert.deepEqual((await importing(w, council, votes("aye"))).corrected, []);
    await importing(w, council, votes("aye", "no"));
    assert.deepEqual((await importing(w, council, votes("abstain"))).corrected, [event], "neither of the two");
    assert.deepEqual(await taking(w, event), [[sam, "voted", "abstain"]]);
    // One of the two that a member said is somebody else stays theirs, and is not listed again.
    const [other] = (await reading(w, council, "I-8", votes("aye", "no"))).written;
    assert.ok(other !== undefined);
    const aye = value(await act(w, readEvent, { event: other })).participants.find((one) => one.vote === "aye");
    await wrote(w, correctParticipant, { participant: aye?.id, entity: lee, reason: "Another Ortiz." } as never);
    const apart = [
      [sam, "voted", "no"],
      [lee, "voted", "aye"],
    ];
    for (const said of [votes("aye", "no"), votes("no")]) {
      assert.deepEqual((await reading(w, council, "I-8", said)).corrected, []);
      assert.deepEqual(await taking(w, other), apart);
    }
  },

  // canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
  "whoever the source now names as mover takes the first one's place, and whom a member resolved one to stays": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    w.follows.bodies.add(council);
    const [sam, kim, lee] = [
      await entity(w, "person", "Sam Ortiz"),
      await entity(w, "person", "Kim Ray"),
      await entity(w, "person", "Lee Ray"),
    ];
    const moved = (who: string) => [{ entity: who, role: "mover", vote: null }];
    const [event] = (await importing(w, council, moved(sam))).written;
    assert.ok(event !== undefined);
    assert.deepEqual((await importing(w, council, moved(kim))).corrected, [event]);
    assert.deepEqual(await taking(w, event), [[kim, "mover", null]]);
    assert.deepEqual((await importing(w, council, moved(sam))).corrected, [event], "and back");
    assert.deepEqual(await taking(w, event), [[sam, "mover", null]]);
    const [part] = value(await act(w, readEvent, { event })).participants;
    await wrote(w, correctParticipant, { participant: part?.id, entity: lee, reason: "Another Ortiz." } as never);
    assert.deepEqual((await importing(w, council, moved(sam))).corrected, []);
    assert.deepEqual(await taking(w, event), [[lee, "mover", null]], "a member's act is not undone");
    assert.deepEqual((await importing(w, council, moved(kim))).corrected, [event]);
    assert.deepEqual(await taking(w, event), [[kim, "mover", null]]);
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what was corrected or absorbed before this release reads on after it, a participant's row naming whom it first named":
    async (s) => {
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const opened = () => value(openStore(s.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
      const first = value(declareTable({ ...PARTICIPANT, migrations: PARTICIPANT.migrations.slice(0, 1) } as never));
      const tables = TIME_PACKAGE.tables.map((one) => (one === PARTICIPANT ? first : one));
      const before = value(bindPackage(opened(), { ...TIME_PACKAGE, tables }));
      value(
        transact(
          before,
          { producedBy: { component: TIME_PACKAGE.name, version: "test" }, actor: actor("ann") },
          (tx) => {
            const at = "2026-12-01T00:00:00Z";
            value(
              run(
                tx,
                sql`INSERT INTO ${first} (id, event, entity, role, attestation, author, made_at, replaced_by) VALUES (${"PAR-1"}, ${"EVT-1"}, ${"ENT-1"}, ${"mover"}, ${"ATT-1"}, ${"ann"}, ${at}, ${"PAR-2"}), (${"PAR-2"}, ${"EVT-1"}, ${"ENT-2"}, ${"mover"}, ${"ATT-1"}, ${"ann"}, ${at}, ${"PAR-3"}), (${"PAR-3"}, ${"EVT-1"}, ${"ENT-3"}, ${"mover"}, ${"ATT-1"}, ${"ann"}, ${at}, ${null}), (${"PAR-4"}, ${"EVT-1"}, ${"ENT-4"}, ${"mover"}, ${"ATT-2"}, ${"ann"}, ${at}, ${null})`,
              ),
            );
            value(
              run(
                tx,
                sql`INSERT INTO ${EVENT} (id, kind, absorbed_into, author, made_at) VALUES (${"EVT-0"}, ${"vote"}, ${"EVT-1"}, ${"ann"}, ${at})`,
              ),
            );
            return { ok: true as const, value: null };
          },
        ),
      );
      const after = value(bindPackage(opened(), TIME_PACKAGE));
      assert.deepEqual(value(read(after, sql`SELECT id, entity, stated FROM ${PARTICIPANT} ORDER BY id`)), [
        { id: "PAR-1", entity: "ENT-1", stated: "ENT-1" },
        { id: "PAR-2", entity: "ENT-2", stated: "ENT-1" },
        { id: "PAR-3", entity: "ENT-3", stated: "ENT-1" },
        { id: "PAR-4", entity: "ENT-4", stated: "ENT-4" },
      ]);
      assert.deepEqual(value(read(after, sql`SELECT id FROM ${EVENT} WHERE absorbed_into = ${"EVT-1"}`)), [
        { id: "EVT-0" },
      ]);
    },
});
