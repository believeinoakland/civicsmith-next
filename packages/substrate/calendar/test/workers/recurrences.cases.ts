// A body's recurrences on this copy, and its expected meetings against the meetings held.
import assert from "node:assert/strict";
import { addParticipant, attest, chooseGoverning, type Event, holdEvent, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { expectedMeetings, holdRecurrence, withdrawRecurrence } from "../../contract.ts";
import {
  act,
  datedFact,
  document,
  entity,
  event,
  onPage,
  refusedWith,
  testimony,
  value,
  type World,
  world,
  wrote,
} from "./support.ts";

const PROFILE_PATH = "test-harbor/recurrences/body=Harbor%20Council,dtstart=2026-01-13T19%3A00";

/** An event of the kind given said to concern the target only by a document Bo may not see, attested and governed by
 *  a public document's fact of the date given, so Bo sees the event and its when, but not what it concerns. */
async function hiddenlyConcerning(w: World, kind: string, target: string, date: string): Promise<Event> {
  const secret = await datedFact(w, document(w, true), date);
  const held = await wrote(w, holdEvent, {
    kind,
    status: "scheduled",
    attestation: { datedFact: secret.id, passage: null },
    where: null,
    concerns: [target],
    within: null,
  });
  const open = await datedFact(w, document(w), date);
  const attested = await wrote(w, attest, { event: held.id, attestation: { datedFact: open.id, passage: null } });
  const public_ = attested.attestations.find((a) => "datedFact" in a.by && a.by.datedFact === open.id)?.id;
  const chosen = await wrote(w, chooseGoverning, { event: held.id, attestation: public_, reason: "The public copy." });
  return chosen.event;
}

/** A public event of the kind given in which the entity takes part in the role given only through an attestation of a
 *  document Bo may not see. */
async function hiddenlyNaming(w: World, kind: string, who: string, role: string, date: string): Promise<Event> {
  const held = await event(w, kind, date);
  const secret = await datedFact(w, document(w, true), date);
  const named = await wrote(w, attest, { event: held.id, attestation: { datedFact: secret.id, passage: null } });
  await wrote(w, addParticipant, {
    event: held.id,
    entity: who,
    role,
    attestation: named.attestations.find((a) => "datedFact" in a.by)?.id,
    vote: null,
  });
  return held;
}

export const Cases = casesObject({
  // canon:960hvr — A shipped profile names bodies by its own names, and a recurrence observed on a copy resolves to that copy's entity
  // canon:1c53r8 — Absence is never an event
  // canon:r6qz6p — A statement of absence names the search level it was found at
  "a profile's recurrence resolved to this copy's body expands to its expected meetings, each matched to the meeting held that day or absent":
    async (s) => {
      const w = await world(s);
      const council = await entity(w, "body", "Harbor Council");
      const held = await wrote(w, holdRecurrence, {
        body: council,
        rule: "FREQ=MONTHLY;BYDAY=2TU",
        start: "2026-01-13T19:00",
        zone: "America/Los_Angeles",
        from: { profile: PROFILE_PATH },
      });
      assert.deepEqual([held.body, held.from, held.by], [council, { profile: PROFILE_PATH }, "ann"]);
      const met = await event(w, "meeting", "2026-11-10T19:00", [council]);
      const extra = await event(w, "meeting", "2026-11-20", [council]);
      const read = value(
        await act(w, expectedMeetings, { body: council, from: "2026-11-01", to: "2026-12-31", sight: "own" }),
      );
      assert.deepEqual(
        read.expected.map((x) => [x.instance.value, x.meeting]),
        [
          ["2026-11-10T19:00", met.id],
          ["2026-12-08T19:00", null],
        ],
      );
      assert.deepEqual(read.unexpected, [extra.id]);
      assert.deepEqual(
        [read.level, read.truncated, read.recurrences, read.from, read.to],
        ["meaning", false, [held.id], "2026-11-01", "2026-12-31"],
      );
      const withdrawn = await wrote(w, withdrawRecurrence, {
        recurrence: held.id,
        reason: "The council moved to Thursdays.",
      });
      assert.deepEqual(withdrawn, { recurrence: held.id });
      assert.deepEqual(
        value(await act(w, expectedMeetings, { body: council, from: "2026-11-01", to: "2026-12-31", sight: "own" }))
          .expected,
        [],
      );
      refusedWith(await act(w, withdrawRecurrence, { recurrence: held.id, reason: "Again." }), "recurrence_unknown");
      refusedWith(
        await act(w, withdrawRecurrence, { recurrence: "rec-404", reason: "x" }, w.ctx.sessionless),
        "not_a_member",
      );
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  "a meeting canceled or put off was held on no day, the one expected or another": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, holdRecurrence, {
      body: council,
      rule: "FREQ=MONTHLY;BYDAY=2TU",
      start: "2026-01-13T19:00",
      zone: "America/Los_Angeles",
      from: { profile: PROFILE_PATH },
    });
    const postponed = await event(w, "meeting", "2026-12-08T19:00", [council], "postponed");
    await event(w, "meeting", "2026-12-10", [council], "canceled");
    for (const sight of ["own", "team"]) {
      const asked = { body: council, from: "2026-12-01", to: "2026-12-31", sight };
      const read = value(await act(w, expectedMeetings, asked));
      assert.deepEqual(
        [read.expected.map((x) => [x.meeting, x.held]), read.unexpected],
        [[[postponed.id, false]], []],
        sight,
      );
    }
  },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:1c53r8 — Absence is never an event
  // canon:m3nb22 — A count is a disclosure
  "a meeting moved from its expected day or canceled on it is named there as not held, by what each sight sees of it":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Parks Board");
      await wrote(w, holdRecurrence, {
        body: board,
        rule: "FREQ=WEEKLY;BYDAY=TH",
        start: "2026-12-03",
        zone: "America/Los_Angeles",
        from: { observed: onPage(document(w), 1) },
      });
      const meeting = async (day: string, status?: string) => (await event(w, "meeting", day, [board], status)).id;
      const move = async (id: string, attestation: unknown) => {
        const { statusBy } = await wrote(w, setStatus, { event: id, status: "rescheduled", attestation });
        await wrote(w, chooseGoverning, { event: id, attestation: statusBy, reason: "The new day." });
        return id;
      };
      const toAnother = await move(await meeting("2026-12-03"), testimony("I was told.", "2026-12-08"));
      const toNext = await move(await meeting("2026-12-10"), testimony("I was told.", "2026-12-17"));
      const canceled = await meeting("2026-12-24", "canceled");
      const secret = await datedFact(w, document(w, true), "2026-12-29");
      const secretly = await move(await meeting("2026-12-31"), { datedFact: secret.id, passage: null });
      const toTaken = await move(await meeting("2027-01-07"), testimony("I was told.", "2027-01-14"));
      const taking = await meeting("2027-01-14");
      const read = async (sight: string, ctx = w.ctx.ann) => {
        const asked = { body: board, from: "2026-12-01", to: "2027-01-21", sight };
        const { expected, unexpected } = value(await act(w, expectedMeetings, asked, ctx));
        return [expected.map((one) => [one.instance.value, one.meeting, one.held]), unexpected];
      };
      const seeing = (held: boolean) => [
        [
          ["2026-12-03", toAnother, false],
          ["2026-12-10", toNext, false],
          ["2026-12-17", toNext, true],
          ["2026-12-24", canceled, false],
          ["2026-12-31", secretly, held],
          ["2027-01-07", toTaken, false],
          ["2027-01-14", taking, true],
          ["2027-01-21", null, false],
        ],
        [],
      ];
      assert.deepEqual(await read("own"), seeing(false));
      assert.deepEqual(await read("own", w.ctx.bo), seeing(true), "Bo is told nothing of the move he can't see");
      assert.deepEqual(await read("team"), seeing(true), "nor is the team, though the caller sees it");
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:1c53r8 — Absence is never an event
  "a meeting moved between two days of the recurrence's zone is named at each, though they are one day in the team's zone":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Parks Board");
      await wrote(w, holdRecurrence, {
        body: board,
        rule: "FREQ=WEEKLY;BYDAY=TU,WE",
        start: "2026-12-08",
        zone: "UTC",
        from: { observed: onPage(document(w), 1) },
      });
      /** Holds a meeting at the first of the times, all in the team's zone, and moves it to each of the others. */
      const moved = async (first: string, ...others: readonly string[]) => {
        const { id } = await event(w, "meeting", first, [board]);
        for (const time of others) {
          const attestation = testimony("I was told.", time);
          const { statusBy } = await wrote(w, setStatus, { event: id, status: "rescheduled", attestation });
          await wrote(w, chooseGoverning, { event: id, attestation: statusBy, reason: "The new time." });
        }
        return id;
      };
      const once = await moved("2026-12-08T10:00", "2026-12-08T20:00");
      const twice = await moved("2026-12-15T10:00", "2026-12-15T20:00", "2026-12-18T10:00");
      for (const sight of ["own", "team"]) {
        const asked = { body: board, from: "2026-12-08", to: "2026-12-18", sight };
        const { expected, unexpected } = value(await act(w, expectedMeetings, asked));
        assert.deepEqual(
          [expected.map((one) => [one.instance.value, one.meeting, one.held]), unexpected],
          [
            [
              ["2026-12-08", once, false],
              ["2026-12-09", once, true],
              ["2026-12-15", twice, false],
              ["2026-12-16", twice, false],
            ],
            [],
          ],
          sight,
        );
      }
    },

  // canon:1c53r8 — Absence is never an event
  "where two recurrences expect one day, neither reads as an absence while a meeting was held or was to be on it":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Parks Board");
      for (const rule of ["FREQ=WEEKLY;BYDAY=TH", "FREQ=WEEKLY;INTERVAL=1;BYDAY=TH"])
        await wrote(w, holdRecurrence, {
          body: board,
          rule,
          start: "2026-12-03",
          zone: "America/Los_Angeles",
          from: { observed: onPage(document(w), 1) },
        });
      const met = await event(w, "meeting", "2026-12-03", [board]);
      const canceled = await event(w, "meeting", "2026-12-10", [board], "canceled");
      const both = [await event(w, "meeting", "2026-12-17", [board]), await event(w, "meeting", "2026-12-17", [board])];
      const asked = { body: board, from: "2026-12-01", to: "2026-12-24", sight: "own" };
      const { expected } = value(await act(w, expectedMeetings, asked));
      const on = (day: string) =>
        expected.filter((one) => one.instance.value === day).map((one) => [one.meeting, one.held]);
      assert.deepEqual(on("2026-12-03"), [
        [met.id, true],
        [met.id, true],
      ]);
      assert.deepEqual(on("2026-12-10"), [
        [canceled.id, false],
        [canceled.id, false],
      ]);
      assert.deepEqual(new Set(on("2026-12-17").map(([id]) => id)), new Set(both.map((one) => one.id)));
      assert.deepEqual(on("2026-12-24"), [
        [null, false],
        [null, false],
      ]);
    },

  "a recurrence observed on this copy cites its passage; holding refuses what the engine does not expand and what is not held or seen":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Parks Board");
      const doc = document(w);
      const hidden = document(w, true);
      const args = (extra: Record<string, unknown>) => ({
        body: board,
        rule: "FREQ=WEEKLY;BYDAY=TH",
        start: "2026-01-08",
        zone: "America/Los_Angeles",
        from: { observed: onPage(doc, 1) },
        ...extra,
      });
      const observed = await wrote(w, holdRecurrence, args({}));
      assert.deepEqual(observed.from, { observed: onPage(doc, 1) });
      refusedWith(await act(w, holdRecurrence, args({ rule: "FREQ=HOURLY" })), "recurrence_malformed");
      refusedWith(await act(w, holdRecurrence, args({ start: "Jan 8" })), "recurrence_malformed");
      refusedWith(await act(w, holdRecurrence, args({ zone: "Harbor/Time" })), "recurrence_malformed");
      refusedWith(
        await act(w, holdRecurrence, args({ from: { profile: "test-harbor/recurrences/body=Nobody,dtstart=x" } })),
        "fact_unknown",
      );
      refusedWith(
        await act(w, holdRecurrence, args({ from: { observed: onPage(hidden, 1) } }), w.ctx.bo),
        "passage_unknown",
      );
      refusedWith(await act(w, holdRecurrence, args({ from: "the website" })), "arguments_malformed");
      refusedWith(await act(w, holdRecurrence, args({ body: "ENT-2026-9999" })), "entity_unknown");
      refusedWith(await act(w, holdRecurrence, args({}), w.ctx.sessionless), "not_a_member");
      w.hypotheses.add(board);
      refusedWith(await act(w, holdRecurrence, args({})), "hypothesis_cited");
      refusedWith(await act(w, withdrawRecurrence, { recurrence: observed.id, reason: "" }), "text_malformed");
      refusedWith(
        await act(w, expectedMeetings, { body: board, from: "2026-12-31", to: "2026-01-01", sight: "own" }),
        "date_malformed",
      );
      refusedWith(
        await act(w, expectedMeetings, { body: "ENT-2026-9999", from: "2026-01-01", to: "2026-12-31", sight: "own" }),
        "entity_unknown",
      );
    },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:m3nb22 — A count is a disclosure
  "expected meetings are read under the caller's own sight or the whole team's, and by the scheduler as the team alone":
    async (s) => {
      const w = await world(s);
      const board = await entity(w, "body", "Parks Board");
      const weekly = { body: board, start: "2026-12-01", zone: "America/Los_Angeles" };
      const from = (day: string, doc: string) => ({
        rule: `FREQ=WEEKLY;BYDAY=${day}`,
        from: { observed: onPage(doc, 1) },
      });
      const open = await wrote(w, holdRecurrence, { ...weekly, ...from("TH", document(w)) });
      const secret = await wrote(w, holdRecurrence, { ...weekly, ...from("FR", document(w, true)) });
      const fact = await datedFact(w, document(w, true), "2026-12-03");
      const known = await wrote(w, holdEvent, {
        kind: "meeting",
        status: "scheduled",
        attestation: { datedFact: fact.id, passage: null },
        where: null,
        concerns: [board],
        within: null,
      });
      const args = { body: board, from: "2026-12-01", to: "2026-12-06" };
      const read = async (sight: string, ctx = w.ctx.ann) => {
        const { recurrences, expected } = value(await act(w, expectedMeetings, { ...args, sight }, ctx));
        return [recurrences, expected.map((one) => [one.instance.value.slice(0, 10), one.meeting])];
      };
      const team = [[open.id], [["2026-12-03", null]]];
      assert.deepEqual(await read("own"), [
        [open.id, secret.id],
        [
          ["2026-12-03", known.id],
          ["2026-12-04", null],
        ],
      ]);
      assert.deepEqual(await read("own", w.ctx.bo), team);
      assert.deepEqual(await read("team"), team, "what others may not see is left out though the caller sees it");
      assert.deepEqual(await read("team", w.ctx.scheduler), team);
      refusedWith(await act(w, expectedMeetings, { ...args, sight: "own" }, w.ctx.scheduler), "arguments_malformed");
      refusedWith(await act(w, expectedMeetings, { ...args, sight: "all" }), "arguments_malformed");
    },

  "until the hypothesis test is registered, holding a recurrence is refused": async (s) => {
    const w = await world(s, { hypothesisTest: false });
    const board = await entity(w, "body", "Parks Board");
    refusedWith(
      await act(w, holdRecurrence, {
        body: board,
        rule: "FREQ=WEEKLY;BYDAY=TH",
        start: "2026-01-08",
        zone: "UTC",
        from: { observed: onPage(document(w), 1) },
      }),
      "hypotheses_unreadable",
    );
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a body's meetings are matched against its recurrence only through links the call may see": async (s) => {
    const w = await world(s);
    const council = await entity(w, "body", "Harbor Council");
    await wrote(w, holdRecurrence, {
      body: council,
      rule: "FREQ=MONTHLY;BYDAY=2TU",
      start: "2026-01-13T19:00",
      zone: "America/Los_Angeles",
      from: { profile: "test-harbor/recurrences/body=Harbor%20Council,dtstart=2026-01-13T19%3A00" },
    });
    const met = await hiddenlyConcerning(w, "meeting", council, "2026-11-10");
    const extra = await hiddenlyNaming(w, "meeting", council, "present", "2026-11-20");
    const read = async (ctx: typeof w.ctx.bo) =>
      value(await act(w, expectedMeetings, { body: council, from: "2026-11-01", to: "2026-11-30", sight: "own" }, ctx));
    const ann = await read(w.ctx.ann);
    assert.deepEqual([ann.expected.map((x) => x.meeting), ann.unexpected], [[met.id], [extra.id]]);
    const bo = await read(w.ctx.bo);
    assert.deepEqual([bo.expected.map((x) => x.meeting), bo.unexpected], [[null], []]);
  },
});
