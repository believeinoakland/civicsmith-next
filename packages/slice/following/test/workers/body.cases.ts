// A public body followed over a period: its records asked for one by one, what they state handed to the packages that
// hold events and lines, those left out kept with why, and what is not asked for again.
import assert from "node:assert/strict";
import { linesOf } from "@civicsmith/substrate-organisations";
import { eventsFor } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  changeFollow,
  compareVersions,
  type FollowSubject,
  follows,
  readFollowNow,
  rowsLeftOut,
} from "../../contract.ts";
import { item, lists, matter, meeting, rows, seat, vote } from "./pages.ts";
import { DAY, entity, following, HOUR, looksAt, paged, readings, SETTINGS, type World, world } from "./support.ts";

const FROM = "2026-12-01";
const MET = 9451;
const NEXT = 9500;
const ITEM = 232594;
const MATTER = 36813;

/** The council, which met once and meets again, with one item that passed and two members who voted on it. */
async function council(w: World) {
  const body = await entity(w, "body", "The Council", "1");
  const fife = await entity(w, "person", "Carroll Fife", "734");
  const passed = {
    EventItemMatterId: MATTER,
    EventItemPassedFlag: 1,
    EventItemMoverId: 734,
    EventItemSeconderId: 1012,
  };
  w.pages.set(lists.meetings("1", FROM), rows(meeting(MET, 1, "2026-12-16"), meeting(NEXT, 1, "2027-01-06")));
  w.pages.set(lists.items(MET), rows(item(ITEM, MET, passed), item(ITEM + 1, MET, { EventItemTitle: "Roll call" })));
  w.pages.set(lists.items(NEXT), rows());
  w.pages.set(lists.votes(ITEM), rows(vote(1, ITEM, 734), vote(2, ITEM, 1012)));
  w.pages.set(lists.matters("1", FROM), rows(matter(MATTER, 1)));
  w.pages.set(lists.matter(MATTER), { type: "application/json", body: JSON.stringify(matter(MATTER, 1)) });
  w.pages.set(
    lists.seats("1"),
    rows(seat(1, 1, 734, "2023-01-03", "2027-01-04"), seat(2, 1, 1012, "2025-01-06", "2029-01-08")),
  );
  const subject: FollowSubject = { of: "body", body, period: { from: FROM, until: null } };
  return { body, fife, subject };
}
const events = async (w: World, body: string) =>
  (await w.done("ann", eventsFor, { entity: body, kinds: null, from: null, to: null, after: null, limit: 50 })).items;

