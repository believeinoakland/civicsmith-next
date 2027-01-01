// What is told of a date that passed once a reply is recorded: that one is, with its day where that can be told, and never
// that it brought what was due.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { lettersOf } from "@civicsmith/world/letters";
import { entity } from "@civicsmith/world/substrate-entities";
import {
  ACTION_DATES_PACKAGE,
  clocks,
  courseOf,
  type ReceivedWithNext,
  recordReceived,
  repliesAfter,
  settleClock,
  stateClock,
} from "../../contract.ts";
import { clock, datesOf, day, opened, replyTo, sent, stated, takenBack, words, world, ZONE } from "./world.ts";

const by = (on: string) => ({ basis: { basis: "window", date: day(on) } });
const span = (value: string) => ({ at: { value, precision: "edtf", zone: ZONE } }) as const;
const came = async (w: World, action: string, on: string, given: Partial<ReceivedWithNext> = {}) =>
  (await w.done("ann", recordReceived, replyTo(action, on, given))).entry.entry;
/** What each date of an action says of replies, by its id. */
const replied = async (w: World, action: string, who: Who = "ann") => {
  const asked = { project: null, action, owedBy: null, stands: null, after: null, limit: 50 };
  return new Map((await w.done(who, clocks, asked)).items.map((one) => [one.clock, one.replied]));
};
const course = async (w: World, action: string, who: Who = "ann") =>
  value(courseOf(datesOf(w), await w.as(who), action)).entries;
/** What a member is told of dates that passed: the values of each sentence, and the acts it offers. */
const told = async (w: World, who: Who = "ann") =>
  new Map(
    (await w.items(who, ACTION_DATES_PACKAGE)).map(({ summary, options }) => [
      summary.code,
      [summary.values, options.map(({ op }) => op.name)],
    ]),
  );
const ASKS_FOR_ONE = ["record_received", "settle_clock", "record_no_response", "ask_from_action"];
const ASKS_OF_ONE = ["settle_clock", "record_received", "ask_from_action"];

