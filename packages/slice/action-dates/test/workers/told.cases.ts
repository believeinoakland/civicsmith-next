// What members are told of dates: one that passed, a reminder that came, and whose dates nobody is told of any more.
import assert from "node:assert/strict";
import * as store from "@civicsmith/kernel-store";
import { askForDate, attest, chooseGoverning, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { DAY, member, type Project, project, TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { lettersOf, passageGone } from "@civicsmith/world/letters";
import { paragraph } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  ACTION_DATES_PACKAGE,
  actionDatesRebuild,
  actionHistory,
  clocks,
  datesChangedAfter,
  remindMe,
  settleClock,
} from "../../contract.ts";
import { datesOf, day, ended, eventOn, lawUntil, moved, opened, sent, shown, stated, words, world } from "./world.ts";

const window = (on: string) => ({ basis: { basis: "window", date: day(on) } });
const told = async (w: World, who: Who = "ann") => {
  const items = await w.items(who, ACTION_DATES_PACKAGE);
  return items.map((one) => ({ code: one.summary.code, values: one.summary.values, addressed: one.addressed }));
};
const codes = async (w: World, who: Who = "ann") => (await told(w, who)).map((one) => one.code);
const passings = async (w: World, action: string) => {
  const { items } = await w.done("ann", actionHistory, { action, after: null, limit: 50 });
  return items.filter((one) => one.did === "date_passed").length;
};

export const Cases = casesObject({
  // canon:tnxf4b — The removal of cited material is never silent
  "a date is counted from an event's older day once a letter's word on it went, and whoever sees the letter is told":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const action = await opened(w, await entity(w, "office", "Harbour Master"), { project: null });
      const { id: event } = await w.done("ann", holdEvent, {
        ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null },
        attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-26") } },
      });
      const { clock } = await stated(w, action, {
        basis: { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." },
      });
      const letter = (await bring(w, "The board meets on the 29th.", { limitedTo: [TIPS] })).document;
      const passage = { document: letter, extent: paragraph(0) };
      const date = { passage, kind: "meeting", value: day("2026-12-29"), method: "typed" };
      const { id: datedFact } = await w.done("ann", askForDate, date as never);
      const attestation = { datedFact, passage };
      const { attestations } = await w.done("ann", attest, { event, attestation } as never);
      const governs = { event, attestation: String(attestations.at(-1)?.id), reason: "The board wrote it later." };
      await w.done("ann", chooseGoverning, governs);
      const read = async (who: Who) => {
        const asked = { project: null, action, owedBy: null, stands: null, after: null, limit: 50 };
        const one = (await w.done(who, clocks, asked)).items.find((held) => held.clock === clock);
        const due = one?.due != null && "due" in one.due ? one.due.due : null;
        return [due !== null && "value" in due ? due.value : null, one?.removed];
      };
      assert.deepEqual(await read("ann"), ["2026-12-28", []]);
      const note = await passageGone(w, letter);
      assert.deepEqual(
        [await read("ann"), await read("cy")],
        [
          ["2026-12-25", [note]],
          ["2026-12-25", []],
        ],
      );
    },

  // canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  // canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
  "a date that passed is told once, and again only once it was moved and passed anew": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office);
    const { id: event } = await w.done("ann", holdEvent, {
      ...{ kind: "meeting", status: "scheduled", where: null, concerns: [office], within: null },
      attestation: { testimony: { basis: "The clerk said so.", date: day("2026-12-26") } },
    });
    const before = { basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." };
    const { clock } = await stated(w, action, { basis: before });
    const ours = await stated(w, action, { ...window("2027-01-20"), owedBy: "us" });
    await w.settle();
    assert.deepEqual([await codes(w), await passings(w, action)], [[], 0]);
    // The 25th is its last day: it is told as the next begins, though nobody looks.
    await w.pass(4 * DAY);
    assert.deepEqual(await told(w, "bo"), [
      {
        code: "no_reply_by",
        values: { day: "2026-12-25" },
        addressed: [{ to: "member", member: "ann" }],
      },
    ]);
    assert.deepEqual(await codes(w, "cy"), []);
    await w.settle();
    assert.equal(await passings(w, action), 1);

    const isOn = async (basis: string, on: string) => {
      const attestation = { testimony: { basis, date: day(on) } };
      const { attestations } = await w.done("ann", attest, { event, attestation });
      const governs = { event, attestation: String(attestations.at(-1)?.id), reason: "The clerk wrote it later." };
      await w.done("ann", chooseGoverning, governs);
    };
    // Found to have been due earlier still, it is the same item, with how that day comes about.
    const [before_] = await w.items("ann", ACTION_DATES_PACKAGE);
    await isOn("It was a day before.", "2026-12-25");
    const [item, ...more] = await w.items("ann", ACTION_DATES_PACKAGE);
    assert.deepEqual([item?.id, item?.summary.values, more], [before_?.id, { day: "2026-12-24" }, []]);
    assert.deepEqual(item?.basis.derivation, {
      shown: true,
      how: { code: "before_event", values: { from: "2026-12-25" } },
    });
    await isOn("It was put off.", "2027-01-10");
    assert.deepEqual(await codes(w), []);
    await w.pass(16 * DAY);
    assert.deepEqual([await codes(w), await passings(w, action)], [["no_reply_by"], 2]);
    await w.done("ann", settleClock, { clock, as: { waived: true }, why: words("Not owed.") });
    assert.deepEqual(await codes(w), []);

    // While its action has ended nothing is told of it, and what passed meanwhile is told once it goes on.
    await ended(w, action);
    await w.pass(14 * DAY);
    assert.deepEqual([await codes(w), await passings(w, action)], [[], 2]);
    await moved(w, action, { to: "active" });
    await w.settle();
    assert.deepEqual([await codes(w), await passings(w, action)], [["ours_not_done"], 3]);
    const { changes } = datesChangedAfter(datesOf(w), null, 50);
    assert.deepEqual(
      changes.filter((one) => !one.byMember).map((one) => one.clock),
      [clock, clock, ours.clock],
    );
  },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "a law's end takes the dates after it, and is told once to whoever answers for the action; corrected, it is told anew or the dates come back":
    async (state, env) => {
      const w = world(state, env);
      const office = await entity(w, "office", "Harbour Master", "ann");
      const repeal = await eventOn(w, "vote", "2026-12-24", []);
      const ends = await lawUntil(w, office, "Harbour Ordinance 4", repeal.event);
      const stays = await lawUntil(w, office, "Harbour Ordinance 5", null);
      const law = (norm: string, citation: string) => ({ level: "city", citation: words(citation), norm }) as never;
      const laws = [law(ends, "Ordinance 4"), law(stays, "Ordinance 5")];
      const action = await opened(w, office, { laws });
      const [one, other] = (await shown(w, action)).laws.map((each) => String(each.law));
      assert.ok(one !== undefined && other !== undefined);
      await sent(w, action, "2026-12-21");
      const before = await stated(w, action, { ...window("2026-12-23"), law: one });
      const late = await stated(w, action, { ...window("2026-12-26"), law: one });
      const after = await stated(w, action, { ...window("2026-12-28"), law: one });
      const under = await stated(w, action, { ...window("2027-01-20"), law: other });
      const own = await stated(w, action, window("2027-01-21"));
      const reads = async () => {
        const asked = { project: null, action, owedBy: null, stands: null, after: null, limit: 50 };
        const { items } = await w.done("ann", clocks, asked);
        return [before, late, after, under, own].map(({ clock }) => {
          const held = items.find((date) => date.clock === clock);
          return [held?.stands, held?.ended?.lastDay ?? null];
        });
      };
      const of = async (kind: string, who: Who = "ann") =>
        (await w.items(who, ACTION_DATES_PACKAGE)).filter((item) => item.kind.name === kind);
      const over = (who: Who = "ann") => of("action_source_ended", who);
      const passed = async () => (await of("action_date_passed")).flatMap((item) => item.instances.map(({ id }) => id));
      assert.deepEqual([(await reads()).map(([stands]) => stands), await over()], [Array(5).fill("pending"), []]);

      await w.pass(6 * DAY);
      await w.done("ann", settleClock, { clock: late.clock, as: { met: "2026-12-27" }, why: null });
      const [first, ...more] = await over();
      const lastDay = String(first?.summary.values.day);
      assert.deepEqual(await reads(), [
        ["overdue", null],
        ["met", lastDay],
        ["source_ended", lastDay],
        ["pending", null],
        ["pending", null],
      ]);
      assert.deepEqual(
        [first?.summary, first?.instances.map(({ id }) => id), first?.addressed, more],
        [
          { code: "source_ended", values: { source: "Harbour Ordinance 4", day: lastDay, dates: 1 } },
          [after.clock],
          [{ to: "member", member: "ann" }],
          [],
        ],
      );
      assert.deepEqual([(await over("bo")).length, await over("cy")], [1, []]);
      // What fell due before the end is still told as passed; what would have after it isn't.
      await w.pass(2 * DAY);
      assert.deepEqual([await passed(), await passings(w, action)], [[before.clock], 1]);

      await repeal.isOn("2026-12-25");
      const [again] = await over();
      assert.ok(again !== undefined && again.id !== first?.id);
      await repeal.isOn("2026-12-24");
      assert.equal((await over())[0]?.id, first?.id);
      await repeal.isOn("2030-12-31");
      assert.deepEqual([await over(), (await reads())[2]], [[], ["overdue", null]]);
      await w.pass(DAY);
      assert.ok((await passed()).includes(after.clock));

      // One that takes no date away is told all the same, and of an action that began after it, whose starter may not know.
      await repeal.isOn("2026-12-26");
      await w.done("ann", settleClock, { clock: after.clock, as: { waived: true }, why: words("Not owed.") });
      const later = await opened(w, office, { laws });
      const none = "source_ended_no_date";
      const said = async () => (await over()).map((item) => [item.subject.id, item.summary.code]);
      assert.deepEqual(new Map((await said()) as [string, string][]), new Map([action, later].map((id) => [id, none])));
      await ended(w, action);
      assert.deepEqual(await said(), [[later, none]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever may not see that a law ended is told that the date passed, and whoever may that the law ended": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    lettersOf(w);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const { event } = await eventOn(w, "meeting", "2030-12-31", []);
    const norm = await lawUntil(w, office, "Harbour Ordinance 4", event);
    const laws = [{ level: "city", citation: words("Ordinance 4"), norm }] as never;
    const action = await opened(w, office, { project: null, laws });
    const [law] = (await shown(w, action)).laws;
    await stated(w, action, { ...window("2026-12-26"), law: String(law?.law) });
    const letter = (await bring(w, "The ordinance was repealed on the 23rd.", { limitedTo: [TIPS] })).document;
    const passage = { document: letter, extent: paragraph(0) };
    const fact = { passage, kind: "meeting", value: day("2026-12-23"), method: "typed" };
    const { id: datedFact } = await w.done("ann", askForDate, fact as never);
    const { attestations } = await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
    const governs = { event, attestation: String(attestations.at(-1)?.id), reason: "The board wrote it later." };
    await w.done("ann", chooseGoverning, governs);
    await w.pass(6 * DAY);
    assert.deepEqual([await codes(w, "ann"), await codes(w, "cy")], [["source_ended"], ["no_reply_by"]]);
  },

  // canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
  // canon:sfza3r — A wait on a question is seen wherever the question is; a reminder only by the member who asked for it
  "a reminder comes on its day to its member alone, and leaves by their answer": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const { clock } = await stated(w, action, window("2027-01-20"));
    const remind = (on: string | null) => w.done("bo", remindMe, { clock, on });
    await remind("2026-12-24");
    assert.deepEqual(await codes(w, "bo"), []);
    await ended(w, action);
    await w.pass(3 * DAY);
    assert.deepEqual([await codes(w, "bo"), await codes(w, "ann")], [["reminder"], []]);
    await remind(null);
    assert.deepEqual(await codes(w, "bo"), []);
    await remind("2026-12-27");
    await w.pass(3 * DAY);
    // Whoever no longer sees the action is reminded of nothing.
    w.here.projects.set(TIPS, project(["ann"], []));
    assert.deepEqual(await codes(w, "bo"), []);
    w.here.projects.set(TIPS, project(["ann"], ["bo"]));
    assert.deepEqual(await codes(w, "bo"), ["reminder"]);
    await w.done("ann", settleClock, { clock, as: { waived: true }, why: words("Not owed.") });
    assert.deepEqual(await codes(w, "bo"), []);
  },

  // canon:fvhdxe — When a member leaves a team or a project, the owners are told once which dated items routed to-dos to them
  "the owners are told whose dates nobody would be told of": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const { clock } = await stated(w, await opened(w, office, {}, "bo"), window("2027-01-20"));
    await stated(w, await opened(w, office, { project: null }, "bo"), window("2027-01-21"));
    const at = w.here.projects.get(TIPS) as Project;
    assert.deepEqual(await codes(w), []);
    w.here.projects.set(TIPS, { ...at, joined: new Set() });
    const [one, ...more] = await w.items("ann", ACTION_DATES_PACKAGE);
    assert.deepEqual([one?.instances.map((each) => each.id), more], [[clock], []]);
    assert.deepEqual([one?.id, one?.addressed], [`action-date-3:${TIPS} bo`, [{ to: "owners", project: TIPS }]]);
    w.here.members.set("bo", member({ active: false }));
    assert.deepEqual(
      (await told(w)).map((each) => each.addressed),
      [[{ to: "owners", project: TIPS }], [{ to: "administrators" }]],
    );
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a team's copy put back a passing is not told again, and the feed goes on": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    await stated(w, action, window("2026-12-23"));
    await w.pass(3 * DAY);
    assert.equal(await passings(w, action), 1);
    const last = datesChangedAfter(datesOf(w), null, 50).next;
    const taken = [ACTION_DATES_PACKAGE.name].map((name) => takeCopy(store as never, state, w.store, name));
    // Each step's writes land before the next, so that a slow machine doesn't take them all as one.
    await state.storage.deleteAll();
    await state.storage.sync();
    const again = world(state, env);
    await again.ready();
    await state.storage.sync();
    for (const one of taken) putBack(store as never, again.store, ACTION_DATES_PACKAGE.name, one);
    await state.storage.sync();
    rebuilt(actionDatesRebuild(datesOf(again)));
    await state.storage.sync();
    const { changes } = datesChangedAfter(datesOf(again), last, 50);
    assert.deepEqual(
      changes.map((one) => one.did),
      ["date_stated", "date_passed"],
    );
    await again.settle();
    assert.deepEqual(datesChangedAfter(datesOf(again), changes.at(-1)?.position ?? null, 50).changes, []);
  },
});
