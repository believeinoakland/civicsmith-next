// Importing a followed body's own rows: the one way the machine writes events by itself, matched by the source's own
// identifier on a re-import, a moved date flagging each direct dependent.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { importSourceRows, readEvent } from "../../contract.ts";
import { act, entity, finding, flagged, refusedWith, value, world, wrote } from "./support.ts";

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
});
