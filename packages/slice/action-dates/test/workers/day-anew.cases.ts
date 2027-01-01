// A date whose cited paper is held and can't be read any more, as while a scan holds its file: it goes by what was found
// as it was stated.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { ACTION_DATES_PACKAGE, settleClock } from "../../contract.ts";
import { all, passagesOf, passings, promised, read, told } from "./passages.ts";
import { opened, stated, world } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  "a day found missing as its date was stated stays so while that can't be told, until the text gives it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const missing = (await bring(w, "The office answers soon.")).document;
    const untold = (await bring(w, "A scan of a letter.")).document;
    gives.set(missing, false);
    const open = await stated(w, action, promised(missing, "2026-12-24"));
    const met = await stated(w, action, promised(missing, "2026-12-24"));
    const other = await stated(w, action, promised(untold, "2026-12-24"));
    const dates = [open, met, other];
    // Nobody has looked at either date since it was stated, and now neither paper can be read.
    gives.set(missing, null);

    await w.pass(4 * DAY);
    assert.deepEqual(await read(w, action, dates), [
      ["undetermined", true, "2026-12-24"],
      ["undetermined", true, "2026-12-24"],
      ["overdue", false, "2026-12-24"],
    ]);
    assert.deepEqual(await passings(w, action), [other.clock]);
    assert.deepEqual([...(await told(w)).keys()], [other.clock]);
    await w.done("ann", settleClock, { clock: met.clock, as: { met: "2026-12-26" }, why: null });
    assert.deepEqual(await read(w, action, [met]), [["met", true, "2026-12-24"]]);

    // What the text says now goes before what was kept.
    gives.set(missing, true);
    await w.pass(8 * DAY);
    assert.deepEqual(await read(w, action, dates), [
      ["overdue", false, "2026-12-24"],
      ["met_late", false, "2026-12-24"],
      ["overdue", false, "2026-12-24"],
    ]);
    const passed = [String(open.clock), String(other.clock)].sort();
    assert.deepEqual((await passings(w, action)).sort(), passed);
    assert.deepEqual([...(await told(w)).keys()].sort(), passed);
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  "a date stated again while its paper can't be read keeps what was found of that day, and another day doesn't": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"));
    const { document } = await bring(w, "The office answers soon.");
    gives.set(document, false);
    const first = await stated(w, action, promised(document, "2026-12-24"));
    gives.set(document, null);
    const again = await stated(w, action, promised(document, "2026-12-24"));
    const other = await stated(w, action, promised(document, "2026-12-23"));
    await w.pass(4 * DAY);
    assert.deepEqual(await read(w, action, [first, again, other]), [
      ["undetermined", true, "2026-12-24"],
      ["undetermined", true, "2026-12-24"],
      ["overdue", false, "2026-12-23"],
    ]);
    assert.deepEqual([...(await told(w)).keys()], [other.clock]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who may not see the paper is told the same of its date once it can't be read": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const office = await entity(w, "office", "Harbour Master", "ann");
    const action = await opened(w, office, { project: null, kind: "other" });
    const { document } = await bring(w, "The office answers soon.", { limitedTo: [TIPS] });
    gives.set(document, false);
    const { clock } = await stated(w, action, promised(document, "2026-12-24"));
    const shown = async (given: boolean | null) => {
      gives.set(document, given);
      const items = await all(w, action, "dee");
      return items.find((date) => date.clock === clock) ?? assert.fail("dee sees the action's dates");
    };
    const same = async () => {
      const one = await shown(false);
      assert.deepEqual([one.stands, one.due, one.withheld, one.isDueUnfound], ["undetermined", null, true, undefined]);
      assert.deepEqual(await shown(null), one);
    };
    await same();
    await w.pass(4 * DAY);
    await same();
    assert.deepEqual(await w.items("dee", ACTION_DATES_PACKAGE), []);
  },
});
