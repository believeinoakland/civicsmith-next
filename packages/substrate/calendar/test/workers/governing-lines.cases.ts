// The lines by which an office's calendar is found, for each by the lines that they see, and only upward.
import assert from "node:assert/strict";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type DueAsk, dueDate, governingLines } from "../../contract.ts";
import {
  entity,
  event,
  HARBOR,
  jurisdiction,
  PROJECT_A,
  PROJECT_B,
  seeded,
  value,
  type World,
  whole,
  world,
} from "./support.ts";

const ALWAYS = { fromDay: "2026-01-01", toDay: "2026-12-31" } as const;

/** The town with a second office of the profiles, the port's clerk; both offices, and one that has no entry. */
async function town(s: DurableObjectState) {
  const w = await world(s, { governingLines: true });
  const [clerkParty] = HARBOR.counterparties;
  const portParty = { ...clerkParty, role: "Port Clerk", body: "Port of Harbor" };
  w.setJurisdiction(jurisdiction({ ...HARBOR, counterparties: [...HARBOR.counterparties, portParty] }));
  const clerk = await seeded(w, "Town Clerk, Town of Harbor");
  const port = await seeded(w, "Port Clerk, Port of Harbor", "Port Clerk", "Port of Harbor");
  const desk = await entity(w, "office", "Records Desk");
  return { w, clerk, port, desk };
}

const askAt = (office: EntityId | null): DueAsk => ({
  basis: "rule",
  rule: "minutes_due",
  anchor: { at: "2026-12-01T17:00:00Z" },
  office,
});

/** The office on whose calendar the call's due date is counted, or the offices where that isn't settled; and the lines by
 *  which it was found. */
function found(w: World, ctx: CallContext, office: EntityId) {
  const answer = value(dueDate(w.calendar, ctx, askAt(office)));
  const by = "trace" in answer ? (answer.trace as { readonly office: unknown }).office : null;
  const unsettled = "why" in answer ? answer.why.fills.offices : undefined;
  return { by: by ?? unsettled ?? null, lines: governingLines(w.calendar, ctx, askAt(office)) };
}

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
  "each call learns the lines by which it finds the office's calendar, by those it sees": async (s) => {
    const { w, clerk, port, desk } = await town(s);
    const inB: CallContext = { ...w.ctx.bo, sight: { ...w.ctx.bo.sight, projects: [PROJECT_B] } };
    assert.deepEqual(found(w, w.ctx.admin, clerk), { by: "Town Clerk", lines: [] }, "its own");
    assert.deepEqual(found(w, w.ctx.admin, desk), { by: null, lines: [] }, "of no line");

    // That the desk is part of a bureau, all see; a letter of B says that this is part of the port, one of A that the desk is.
    const bureau = await entity(w, "office", "Bureau");
    w.lines.push(
      { from: desk, to: bureau, ...ALWAYS },
      { from: bureau, to: port, ...ALWAYS, only: PROJECT_B },
      { from: desk, to: port, ...ALWAYS, only: PROJECT_A },
    );
    assert.deepEqual(found(w, w.ctx.bo, desk), { by: null, lines: [] });
    assert.deepEqual(found(w, inB, desk), { by: "Port Clerk", lines: ["line-0", "line-1"] });
    assert.deepEqual(found(w, w.ctx.ann, desk), { by: "Port Clerk", lines: ["line-2"] });
    assert.deepEqual(found(w, w.ctx.admin, desk), { by: "Port Clerk", lines: ["line-2"] }, "the nearer way");

    // Another office as near leaves it unsettled, by both lines, for whoever sees both.
    w.lines.push({ from: desk, to: clerk, ...ALWAYS });
    assert.deepEqual(found(w, w.ctx.bo, desk), { by: "Town Clerk", lines: ["line-3"] });
    assert.deepEqual(found(w, w.ctx.ann, desk), { by: "Port Clerk; Town Clerk", lines: ["line-2", "line-3"] });
  },

  // canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
  "an office beside another under one body isn't counted on the other's days, and a way up is found past it": async (
    s,
  ) => {
    const { w, clerk, port, desk } = await town(s);
    const [council, bureau] = [await entity(w, "office", "Council"), await entity(w, "office", "Bureau")];
    // The clerk and the desk are both of the council.
    w.lines.push({ from: desk, to: council, ...ALWAYS }, { from: clerk, to: council, ...ALWAYS });
    assert.deepEqual(found(w, w.ctx.ann, desk), { by: null, lines: [] });
    // The bureau is two steps off by the council, up and down again, and two by the section, up both times.
    const section = await entity(w, "office", "Section");
    w.lines.push(
      { from: bureau, to: council, ...ALWAYS },
      { from: desk, to: section, ...ALWAYS },
      { from: section, to: bureau, ...ALWAYS },
      { from: bureau, to: port, ...ALWAYS },
    );
    assert.deepEqual(found(w, w.ctx.ann, desk), { by: "Port Clerk", lines: ["line-3", "line-4", "line-5"] });
  },

  // canon:7m3k4f — Dates are computed in the office's local day
  "a date counted at no office, or not counted at all, is found by no line; one from an event goes by its day": async (
    s,
  ) => {
    const { w, clerk, desk } = await town(s);
    w.lines.push({ from: desk, to: clerk, fromDay: "2026-01-01", toDay: "2026-06-30" });
    const lines = (ask: Parameters<typeof governingLines>[2]) => governingLines(w.calendar, w.ctx.ann, ask);
    const [may, july] = [await event(w, "meeting", "2026-05-04"), await event(w, "meeting", "2026-07-06")];
    const counted = { basis: "rule", rule: "minutes_due", office: desk } as const;
    assert.deepEqual(lines({ ...counted, anchor: { event: may.id } }), ["line-0"]);
    assert.deepEqual(lines({ ...counted, anchor: { event: july.id } }), [], "the desk was the clerk's no more");
    const at = { at: "2026-05-04T17:00:00Z" } as const;
    assert.deepEqual(lines({ ...counted, anchor: at, office: null }), []);
    assert.deepEqual(lines({ ...counted, anchor: at, office: { venue: "records_request" } }), []);
    assert.deepEqual(lines({ ...counted, anchor: at, rule: "of_no_profile" }), []);
    assert.deepEqual(lines({ basis: "window", date: at.at }), []);
    const own = { basis: "rule", statedBy: "law", from: at.at, cites: whole("DOC-2026-0001"), office: desk } as const;
    assert.deepEqual(lines({ ...own, after: { days: 10, count: "calendar" } }), ["line-0"]);
  },
});
