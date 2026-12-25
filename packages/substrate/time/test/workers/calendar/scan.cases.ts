// The overdue scan on the one scheduler alarm, and the feed of what it raised.
import assert from "node:assert/strict";
import {
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  read,
  run,
  sql,
  type TableDeclaration,
  transact,
} from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  attest,
  chooseGoverning,
  declareProgression,
  holdEvent,
  type OverduePosition,
  overdueRaised,
  placeInStage,
  readEvent,
  setStatus,
  TIME_PACKAGE,
} from "../../../contract.ts";
import { RAISED } from "../../../src/calendar/tables.ts";
import { ATTESTATION, STATED, WHEN } from "../../../src/tables.ts";
import {
  act,
  actor,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  heldApart,
  refusedWith,
  testClock,
  testimony,
  value,
  type World,
  world,
  writing,
  wrote,
} from "../support.ts";

export const Cases = casesObject({
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  // canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
  "the scan raises each stage overdue on the local day once, with its derivation, and raises nothing again": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w);
    const meeting = await event(w, "meeting", "2026-12-15");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    await fireOnce(w);
    assert.deepEqual(value(overdueRaised(w.time, w.ctx.ann, null, 10)).items, [], "not yet overdue on 21 December");
    w.clock.set(Date.UTC(2026, 11, 26, 3, 0));
    await fireOnce(w);
    assert.deepEqual(
      value(overdueRaised(w.time, w.ctx.ann, null, 10)).items,
      [],
      "26 December in universal time is still 25 December in Harbor Town: not overdue",
    );
    w.clock.set(Date.UTC(2026, 11, 26, 8, 30));
    const report = await fireOnce(w);
    assert.ok(report.ran.includes("overdue-scan" as never), "due again on the next local day");
    const raised = value(overdueRaised(w.time, w.ctx.ann, null, 10));
    assert.deepEqual(raised.items, [
      {
        progression: "meetings",
        entity: council,
        stage: "minutes",
        day: "2026-12-26",
        derivation: {
          from: meeting.id,
          fromWhen: { value: "2026-12-15", precision: "day", zone: "America/Los_Angeles" },
          timing: { due: "after", amount: 10, unit: "days" },
          due: { value: "2026-12-25", precision: "day", zone: "America/Los_Angeles" },
        },
      },
    ]);
    w.clock.set(Date.UTC(2026, 11, 27, 9, 0));
    await fireOnce(w);
    assert.equal(value(overdueRaised(w.time, w.ctx.ann, null, 10)).items.length, 1, "raised once");
    assert.deepEqual(value(overdueRaised(w.time, w.ctx.ann, raised.next, 10)), { items: [], next: raised.next });
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "what the scan raised is read only where the call may see the item it was timed from and its when": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w);
    const hidden = document(w, true);
    const fact = await datedFact(w, hidden, "2026-12-01");
    const meeting = await wrote(w, holdEvent, {
      kind: "meeting",
      status: "scheduled",
      attestation: { datedFact: fact.id, passage: null },
      where: null,
      concerns: [],
      within: null,
    });
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    await fireOnce(w);
    const seen = value(overdueRaised(w.time, w.ctx.ann, null, 10));
    assert.deepEqual(
      seen.items.map((item) => [item.stage, item.derivation.from]),
      [["minutes", meeting.id]],
    );
    const unseen = value(overdueRaised(w.time, w.ctx.bo, null, 10));
    assert.deepEqual(unseen, { items: [], next: null }, "never shown, and nothing says that it was passed over");
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position among what the scan raised tells nothing of what was raised between, and one hidden is refused as never made":
    async (s) => {
      const w = await world(s);
      await minutesFlow(w);
      const hidden = document(w, true);
      const councils: string[] = [];
      for (const [name, restricted] of [
        ["Harbor Council", false],
        ["Parks Board", true],
        ["School Board", false],
      ] as const) {
        const council = await entity(w, "body", name);
        const attestation = restricted
          ? { datedFact: (await datedFact(w, hidden, "2026-12-01")).id, passage: null }
          : testimony("I was there.", "2026-12-01");
        const told = { where: null, concerns: [], within: null, attestation };
        const meeting = await wrote(w, holdEvent, { kind: "meeting", status: "scheduled", ...told });
        await wrote(w, placeInStage, {
          progression: "meetings",
          entity: council,
          stage: "meeting",
          item: meeting.id,
          reason: "It is so.",
        });
        councils.push(council);
      }
      await fireOnce(w);
      const page = (after: OverduePosition | null, ctx = w.ctx.bo) => value(overdueRaised(w.time, ctx, after, 1));
      const first = page(null);
      const second = page(first.next);
      const shown = [first, second].map((one) => one.items.map((item) => item.entity));
      assert.deepEqual(shown, [[councils[0]], [councils[2]]]);
      assert.deepEqual(page(second.next), { items: [], next: second.next });
      for (const { next } of [first, second]) assert.match(String(next), /^OVD-2026-[a-z0-9]{16}$/);
      const withheld = page(page(null, w.ctx.ann).next, w.ctx.ann);
      assert.deepEqual(withheld.items[0]?.entity, councils[1]);
      for (const position of [withheld.next, "OVD-2026-aaaaaaaaaaaaaaaa", "1"])
        refusedWith(overdueRaised(w.time, w.ctx.bo, position as OverduePosition, 1), "position_malformed");
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a position goes on from an item that no longer stands": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w);
    const meeting = await event(w, "meeting", "2026-12-01");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    await fireOnce(w);
    const { next } = value(overdueRaised(w.time, w.ctx.bo, null, 10));
    assert.notEqual(next, null);
    const goesOn = () => assert.deepEqual(value(overdueRaised(w.time, w.ctx.bo, next, 10)), { items: [], next });
    for (const status of ["canceled", "postponed", "scheduled"]) {
      await wrote(w, setStatus, { event: meeting.id, status, attestation: testimony("The notice.") });
      goesOn();
    }
    const moved = testimony("It was held later.", "2026-12-20");
    const told = await wrote(w, attest, { event: meeting.id, attestation: moved });
    const governs = told.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: meeting.id, attestation: governs, reason: "The later notice." });
    assert.deepEqual(value(overdueRaised(w.time, w.ctx.bo, null, 10)).items, [], "its date was corrected");
    goesOn();
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a position made of an item counted from a day only a hidden document states is refused, though its event is seen":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await minutesFlow(w);
      const fact = await datedFact(w, document(w, true), "2026-12-01");
      const told = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
      const meeting = await wrote(w, holdEvent, { ...told, attestation: { datedFact: fact.id, passage: null } });
      await wrote(w, attest, { event: meeting.id, attestation: testimony("I was there.") });
      assert.equal(value(await act(w, readEvent, { event: meeting.id }, w.ctx.bo)).when, null);
      await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: meeting.id,
        reason: "It is so.",
      });
      await fireOnce(w);
      const { items, next } = value(overdueRaised(w.time, w.ctx.ann, null, 10));
      assert.equal(items.length, 1);
      assert.deepEqual(value(overdueRaised(w.time, w.ctx.bo, null, 10)), { items: [], next: null });
      const refused = () => refusedWith(overdueRaised(w.time, w.ctx.bo, next, 10), "position_malformed");
      refused();
      await wrote(w, setStatus, { event: meeting.id, status: "canceled", attestation: testimony("The notice.") });
      refused();
      assert.deepEqual(value(overdueRaised(w.time, w.ctx.ann, next, 10)), { items: [], next });
    },

  // canon:m3nb22 — A count is a disclosure
  "a page is filled past more hidden items than are read from storage at once, and skips and repeats none": async (
    s,
  ) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w);
    const fact = await datedFact(w, document(w, true), "2026-12-01");
    const told = { kind: "meeting", status: "scheduled", where: null, concerns: [], within: null };
    const hidden = await wrote(w, holdEvent, { ...told, attestation: { datedFact: fact.id, passage: null } });
    const open = await event(w, "meeting", "2026-12-01");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: open.id,
      reason: "It is so.",
    });
    await fireOnce(w);
    const [row] = value(read(heldApart(s), sql`SELECT derivation, day FROM ${RAISED}`));
    assert.ok(row);
    // Storage is read 200 at a time: those Bo may see stand on each side of an edge, and past a whole batch he may not.
    const shown = [1, 199, 200, 201, 650];
    writing(s, (tx) => {
      value(run(tx, sql`DELETE FROM ${RAISED}`));
      for (let position = 1; position <= 650; position++) {
        const from = shown.includes(position) ? open.id : hidden.id;
        const derivation = String(row.derivation).replace(open.id, from);
        value(
          run(
            tx,
            sql`INSERT INTO ${RAISED} (position, id, progression, entity, stage, counted, day, derivation) VALUES (${position}, ${`OVD-2026-${String(position).padStart(16, "0")}`}, ${"meetings"}, ${`ENT-2026-${position}`}, ${"minutes"}, ${"[]"}, ${String(row.day)}, ${derivation})`,
          ),
        );
      }
    });
    for (const limit of [1, 2, 3, 10]) {
      const answered: string[] = [];
      let after: OverduePosition | null = null;
      for (let pages = 0; pages <= shown.length; pages++) {
        const page: { readonly items: readonly { readonly entity: string }[]; readonly next: OverduePosition | null } =
          value(overdueRaised(w.time, w.ctx.bo, after, limit));
        if (page.items.length === 0) break;
        answered.push(...page.items.map((item) => item.entity));
        after = page.next;
      }
      assert.deepEqual(
        answered,
        shown.map((position) => `ENT-2026-${position}`),
        `${limit} at a time`,
      );
    }
  },

  // canon:dcw5xt — An id carries no count and is never issued again
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  "what was raised before it had an id is given one by the scan, due at once, and is then read": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w);
    const meeting = await event(w, "meeting", "2026-12-01");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    await fireOnce(w);
    const before = value(overdueRaised(w.time, w.ctx.bo, null, 10));
    assert.ok(!(await fireOnce(w)).ran.includes("overdue-scan" as never), "nothing is due again that day");
    writing(s, (tx) => value(run(tx, sql`UPDATE ${RAISED} SET id = NULL, governing = NULL`)));
    assert.deepEqual(value(overdueRaised(w.time, w.ctx.bo, null, 10)), { items: [], next: null });
    assert.ok((await fireOnce(w)).ran.includes("overdue-scan" as never));
    const after = value(overdueRaised(w.time, w.ctx.bo, null, 10));
    assert.deepEqual(after.items, before.items);
    assert.match(String(after.next), /^OVD-2026-[a-z0-9]{16}$/);
    await wrote(w, setStatus, { event: meeting.id, status: "canceled", attestation: testimony("The notice.") });
    const gone = value(overdueRaised(w.time, w.ctx.bo, after.next, 10));
    assert.deepEqual(gone, { items: [], next: after.next }, "with what gave its day");
    assert.ok(!(await fireOnce(w)).ran.includes("overdue-scan" as never));
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "what was raised for a meeting since canceled or put off is no longer read, nor on the old day of one held on another":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await minutesFlow(w);
      const meeting = await event(w, "meeting", "2026-12-01");
      await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: meeting.id,
        reason: "It is so.",
      });
      await fireOnce(w);
      const days = () =>
        value(overdueRaised(w.time, w.ctx.ann, null, 10)).items.map((item) => item.derivation.fromWhen.value);
      const now = (status: string, attestation = testimony("The notice says so.")) =>
        wrote(w, setStatus, { event: meeting.id, status, attestation });
      assert.deepEqual(days(), ["2026-12-01"]);
      for (const status of ["canceled", "postponed"]) {
        await now(status);
        assert.deepEqual(days(), []);
        await now("scheduled");
        assert.deepEqual(days(), ["2026-12-01"], "a status corrected brings it back");
      }
      const moved = testimony("It moved.", "2026-12-05");
      const told = await wrote(w, attest, { event: meeting.id, attestation: moved });
      const governs = told.attestations.at(-1)?.id;
      await wrote(w, chooseGoverning, { event: meeting.id, attestation: governs, reason: "The later notice." });
      assert.deepEqual(days(), []);
      assert.equal((await now("rescheduled")).putOff, true, "nothing says that the day it holds is the new one");
      assert.equal((await now("rescheduled", moved)).putOff, false, "the notice states the day it now holds");
      assert.deepEqual(days(), []);
      w.clock.set(Date.UTC(2026, 11, 23, 9, 0));
      await fireOnce(w);
      assert.deepEqual(days(), ["2026-12-05"], "overdue anew, counted from the day it was held");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m5d9k3 — A stage is timed from the event's own date, never from when the team captured the document
  "what was raised from a day since corrected is no longer read, so the day only a hidden document states is never told":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      await minutesFlow(w);
      const stating = async (restricted: boolean, date: string) => ({
        datedFact: (await datedFact(w, document(w, restricted), date)).id,
        passage: null,
      });
      const meeting = await wrote(w, holdEvent, {
        kind: "meeting",
        status: "scheduled",
        attestation: await stating(true, "2026-10-01"),
        where: null,
        concerns: [],
        within: null,
      });
      await wrote(w, placeInStage, {
        progression: "meetings",
        entity: council,
        stage: "meeting",
        item: meeting.id,
        reason: "It is so.",
      });
      await fireOnce(w);
      const days = (ctx = w.ctx.ann) =>
        value(overdueRaised(w.time, ctx, null, 10)).items.map((item) => item.derivation.fromWhen.value);
      assert.deepEqual([days(), days(w.ctx.bo)], [["2026-10-01"], []]);
      const told = await wrote(w, attest, { event: meeting.id, attestation: await stating(false, "2026-10-05") });
      const governs = told.attestations.at(-1)?.id;
      await wrote(w, chooseGoverning, { event: meeting.id, attestation: governs, reason: "The posted agenda." });
      assert.equal(value(await act(w, readEvent, { event: meeting.id }, w.ctx.bo)).when?.value, "2026-10-05");
      assert.deepEqual([days(), days(w.ctx.bo)], [[], []], "its date was corrected, its status left as it was");
      w.clock.set(Date.UTC(2026, 11, 23, 9, 0));
      await fireOnce(w);
      assert.deepEqual([days(), days(w.ctx.bo)], [["2026-10-05"], ["2026-10-05"]]);
    },

  // canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
  // canon:5wvpvb — "Overdue" raises a question, shown as "Noticed" with its derivation, and never asserts a violation
  "a meeting moved to a day from which the same day is due is raised anew, once": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await minutesFlow(w, { due: "after", amount: 5, unit: "business_days" });
    const meeting = await event(w, "meeting", "2026-10-31");
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: council,
      stage: "meeting",
      item: meeting.id,
      reason: "It is so.",
    });
    await fireOnce(w);
    const raised = () =>
      value(overdueRaised(w.time, w.ctx.ann, null, 10)).items.map(({ derivation }) => [
        derivation.fromWhen.value,
        derivation.due.value,
      ]);
    assert.deepEqual(raised(), [["2026-10-31", "2026-11-06"]]);
    const moved = testimony("It was held a day later.", "2026-11-01");
    const told = await wrote(w, setStatus, { event: meeting.id, status: "rescheduled", attestation: moved });
    assert.deepEqual(raised(), [], "put off, and its new day not yet its when");
    const governs = told.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: meeting.id, attestation: governs, reason: "The later notice." });
    for (const day of [23, 24]) {
      w.clock.set(Date.UTC(2026, 11, day, 9, 0));
      await fireOnce(w);
      assert.deepEqual(raised(), [["2026-11-01", "2026-11-06"]]);
    }
  },

  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "what was raised and what put an event off, as held before this release, read on after it": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const opened = () => value(openStore(s.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
    // Both tables as their first step made them.
    const first = (table: TableDeclaration, name: string) =>
      value(
        declareTable({
          name,
          mode: "mutable",
          key: [],
          purge: "clear",
          exportClass: "exported",
          bundleColumn: null,
          migrations: [
            {
              step: 1,
              statements: (t) =>
                table === RAISED
                  ? [
                      sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, progression TEXT NOT NULL, entity TEXT NOT NULL, stage TEXT NOT NULL, due TEXT NOT NULL, day TEXT NOT NULL, derivation TEXT NOT NULL, UNIQUE (progression, entity, stage, due))`,
                    ]
                  : [
                      sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY, event TEXT NOT NULL, part TEXT NOT NULL, value TEXT NOT NULL, attestation TEXT NOT NULL, author TEXT NOT NULL, made_at TEXT NOT NULL)`,
                      sql`CREATE INDEX ${t}_by_event ON ${t} (event, part, seq)`,
                    ],
            },
          ],
        }),
      );
    const [raised, stated] = [first(RAISED, "overdue_raised"), first(STATED, "event_stated")];
    const tables = TIME_PACKAGE.tables.map((one) => (one === RAISED ? raised : one === STATED ? stated : one));
    const before = value(bindPackage(opened(), { ...TIME_PACKAGE, tables }));
    const at = "2026-12-01T00:00:00Z";
    const day = (date: string) => `{"precision":"day","value":"${date}","zone":"America/Los_Angeles"}`;
    const derivation = `{"due":${day("2026-11-06")},"from":"EVT-2026-a","fromWhen":${day("2026-10-31")},"timing":{"amount":5,"due":"after","unit":"business_days"}}`;
    const attested = (seq: number, form: string) =>
      sql`INSERT INTO ${ATTESTATION} (seq, id, event, form, directness, grade, author, made_at) VALUES (${seq}, ${`att-${seq}`}, ${`EVT-2026-${seq}`}, ${form}, ${"direct"}, ${"{}"}, ${"ann"}, ${at})`;
    const held = (seq: number) =>
      sql`INSERT INTO ${WHEN} (event, governing, value) VALUES (${`EVT-2026-${seq}`}, ${`att-${seq}`}, ${day("2026-10-01")})`;
    const status = (event: string, part: string, said: string) =>
      sql`INSERT INTO ${stated} (event, part, value, attestation, author, made_at) VALUES (${event}, ${part}, ${said}, ${"att-1"}, ${"ann"}, ${at})`;
    const writing = { producedBy: { component: TIME_PACKAGE.name, version: "test" }, actor: actor("ann") };
    value(
      transact(before, writing, (tx) => {
        for (const statement of [
          sql`INSERT INTO ${raised} (progression, entity, stage, due, day, derivation) VALUES (${"meetings"}, ${"ENT-2026-1"}, ${"minutes"}, ${"2026-11-06"}, ${"2026-11-07"}, ${derivation})`,
          attested(1, "testimony"),
          attested(2, "source_row"),
          held(1),
          held(2),
          status("EVT-2026-1", "status", '"rescheduled"'),
          status("EVT-2026-2", "status", '"postponed"'),
          status("EVT-2026-3", "status", '"rescheduled"'),
          status("EVT-2026-1", "status", '"canceled"'),
          status("EVT-2026-1", "place", "null"),
        ])
          value(run(tx, statement));
        return { ok: true as const, value: null };
      }),
    );
    const after = value(bindPackage(opened(), TIME_PACKAGE));
    assert.deepEqual(value(read(after, sql`SELECT position, counted, derivation FROM ${RAISED}`)), [
      { position: 1, counted: `["EVT-2026-a",${day("2026-10-31")},"2026-11-06"]`, derivation },
    ]);
    assert.deepEqual(value(read(after, sql`SELECT id, governing FROM ${RAISED}`)), [{ id: null, governing: null }]);
    assert.deepEqual(
      value(read(after, sql`SELECT put_off_from FROM ${STATED} ORDER BY seq`)).map((row) =>
        row.put_off_from === null ? null : JSON.parse(String(row.put_off_from)),
      ),
      [
        { after: [], days: [{ by: "att-1", row: null }], said: {} },
        { after: [], days: [{ by: "att-2", row: JSON.parse(day("2026-10-01")) }], said: {} },
        null,
        null,
        null,
      ],
    );
  },
});

const TEN_DAYS = { due: "after", amount: 10, unit: "days" };

/** Declares a flow whose minutes are due after the meeting, ten days unless told otherwise. */
async function minutesFlow(w: World, timing: object = TEN_DAYS): Promise<void> {
  await wrote(w, declareProgression, {
    key: "meetings",
    name: "Meetings",
    follows: ["body"],
    stages: [
      { key: "meeting", name: "meeting", after: [], holds: "one", timing: null, required: "always" },
      {
        key: "minutes",
        name: "minutes",
        after: ["meeting"],
        holds: "any",
        timing,
        required: "always",
      },
    ],
    basis: null,
    revises: null,
  });
}