export const Cases = casesObject({
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  "a reply recorded ends that none is and offers no silence, and the date stays open until a member settles it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    await sent(w, action, "2026-11-02", { next: clock(by("2026-11-07")) });
    await w.settle();
    const none = new Map([["no_reply_by", [{ day: "2026-11-07" }, ASKS_FOR_ONE]]]);
    const [id] = (await replied(w, action)).keys();
    assert.ok(id !== undefined);
    const at = async () => [await told(w), (await replied(w, action)).get(id)];
    assert.deepEqual(await at(), [none, null]);
    const [item] = await w.items("ann", ACTION_DATES_PACKAGE);

    const reply = await came(w, action, "2026-11-16");
    const one = new Map([["reply_recorded", [{ day: "2026-11-07", came: "2026-11-16" }, ASKS_OF_ONE]]]);
    assert.deepEqual(await at(), [one, { on: "2026-11-16" }]);
    assert.equal((await w.items("ann", ACTION_DATES_PACKAGE))[0]?.id, item?.id);
    await takenBack(w, reply);
    assert.deepEqual(await at(), [none, null]);

    // One known by its month alone may be later than the one of the 20th, so no last day is told.
    await came(w, action, "2026-11-20");
    await came(w, action, "", span("2026-11"));
    const undated = new Map([["reply_recorded_undated", [{ day: "2026-11-07" }, ASKS_OF_ONE]]]);
    assert.deepEqual(await at(), [undated, { on: null }]);
    await w.done("ann", settleClock, { clock: id, as: { met: "2026-11-20" }, why: null });
    assert.deepEqual(await at(), [new Map(), null]);
  },

  // canon:svwcqz — Record correspondence: sent, received, no response, fee quotes
  "a reply counts after a letter as far as its day tells, whoever wrote it for the office and whichever letter it answers":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
      const counsel = await entity(w, "office", "Port Counsel", "ann");
      const printed = async (text: string) => ({
        came: "found_elsewhere" as const,
        held: { document: (await bring(w, text)).document },
      });
      const request = (await sent(w, action, "2026-11-02")).entry;
      const before = await came(w, action, "2026-11-01");
      const open = await came(w, action, "", span("2026-10-01/.."));
      const month = await came(w, action, "", span("2026-11"));
      const sameDay = await came(w, action, "2026-11-10", { answers: request });
      const reminder = (await sent(w, action, "2026-11-10")).entry;
      const sameDayAfter = await came(w, action, "2026-11-10", { answers: request });
      const lawyer = await came(w, action, "2026-11-12", { saidBy: { other: counsel } });
      const quoted = await printed("The counsel said that nobody had asked.");
      await came(w, action, "2026-11-13", { ...quoted, saidBy: { other: counsel } });
      const press = await came(w, action, "2026-11-14", await printed("The harbour master said that it was sent."));
      const whose = { undetermined: words("It isn't signed.") };
      const unsigned = await came(w, action, "2026-11-15", { saidBy: whose });
      await takenBack(w, await came(w, action, "2026-11-16"));

      const entries = await course(w, action);
      const after = (sending: typeof request | null) =>
        new Set(repliesAfter(entries, sending).map(({ entry }) => entry));
      const ofBoth = [open, month, sameDayAfter, lawyer, press, unsigned];
      assert.deepEqual(after(request), new Set([...ofBoth, sameDay]));
      assert.deepEqual(after(reminder), new Set(ofBoth));
      assert.deepEqual(after(null), new Set([...ofBoth, sameDay, before]));
    },

  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  "neither the letter that carries a date nor the one that states its day, nor one before that, is a reply for it":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
      const request = (await sent(w, action, "2026-11-02")).entry;
      await came(w, action, "2026-11-03");
      const states = (said: string | null) => clock({ basis: { basis: "other_side", date: day("2026-11-20"), said } });
      const said = await came(w, action, "2026-11-05", { next: states(null) });
      await w.done("ann", stateClock, { action, entry: request, states: states(said) });
      assert.deepEqual([...(await replied(w, action)).values()], [null, null]);
      await came(w, action, "2026-11-25");
      assert.deepEqual([...(await replied(w, action)).values()], [{ on: "2026-11-25" }, { on: "2026-11-25" }]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "whoever may not open the reply reads that one is recorded as whoever may does; a date nobody is named for offers no silence either":
    async (state, env) => {
      const w = world(state, env);
      lettersOf(w);
      const action = await opened(w, await entity(w, "office", "Harbour Master"), { project: null });
      const theirs = await stated(w, action, by("2026-11-07"));
      const whose = await stated(w, action, { ...by("2026-11-08"), owedBy: "undetermined" });
      const ours = await stated(w, action, { ...by("2026-11-09"), owedBy: "us" });
      const { document } = await bring(w, "The lease is enclosed.", { limitedTo: [TIPS] });
      await came(w, action, "2026-12-10", { held: { document } });
      await w.settle();
      const says = new Map<string, unknown>([
        ["reply_recorded", [{ day: "2026-11-07", came: "2026-12-10" }, ASKS_OF_ONE]],
        ["date_passed", [{ day: "2026-11-08" }, ASKS_OF_ONE]],
        ["ours_not_done", [{ day: "2026-11-09" }, ASKS_FOR_ONE]],
      ]);
      const reads = new Map([
        [theirs.clock, { on: "2026-12-10" }],
        [whose.clock, { on: "2026-12-10" }],
        [ours.clock, null],
      ]);
      for (const [who, withheld] of [
        ["ann", false],
        ["cy", true],
      ] as const) {
        assert.deepEqual([await told(w, who), await replied(w, action, who)], [says, reads], who);
        assert.deepEqual(
          (await course(w, action, who)).map((one) => one.withheld),
          [withheld],
        );
      }
    },
});
