// Due dates counted on the governing calendar with members' confirmation of the local facts, the local facts
// themselves, and the reads over live deadlines: the facts due for confirmation and the rules due for re-reading.
import assert from "node:assert/strict";
import { declareRelation, entityKinds } from "@civicsmith/substrate-entities";
import { chooseGoverning, setStatus } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actOnLocalFact,
  type Calendar,
  correctedDays,
  type DeadlineTold,
  type DueDate,
  dueDate,
  factsDue,
  localFact,
  type OfficeRead,
  type OwnDaysAsk,
  proposeDeadline,
  registerGoverningLines,
  registerLiveDeadlines,
  rulesDue,
  workOutDeadline,
} from "../../contract.ts";
import {
  act,
  DAY,
  datedFact,
  document,
  entity,
  event,
  HARBOR,
  jurisdiction,
  refusedWith,
  seeded,
  testimony,
  value,
  whole,
  world,
  wrote,
} from "./support.ts";

const dueOf = (answer: DueDate): unknown => ("due" in answer ? answer.due : answer);

/** A 2028 calendar for the town, which `HARBOR` does not hold. */
const HOLIDAYS_2028 = {
  year: 2028,
  days: [{ date: "2028-12-25", name: "Christmas Day" }],
  status: "researched",
  basis: HARBOR.holidays[0]?.basis,
};

/** Registers one live deadline, five business days on the town's calendar from the local day `anchor` gives. */
function liveDeadline(calendar: Calendar, anchor: () => string): void {
  value(
    registerLiveDeadlines(calendar, "obligations", () => ({
      ok: true,
      value: [
        {
          deadline: "occ-1",
          ask: {
            basis: "rule",
            rule: "records_answer",
            anchor: { at: { value: anchor(), precision: "day", zone: "America/Los_Angeles" } },
            office: null,
          },
        },
      ],
    })),
  );
}

