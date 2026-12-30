// A due date of an office whose calendar is found by a line between offices that isn't known to hold, as one with no end
// stated: counted for each office that may govern, and never told as certain where the days differ.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type DueAsk, dueDate, governingLines, type OwnDaysAsk, workOutDeadline } from "../../contract.ts";
import { act, entity, HARBOR, jurisdiction, PROJECT_A, seeded, value, type World, whole, world } from "./support.ts";

const KNOWN = { fromDay: "2026-01-01", toDay: "2026-12-31" } as const;
const NO_END = { fromDay: "2019-01-01", toDay: null } as const;

// Five business days after Tuesday 1 December: the town's own calendar closes on none of them, the port on the 8th, and the
// town clerk on the 8th and the 9th.
const [TOWN, PORT, CLERK] = ["2026-12-08", "2026-12-09", "2026-12-10"] as const;

/** The town with the port's clerk as a second office of the profiles, each closed on days of its own; and a desk that has
 *  no calendar. Without `own`, nothing is held of the days on which the town's other offices are closed. */
async function town(s: DurableObjectState, own = true) {
  const w = await world(s, { governingLines: true });
  const [clerkParty] = HARBOR.counterparties;
  const [minutes] = HARBOR.deadlines;
  const closed = (office: string, ...dates: readonly string[]) => ({
    ...{ year: 2026, offices: [office], status: "researched", basis: "TEST" },
    days: dates.map((date) => ({ date, name: "Records day" })),
  });
  w.setJurisdiction(
    jurisdiction({
      ...HARBOR,
      counterparties: [...HARBOR.counterparties, { ...clerkParty, role: "Port Clerk", body: "Port of Harbor" }],
      deadlines: [...HARBOR.deadlines, { ...minutes, rule: "minutes_by_close", due_at: "close_of_business" }],
      holidays: [...(own ? HARBOR.holidays : []), closed("Port Clerk", TOWN), closed("Town Clerk", TOWN, PORT)],
    }),
  );
  const clerk = await seeded(w, "Town Clerk, Town of Harbor");
  const port = await seeded(w, "Port Clerk, Port of Harbor", "Port Clerk", "Port of Harbor");
  const desk = await entity(w, "office", "Records Desk");
  return { w, clerk, port, desk };
}

const askOf = (office: EntityId, rule = "records_answer", at = "2026-12-01T17:00:00Z"): DueAsk => ({
  basis: "rule",
  rule,
  anchor: { at },
  office,
});

/** The days that a date may be due on, and what is noted of it, or why there is none; and by which lines it was found. */
function told(w: World, ctx: CallContext, ask: DueAsk | OwnDaysAsk) {
  const answer = value(dueDate(w.calendar, ctx, ask));
  const lines = governingLines(w.calendar, ctx, ask);
  if (!("due" in answer)) return { days: [], why: "why" in answer ? [answer.why.code] : [], lines };
  const days = "candidates" in answer.due ? answer.due.candidates : [answer.due];
  const notes = "notes" in answer.trace ? answer.trace.notes : [];
  return { days: days.map((one) => one.value), why: notes.map(({ code }) => code), lines };
}

