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
import { datesOf, day, ended, moved, opened, stated, words, world } from "./world.ts";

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
