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
  transact,
} from "@civicsmith/kernel-store";
import { attest, chooseGoverning, holdEvent, readEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  CALENDAR_PACKAGE,
  declareProgression,
  type OverduePosition,
  overdueRaised,
  placeInStage,
  takeOutOfStage,
} from "../../contract.ts";
import { RAISED } from "../../src/tables.ts";
import {
  act,
  actor,
  datedFact,
  document,
  entity,
  event,
  fireOnce,
  heldApart,
  PROJECT_B,
  refusedWith,
  testClock,
  testimony,
  value,
  type World,
  world,
  writing,
  wrote,
} from "./support.ts";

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
    assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items, [], "not yet overdue on 21 December");
    w.clock.set(Date.UTC(2026, 11, 26, 3, 0));
    await fireOnce(w);
    assert.deepEqual(
      value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items,
      [],
      "26 December in universal time is still 25 December in Harbor Town: not overdue",
    );
    w.clock.set(Date.UTC(2026, 11, 26, 8, 30));
    const report = await fireOnce(w);
    assert.ok(report.ran.includes("overdue-scan" as never), "due again on the next local day");
    const raised = value(overdueRaised(w.calendar, w.ctx.ann, null, 10));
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
        removed: [],
      },
    ]);
    w.clock.set(Date.UTC(2026, 11, 27, 9, 0));
    await fireOnce(w);
    assert.equal(value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items.length, 1, "raised once");
    assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.ann, raised.next, 10)), { items: [], next: raised.next });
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
    const seen = value(overdueRaised(w.calendar, w.ctx.ann, null, 10));
    assert.deepEqual(
      seen.items.map((item) => [item.stage, item.derivation.from]),
      [["minutes", meeting.id]],
    );
    const unseen = value(overdueRaised(w.calendar, w.ctx.bo, null, 10));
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
      const page = (after: OverduePosition | null, ctx = w.ctx.bo) => value(overdueRaised(w.calendar, ctx, after, 1));
      const first = page(null);
      const second = page(first.next);
      const shown = [first, second].map((one) => one.items.map((item) => item.entity));
      assert.deepEqual(shown, [[councils[0]], [councils[2]]]);
      assert.deepEqual(page(second.next), { items: [], next: second.next });
      for (const { next } of [first, second]) assert.match(String(next), /^OVD-2026-[a-z0-9]{16}$/);
      const withheld = page(page(null, w.ctx.ann).next, w.ctx.ann);
      assert.deepEqual(withheld.items[0]?.entity, councils[1]);
      for (const position of [withheld.next, "OVD-2026-aaaaaaaaaaaaaaaa", "1"])
        refusedWith(overdueRaised(w.calendar, w.ctx.bo, position as OverduePosition, 1), "position_malformed");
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
    const { next } = value(overdueRaised(w.calendar, w.ctx.bo, null, 10));
    assert.notEqual(next, null);
    const goesOn = () => assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.bo, next, 10)), { items: [], next });
    for (const status of ["canceled", "postponed", "scheduled"]) {
      await wrote(w, setStatus, { event: meeting.id, status, attestation: testimony("The notice.") });
      goesOn();
    }
    const moved = testimony("It was held later.", "2026-12-20");
    const told = await wrote(w, attest, { event: meeting.id, attestation: moved });
    const governs = told.attestations.at(-1)?.id;
    await wrote(w, chooseGoverning, { event: meeting.id, attestation: governs, reason: "The later notice." });
    assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.bo, null, 10)).items, [], "its date was corrected");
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
      const { items, next } = value(overdueRaised(w.calendar, w.ctx.ann, null, 10));
      assert.equal(items.length, 1);
      assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.bo, null, 10)), { items: [], next: null });
      const refused = () => refusedWith(overdueRaised(w.calendar, w.ctx.bo, next, 10), "position_malformed");
      refused();
      await wrote(w, setStatus, { event: meeting.id, status: "canceled", attestation: testimony("The notice.") });
      refused();
      assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.ann, next, 10)), { items: [], next });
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
          value(overdueRaised(w.calendar, w.ctx.bo, after, limit));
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
    const before = value(overdueRaised(w.calendar, w.ctx.bo, null, 10));
    assert.ok(!(await fireOnce(w)).ran.includes("overdue-scan" as never), "nothing is due again that day");
    writing(s, (tx) => value(run(tx, sql`UPDATE ${RAISED} SET id = NULL, governing = NULL`)));
    assert.deepEqual(value(overdueRaised(w.calendar, w.ctx.bo, null, 10)), { items: [], next: null });
    assert.ok((await fireOnce(w)).ran.includes("overdue-scan" as never));
    const after = value(overdueRaised(w.calendar, w.ctx.bo, null, 10));
    assert.deepEqual(after.items, before.items);
    assert.match(String(after.next), /^OVD-2026-[a-z0-9]{16}$/);
    await wrote(w, setStatus, { event: meeting.id, status: "canceled", attestation: testimony("The notice.") });
    const gone = value(overdueRaised(w.calendar, w.ctx.bo, after.next, 10));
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
        value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items.map((item) => item.derivation.fromWhen.value);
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

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a stage overdue again from the same day, once a scan found its meeting off, is raised anew, and what was raised before stays left out":
    async (s) => {
      const { w, read, status, scan, bodies } = await twoOverdue(s);
      const [council, board] = bodies;
      const heard = read(null);
      assert.deepEqual(heard.told, [council, board]);
      for (const [off, day] of [
        ["canceled", 23],
        ["postponed", 25],
      ] as const) {
        await status(off);
        assert.deepEqual(read(null).told, [board]);
        await scan(day);
        await status("scheduled");
        assert.deepEqual(read(null).told, [board], "what was raised before stays left out");
        assert.deepEqual(read(heard.next).told, []);
        await scan(day + 1);
        assert.deepEqual(read(null).told, [board, council]);
      }
      const anew = read(heard.next);
      assert.deepEqual(anew.told, [council], "once, to a reader who went past what was raised before");
      await scan(28);
      assert.deepEqual(read(anew.next).told, [], "and only once");
      assert.deepEqual(read(null, w.ctx.bo).told, [board, council]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a stage whose meeting is off and on again between two scans is told to a reader whose position went past it": async (
    s,
  ) => {
    const { read, status, scan, bodies } = await twoOverdue(s);
    const [council, board] = bodies;
    await status("canceled");
    const past = read(null);
    assert.deepEqual(past.told, [board]);
    assert.deepEqual(read(past.next).told, []);
    await status("scheduled");
    const back = read(past.next);
    assert.deepEqual(back.told, [council]);
    assert.deepEqual(read(back.next), { told: [], next: back.next });
    await scan(23);
    assert.deepEqual(read(back.next).told, [], "it never ended, so nothing is raised anew");
    assert.deepEqual(read(null).told, [council, board]);
    await status("canceled");
    const off = read(null);
    await scan(24);
    await status("scheduled");
    assert.deepEqual(read(off.next).told, [], "ended by the scan");
    await scan(25);
    assert.deepEqual(read(off.next).told, [council], "and raised anew");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a meeting off and on again by what a member may not see leaves what they are told as it was": async (s) => {
    const { w, read, status, scan, bodies } = await twoOverdue(s);
    const [council, board] = bodies;
    const stated = async () => ({
      datedFact: (await datedFact(w, document(w, true), "2026-12-01")).id,
      passage: null,
    });
    const before = read(null, w.ctx.bo);
    await status("canceled", await stated());
    await scan(23);
    assert.deepEqual([read(null).told, read(null, w.ctx.bo)], [[board], before]);
    await status("scheduled", await stated());
    await scan(24);
    assert.deepEqual([read(null).told, read(null, w.ctx.bo)], [[board, council], before]);
    assert.deepEqual(read(before.next, w.ctx.bo).told, []);
    refusedWith(overdueRaised(w.calendar, w.ctx.bo, read(null).next, 10), "position_malformed");
  },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  "what was raised for an item taken out of its stage is left out, and raised anew by the scan after it is placed again":
    async (s) => {
      const { w, read, scan, bodies, meeting } = await twoOverdue(s);
      const [council, board] = bodies;
      const heard = read(null);
      const where = { progression: "meetings", entity: council, stage: "meeting", item: meeting, reason: "It is so." };
      await wrote(w, takeOutOfStage, where);
      assert.deepEqual(read(null).told, [board]);
      await wrote(w, placeInStage, where);
      assert.deepEqual(read(null).told, [board], "what was raised before stays left out");
      await scan(23);
      assert.deepEqual([read(null).told, read(heard.next).told], [[board, council], [council]]);
    },

  // canon:vh3ss6 — Each stage states what it presupposes, how many documents it holds, when its absence is overdue, and whether it is required
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a member who takes out an item is told no more of what was raised for it, though a scan ended it by what they may not see":
    async (s) => {
      const { w, read, status, scan, bodies, meeting } = await twoOverdue(s);
      const [council, board] = bodies;
      const heard = read(null, w.ctx.bo);
      await status("canceled", await limited(w));
      await scan(23);
      assert.deepEqual(read(null, w.ctx.bo), heard);
      const where = { progression: "meetings", entity: council, stage: "meeting", item: meeting, reason: "It is so." };
      await wrote(w, takeOutOfStage, where, w.ctx.bo);
      assert.deepEqual(read(null, w.ctx.bo).told, [board]);
      await scan(24);
      assert.deepEqual(read(null, w.ctx.bo).told, [board]);
      await wrote(w, placeInStage, where, w.ctx.bo);
      assert.deepEqual(read(null, w.ctx.bo).told, [board]);
      await scan(25);
      assert.deepEqual([read(null, w.ctx.bo).told, read(heard.next, w.ctx.bo).told], [[board, council], [council]]);
      assert.deepEqual(read(null).told, [board], "still canceled to whoever sees the document");
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a cancellation the whole team may read ends what was raised for everyone, whatever a limited document says of it before or after":
    async (s) => {
      const { w, read, status, scan, bodies } = await twoOverdue(s);
      const [council, board] = bodies;
      let heard = read(null, w.ctx.bo);
      let day = 22;
      for (const order of ["open first", "limited first"] as const) {
        const stated = [testimony("The notice."), await limited(w)];
        if (order === "limited first") stated.reverse();
        for (const attestation of stated) {
          await status("canceled", attestation);
          if (order === "limited first") await scan(++day);
        }
        if (order === "open first") await scan(++day);
        assert.deepEqual(read(null, w.ctx.bo).told, [board], order);
        await status("scheduled");
        assert.deepEqual(read(null, w.ctx.bo).told, [board], order);
        await scan(++day);
        const anew = read(heard.next, w.ctx.bo);
        assert.deepEqual([read(null, w.ctx.bo).told, anew.told], [[board, council], [council]], order);
        heard = anew;
      }
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a cancellation a member reads ends what they were told, though one they may not see was recorded after it before the scan":
    async (s) => {
      const { w, read, status, scan, bodies } = await twoOverdue(s);
      const [council, board] = bodies;
      const [heard, before] = [read(null), read(null, w.ctx.bo)];
      await status("canceled", await limited(w));
      await status("canceled", await limited(w, PROJECT_B), w.ctx.admin);
      await scan(23);
      assert.deepEqual([read(null).told, read(null, w.ctx.bo)], [[board], before]);
      await status("scheduled");
      assert.deepEqual(read(null).told, [board], "what has ended stays left out");
      await scan(24);
      assert.deepEqual([read(null).told, read(heard.next).told], [[board, council], [council]]);
      assert.deepEqual(read(null, w.ctx.bo), before);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "what ended by a cancellation stays ended once the document stating it is purged, and is raised anew": async (s) => {
    const { w, read, status, scan, bodies } = await twoOverdue(s);
    const [council, board] = bodies;
    const heard = read(null, w.ctx.bo);
    const notice = document(w);
    await status("canceled", { datedFact: (await datedFact(w, notice, "2026-12-01")).id, passage: null });
    await scan(23);
    await w.purgeBundle(notice);
    for (const ctx of [w.ctx.ann, w.ctx.bo]) assert.deepEqual(read(null, ctx).told, [board]);
    await scan(24);
    for (const ctx of [w.ctx.ann, w.ctx.bo])
      assert.deepEqual([read(null, ctx).told, read(heard.next, ctx).told], [[board, council], [council]]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "what a limited cancellation ended stays ended once its document is purged, to whoever could see it and to no other":
    async (s) => {
      const { w, read, status, scan, bodies } = await twoOverdue(s);
      const [council, board] = bodies;
      const [heard, before] = [read(null), read(null, w.ctx.bo)];
      const cancel = async (day: number) => {
        const notice = document(w, true);
        await status("canceled", { datedFact: (await datedFact(w, notice, "2026-12-01")).id, passage: null });
        await scan(day);
        return notice;
      };
      await w.purgeBundle(await cancel(23));
      assert.deepEqual([read(null).told, read(null, w.ctx.bo)], [[board], before]);
      await scan(24);
      const anew = read(heard.next);
      assert.deepEqual([read(null).told, anew.told], [[board, council], [council]]);
      assert.deepEqual(read(null, w.ctx.bo), before);
      const notice = await cancel(25);
      await status("scheduled");
      await scan(26);
      const again = read(anew.next);
      assert.deepEqual(again.told, [council]);
      await w.purgeBundle(notice);
      assert.deepEqual(read(again.next), { told: [], next: again.next }, "a position given is good still");
      assert.deepEqual(read(anew.next), again);
      refusedWith(overdueRaised(w.calendar, w.ctx.bo, again.next, 10), "position_malformed");
    },

  // canon:kgagp5 — An expected document that has not appeared by its due date is a dated fact about the body
  "a stage in which a limited document stood is raised once that is purged, to whoever saw it there and read on":
    async (s) => {
      const w = await world(s);
      await minutesFlow(w);
      const place = (entity: string, stage: string, item: string) =>
        wrote(w, placeInStage, { progression: "meetings", entity, stage, item, reason: "It is so." });
      const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
      for (const body of [council, board]) await place(body, "meeting", (await event(w, "meeting", "2026-12-01")).id);
      const minutes = document(w, true);
      await place(council, "minutes", minutes);
      await fireOnce(w);
      const read = (after: OverduePosition | null, ctx = w.ctx.ann) => {
        const { items, next } = value(overdueRaised(w.calendar, ctx, after, 10));
        return { told: items.map((one) => one.entity), next };
      };
      const [heard, before] = [read(null), read(null, w.ctx.bo)];
      assert.deepEqual([heard.told, before.told], [[board], [council, board]]);
      await w.purgeBundle(minutes);
      assert.deepEqual(read(null).told, [board]);
      w.clock.set(Date.UTC(2026, 11, 23, 9, 0));
      await fireOnce(w);
      assert.deepEqual([read(heard.next).told, read(null, w.ctx.bo)], [[council], before]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what was raised ends for a member who reads that a meeting moved and not to which day, and is raised anew, whatever day a limited document gives":
    async (s) => {
      const { w, read, status, scan, bodies, meeting } = await twoOverdue(s);
      const [council, board] = bodies;
      const { attestations } = value(await act(w, readEvent, { event: meeting }));
      let heard = read(null, w.ctx.bo);
      let day = 22;
      const governs = (attestation: string | undefined) =>
        wrote(w, chooseGoverning, { event: meeting, attestation, reason: "It is the day." });
      for (const hidden of ["2026-12-05", "2026-12-01"]) {
        const fact = await datedFact(w, document(w, true), hidden);
        const told = await wrote(w, attest, { event: meeting, attestation: { datedFact: fact.id, passage: null } });
        await governs(told.attestations.find(({ by }) => "datedFact" in by && by.datedFact === fact.id)?.id);
        await status("rescheduled");
        const { when, putOff } = value(await act(w, readEvent, { event: meeting }, w.ctx.bo));
        assert.deepEqual([when?.value, putOff], ["2026-12-01", true], hidden);
        await scan(++day);
        assert.deepEqual(read(null, w.ctx.bo).told, [board], hidden);
        await governs(attestations[0]?.id);
        await status("scheduled");
        assert.deepEqual(read(null, w.ctx.bo).told, [board], hidden);
        await scan(++day);
        const anew = read(heard.next, w.ctx.bo);
        assert.deepEqual([anew.told, read(null, w.ctx.bo).told], [[council], [board, council]], hidden);
        heard = anew;
      }
    },

  // canon:56px7a — No test depends on load, and load on a copy never causes an error
  "a meeting put off again and again by limited documents keeps no other stage from being raised": async (s) => {
    const { w, read, status, scan, bodies } = await twoOverdue(s);
    const [council, board] = bodies;
    const before = read(null, w.ctx.bo);
    for (let count = 0; count < 12; count++) await status("postponed", await limited(w));
    await status("rescheduled", await limited(w));
    const school = await entity(w, "body", "School Board");
    const item = (await event(w, "meeting", "2026-12-12")).id;
    const where = { progression: "meetings", entity: school, stage: "meeting", item, reason: "It is so." };
    await wrote(w, placeInStage, where);
    await scan(23);
    assert.deepEqual(read(before.next, w.ctx.bo).told, [school]);
    assert.deepEqual(
      [read(null).told, read(null, w.ctx.bo).told],
      [
        [board, school],
        [council, board, school],
      ],
    );
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:m3nb22 — A count is a disclosure
  "what a member is told is raised by what they see alone: a limited document in the stage or canceling the meeting changes nothing":
    async (s) => {
      const w = await world(s);
      await minutesFlow(w);
      const place = async (entity: string, stage: string, item: string) => {
        const where = { progression: "meetings", entity, stage, item, reason: "It is so." };
        await wrote(w, placeInStage, where);
        return where;
      };
      const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
      const [meeting, other] = [await event(w, "meeting", "2026-12-01"), await event(w, "meeting", "2026-12-01")];
      await place(council, "meeting", meeting.id);
      await place(board, "meeting", other.id);
      const hidden = await place(council, "minutes", document(w, true));
      await wrote(w, setStatus, { event: other.id, status: "canceled", attestation: await limited(w) });
      await fireOnce(w);
      const read = (ctx = w.ctx.bo) => {
        const { items, next } = value(overdueRaised(w.calendar, ctx, null, 10));
        return { told: items.map((one) => [one.entity, one.day]), next };
      };
      const before = read();
      assert.deepEqual(before.told, [
        [council, "2026-12-21"],
        [board, "2026-12-21"],
      ]);
      assert.deepEqual(read(w.ctx.ann).told, []);
      await wrote(w, takeOutOfStage, hidden);
      w.clock.set(Date.UTC(2026, 11, 23, 9, 0));
      await fireOnce(w);
      assert.deepEqual(read(), before);
      assert.deepEqual(read(w.ctx.ann).told, [[council, "2026-12-23"]]);
      // Canceled openly, a scan between, and on again by a limited document: off to whoever may not see that, and not
      // joined to their position.
      await wrote(w, setStatus, { event: meeting.id, status: "canceled", attestation: testimony("The notice.") });
      w.clock.set(Date.UTC(2026, 11, 24, 9, 0));
      await fireOnce(w);
      await wrote(w, setStatus, { event: meeting.id, status: "scheduled", attestation: await limited(w) });
      w.clock.set(Date.UTC(2026, 11, 25, 9, 0));
      await fireOnce(w);
      const after = read();
      assert.deepEqual(after.told, [[board, "2026-12-21"]]);
      assert.match(String(after.next), /^OVD-2026-[a-z0-9]{16}$/);
      assert.deepEqual(read(w.ctx.ann).told, [[council, "2026-12-25"]]);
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
        value(overdueRaised(w.calendar, ctx, null, 10)).items.map((item) => item.derivation.fromWhen.value);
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
      value(overdueRaised(w.calendar, w.ctx.ann, null, 10)).items.map(({ derivation }) => [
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
  "what was raised, as held before what is raised had ids, reads on after it": async (s) => {
    const randomness = { fill: (bytes: Uint8Array) => crypto.getRandomValues(bytes) };
    const opened = () => value(openStore(s.storage, value(parseStoreName("harbor-team")), testClock(), randomness));
    // The table as its first step made it.
    const raised = value(
      declareTable({ ...RAISED, migrations: RAISED.migrations.slice(0, 1) } as Parameters<typeof declareTable>[0]),
    );
    const tables = CALENDAR_PACKAGE.tables.map((one) => (one === RAISED ? raised : one));
    const before = value(bindPackage(opened(), { ...CALENDAR_PACKAGE, tables }));
    const day = (date: string) => `{"precision":"day","value":"${date}","zone":"America/Los_Angeles"}`;
    const derivation = `{"due":${day("2026-11-06")},"from":"EVT-2026-a","fromWhen":${day("2026-10-31")},"timing":{"amount":5,"due":"after","unit":"business_days"}}`;
    value(
      transact(
        before,
        { producedBy: { component: CALENDAR_PACKAGE.name, version: "test" }, actor: actor("ann") },
        (tx) => {
          const row = sql`INSERT INTO ${raised} (progression, entity, stage, due, day, derivation) VALUES (${"meetings"}, ${"ENT-2026-1"}, ${"minutes"}, ${"2026-11-06"}, ${"2026-11-07"}, ${derivation})`;
          value(run(tx, row));
          return { ok: true as const, value: null };
        },
      ),
    );
    const after = value(bindPackage(opened(), CALENDAR_PACKAGE));
    assert.deepEqual(value(read(after, sql`SELECT position, counted, derivation FROM ${RAISED}`)), [
      { position: 1, counted: `["EVT-2026-a",${day("2026-10-31")},"2026-11-06"]`, derivation },
    ]);
    assert.deepEqual(value(read(after, sql`SELECT id, governing FROM ${RAISED}`)), [{ id: null, governing: null }]);
  },
});

/** Two bodies' minutes overdue and raised, the first body's meeting to be stated on or off: what a call is told after
 *  a position, by body, and a scan on a day of December. */
async function twoOverdue(s: DurableObjectState) {
  const w = await world(s);
  await minutesFlow(w);
  const [council, board] = [await entity(w, "body", "Harbor Council"), await entity(w, "body", "Parks Board")];
  const [meeting, other] = [await event(w, "meeting", "2026-12-01"), await event(w, "meeting", "2026-12-01")];
  for (const [body, item] of [
    [council, meeting.id],
    [board, other.id],
  ])
    await wrote(w, placeInStage, {
      progression: "meetings",
      entity: body,
      stage: "meeting",
      item,
      reason: "It is so.",
    });
  await fireOnce(w);
  return {
    w,
    bodies: [council, board] as const,
    meeting: meeting.id,
    read: (after: OverduePosition | null, ctx = w.ctx.ann) => {
      const { items, next } = value(overdueRaised(w.calendar, ctx, after, 10));
      return { told: items.map((one) => one.entity), next };
    },
    status: (status: string, attestation: object = testimony("The notice says so."), ctx = w.ctx.ann) =>
      wrote(w, setStatus, { event: meeting.id, status, attestation }, ctx),
    scan: async (day: number) => {
      w.clock.set(Date.UTC(2026, 11, day, 9, 0));
      await fireOnce(w);
    },
  };
}

/** An attestation resting on a document limited to project A, or to the one named, stating the day the meetings here are
 *  held on. */
const limited = async (w: World, to: true | typeof PROJECT_B = true) => ({
  datedFact: (await datedFact(w, document(w, to), "2026-12-01", "meeting", "B", 1, w.ctx.admin)).id,
  passage: null,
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
