// An action's page: whole, listed, counted, in its history, and as a member's calendar file.
import assert from "node:assert/strict";
import type { ActionPage } from "@civicsmith/slice-action-keeping";
import { placeHold } from "@civicsmith/slice-litigation-holds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  type ActionAct,
  actionHistory,
  actions,
  actionsAtAGlance,
  actionWhole,
  clocks,
  deadlinesFile,
  readAction,
  recordReceived,
  settleClock,
} from "../../contract.ts";
import { clock, datesOf, day, ended, opened, sent, stated, words, world, ZONE } from "./world.ts";

const ANY = { project: null, kind: null, state: null, move: null, to: null, restsOn: null, basisMoved: false };
const PAGE = { after: null, limit: 50 };

export const Cases = casesObject({
  // canon:xh9rrm — Action
  // canon:9egx2d — The Action dashboard
  // canon:m3nb22 — A count is a disclosure
  "an action is shown with its next date and its holds, listed and counted": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const [one, two] = [await opened(w, office), await opened(w, office, { project: null, kind: "other" })];
    const window = (on: string) => ({ basis: { basis: "window", date: day(on) } });
    await stated(w, one, window("2027-01-20"));
    const next = await stated(w, one, { ...window("2027-01-04"), owedBy: "us" });
    await w.done("ann", placeHold, {
      ...{ on: { action: one } as never, why: words("They threaten to sue."), from: null },
      ...{ dispute: words("The lease."), tell: [] },
    });

    const { action } = await w.done("ann", readAction, { action: one });
    assert.deepEqual([action.next?.clock, action.held, action.discloses], [next.clock, true, []]);
    const whole = await actionWhole(datesOf(w), await w.as("ann"), one);
    assert.deepEqual(whole.ok && whole.value, action);
    const listed = async () => (await w.done("ann", actions, { ...ANY, ...PAGE })).items;
    assert.deepEqual(
      (await listed()).map((each) => [each.action, each.next?.clock ?? null, each.held]),
      [
        [two, null, false],
        [one, next.clock, true],
      ],
    );

    await sent(w, two, "2026-12-21");
    const came = { at: day("2026-12-22"), saidBy: "addressee", came: "to_us", held: { account: words("Yes.") } };
    const rest = { answers: null, stage: null, decided: null, fee: null, pressure: null, next: null };
    await w.done("ann", recordReceived, { action: two, ...came, ...rest } as never);
    const glance = (who: string) => w.done(who, actionsAtAGlance, { project: null });
    const outside = await glance("dee");
    assert.deepEqual(await glance("ann"), {
      ...{ pending: { them: 1, us: 1, undetermined: 0 }, ours: 2, theirs: 0, replied: 1 },
    });
    await stated(w, await opened(w, office, { project: MINE }));
    assert.deepEqual(await glance("dee"), outside);
    await ended(w, one);
    assert.deepEqual((await glance("bo")).pending, { them: 0, us: 0, undetermined: 0 });
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "an action's history tells its own acts and those on its dates as one": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    await w.pass(1000);
    await sent(w, action, "2026-12-21", { next: clock() });
    await w.pass(1000);
    const [date] = (
      await w.done("ann", clocks, { project: null, action, owedBy: null, stands: null, after: null, limit: 1 })
    ).items;
    await w.done("bo", settleClock, { clock: String(date?.clock), as: { waived: true }, why: words("Not owed.") });
    const all: ActionAct[] = [];
    let after: string | null = null;
    do {
      const page: ActionPage<ActionAct> = await w.done("ann", actionHistory, { action, after, limit: 1 });
      all.push(...page.items);
      after = page.next;
    } while (after !== null);
    assert.deepEqual(
      all.map((one) => one.did),
      ["date_settled", "recorded", "date_stated", "started"],
    );
    assert.deepEqual([all[0]?.by, all[0]?.on, all[0]?.wrote?.words], ["bo", date?.clock, "Not owed."]);
    assert.deepEqual((await w.done("ann", actionHistory, { action, ...PAGE })).items, all);
    // A page that holds all there is leads to no other.
    const bare = await opened(w, await entity(w, "office", "Port Warden", "ann"));
    const page = await w.done("ann", actionHistory, { action: bare, after: null, limit: 1 });
    assert.deepEqual([page.items.length, page.next], [1, null]);
  },

  // canon:hjf749 — A member may download a one-off file of their own deadlines; a subscription feed is rejected
  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  // canon:swbmf2 — A computed deadline states the calendar's confirmation, or says "undetermined" with why
  "a member's file holds the dates still running, each with what it is due by": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { kind: "other" });
    const rule = { basis: "rule", rule: "records_answer", anchor: { at: day("2026-12-21") }, office };
    await stated(w, action, { basis: rule, says: words("Their answer, with the lease; and a note") });
    const wide = { value: "2027-01-04/2027-01-06", precision: "edtf", zone: ZONE };
    await stated(w, action, { basis: { basis: "window", date: wide }, owedBy: "us" });
    const { file, undated, asOf } = await w.done("ann", deadlinesFile, { actions: null });
    const unfolded = file.replaceAll("\r\n ", "");
    assert.ok(file.split("\r\n").every((line) => new TextEncoder().encode(line).length <= 75));
    assert.equal(unfolded.match(/BEGIN:VEVENT/g)?.length, 2);
    assert.ok(unfolded.includes(`as of ${asOf.slice(0, 19)}Z`));
    assert.match(unfolded, /SUMMARY:Their answer\\, with the lease\\; and a note\r\n/);
    assert.match(
      unfolded,
      /Due by law: Test Stat\. § 1\.140\. It is counted in business days\\, on a calendar that no/,
    );
    assert.match(unfolded, /DTSTART;VALUE=DATE:20270104\r\nDTEND;VALUE=DATE:20270107/);
    assert.match(unfolded, /The team set this day itself\. No law sets it\. It is uncertain: it may fall on any day/);
    assert.equal(undated, 0);
    // It is each member's own: bo neither started the action nor asked to be reminded.
    assert.doesNotMatch((await w.done("bo", deadlinesFile, { actions: null })).file, /VEVENT/);
    assert.equal(await w.refused("cy", deadlinesFile, { actions: [action] }), "action_unknown");
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a member's file says that a date is open since the office's own closed days aren't known": async (state, env) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { kind: "other" });
    const rule = { basis: "rule", rule: "records_response", anchor: { at: day("2026-12-21") }, office };
    await stated(w, action, { basis: rule });
    const unfolded = (await w.done("ann", deadlinesFile, { actions: null })).file.replaceAll("\r\n ", "");
    assert.match(unfolded, /because a last day on which the office is closed moves to its next open day\\, and this/);
    assert.doesNotMatch(unfolded, /isn't known exactly/);
  },
});
