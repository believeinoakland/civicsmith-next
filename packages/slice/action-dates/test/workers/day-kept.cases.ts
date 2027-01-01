// A date whose cited paper tells for one day whether it gives the day, long after the date was told, met or waived or its
// action ended, and then can't be read any more: it goes by what that day's look found.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { clockOf, settleClock } from "../../contract.ts";
import { all, passagesOf, passings, promised, read, told } from "./passages.ts";
import { datesOf, ended, opened, stated, words, world } from "./world.ts";

const ON = "2026-12-24";
const met = { as: { met: "2026-12-26" }, why: null } as const;

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "a day found missing long after its date was told, met late or its action ended holds once that can't be told":
    async (state, env) => {
      const w = world(state, env);
      const gives = passagesOf(w);
      const office = await entity(w, "office", "Harbour Master", "ann");
      const [action, over] = [await opened(w, office), await opened(w, office)];
      const open = await opened(w, office, { project: null, kind: "other" });
      const lacks = (await bring(w, "The office answers soon.")).document;
      const unread = (await bring(w, "A scan of a letter.")).document;
      const hidden = (await bring(w, "The office answers in time.", { limitedTo: [TIPS] })).document;
      // Nobody can tell of any of the papers as the dates are stated. Beside each is one whose paper is never read.
      const late = await stated(w, action, promised(lacks, ON));
      const lateBeside = await stated(w, action, promised(unread, ON));
      const done = await stated(w, action, promised(lacks, ON));
      const doneBeside = await stated(w, action, promised(unread, ON));
      const dates = [late, lateBeside, done, doneBeside];
      const left = [await stated(w, over, promised(lacks, ON)), await stated(w, over, promised(unread, ON))];
      const kept = [await stated(w, open, promised(hidden, ON)), await stated(w, open, promised(hidden, ON))] as const;
      await w.pass(4 * DAY);
      for (const { clock } of [done, doneBeside, kept[1]]) await w.done("ann", settleClock, { clock, ...met });
      await ended(w, over);
      await w.pass(20 * DAY);
      const passed = dates.map(({ clock }) => String(clock)).sort();
      assert.deepEqual(await read(w, action, dates), [
        ["overdue", false, ON],
        ["overdue", false, ON],
        ["met_late", false, ON],
        ["met_late", false, ON],
      ]);
      assert.deepEqual((await passings(w, action)).sort(), passed);

      /** What a member who can't see the paper is told of its two dates. */
      const dee = async () => {
        const items = await all(w, open, "dee");
        return kept.map(({ clock }) => items.find((date) => date.clock === clock) ?? assert.fail("dee sees the dates"));
      };
      gives.set(lacks, false).set(hidden, false);
      await w.pass(DAY);
      const before = await dee();
      assert.deepEqual(
        before.map(({ stands, due, withheld }) => [stands, due, withheld]),
        [
          ["undetermined", null, true],
          ["met", null, true],
        ],
      );
      gives.set(lacks, null).set(hidden, null);
      assert.deepEqual(await dee(), before);
      assert.deepEqual(await read(w, action, dates), [
        ["undetermined", true, ON],
        ["overdue", false, ON],
        ["met", true, ON],
        ["met_late", false, ON],
      ]);
      assert.deepEqual(await read(w, over, left), [
        ["undetermined", true, ON],
        ["overdue", false, ON],
      ]);
      // What was told stays in the history, once, and the item goes.
      assert.deepEqual([...(await told(w)).keys()], [lateBeside.clock]);
      assert.deepEqual((await passings(w, action)).sort(), passed);

      // A day's look that finds the day lifts it, so an office that is late isn't hidden.
      gives.set(lacks, true);
      await w.pass(DAY);
      gives.set(lacks, null);
      assert.deepEqual(
        (await read(w, action, dates)).map(([stands]) => stands),
        ["overdue", "overdue", "met_late", "met_late"],
      );
      assert.deepEqual((await passings(w, action)).sort(), passed);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a date stated again goes by what was found last of one that was waived": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const { document } = await bring(w, "The office answers by 24 December 2026.");
    gives.set(document, false);
    const { clock } = await stated(w, action, promised(document, ON));
    await w.done("ann", settleClock, { clock, as: { waived: true }, why: words("It was typed out wrongly.") });
    gives.set(document, true);
    await w.pass(DAY);
    gives.set(document, null);
    const again = await stated(w, action, promised(document, ON));
    await w.pass(4 * DAY);
    assert.deepEqual(await read(w, action, [again]), [["overdue", false, ON]]);
  },

  // canon:aqe6nw — What a consumer costs a team
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "a look goes through more dates than a firing takes, and then waits a day": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const { document } = await bring(w, "The office answers soon.");
    const ids: string[] = [];
    for (let n = 0; n < 51; n += 1) ids.push((await stated(w, action, promised(document, ON))).clock);
    ids.sort();
    gives.set(document, false);
    await w.settle();
    // For half a day the text gives the day, and nobody looks.
    gives.set(document, true);
    await w.pass(DAY / 2);
    gives.set(document, null);
    await w.pass(4 * DAY);
    const ann = await w.as("ann");
    const stands = [ids.at(0), ids.at(-1)].map((id) => value(clockOf(datesOf(w), ann, id)).stands);
    assert.deepEqual(stands, ["undetermined", "undetermined"]);
  },
});