export const Cases = casesObject({
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  // canon:v4vvtc — What is followed, and how each is read
  "a body's meetings, votes and seats are written from its own records, and nobody by name alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { body, fife, subject } = await council(w);
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    const [first] = await readings(w, follow);
    assert.deepEqual([first?.whole, first?.asked], [true, 7], JSON.stringify(await looksAt(w, follow)));
    assert.deepEqual(first?.handed, { written: 3, moved: 0, lines: 1, leftOut: 3 });
    const [met, vote, next] = [...(await events(w, body))].sort((a, b) =>
      String(a.when?.value ?? "2026-12-17").localeCompare(String(b.when?.value ?? "2026-12-17")),
    );
    assert.deepEqual(
      [met?.kind, met?.when?.value, next?.when?.value],
      ["meeting", "2026-12-16T16:00", "2027-01-06T16:00"],
    );
    assert.deepEqual([vote?.kind, vote?.within], ["vote", met?.id]);
    assert.deepEqual(
      vote?.participants.map(({ entity: who, role, vote: how }) => [who, role, how]),
      [
        [fife, "mover", null],
        [fife, "voted", "aye"],
      ],
    );
    const lines = await w.done("ann", linesOf, {
      entity: body,
      kinds: null,
      direction: "to",
      withdrawn: false,
      after: null,
      limit: 9,
    });
    assert.deepEqual(
      lines.items.map(({ from, kind }) => [JSON.stringify(from).includes(fife), kind]),
      [[true, "holds"]],
    );
    const left = await w.done("ann", rowsLeftOut, { follow, ...paged });
    assert.deepEqual(
      left.items.map(({ names, why }) => [names, why]),
      [
        ["1012", "nobody_registered"],
        ["1012", "nobody_registered"],
        ["1012", "nobody_registered"],
      ],
    );
    const [held] = (await w.done("ann", follows, { which: "all", of: "body", project: null, about: body, ...paged }))
      .items;
    assert.deepEqual(held?.progress, { at: "done", read: 2, listed: 2, more: false, whole: true });

    // Once she is registered, the next whole reading hands on what named her.
    const unger = await entity(w, "person", "Zac Unger", "1012");
    await w.pass(DAY);
    const later = (await readings(w, follow)).at(-1);
    assert.deepEqual([later?.whole, later?.brought, later?.handed?.leftOut, later?.handed?.lines], [true, 0, 0, 1]);
    assert.deepEqual((await w.done("ann", rowsLeftOut, { follow, ...paged })).items, []);
    const [voted] = (await events(w, body)).filter(({ kind }) => kind === "vote");
    assert.equal(voted?.participants.filter(({ entity: who }) => who === unger).length, 2);
  },

  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  "a vote and a seat's end that the source now states otherwise are corrected, and told in the reading": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { body, fife, subject } = await council(w);
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    w.pages.set(lists.votes(ITEM), rows(vote(1, ITEM, 734, "No"), vote(2, ITEM, 1012)));
    w.pages.set(lists.seats("1"), rows(seat(1, 1, 734, "2023-01-03", "2026-12-31")));
    const met = meeting(MET, 1, "2026-12-16", { EventLastModifiedUtc: "2026-12-22T10:00:00.000" });
    w.pages.set(lists.meetings("1", FROM), rows(met, meeting(NEXT, 1, "2027-01-06")));
    // An item's votes are asked for again once in thirty days: as though those had passed.
    w.state.storage.sql.exec("UPDATE corpus__slice_following__seen SET asked_ms = 0");
    await w.pass(DAY);
    const last = (await readings(w, follow)).at(-1);
    assert.deepEqual(
      [last?.handed?.written, last?.handed?.moved, last?.handed?.lines],
      [0, 1, 1],
      JSON.stringify(last),
    );
    const [voted] = (await events(w, body)).filter(({ kind }) => kind === "vote");
    assert.deepEqual(
      voted?.participants.map(({ entity: who, role, vote: how }) => [who, role, how]),
      [
        [fife, "mover", null],
        [fife, "voted", "no"],
      ],
    );
    const lines = await w.done("ann", linesOf, {
      entity: body,
      kinds: null,
      direction: "to",
      withdrawn: true,
      after: null,
      limit: 9,
    });
    assert.deepEqual(
      lines.items.map(({ valid, withdrawn }) => [valid.valid.to, withdrawn?.replacedBy ?? null]),
      [
        ["2027-01-04", lines.items[1]?.id],
        ["2026-12-31", null],
      ],
    );
  },

  // canon:fn7snk — When a re-import moves event dates, each dependent finding is flagged, never rewritten silently
  // canon:cfje48 — The machine writes events by itself only from a source's own rows, with the source's own identifiers, for a body and period a member follows
  "a meeting put on another day moves its event, and what reads as before is not asked for again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { body, subject } = await council(w);
    const past = { ...subject, period: { from: "2026-06-01", until: null } } as FollowSubject;
    const OLD = 9000;
    const old = meeting(OLD, 1, "2026-06-02");
    const now = [meeting(MET, 1, "2026-12-16"), meeting(NEXT, 1, "2027-01-06")] as const;
    w.pages.set(lists.meetings("1", "2026-06-01"), rows(old, ...now));
    w.pages.set(lists.items(OLD), rows());
    w.pages.set(lists.matters("1", "2026-06-01"), rows());
    const { follow } = await following(w, "ann", past);
    await w.wake();
    await w.pass(4 * HOUR);
    const times = (address: string) => w.asked.filter((one) => one === address).length;
    assert.deepEqual([times(lists.items(OLD)), times(lists.items(MET))], [1, 1]);
    w.pages.set(
      lists.meetings("1", "2026-06-01"),
      rows(old, now[0], meeting(NEXT, 1, "2027-01-13", { EventLastModifiedUtc: "2026-12-22T10:00:00.000" })),
    );
    await w.pass(DAY);
    const second = (await readings(w, follow)).at(-1);
    assert.deepEqual([second?.whole, second?.handed?.moved], [true, 1], JSON.stringify(second));
    assert.deepEqual(
      [times(lists.items(OLD)), times(lists.items(MET))],
      [1, 2],
      "an old meeting is taken as last read",
    );
    const days = (await events(w, body)).map(({ when }) => String(when?.value).slice(0, 10));
    assert.ok(days.includes("2027-01-13") && !days.includes("2027-01-06"), days.join());
    const { version } = (await w.done("ann", follows, { which: "all", of: null, project: null, about: null, ...paged }))
      .items[0] as never as { version: string };
    const later = { ...subject, period: { from: "2026-12-01", until: "2026-12-31" } } as FollowSubject;
    const changed = await w.done("ann", changeFollow, { follow, version, subject: later, settings: SETTINGS });
    assert.deepEqual(changed.subject, later);
    const [one] = await looksAt(w, follow);
    const versions = { follow, before: one?.document ?? "", after: one?.document ?? "", position: null, limit: 1 };
    assert.equal(await w.refused("ann", compareVersions, versions), "not_of_that_kind");
  },

  // canon:padczr — Fetches keep no faster than a person's own pace per host, as a courtesy, and learn another party's capacity only by being refused
  "a member's own call reads a body's first records, and the rest go on at the follow's turns, as the member behind it":
    async (state, env) => {
      const w = await world(state, env, { appetite: 1 });
      const { subject } = await council(w);
      const { follow } = await following(w, "ann", subject);
      const { reading } = await w.done("bo", readFollowNow, { followed: follow });
      assert.deepEqual([reading.whole, reading.settled, reading.as], [false, null, "bo"]);
      await w.wake();
      await w.pass(HOUR);
      const [whole, ...others] = await readings(w, follow);
      assert.deepEqual([whole?.reading, whole?.whole, others.length], [reading.reading, true, 0]);
      const members = new Set((await looksAt(w, follow)).map(({ as }) => as));
      assert.deepEqual([...members], ["bo", "ann"]);
    },

  "where the profiles give no words for a vote, the votes are left out and say so": async (state, env) => {
    const w = await world(state, env, { voteless: true });
    const { body, subject } = await council(w);
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    const left = (await w.done("ann", rowsLeftOut, { follow, ...paged })).items;
    assert.equal(left.filter(({ why }) => why === "word_unread").length, 2);
    const [vote] = (await events(w, body)).filter(({ kind }) => kind === "vote");
    assert.deepEqual(
      vote?.participants.map(({ role }) => role),
      ["mover"],
    );
  },

  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  "a list served a page at a time is read to its end, and a meeting called off is an event that was": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { body, subject } = await council(w);
    const off = meeting(NEXT, 1, "2027-01-06", { EventBodyName: "City Council - CANCELLED" });
    w.pages.set(lists.meetings("1", FROM), rows(off));
    const seats = lists.seats("1");
    const others = Array.from({ length: 1000 }, (_, n) => seat(100 + n, 2, 734, "2023-01-03", "2027-01-04"));
    w.pages.set(seats, rows(...others));
    w.pages.set(`${seats}?$skip=1000`, rows(seat(1, 1, 734, "2023-01-03", "2027-01-04")));
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    const [first] = await readings(w, follow);
    assert.deepEqual([first?.whole, first?.handed?.lines], [true, 1], JSON.stringify(first));
    const [met] = (await events(w, body)).filter(({ kind }) => kind === "meeting");
    assert.equal(met?.status, "canceled");
  },

  // canon:e7asd4 — How a follow's reads are taken and handed on
  // canon:j2vacr — A detected change or removal sets the source's status and flags everything that cites the document
  "a matter's own status is its normal business, until it is enacted": async (state, env) => {
    const w = await world(state, env);
    const { subject } = await council(w);
    const serve = (more: Record<string, string>) => {
      const one = matter(MATTER, 1, more);
      w.pages.set(lists.matters("1", FROM), rows(one));
      w.pages.set(lists.matter(MATTER), { type: "application/json", body: JSON.stringify(one) });
    };
    serve({ MatterStatusName: "Agenda Ready" });
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    const judged = async (more: Record<string, string>) => {
      serve(more);
      await w.pass(DAY);
      const own = (await looksAt(w, follow)).filter(({ address }) => address === lists.matter(MATTER));
      const last = own.at(-1);
      return [own.length, last?.found.found === "changed" ? last.found.judged : last?.found.found, last?.wrote];
    };
    // What the list says as before is asked for again once in thirty days: as though those had passed.
    w.state.storage.sql.exec("UPDATE corpus__slice_following__seen SET asked_ms = 0");
    assert.deepEqual(await judged({ MatterStatusName: "In Committee" }), [2, "routine", null]);
    const enacted = { MatterEnactmentNumber: "13901", MatterEnactmentDate: "2027-01-20T00:00:00" };
    assert.deepEqual(await judged({ MatterStatusName: "Passed", ...enacted }), [3, "routine", null]);
    assert.deepEqual(await judged({ MatterStatusName: "Vetoed", ...enacted }), [4, "changed", "modified"]);
  },

  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  // canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
  "a seat or a meeting listed twice alike is one, and one listed as saying two things is left out": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { body, subject } = await council(w);
    const [one, other] = [seat(1, 1, 734, "2023-01-03", "2027-01-04"), seat(2, 1, 734, "2019-01-07", "2023-01-02")];
    w.pages.set(lists.seats("1"), rows(one, one, other, seat(2, 1, 734, "2019-01-07", "2022-06-30")));
    const met = meeting(MET, 1, "2026-12-16");
    w.pages.set(
      lists.meetings("1", FROM),
      rows(met, met, meeting(NEXT, 1, "2027-01-06"), meeting(NEXT, 1, "2027-01-07")),
    );
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    const [first] = await readings(w, follow);
    assert.equal(first?.handed?.lines, 1, JSON.stringify(first));
    const meetings = (await events(w, body)).filter(({ kind }) => kind === "meeting");
    assert.deepEqual(
      meetings.map(({ when }) => when?.value),
      ["2026-12-16T16:00"],
    );
    const left = (await w.done("ann", rowsLeftOut, { follow, ...paged })).items;
    assert.equal(left.filter(({ why }) => why === "refused").length, 2);
  },

  // canon:gadwf3 — The machine writes lines by itself only where an identifier backs the row
  "a member named by no number is left out as that, and so is a seat that the lines do not take": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { subject } = await council(w);
    w.pages.set(lists.items(MET), rows(item(ITEM, MET, { EventItemPassedFlag: 1, EventItemMover: "Fife" })));
    w.pages.set(lists.votes(ITEM), rows());
    w.pages.set(lists.seats("1"), rows(seat(1, 1, 734, "2027-01-04", "2023-01-03")));
    const { follow } = await following(w, "ann", subject);
    await w.wake();
    await w.pass(4 * HOUR);
    const left = (await w.done("ann", rowsLeftOut, { follow, ...paged })).items;
    assert.deepEqual(left.map(({ names, why }) => [names, why]).sort(), [
      [null, "name_alone"],
      [null, "refused"],
    ]);
  },
});