export const Cases = casesObject({
  // canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  "by a line with no end stated a date is counted with it and without it: the same day stands, and two are both told":
    async (s) => {
      const { w, port, desk } = await town(s);
      w.lines.push({ from: desk, to: port, ...NO_END });
      const { ann } = w.ctx;
      const lines = ["line-0"];
      assert.deepEqual(told(w, ann, askOf(desk)), { days: [TOWN, PORT], why: ["office_lines_open"], lines });
      assert.deepEqual(told(w, ann, askOf(desk, "minutes_due")), { days: ["2026-12-11"], why: [], lines });
      // The port closes at five that day, and nothing is held of the town's hours: it is over once the day is.
      assert.deepEqual(told(w, ann, askOf(desk, "minutes_by_close")), { days: ["2026-12-11"], why: [], lines });

      // The assistant is told both, and that between them it can't be said.
      const asked = { from: "2026-12-01", rule: "records_answer", office: desk };
      const stands = async (on: string) => value(await act(w, workOutDeadline, { ...asked, on }));
      const on = await stands(PORT);
      assert.deepEqual([on.due, on.stands], [[TOWN, PORT], "undetermined"]);
      assert.ok(on.notes.includes("office_lines_open"));
      assert.equal((await stands(CLERK)).stands, "after");

      // Another letter says the same with its end: it is the port's for certain.
      w.lines.push({ from: desk, to: port, ...KNOWN });
      assert.deepEqual(told(w, ann, askOf(desk)), { days: [PORT], why: [], lines: ["line-1"] });
    },

  // canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
  "without such a line the next nearest by the lines known to hold counts, and not the town's own calendar": async (
    s,
  ) => {
    const { w, clerk, port, desk } = await town(s);
    const [bureau, council] = [await entity(w, "office", "Bureau"), await entity(w, "office", "Council")];
    w.lines.push(
      { from: desk, to: bureau, ...KNOWN },
      { from: bureau, to: port, ...NO_END },
      { from: bureau, to: council, ...KNOWN },
      { from: council, to: clerk, ...KNOWN },
    );
    const why = ["office_lines_open"];
    const lines = ["line-0", "line-1", "line-2", "line-3"];
    assert.deepEqual(told(w, w.ctx.ann, askOf(desk)), { days: [PORT, CLERK], why, lines });
    // Of two equally near, one by such a line, each is counted.
    w.lines.push({ from: bureau, to: clerk, ...KNOWN });
    const alike = ["line-0", "line-4", "line-1"];
    assert.deepEqual(told(w, w.ctx.ann, askOf(desk)), { days: [PORT, CLERK], why, lines: alike });
  },

  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  "where two lines on one way have no end stated, it is counted without either": async (s) => {
    const { w, clerk, port, desk } = await town(s);
    const bureau = await entity(w, "office", "Bureau");
    w.lines.push(
      { from: desk, to: bureau, ...NO_END },
      { from: bureau, to: clerk, ...NO_END },
      { from: desk, to: port, ...NO_END },
    );
    const lines = ["line-2", "line-0", "line-1"];
    assert.deepEqual(told(w, w.ctx.ann, askOf(desk)), { days: [TOWN, CLERK], why: ["office_lines_open"], lines });
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "where the closed days without the line aren't known, it is due from the first day by weekends alone, and no last one is told; where those by it aren't, there is none":
    async (s) => {
      const { w, port, desk } = await town(s, false);
      w.lines.push({ from: desk, to: port, ...NO_END });
      const { ann } = w.ctx;
      const lines = ["line-0"];
      // The town may be open on the day on which the port is closed, so it may be due a day before the port's.
      assert.deepEqual(told(w, ann, askOf(desk)), { days: [TOWN, `${PORT}/..`], why: ["office_lines_unknown"], lines });
      const own: OwnDaysAsk = {
        basis: "rule",
        statedBy: "law",
        from: { value: "2026-12-03", precision: "day", zone: "America/Los_Angeles" },
        after: { days: 5, count: "calendar" },
        cites: whole("DOC-2026-0001"),
        office: desk,
      };
      const why = ["last_day_closed", "office_lines_unknown"];
      assert.deepEqual(told(w, ann, own), { days: [TOWN, `${PORT}/..`], why, lines });
      const later = askOf(desk, "records_answer", "2027-02-01T17:00:00Z");
      assert.deepEqual(told(w, ann, later), { days: [], why: ["uncovered_office_office"], lines });
    },

  // canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
  "one office found by lines known to hold beside a nearer way that isn't counts for certain, and rests on both":
    async (s) => {
      const { w, clerk, port, desk } = await town(s);
      const [bureau, council] = [await entity(w, "office", "Bureau"), await entity(w, "office", "Council")];
      w.lines.push(
        { from: desk, to: port, ...NO_END },
        { from: desk, to: port, ...NO_END },
        { from: desk, to: bureau, ...KNOWN },
        { from: bureau, to: port, ...KNOWN },
      );
      // Two papers say one thing of the nearer way, so one of them tells it.
      const lines = ["line-0", "line-2", "line-3"];
      assert.deepEqual(told(w, w.ctx.ann, askOf(desk)), { days: [PORT], why: [], lines });
      // Of two ways as long, the one known to hold tells it.
      const other = await entity(w, "office", "Other Desk");
      w.lines.push(
        { from: other, to: council, ...KNOWN },
        { from: other, to: bureau, ...KNOWN },
        { from: council, to: clerk, ...KNOWN },
        { from: council, to: port, ...NO_END },
      );
      const answer = told(w, w.ctx.ann, askOf(other));
      assert.deepEqual(answer, {
        days: [],
        why: ["office_bodies_alike"],
        lines: ["line-4", "line-6", "line-5", "line-3"],
      });
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "where a body on the way has too many lines to read, no day is told, and past an office with a calendar none is asked":
    async (s) => {
      const { w, port, desk } = await town(s);
      const bureau = await entity(w, "office", "Bureau");
      w.lines.push({ from: desk, to: bureau, ...KNOWN });
      w.crowded.add(bureau);
      const unread = { days: [], why: ["office_lines_unread"], lines: ["line-0"] };
      assert.deepEqual(told(w, w.ctx.ann, askOf(desk)), unread);
      w.lines.push({ from: desk, to: port, ...KNOWN });
      w.crowded.add(port);
      assert.deepEqual(told(w, w.ctx.ann, askOf(desk)), { days: [PORT], why: [], lines: ["line-1"] });
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "of such a line in a letter of one project nobody else is told that anything is uncertain": async (s) => {
    const { w, port, desk } = await town(s);
    w.lines.push({ from: desk, to: port, ...NO_END, only: PROJECT_A });
    const { ann, bo } = w.ctx;
    const why = ["office_lines_open"];
    assert.deepEqual(told(w, ann, askOf(desk)), { days: [TOWN, PORT], why, lines: ["line-0"] });
    assert.deepEqual(told(w, bo, askOf(desk)), { days: [TOWN], why: [], lines: [] });
  },
});
