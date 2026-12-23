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
import { correctParticipant, importSourceRows, readEvent, TIME_PACKAGE } from "../../contract.ts";
import { EVENT, PARTICIPANT } from "../../src/tables.ts";
import {
  act,
  actor,
  entity,
  finding,
  flagged,
  refusedWith,
  testClock,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

/** Imports the one item of a council's meeting as the source states it, with whom it states of it. */
const importing = (w: World, body: string, participants: readonly object[]) =>
  wrote(w, importSourceRows, {
    body,
    from: "2026-12-01",
    to: "2026-12-31",
    rows: [row("I-7", null, { kind: "vote", participants })],
  });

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
      assert.equal(imported.by, "scheduler");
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
  "a re-import brings an event to the status its row now states": async (s) => {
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
    for (const status of ["canceled", "canceled", "rescheduled"]) {
      assert.deepEqual((await importing(status)).written, []);
      assert.equal(value(await act(w, readEvent, { event: id })).status, status);
    }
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
  "what was corrected or absorbed before this release reads on after it, a participant as corrected by a member":
    async (s) => {
      const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
      const opened = () => value(openStore(s.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
      const [first, events] = [PARTICIPANT, EVENT].map((one) =>
        value(declareTable({ ...one, migrations: one.migrations.slice(0, 1) } as never)),
      );
      assert.ok(first !== undefined && events !== undefined);
      const tables = TIME_PACKAGE.tables.map((one) => (one === PARTICIPANT ? first : one === EVENT ? events : one));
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
                sql`INSERT INTO ${first} (id, event, entity, role, attestation, author, made_at, replaced_by) VALUES (${"PAR-1"}, ${"EVT-1"}, ${"ENT-1"}, ${"mover"}, ${"ATT-1"}, ${"ann"}, ${at}, ${"PAR-2"})`,
              ),
            );
            value(
              run(
                tx,
                sql`INSERT INTO ${events} (id, kind, absorbed_into, author, made_at) VALUES (${"EVT-0"}, ${"vote"}, ${"EVT-1"}, ${"ann"}, ${at})`,
              ),
            );
            return { ok: true as const, value: null };
          },
        ),
      );
      const after = value(bindPackage(opened(), TIME_PACKAGE));
      assert.deepEqual(value(read(after, sql`SELECT id, replaced_by, by_source FROM ${PARTICIPANT}`)), [
        { id: "PAR-1", replaced_by: "PAR-2", by_source: 0 },
      ]);
      assert.deepEqual(value(read(after, sql`SELECT id FROM ${EVENT} WHERE absorbed_into = ${"EVT-1"}`)), [
        { id: "EVT-0" },
      ]);
    },
});
