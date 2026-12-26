// A letter recorded with the date of what follows, in one commit; and what follows a reply once it stands.
import assert from "node:assert/strict";
import { entriesOf } from "@civicsmith/slice-action-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  clocks,
  courseOf,
  type ReceivedWithNext,
  recordReceived,
  recordSent,
  registerReplyFollower,
} from "../../contract.ts";
import { actionsOf, clock, datesOf, day, letter, opened, words, world } from "./world.ts";

const ALL = { project: null, action: null, owedBy: null, stands: null, after: null, limit: 50 };
const reply = (action: string, on: string, given: Partial<ReceivedWithNext> = {}): ReceivedWithNext => ({
  ...{ action, at: day(on), saidBy: "addressee", came: "to_us", held: { account: words("They said they'd look.") } },
  ...{ answers: null, stage: null, decided: null, fee: null, pressure: null, next: null },
  ...given,
});

export const Cases = casesObject({
  // canon:wg6f63 — A records request's next-stage due date lives on its correspondence entry
  // canon:1j8n2m — A records request and its reply are one round trip
  "a letter and the date it carries land together or not at all": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const letters = async () => {
      const all = entriesOf(actionsOf(w).actions, await w.as("ann"), action);
      return all.ok ? all.value.map((one) => one.entry) : [];
    };
    const wrong = letter(action, "2026-12-21", { next: clock({ law: "no such law" }) });
    assert.equal(await w.refused("ann", recordSent, wrong), "law_missing");
    const blank = reply(action, "2026-12-21", { next: clock({ says: words(" ") }) });
    assert.equal(await w.refused("ann", recordReceived, blank), "text_malformed");
    assert.deepEqual([await letters(), (await w.done("ann", clocks, ALL)).items], [[], []]);
    // Who may not act there is told so, and a project's outsider that there is no such action.
    assert.equal(await w.refused("cy", recordSent, letter(action, "2026-12-21")), "action_unknown");

    const { entry } = (await w.done("ann", recordSent, letter(action, "2026-12-21", { next: clock() }))).entry;
    const answer = (await w.done("ann", recordReceived, reply(action, "2026-12-22", { answers: entry }))).entry;
    const course = courseOf(datesOf(w), await w.as("ann"), action);
    assert.ok(course.ok);
    assert.deepEqual(
      course.value.entries.map((one) => [one.entry, one.answers]),
      [
        [entry, null],
        [answer.entry, entry],
      ],
    );
    assert.deepEqual(
      course.value.dates.map((one) => [one.entry, one.stands]),
      [[entry, "pending"]],
    );
  },

  // canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
  "what follows a reply is given it once it stands, and can't undo it": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const given: { who: string; entry: string; stood: number }[] = [];
    const follow = registerReplyFollower(datesOf(w), async (ctx, one) => {
      const all = entriesOf(actionsOf(w).actions, ctx, one.action);
      given.push({ who: ctx.caller, entry: one.entry, stood: all.ok ? all.value.length : 0 });
      throw new Error("no run can be started");
    });
    assert.equal(follow.ok, true);
    const { entry } = (await w.done("bo", recordReceived, reply(action, "2026-12-22"))).entry;
    assert.deepEqual(given, [{ who: "bo", entry, stood: 1 }]);
    const second = registerReplyFollower(datesOf(w), async () => undefined);
    assert.ok(!second.ok && second.code === "slot_filled");
  },
});