export const Cases = casesObject({
  // canon:kn3k7s — What the team itself owes a venue is held as the team's own deadlines, distinct from a body's duties
  // canon:7m3k4f — Dates are computed in the office's local day
  "a rule asked at a venue is counted on the venue's own calendar and hours, and an office's or none on its own":
    async (s) => {
      const w = await world(s);
      const { basis } = HARBOR.time_zone;
      const venue = {
        name: "Superior Court e-filing",
        how: "court",
        hours: {
          weekly: ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "08:00", close: "16:00" })),
          status: "researched",
          basis,
        },
        basis,
      };
      w.setJurisdiction(
        jurisdiction({
          ...HARBOR,
          action_kinds: [
            ...HARBOR.action_kinds,
            { kind: "court_filing", label: "a court filing", tier: 2, laws: [], venue, basis },
          ],
          holidays: [
            ...HARBOR.holidays,
            {
              year: 2026,
              offices: [{ venue: "court_filing" }],
              days: [{ date: "2026-12-28", name: "Court holiday" }],
              status: "researched",
              basis,
            },
          ],
          deadlines: [
            ...HARBOR.deadlines,
            { ...HARBOR.deadlines[1], rule: "reply_brief", starts: "known", due_at: "close_of_business" },
          ],
        }),
      );
      const ask = (office: unknown) => ({
        basis: "rule",
        rule: "reply_brief",
        anchor: { at: { value: "2026-12-18", precision: "day", zone: "America/Los_Angeles" } },
        office,
      });
      const due = async (office: unknown) =>
        dueOf(value(await act(w, proposeDeadline, { ask: ask(office) })) as unknown as DueDate);
      const zone = "America/Los_Angeles";
      assert.deepEqual(await due(null), { value: "2026-12-28", precision: "day", zone });
      assert.deepEqual(await due({ venue: "court_filing" }), { value: "2026-12-29T16:00", precision: "minute", zone });
      assert.deepEqual(
        dueOf(value(dueDate(w.calendar, w.ctx.ann, ask({ venue: "court_filing" }) as never))),
        await due({ venue: "court_filing" }),
      );
      refusedWith(await act(w, proposeDeadline, { ask: ask({ venue: "seance" }) }), "venue_unknown");
      refusedWith(await act(w, proposeDeadline, { ask: ask({ venue: " " }) }), "arguments_malformed");
      refusedWith(await act(w, proposeDeadline, { ask: ask({ court: "court_filing" }) }), "arguments_malformed");
    },

  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  "a rule asked at a kind of action whose venue the profiles do not state is undetermined, never counted as elsewhere":
    async (s) => {
      const w = await world(s);
      const answer = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { at: { value: "2026-12-01", precision: "day", zone: "America/Los_Angeles" } },
          office: { venue: "records_request" },
        }),
      );
      assert.ok("undetermined" in answer && answer.basisKind === "rule");
    },

  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:fgdedr — Only a rule may be called a deadline the law sets
  // canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
  "a due date is counted from a rule, a commitment, a window or a dependency, each with its basis kind, and only a rule set by law":
    async (s) => {
      const w = await world(s);
      const meeting = await event(w, "meeting", "2026-12-01");
      const doc = document(w);
      const rule = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { event: meeting.id },
          office: null,
        }),
      );
      assert.deepEqual(
        [rule.basisKind, rule.lawSet, dueOf(rule)],
        ["rule", true, { value: "2026-12-11", precision: "day", zone: "America/Los_Angeles" }],
      );
      const at = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { at: { value: "2026-12-05", precision: "day", zone: "America/Los_Angeles" } },
          office: null,
        }),
      );
      assert.deepEqual(dueOf(at), { value: "2026-12-15", precision: "day", zone: "America/Los_Angeles" });
      const commitment = value(
        dueDate(w.calendar, w.ctx.ann, { basis: "commitment", date: "2027-01-15T00:00:00Z", cites: whole(doc) }),
      );
      assert.deepEqual([commitment.basisKind, commitment.lawSet], ["commitment", false]);
      const window = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "window",
          date: { value: "2027-02-01", precision: "day", zone: "UTC" },
        }),
      );
      assert.deepEqual([window.basisKind, window.lawSet], ["window", false]);
      const dependency = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "dependency",
          precedes: meeting.id,
          lead: 3,
          why: "the report goes out before the vote",
        }),
      );
      assert.deepEqual(
        [dependency.basisKind, dependency.lawSet, dueOf(dependency)],
        ["dependency", false, { value: "2026-11-28", precision: "day", zone: "America/Los_Angeles" }],
      );
      const undated = await event(w, "meeting", null);
      const open = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { event: undated.id },
          office: null,
        }),
      );
      assert.ok("undetermined" in open, "an anchor with no when leaves the due undetermined");
      refusedWith(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "no_such_rule",
          anchor: { event: meeting.id },
          office: null,
        }),
        "rule_unknown",
      );
      refusedWith(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { event: "EVT-2026-zzzzzzzzzzzzzzzz" as never },
          office: null,
        }),
        "event_unknown",
      );
      refusedWith(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { event: meeting.id },
          office: "ENT-2026-9999" as never,
        }),
        "entity_unknown",
      );
      refusedWith(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "dependency",
          precedes: "EVT-2026-zzzzzzzzzzzzzzzz" as never,
          lead: 1,
          why: "x",
        }),
        "event_unknown",
      );
    },

  // canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
  "an office's calendar is the office the profiles name, or the nearest the governing lines reach, or none": async (
    s,
  ) => {
    const w = await world(s, {
      before: (calendar, entities) =>
        value(registerGoverningLines(calendar, [entityKinds(entities).declared.member_of])),
    });
    const clerk = await seeded(w, "Town Clerk, Town of Harbor");
    const desk = await entity(w, "office", "Records Desk");
    const alone = await entity(w, "office", "Harbor Master");
    await wrote(w, declareRelation, {
      from: desk,
      to: clerk,
      kind: "member_of",
      justification: "The desk sits in the clerk's office.",
      cites: null,
    });
    const officeOf = (office: string) => {
      const answer = value(
        dueDate(w.calendar, w.ctx.ann, {
          basis: "rule",
          rule: "minutes_due",
          anchor: { at: "2026-12-01T17:00:00Z" },
          office: office as never,
        }),
      );
      return "trace" in answer ? (answer.trace as { readonly office: unknown }).office : undefined;
    };
    assert.equal(officeOf(clerk), "Town Clerk");
    assert.equal(officeOf(desk), "Town Clerk", "walked through the governing lines");
    assert.equal(officeOf(alone), null, "no office the profiles name: the jurisdiction's calendar");
  },

  // canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  "the governing lines are walked as of the date counted, and two offices equally near leave the calendar undetermined":
    async (s) => {
      const w = await world(s, { governingLines: true });
      const [clerkParty] = HARBOR.counterparties;
      w.setJurisdiction(
        jurisdiction({
          ...HARBOR,
          counterparties: [...HARBOR.counterparties, { ...clerkParty, role: "Port Clerk", body: "Port of Harbor" }],
        }),
      );
      const clerk = await seeded(w, "Town Clerk, Town of Harbor");
      const port = await seeded(w, "Port Clerk, Port of Harbor", "Port Clerk", "Port of Harbor");
      const desk = await entity(w, "office", "Records Desk");
      w.lines.push(
        { from: desk, to: clerk, fromDay: "2026-01-01", toDay: "2026-06-30" },
        { from: desk, to: port, fromDay: "2026-06-01", toDay: "2026-12-31" },
      );
      const counted = (at: string) =>
        value(
          dueDate(w.calendar, w.ctx.ann, { basis: "rule", rule: "minutes_due", anchor: { at }, office: desk as never }),
        );
      const officeOf = (answer: DueDate) =>
        "trace" in answer ? (answer.trace as { readonly office: unknown }).office : answer;
      assert.equal(officeOf(counted("2026-03-02T17:00:00Z")), "Town Clerk", "in March the desk was the clerk's");
      assert.equal(
        officeOf(counted("2026-12-01T17:00:00Z")),
        "Port Clerk",
        "in December the port's, whatever today is",
      );
      assert.deepEqual(
        counted("2026-06-15T17:00:00Z"),
        {
          undetermined: true,
          code: "due_undetermined",
          why: { code: "office_cannot_read", fills: { year: "2026", offices: "Town Clerk; Port Clerk" } },
          basisKind: "rule",
          lawSet: true,
        },
        "in June the desk was part of both: no calendar is chosen arbitrarily",
      );
    },

  // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
  // canon:8ghvb1 — Undetermined is a first-class answer
  "the receipt rule of the team's own city moves no date for certain of an office that its name alone ties to it":
    async (s) => {
      const { basis } = HARBOR.time_zone;
      const w = await world(s);
      const says = { closures: "town", set_by: "law", citation: "Test Code § 5", status: "researched", basis };
      const receipt = { rule: "next_business_day", ...says };
      const venue = { name: "The clerk's counter", how: "email", bodies: ["city"], receipt, basis };
      w.setJurisdiction(
        jurisdiction({
          ...HARBOR,
          action_kinds: HARBOR.action_kinds.map((kind) => ({ ...kind, venue })),
          holidays: HARBOR.holidays.flatMap((year) => [year, { ...year, list: "town", citation: "Test Code § 6" }]),
        }),
      );
      const day = (of: string) => ({ value: of, precision: "day", zone: "America/Los_Angeles" }) as const;
      const counted = (office: string) => {
        const anchor = { at: day("2026-12-05") };
        const ask = { basis: "rule", rule: "records_answer", anchor, office: office as never } as const;
        const answer = value(dueDate(w.calendar, w.ctx.ann, ask));
        const notes = "trace" in answer ? (answer.trace as { readonly notes: readonly { code: string }[] }).notes : [];
        return { due: dueOf(answer), isOpen: notes.some(({ code }) => code === "receipt_rule_open") };
      };
      const made = await seeded(w, "Records counter");
      const corrected = await entity(w, "office", "City Clerk");
      w.offices.set(corrected, w.offices.get(made) as OfficeRead);
      const certain = { due: day("2026-12-14"), isOpen: false };
      const either = { candidates: [day("2026-12-11"), day("2026-12-14")] };
      assert.deepEqual(counted(made), certain, "made from the profile's entry");
      assert.deepEqual(counted(corrected), certain, "read as the one it was corrected to");
      for (const name of ["Town Clerk", "Town of Harbor", "Town Clerk, Town of Harbor"])
        assert.deepEqual(counted(await entity(w, "office", name)), { due: either, isOpen: true }, name);
    },

  // canon:pmgp2e — A deadline is proposed from a rule and adopted by a member, in one act, and none is invented
  "a deadline is proposed as a look, writing nothing, from what is asked from outside": async (s) => {
    const w = await world(s);
    const meeting = await event(w, "meeting", "2026-12-01");
    const answer = value(
      await act(
        w,
        proposeDeadline,
        { ask: { basis: "rule", rule: "minutes_due", anchor: { event: meeting.id }, office: null } },
        w.ctx.assistant,
      ),
    );
    assert.deepEqual((answer as { readonly due: unknown }).due, {
      value: "2026-12-11",
      precision: "day",
      zone: "America/Los_Angeles",
    });
    const at = value(
      await act(w, proposeDeadline, {
        ask: { basis: "rule", rule: "minutes_due", anchor: { at: "2026-12-05" }, office: null },
      }),
    );
    assert.deepEqual((at as { readonly due: unknown }).due, {
      value: "2026-12-15",
      precision: "day",
      zone: "America/Los_Angeles",
    });
    refusedWith(
      await act(w, proposeDeadline, {
        ask: { basis: "rule", rule: "minutes_due", anchor: { at: "2026-12-32" }, office: null },
      }),
      "date_malformed",
    );
    refusedWith(await act(w, proposeDeadline, { ask: { basis: "window", date: "someday" } }), "date_malformed");
    refusedWith(
      await act(w, proposeDeadline, {
        ask: { basis: "rule", rule: "none", anchor: { event: meeting.id }, office: null },
      }),
      "rule_unknown",
    );
    refusedWith(
      await act(w, proposeDeadline, {
        ask: { basis: "rule", rule: "minutes_due", anchor: { event: "EVT-2026-zzzzzzzzzzzzzzzz" }, office: null },
      }),
      "event_unknown",
    );
    refusedWith(
      await act(w, proposeDeadline, {
        ask: { basis: "rule", rule: "minutes_due", anchor: { event: meeting.id }, office: "ENT-2026-9999" },
      }),
      "entity_unknown",
    );
    refusedWith(await act(w, proposeDeadline, { ask: { basis: "guess" } }), "arguments_malformed");
  },

  // canon:c5aw5h — Each member's confirmation, correction or dispute of a local fact is recorded, and only a member confirms
  // canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  // canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
  "a local fact is confirmed, corrected or disputed by a member, its status and governing value answered, a confirmation lapsing at its horizon":
    async (s) => {
      const w = await world(s);
      const zone = "test-harbor/time_zone";
      const fresh = value(await act(w, localFact, { path: zone }));
      assert.deepEqual(
        [fresh.status, fresh.governing, fresh.acts, fresh.lapses],
        ["unconfirmed", "America/Los_Angeles", [], null],
      );
      const confirmed = await wrote(w, actOnLocalFact, {
        path: zone,
        act: "confirm",
        value: null,
        how: "Read the town's charter.",
      });
      assert.deepEqual([confirmed.status, confirmed.lapses, confirmed.acts[0]?.by], ["confirmed", "2027-06-22", "ann"]);
      w.clock.advance(183 * DAY);
      assert.equal(value(await act(w, localFact, { path: zone })).status, "unconfirmed", "lapsed on the local day");
      const disputed = await wrote(w, actOnLocalFact, {
        path: zone,
        act: "dispute",
        value: null,
        how: "The harbor keeps its own time.",
      });
      assert.equal(disputed.status, "disputed");
      const corrected = await wrote(w, actOnLocalFact, {
        path: zone,
        act: "correct",
        value: "America/Denver",
        how: "The charter was amended.",
      });
      assert.deepEqual([corrected.status, corrected.governing], ["corrected", "America/Denver"]);
      const over = (profile: string) => correctedDays(w.calendar, profile, "2026-03-01", "2026-03-03");
      assert.deepEqual(over("test-harbor"), ["2026-03-01", "2026-03-02", "2026-03-03"], "a zone is every day's");
      assert.deepEqual(over("oakland"), []);
      const holidays = "test-harbor/holidays/2026";
      const year = await wrote(w, actOnLocalFact, {
        path: "test-harbor/holidays/2027",
        act: "confirm",
        value: null,
        how: "The council's calendar.",
      });
      assert.deepEqual([year.status, year.lapses], ["confirmed", "2028-01-01"]);
      const past = await wrote(w, actOnLocalFact, {
        path: holidays,
        act: "confirm",
        value: null,
        how: "The council's calendar.",
      });
      assert.deepEqual(
        [past.status, past.lapses],
        ["unconfirmed", null],
        "a year's confirmation lapses when the year ends",
      );
      refusedWith(
        await act(w, actOnLocalFact, {
          path: holidays,
          act: "correct",
          value: [{ date: "2027-12-25", name: "x" }],
          how: "x",
        }),
        "fact_value_refused",
      );
      refusedWith(
        await act(w, actOnLocalFact, { path: zone, act: "correct", value: "Mars/Olympus", how: "x" }),
        "fact_value_refused",
      );
      refusedWith(
        await act(w, actOnLocalFact, {
          path: "test-harbor/hours/role=Town%20Clerk,body=Town%20of%20Harbor",
          act: "correct",
          value: { weekly: [{ day: "mon", open: "17:00", close: "09:00" }] },
          how: "x",
        }),
        "fact_value_refused",
      );
      refusedWith(
        await act(w, actOnLocalFact, { path: "test-harbor/holidays/2030", act: "confirm", value: null, how: "x" }),
        "fact_unknown",
      );
      refusedWith(
        await act(w, actOnLocalFact, { path: "../etc", act: "confirm", value: null, how: "x" }),
        "fact_unknown",
      );
      refusedWith(
        await act(w, actOnLocalFact, { path: zone, act: "approve", value: null, how: "x" }),
        "arguments_malformed",
      );
      refusedWith(
        await act(w, actOnLocalFact, { path: zone, act: "confirm", value: null, how: " " }),
        "text_malformed",
      );
      // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
      refusedWith(
        await act(w, actOnLocalFact, {
          path: zone,
          act: "confirm",
          value: null,
          how: "https://db.example.com/?q=jane doe",
        }),
        "text_malformed",
      );
      refusedWith(
        await act(w, actOnLocalFact, { path: zone, act: "confirm", value: null, how: "x" }, w.ctx.sessionless),
        "not_a_member",
      );
      refusedWith(await act(w, localFact, { path: "test-harbor/hours/venue=nowhere" }), "fact_unknown");
      const hours = value(
        await act(w, localFact, { path: "test-harbor/hours/role=Town%20Clerk,body=Town%20of%20Harbor" }),
      );
      assert.equal(hours.status, "unconfirmed");
    },

  // canon:n7366c — For each local fact the system answers its status and the value that governs on this copy
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  "a count is made in the zone and on the office's hours as members corrected them": async (s) => {
    const w = await world(s);
    const brief = { ...HARBOR.deadlines[1], rule: "reply_brief", due_at: "close_of_business" };
    const [clerk] = HARBOR.counterparties;
    const mornings = ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "08:00", close: "13:00" }));
    const another = { ...clerk, body: "Town of Elsewhere", hours: { ...clerk?.hours, weekly: mornings } };
    const counterparties = [another, ...HARBOR.counterparties];
    w.setJurisdiction(jurisdiction({ ...HARBOR, counterparties, deadlines: [brief] }));
    const office = await seeded(w, "Town Clerk, Town of Harbor");
    const counted = () => {
      const at = { value: "2026-12-07T21:00:00", precision: "second", zone: "UTC" } as const;
      const ask = { basis: "rule", rule: "reply_brief", anchor: { at }, office } as const;
      return dueOf(value(dueDate(w.calendar, w.ctx.ann, ask)));
    };
    const at = (minute: string, zone: string) => ({ value: minute, precision: "minute", zone });
    assert.deepEqual(counted(), at("2026-12-14T17:00", "America/Los_Angeles"));
    const correct = (path: string, corrected: unknown) =>
      wrote(w, actOnLocalFact, { path, act: "correct", value: corrected, how: "The charter was amended." });
    await correct("test-harbor/hours/role=Town%20Clerk,body=Town%20of%20Harbor", {
      weekly: ["mon", "tue", "wed", "thu", "fri"].map((day) => ({ day, open: "09:00", close: "12:00" })),
    });
    assert.deepEqual(counted(), at("2026-12-14T12:00", "America/Los_Angeles"));
    await correct("test-harbor/time_zone", "Asia/Tokyo");
    assert.deepEqual(counted(), at("2026-12-15T12:00", "Asia/Tokyo"), "in the morning of the 8th there");
  },

  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  "a count reads each calendar entry's confirmation and a correction that governs it": async (s) => {
    const w = await world(s);
    const ask = {
      basis: "rule" as const,
      rule: "records_answer",
      anchor: { at: { value: "2026-12-20", precision: "day" as const, zone: "America/Los_Angeles" } },
      office: null,
    };
    const before = value(dueDate(w.calendar, w.ctx.ann, ask));
    await wrote(w, actOnLocalFact, {
      path: "test-harbor/holidays/2026",
      act: "correct",
      value: [
        { date: "2026-12-24", name: "Christmas Eve" },
        { date: "2026-12-25", name: "Christmas Day" },
      ],
      how: "The council closed the 24th.",
    });
    const after = value(dueDate(w.calendar, w.ctx.ann, ask));
    assert.notDeepEqual(dueOf(after), dueOf(before), "the corrected calendar governs the count");
  },

  "the facts the live deadlines are counted on that are due for confirmation are listed, with what the sources answered":
    async (s) => {
      const w = await world(s, {
        before: (calendar) => {
          value(
            registerLiveDeadlines(calendar, "obligations", () => ({
              ok: true,
              value: [
                {
                  deadline: "occ-1",
                  ask: {
                    basis: "rule",
                    rule: "records_answer",
                    anchor: { at: { value: "2026-12-20", precision: "day", zone: "America/Los_Angeles" } },
                    office: null,
                  },
                },
                { deadline: "occ-2", ask: { basis: "window", date: "2027-01-05T00:00:00Z" } },
              ],
            })),
          );
          value(registerLiveDeadlines(calendar, "action", () => ({ ok: false, code: "clocks_closed" as never })));
        },
      });
      const due = value(await act(w, factsDue, { after: null, limit: 10 }));
      assert.deepEqual(
        due.items.map((f) => f.path),
        ["test-harbor/holidays/2026", "test-harbor/holidays/2027", "test-harbor/time_zone"],
        "on 21 December the coming year's holidays are due too",
      );
      assert.deepEqual(due.read, { sources: 2, refused: [{ source: "action", code: "clocks_closed" }] });
      await wrote(w, actOnLocalFact, { path: "test-harbor/time_zone", act: "confirm", value: null, how: "Checked." });
      await wrote(w, actOnLocalFact, { path: "test-harbor/holidays/2027", act: "confirm", value: null, how: "Read." });
      const page = value(await act(w, factsDue, { after: null, limit: 1 }));
      assert.deepEqual([page.items.map((f) => f.path), page.next], [["test-harbor/holidays/2026"], null]);
      refusedWith(await act(w, factsDue, { after: "nowhere", limit: 1 }), "position_malformed");
      refusedWith(await act(w, factsDue, { after: null, limit: 0 }), "arguments_malformed");
    },

  // canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
  "a calendar a live deadline is counted on is due for the coming year from 1 November, on the profile's local day":
    async (s) => {
      /** The day the one live deadline is counted from, five business days on the town's calendar. */
      let anchor = "2026-10-20";
      let ownDays: OwnDaysAsk | null = null;
      const w = await world(s, {
        before: (calendar) =>
          value(
            registerLiveDeadlines(calendar, "obligations", () => ({
              ok: true,
              value: [
                {
                  deadline: "occ-1",
                  ask: ownDays ?? {
                    basis: "rule",
                    rule: "records_answer",
                    anchor: { at: { value: anchor, precision: "day", zone: "America/Los_Angeles" } },
                    office: null,
                  },
                },
              ],
            })),
          ),
      });
      const holidays = async () =>
        value(await act(w, factsDue, { after: null, limit: 10 }))
          .items.map((f) => f.path)
          .filter((path) => path.includes("/holidays/"));
      // Midnight of 1 November in Los Angeles is 07:00 UTC, daylight time lasting until two that morning.
      w.clock.set(Date.UTC(2026, 10, 1, 6, 59, 59));
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026"], "1 November in UTC, still 31 October locally");
      w.clock.set(Date.UTC(2026, 10, 1, 7, 0, 0));
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026", "test-harbor/holidays/2027"]);
      await wrote(w, actOnLocalFact, { path: "test-harbor/holidays/2027", act: "confirm", value: null, how: "Read." });
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026"], "confirmed, it is no longer due");
      // A count that reaches into the coming year reads its calendar before 1 November, so it is listed then.
      w.clock.set(Date.UTC(2026, 9, 1, 12, 0, 0));
      anchor = "2026-12-28";
      await wrote(w, actOnLocalFact, { path: "test-harbor/holidays/2027", act: "dispute", value: null, how: "Odd." });
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026", "test-harbor/holidays/2027"]);
      // The profiles hold no calendar for 2028, so none is listed as due for it.
      anchor = "2027-03-01";
      w.clock.set(Date.UTC(2027, 10, 2, 12, 0, 0));
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2027"]);
      // So many business days as a policy itself gives are counted on the same calendar.
      ownDays = {
        basis: "commitment",
        after: { days: 5, count: "business" },
        from: { value: anchor, precision: "day", zone: "America/Los_Angeles" },
        cites: { document: "CAP-policy", extent: { kind: "pdf-page", ref: "page 1", page: 0 } } as never,
        office: null,
      };
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2027"]);
    },

  // canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  "a holiday year a count reads is not listed before it is due, and stays listed past the turn of the year until confirmed":
    async (s) => {
      let anchor = "2026-12-28";
      const w = await world(s, { before: (calendar) => liveDeadline(calendar, () => anchor) });
      const holidays = async () =>
        value(await act(w, factsDue, { after: null, limit: 10 }))
          .items.map((f) => f.path)
          .filter((path) => path.includes("/holidays/"));
      w.setJurisdiction(jurisdiction({ ...HARBOR, holidays: [...HARBOR.holidays, HOLIDAYS_2028] }));
      // The count from 28 December reaches into 2027, which is not due before 1 November 2026.
      w.clock.set(Date.UTC(2026, 9, 1, 12, 0, 0));
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026"], "2027 is read but not yet due");
      // On 15 November 2026, a count from 28 December 2027 reads 2027 and 2028; only 2026 and 2027 are due.
      w.clock.set(Date.UTC(2026, 10, 15, 12, 0, 0));
      anchor = "2027-12-28";
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026", "test-harbor/holidays/2027"]);
      // A count that reads only 2026: at the turn of the year, 2027 is still due and unconfirmed, so still listed.
      anchor = "2026-12-20";
      w.clock.set(Date.UTC(2027, 0, 1, 7, 59, 59));
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026", "test-harbor/holidays/2027"], "31 December");
      w.clock.set(Date.UTC(2027, 0, 1, 8, 0, 0));
      assert.equal(value(await act(w, localFact, { path: "test-harbor/holidays/2027" })).status, "unconfirmed");
      assert.deepEqual(
        await holidays(),
        ["test-harbor/holidays/2026", "test-harbor/holidays/2027"],
        "1 January: the year that came due stays listed",
      );
      await wrote(w, actOnLocalFact, { path: "test-harbor/holidays/2027", act: "confirm", value: null, how: "Read." });
      assert.deepEqual(await holidays(), ["test-harbor/holidays/2026"]);
    },

  // canon:1v432c — A holiday year's confirmation lasts to the year's end and is due from 1 November before; hours and zone lapse after 183 days
  // canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
  "with no zone in the profiles there is no local day, so only the years a count reads are listed, whatever the date":
    async (s) => {
      let anchor = "2026-12-20";
      const w = await world(s, { before: (calendar) => liveDeadline(calendar, () => anchor) });
      const { time_zone: _zone, ...zoneless } = HARBOR;
      w.setJurisdiction(jurisdiction(zoneless));
      const paths = async () => value(await act(w, factsDue, { after: null, limit: 10 })).items.map((f) => f.path);
      w.clock.set(Date.UTC(2026, 10, 15, 12, 0, 0));
      assert.deepEqual(await paths(), ["test-harbor/holidays/2026"], "no coming year is added");
      w.clock.set(Date.UTC(2026, 9, 1, 12, 0, 0));
      anchor = "2026-12-28";
      assert.deepEqual(await paths(), ["test-harbor/holidays/2026", "test-harbor/holidays/2027"], "read, so listed");
      await wrote(w, actOnLocalFact, { path: "test-harbor/holidays/2027", act: "confirm", value: null, how: "Read." });
      assert.deepEqual(
        await paths(),
        ["test-harbor/holidays/2026", "test-harbor/holidays/2027"],
        "no confirmation holds without a zone",
      );
    },

  "with no live deadline registered, the reads say no source is registered": async (s) => {
    const w = await world(s);
    assert.deepEqual(value(await act(w, factsDue, { after: null, limit: 10 })), {
      items: [],
      next: null,
      read: { sources: 0, refused: [] },
    });
    assert.deepEqual(value(await act(w, rulesDue, { after: null, limit: 10 }, w.ctx.admin)), {
      items: [],
      next: null,
      read: { sources: 0, refused: [] },
    });
  },

  // canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
  "an administrator sees the rules due for re-reading that live deadlines rest on, with the deadlines resting on each":
    async (s) => {
      const w = await world(s, {
        before: (calendar) =>
          value(
            registerLiveDeadlines(calendar, "obligations", () => ({
              ok: true,
              value: [
                {
                  deadline: "occ-1",
                  ask: { basis: "rule", rule: "records_answer", anchor: { at: "2026-12-01T17:00:00Z" }, office: null },
                },
                {
                  deadline: "occ-2",
                  ask: { basis: "rule", rule: "records_answer", anchor: { at: "2026-12-02T17:00:00Z" }, office: null },
                },
              ],
            })),
          ),
      });
      const due = value(await act(w, rulesDue, { after: null, limit: 10 }, w.ctx.admin));
      assert.deepEqual(due.items, [{ rule: "records_answer", dueSince: null, deadlines: ["occ-1", "occ-2"] }]);
      refusedWith(await act(w, rulesDue, { after: null, limit: 10 }), "not_an_administrator");
      refusedWith(await act(w, rulesDue, { after: "", limit: 10 }, w.ctx.admin), "position_malformed");
    },

  // canon:f1g411 — Every due date carries its basis kind from the start
  // canon:fgdedr — Only a rule may be called a deadline the law sets
  "a day that an order states is answered as law's, one a report recommends or a contract states as theirs, and none rests on a rule or a calendar":
    async (s) => {
      const at = { value: "2026-12-25", precision: "day" as const, zone: "America/Los_Angeles" };
      const cites = whole("SRC-2026-0001");
      const ordered = { basis: "rule" as const, statedBy: "law" as const, anchor: { at }, cites };
      const w = await world(s, {
        before: (calendar) =>
          value(
            registerLiveDeadlines(calendar, "obligations", () => ({
              ok: true,
              value: [{ deadline: "occ-1", ask: ordered }],
            })),
          ),
      });
      const told = async (ask: unknown) => {
        const answer = value(await act(w, proposeDeadline, { ask })) as unknown as Record<string, unknown>;
        const { removed, ...rest } = answer;
        const { runtime: _, ...trace } = answer.trace as Record<string, unknown>;
        assert.deepEqual(removed, [], "counted from no event");
        return { ...rest, trace };
      };
      // Christmas Day is closed on this calendar, and the day stated stands all the same.
      const law = { basisKind: "rule", statedBy: "law" };
      assert.deepEqual(await told(ordered), {
        due: at,
        lawSet: true,
        ...law,
        trace: { ...law, date: at, citation: cites },
      });
      for (const statedBy of ["report", "contract"]) {
        const theirs = { basisKind: "commitment", statedBy };
        assert.deepEqual(await told({ basis: "commitment", statedBy, date: at, cites }), {
          due: at,
          lawSet: false,
          ...theirs,
          trace: { ...theirs, date: at, citation: cites },
        });
      }
      for (const ask of [
        { ...ordered, statedBy: "report" },
        { ...ordered, anchor: { event: "EVT-2026-0001" } },
        { basis: "commitment", statedBy: "law", date: at, cites },
      ])
        refusedWith(await act(w, proposeDeadline, { ask }), "arguments_malformed");
      const facts = value(await act(w, factsDue, { after: null, limit: 10 }));
      const rules = value(await act(w, rulesDue, { after: null, limit: 10 }, w.ctx.admin));
      assert.deepEqual([facts.items, rules.items, rules.read.sources], [[], [], 1]);
    },

  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "nothing is owed from or before an event canceled, and what is timed from one put off is undetermined, by the status seen":
    async (s) => {
      const w = await world(s);
      const secret = { datedFact: (await datedFact(w, document(w, true), "2026-12-01")).id, passage: null };
      for (const [status, answer] of [
        ["canceled", { nothingOwed: "event_canceled" }],
        [
          "postponed",
          { undetermined: true, code: "anchor_undetermined", why: { code: "anchor_postponed", fills: {} } },
        ],
      ] as const) {
        const [open, hidden] = [await event(w), await event(w)];
        await wrote(w, setStatus, { event: open.id, status, attestation: testimony("The notice says so.") });
        await wrote(w, setStatus, { event: hidden.id, status, attestation: secret });
        const asks = ({ id }: typeof open) => [
          { basis: "rule", rule: "minutes_due", anchor: { event: id }, office: null } as const,
          { basis: "dependency", precedes: id, lead: 3, why: "It goes out before." } as const,
        ];
        for (const ask of asks(open))
          assert.deepEqual(value(dueDate(w.calendar, w.ctx.bo, ask)), {
            ...answer,
            basisKind: ask.basis,
            lawSet: ask.basis === "rule",
          });
        for (const ask of asks(hidden)) {
          assert.ok(!("due" in value(dueDate(w.calendar, w.ctx.ann, ask))));
          assert.ok(
            "due" in value(dueDate(w.calendar, w.ctx.bo, ask)),
            "Bo reads no status that only a hidden document states",
          );
        }
        // Rescheduled, it is still counted from no day until it holds another than the one it was put off from.
        const notice = testimony("A new notice.", "2026-12-08");
        const told = await wrote(w, setStatus, { event: open.id, status: "rescheduled", attestation: notice });
        assert.deepEqual([told.when?.value, told.putOff], ["2026-12-01", true]);
        for (const ask of asks(open)) assert.ok("undetermined" in value(dueDate(w.calendar, w.ctx.bo, ask)));
        const governs = told.attestations.at(-1)?.id;
        const moved = await wrote(w, chooseGoverning, { event: open.id, attestation: governs, reason: "The later." });
        assert.deepEqual([moved.event.when?.value, moved.event.putOff], ["2026-12-08", false]);
        const dues = asks(open).map((ask) => dueOf(value(dueDate(w.calendar, w.ctx.bo, ask))));
        const day = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" });
        assert.deepEqual(dues, [day("2026-12-18"), day("2026-12-05")]);
      }
    },

  // canon:6kg9g3 — Who does what in time and events: the member, the system and the assistant
  // canon:jfns9s — Something is overdue on the local day, never on the day in universal time
  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  "the assistant is told the day something falls due, what was counted, and how that stands to a day it need not compare":
    async (s) => {
      const w = await world(s);
      w.setJurisdiction(
        jurisdiction({
          ...HARBOR,
          deadlines: [
            HARBOR.deadlines[0],
            { ...HARBOR.deadlines[1], extension: { days: 14, count: "calendar", when: "by notice" } },
          ],
        }),
      );
      const told = async (asked: object, ctx = w.ctx.assistant) =>
        value(
          await act(w, workOutDeadline, { from: "2026-12-14", rule: null, office: null, on: null, ...asked }, ctx),
        ) as unknown as DeadlineTold;
      // It is evening in California, and already the next day in universal time.
      w.clock.set(Date.UTC(2026, 11, 22, 5));
      const answered = await told({ rule: "records_answer" });
      assert.deepEqual(answered, {
        due: "2026-12-21",
        hour: null,
        countedFrom: "2026-12-14",
        counted: { amount: 5, units: "days", days: "business", direction: "forward" },
        on: "2026-12-21",
        stands: "on_the_day",
        longer: { due: "2027-01-04", counted: { amount: 14, days: "calendar" }, stands: "before" },
        calendar: answered.calendar,
        notes: answered.notes,
        why: null,
        removed: [],
      });
      assert.deepEqual(answered.calendar, ["unconfirmed"], "nobody confirmed the holidays it was counted on");
      const stood = async (asked: object) => (await told(asked)).stands;
      assert.equal(await stood({ rule: "records_answer", on: "2026-12-22" }), "after");
      assert.equal(await stood({ rule: "records_answer", on: "2026-12-20" }), "before");
      const stated = await told({ from: "2026-12-21", on: "2026-12-22" });
      assert.deepEqual(
        [stated.due, stated.counted, stated.countedFrom, stated.stands],
        ["2026-12-21", null, null, "after"],
      );
      // Where it may be one of several days, nothing is said between the first and the last.
      const span = await event(w, "meeting", {
        value: "2026-12-11/2026-12-14",
        precision: "edtf",
        zone: "America/Los_Angeles",
      });
      assert.deepEqual((await told({ from: span.id })).due, ["2026-12-11", "2026-12-14"]);
      for (const [on, stands] of [
        ["2026-12-10", "before"],
        ["2026-12-14", "undetermined"],
        ["2026-12-15", "after"],
      ])
        assert.equal(await stood({ from: span.id, on }), stands, on);
      const open = await event(w, "meeting", {
        value: "2026-12-11/..",
        precision: "edtf",
        zone: "America/Los_Angeles",
      });
      const unended = await told({ from: open.id, on: "2026-12-10" });
      assert.deepEqual([unended.due, unended.stands, unended.why], [null, "before", "due_open_end"]);
      const canceled = await event(w);
      const attestation = testimony("The notice says so.");
      await wrote(w, setStatus, { event: canceled.id, status: "canceled", attestation });
      for (const rule of ["minutes_due", null]) assert.equal(await stood({ from: canceled.id, rule }), "nothing_owed");
      // An extension that can't be counted is one all the same.
      w.setJurisdiction(
        jurisdiction({
          ...HARBOR,
          deadlines: [
            HARBOR.deadlines[0],
            { ...HARBOR.deadlines[1], extension: { days: 900, count: "business", when: "by notice" } },
          ],
        }),
      );
      assert.deepEqual((await told({ rule: "records_answer" })).longer, {
        due: null,
        counted: null,
        stands: "undetermined",
      });
      const refused = [
        [{ from: "2026-02-30" }, "date_malformed"],
        [{ on: "tomorrow" }, "date_malformed"],
        [{ rule: "none" }, "rule_unknown"],
        [{ office: "ENT-2026-9999" }, "arguments_malformed"],
        [{ from: "EVT-2026-zzzzzzzzzzzzzzzz" }, "event_unknown"],
      ] as const;
      for (const [asked, code] of refused)
        refusedWith(
          await act(w, workOutDeadline, { from: "2026-12-14", rule: null, office: null, on: null, ...asked }),
          code,
        );
    },
});
