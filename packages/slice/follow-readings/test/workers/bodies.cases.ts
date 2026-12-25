import assert from "node:assert/strict";
import { keepBrowser } from "@civicsmith/intake-fetch";
import { addIdentifier, createEntity } from "@civicsmith/substrate-entities";
import { linesOf } from "@civicsmith/substrate-organisations";
import { eventsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { followLooks, followReadings, readFollowNow, rowsLeftOut, toldOf } from "../../contract.ts";
import { at, DAY, follow, HOUR, registerOf, START, type World, world } from "./world.ts";

const one = follow(1);
const API = "https://webapi.legistar.com/v1/ellery/";

/** A record as the system's interface writes it, its fields under the prefix of its kind. */
const written = (prefix: string, fields: Readonly<Record<string, unknown>>) =>
  Object.fromEntries(Object.entries(fields).map(([field, value]) => [`${prefix}${field}`, value]));
const day = (n: number): string => at(START + n * DAY).slice(0, 10);

/** A legislative system that serves a body's records, which a test changes, and a world in which the body, ann (1) and
 *  her seat (51) are registered, and it is followed. */
async function followed(state: DurableObjectState, env: Parameters<typeof world>[1]) {
  const w = world(state, env);
  w.fill();
  for (const who of ["ann", "bo"]) keepBrowser(w.fetching, await w.as(who));
  const made = async (kind: string, label: string, space: string, value: string) => {
    const { entity } = await w.done("ann", createEntity, { kind, label, aliases: [] } as never);
    await w.done("ann", addIdentifier, { entity, space, value, valid: null, basis: null } as never);
    return entity as string;
  };
  const body = await made("body", "Port Ellery Selectboard", "body", "B-01");
  const ann = await made("person", "Ann Lee", "person", "P001");
  await made("office", "First seat", "office", "SEAT-051");
  const events = new Map<number, Record<string, unknown>>([
    [5, { BodyName: "Selectboard", Date: `${day(-3)}T00:00:00`, Time: "6:30 PM" }],
    [6, { BodyName: "Selectboard (POSTPONED)", Date: `${day(-90)}T00:00:00`, Time: null }],
  ]);
  const items = new Map<number, Record<string, unknown>[]>([
    [
      5,
      [
        {
          Id: 9,
          Title: "The pier",
          ActionName: "Adopted",
          PassedFlagName: "Pass",
          MoverId: 1,
          Mover: "Ann Lee",
          SeconderId: 2,
          Seconder: "Bo Ray",
          MatterId: 31,
        },
        { Id: 10, Title: "Any other business" },
      ],
    ],
    [6, []],
  ]);
  const votes = new Map<number, Record<string, unknown>[]>([
    [
      9,
      [
        { Id: 41, PersonId: 1, ValueName: "Content" },
        { Id: 42, PersonId: 2, ValueName: "Not content" },
        { Id: 43, PersonId: 1, ValueName: "Perhaps" },
      ],
    ],
  ]);
  const matters = new Map<number, Record<string, unknown>>([
    [
      31,
      {
        File: "26-1",
        StatusName: "Passed",
        IntroDate: `${day(-60)}T00:00:00`,
        EnactmentNumber: "12",
        EnactmentDate: `${day(-2)}T00:00:00`,
      },
    ],
  ]);
  const seats = [
    {
      Id: 51,
      PersonId: 1,
      BodyId: 1,
      MemberType: "Selectperson",
      StartDate: "2025-01-02T00:00:00",
      EndDate: "2029-01-02T00:00:00",
    },
  ];
  const answer = (address: string): unknown => {
    const path = address.slice(API.length);
    const [, id] = /\/(\d+)/.exec(path) ?? [];
    if (path.startsWith("events?"))
      return [...events].map(([EventId, event]) => written("Event", { Id: EventId, BodyId: 1, ...event }));
    if (path.startsWith("events/"))
      return (items.get(Number(id)) ?? []).map((item) => written("EventItem", { EventId: Number(id), ...item }));
    if (path.startsWith("eventitems/"))
      return (votes.get(Number(id)) ?? []).map((vote) => written("Vote", { EventItemId: Number(id), ...vote }));
    if (path.startsWith("matters?"))
      return [...matters].map(([MatterId, matter]) => written("Matter", { Id: MatterId, ...matter }));
    if (path.startsWith("matters/")) return written("Matter", { Id: Number(id), ...matters.get(Number(id)) });
    return seats.map((seat) => written("OfficeRecord", seat));
  };
  w.here.asking = (address) => {
    if (address.startsWith(API))
      w.here.pages.set(address, { type: "application/json", body: JSON.stringify(answer(address)) });
  };
  const period = { from: "2026-01-01", until: null };
  w.moves("made", registerOf(one, { reads: { of: "body", body, period } }));
  return { w, body, ann, made, events, items, votes, matters };
}
/** Lets what goes on by itself go on, and answers the last reading. */
async function read(w: World, by = 0) {
  if (by > 0) w.clock.advance(by);
  for (let i = 0; i < 6; i += 1) {
    await w.settle();
    w.clock.advance(60_000);
  }
  await w.settle();
  const [last] = (await w.done("bo", followReadings, { followed: one, after: null, limit: 1 })).items;
  return last ?? assert.fail("it was never read");
}
const left = async (w: World) =>
  (await w.done("bo", rowsLeftOut, { follow: one, after: null, limit: 100 })).items.map(({ key, names, why }) => [
    key,
    names,
    why,
  ]);
const happened = async (w: World, body: string) =>
  (await w.done("ann", eventsFor, { entity: body, kinds: null, from: null, to: null, after: null, limit: 100 })).items;

/** What was asked of the system since the last time, each by the end of its path. */
function asked(w: World): readonly string[] {
  const some = w.asked.filter((address) => address.startsWith(API)).map((address) => address.slice(API.length));
  w.asked.length = 0;
  return some.map((path) => path.replace(/\?.*/, "?")).sort();
}
const progress = async (w: World) => toldOf(w.readings, await w.as("bo"), [one])[0]?.progress;
const LISTS = ["events?", "matters?", "officerecords?"];

export const Cases = casesObject({
  // canon:e7asd4 — How a follow's reads are taken and handed on
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  "a body is read from its lists down to each vote, and what its rows state is written as events and lines": async (
    state,
    env,
  ) => {
    const { w, body, ann, made, votes, matters } = await followed(state, env);
    const first = await read(w);
    assert.deepEqual(
      asked(w),
      ["eventitems/9/votes", "events/5/eventitems", "events/6/eventitems", ...LISTS, "matters/31"].sort(),
    );
    assert.deepEqual(await progress(w), { at: "done", read: 2, listed: 2, more: false, whole: true });
    // Two meetings, one vote and one enactment; the seat and who holds it.
    assert.deepEqual(first.handed, { written: 4, moved: 0, lines: 2, leftOut: 3 });
    const events = await happened(w, body);
    const said = events.map(({ kind, status, when, within, participants }) => [
      kind,
      status,
      when?.value,
      within !== null,
      participants.map(({ entity, role, vote }) => [entity === ann, role, vote]),
    ]);
    assert.deepEqual(
      said.sort((a, b) => (JSON.stringify(a) < JSON.stringify(b) ? -1 : 1)),
      [
        ["enactment", "scheduled", day(-2), false, []],
        ["meeting", "canceled", day(-90), false, []],
        ["meeting", "scheduled", `${day(-3)}T18:30`, false, []],
        [
          "vote",
          "scheduled",
          day(-3),
          true,
          [
            [true, "mover", null],
            [true, "voted", "content"],
          ],
        ],
      ],
    );
    const lines = await w.done("ann", linesOf, {
      entity: body,
      kinds: null,
      direction: "both",
      withdrawn: false,
      after: null,
      limit: 9,
    });
    assert.deepEqual(
      lines.items.map(({ kind }) => kind),
      ["seat_on"],
    );
    const hers = await w.done("ann", linesOf, {
      entity: ann,
      kinds: null,
      direction: "both",
      withdrawn: false,
      after: null,
      limit: 9,
    });
    assert.deepEqual(
      hers.items.map(({ kind, capacity }) => [kind, capacity]),
      [["holds", "elected"]],
    );
    const outs = [
      ["legistar:event_item:9", "2", "nobody_registered"],
      ["legistar:vote:42", "2", "nobody_registered"],
      ["legistar:vote:43", null, "word_unread"],
    ];
    assert.deepEqual((await left(w)).sort(), outs);

    // A day later only the lists and what is recent are asked for. Whoever is registered by then is written.
    const bo = await made("person", "Bo Ray", "person", "P002");
    const second = await read(w, DAY);
    assert.deepEqual(asked(w), ["eventitems/9/votes", "events/5/eventitems", ...LISTS]);
    assert.deepEqual([second.brought, second.handed], [0, { written: 0, moved: 0, lines: 0, leftOut: 1 }]);
    assert.deepEqual(await left(w), [["legistar:vote:43", null, "word_unread"]]);
    const vote = (await happened(w, body)).find(({ kind }) => kind === "vote");
    assert.deepEqual(
      vote?.participants
        .filter(({ entity }) => entity === bo)
        .map(({ role, vote: cast }) => [role, cast])
        .sort(),
      [
        ["seconder", null],
        ["voted", "not_content"],
      ],
    );

    // A vote the source states otherwise is a change, and a matter's repeal is, by its own record, which is read again
    // since its list says otherwise.
    votes.set(9, [
      { Id: 41, PersonId: 1, ValueName: "Not content" },
      { Id: 42, PersonId: 2, ValueName: "Not content" },
    ]);
    matters.set(31, { ...matters.get(31), StatusName: "Repealed" });
    const third = await read(w, DAY);
    assert.deepEqual(asked(w), ["eventitems/9/votes", "events/5/eventitems", ...LISTS, "matters/31"].sort());
    assert.deepEqual(third.handed, { written: 0, moved: 1, lines: 0, leftOut: 0 });
    assert.deepEqual(third.rows, { added: 0, removed: 1, changed: 3, undetermined: 0 });
    const judged = async () => {
      const looks = (await w.done("bo", followLooks, { followed: one, reading: third.reading, after: null, limit: 9 }))
        .items;
      return looks.flatMap(({ address, found }) =>
        found.found === "changed" ? [[address.slice(API.length).replace(/\?.*/, "?"), found.judged]] : [],
      );
    };
    // A list of matters does no more than list them.
    assert.deepEqual((await judged()).sort(), [
      ["eventitems/9/votes", "changed"],
      ["matters/31", "changed"],
      ["matters?", "routine"],
    ]);
    assert.deepEqual(await left(w), []);
  },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "a meeting put on another day takes its votes along, and one outside the days followed is no event": async (
    state,
    env,
  ) => {
    const { w, body, events } = await followed(state, env);
    await read(w);
    events.set(5, { ...events.get(5), Date: `${day(4)}T00:00:00` });
    events.set(7, { BodyName: "Selectboard", Date: "2025-12-31T00:00:00", Time: "noon" });
    const again = await read(w, DAY);
    assert.deepEqual([again.handed?.written, again.handed?.moved], [0, 2]);
    const days = (await happened(w, body)).map(({ kind, when }) => [kind, when?.value]).sort();
    assert.deepEqual(days, [
      ["enactment", day(-2)],
      ["meeting", day(-90)],
      ["meeting", `${day(4)}T18:30`],
      ["vote", day(4)],
    ]);
    // An hour written in no way that is read is left out, and the meeting is written by its day.
    events.set(8, { BodyName: "Selectboard", Date: `${day(5)}T00:00:00`, Time: "after the harbour walk" });
    const third = await read(w, DAY);
    assert.equal(third.handed?.written, 1);
    assert.deepEqual(
      (await left(w)).filter(([key]) => key === "legistar:event:8"),
      [["legistar:event:8", null, "word_unread"]],
    );
  },

  // canon:rmtktn — The consequences of a change are written before the record of the change
  "a reading is settled only once what its rows state was written, which is tried again by itself": async (
    state,
    env,
  ) => {
    const { w, body } = await followed(state, env);
    w.here.tellsTime = false;
    const waits = await read(w);
    assert.deepEqual([waits.settled, waits.handed, await happened(w, body)], [null, null, []]);
    w.here.tellsTime = true;
    // One set going again has written what was read of it before it was stopped.
    const { reads } = w.kept.get(one) ?? assert.fail();
    w.moves("stopped", registerOf(one, { reads, stands: "stopped" }));
    await read(w, DAY);
    assert.deepEqual(await happened(w, body), []);
    w.moves("set_going", registerOf(one, { reads }));
    const whole = await read(w, 60 * 60_000);
    assert.equal(whole.whole, true);
    assert.deepEqual((await happened(w, body)).map(({ kind }) => kind).sort(), [
      "enactment",
      "meeting",
      "meeting",
      "vote",
    ]);
  },

  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "what was written before a stop is told once it is handed on again, each event and line once": async (state, env) => {
    const { w, body } = await followed(state, env);
    // The call stops once what a list states was imported, before its look says so: at the meetings, then at the seats.
    for (const list of ["events?", "officerecords?"]) {
      state.storage.sql.exec(
        `CREATE TRIGGER stops BEFORE UPDATE OF handed ON corpus__slice_follow_readings__look
         WHEN OLD.handed IS NOT NULL AND (SELECT address FROM corpus__slice_follow_readings__address WHERE n = NEW.address) LIKE '${API}${list}%'
         BEGIN SELECT RAISE(ABORT, 'the call stops'); END`,
      );
      await assert.rejects(read(w), /a consumer threw/);
      state.storage.sql.exec("DROP TRIGGER stops");
    }
    assert.equal((await happened(w, body)).length, 2);
    assert.deepEqual((await read(w, HOUR)).handed, { written: 4, moved: 0, lines: 2, leftOut: 3 });
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "an outage served in a list's place takes nothing away, and is no change of what the list gave": async (
    state,
    env,
  ) => {
    const { w, events } = await followed(state, env);
    await read(w);
    const held = new Map(events);
    for (const answers of ["empty", "page"] as const) {
      events.clear();
      const serve = w.here.asking;
      if (answers === "page")
        w.here.asking = (address) => {
          serve?.(address);
          if (address.startsWith(`${API}events?`))
            w.here.pages.set(address, { type: "text/html", body: "<p>Down for repairs.</p>" });
        };
      asked(w);
      const reading = await read(w, DAY);
      const looks = (
        await w.done("bo", followLooks, { followed: one, reading: reading.reading, after: null, limit: 9 })
      ).items;
      const list = looks.find(({ address }) => address.startsWith(`${API}events?`));
      assert.equal(list?.found.found === "changed" && list.found.judged, "undetermined", answers);
      // The records that the list gave before are read on.
      assert.ok(asked(w).includes("events/5/eventitems"), answers);
      assert.deepEqual([(await progress(w))?.listed, reading.handed?.moved], [2, 0], answers);
      w.here.asking = serve;
      for (const [id, event] of held) events.set(id, event);
      await read(w, DAY);
    }
  },

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  "a list is read on to its last page, and a member's own reading goes on after its first records": async (
    state,
    env,
  ) => {
    const { w, events, items } = await followed(state, env);
    events.clear();
    items.clear();
    w.moves("stopped", registerOf(one, { reads: w.kept.get(one)?.reads as never, stands: "stopped" }));
    const serve = w.here.asking;
    // The first page of the seats is full, so another may follow.
    const page = (skip: number) =>
      Array.from({ length: skip === 0 ? 1000 : 1 }, (_, i) =>
        written("OfficeRecord", {
          Id: 1000 + skip + i,
          PersonId: 1,
          BodyId: 1,
          MemberType: "Selectperson",
          StartDate: "2010-01-02T00:00:00",
          EndDate: "2014-01-02T00:00:00",
        }),
      );
    w.here.asking = (address) => {
      serve?.(address);
      if (address.startsWith(`${API}officerecords`))
        w.here.pages.set(address, {
          type: "application/json",
          body: JSON.stringify(page(address.includes("skip=1000") ? 1000 : 0)),
        });
    };
    for (let id = 100; id < 115; id += 1)
      events.set(id, { BodyName: "Selectboard", Date: `${day(-id)}T00:00:00`, Time: null });
    // Stopped, so that nothing but the member's own call reads it.
    const { reading } = await w.done("bo", readFollowNow, { followed: one });
    assert.deepEqual([reading.settled, reading.asked, reading.because], [null, 3, "member_asked"]);
    await read(w);
    assert.equal(asked(w).length, 3);
    assert.equal((await progress(w))?.at, "meetings");
    w.moves("set_going", registerOf(one, { reads: w.kept.get(one)?.reads as never }));
    const whole = await read(w);
    assert.equal(whole.whole, true);
    assert.deepEqual(await progress(w), { at: "done", read: 15, listed: 15, more: false, whole: true });
    assert.equal(
      w.asked.filter((address) => address.includes("officerecords") && address.includes("skip=1000")).length,
      1,
    );
    // Seats whose terms ended before the days followed are nobody's to write.
    assert.equal(whole.handed?.lines, 0);
  },

  // canon:e7asd4 — How a follow's reads are taken and handed on
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "what the pages read already state of days added to the period is handed on, though they say nothing new": async (
    state,
    env,
  ) => {
    const { w, body, matters } = await followed(state, env);
    matters.set(31, { ...matters.get(31), EnactmentDate: "2025-06-01T00:00:00" });
    await read(w);
    const enacted = async () => (await happened(w, body)).filter(({ kind }) => kind === "enactment").length;
    assert.equal(await enacted(), 0);
    const reads = { of: "body", body, period: { from: "2025-01-01", until: null } } as const;
    w.moves("changed", registerOf(one, { reads }));
    assert.equal((await read(w, DAY)).handed?.written, 1);
    assert.equal(await enacted(), 1);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "the rows of the last whole reading are told as left out until another is, votes of a meeting with no day among them":
    async (state, env) => {
      const { w, votes, events } = await followed(state, env);
      await read(w);
      const whole = await left(w);
      const serve = w.here.asking;
      w.here.asking = (address) => {
        serve?.(address);
        if (address.startsWith(`${API}matters?`)) w.here.pages.set(address, { status: 500 });
      };
      votes.set(9, [{ Id: 41, PersonId: 1, ValueName: "Content" }]);
      const part = await read(w, DAY);
      assert.equal(part.whole, false);
      assert.deepEqual(await left(w), whole);
      w.here.asking = serve;
      events.set(5, { ...events.get(5), Date: null });
      // The list says otherwise of a recent meeting, whose records were read in the same reading: that is whole.
      assert.equal((await read(w, 2 * DAY)).whole, true);
      const keys = (await left(w)).map(([key, , why]) => `${key} ${why}`).sort();
      for (const key of ["event:5", "event_item:9", "vote:41"])
        assert.ok(keys.includes(`legistar:${key} word_unread`), `${key} of ${keys}`);
    },
});
