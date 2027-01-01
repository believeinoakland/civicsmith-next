// A date whose day can't be reckoned is listed as one and never as none; and a day that isn't in the words cited for it is
// never told as the law's in a member's file.
import assert from "node:assert/strict";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bring } from "@civicsmith/world/intake-capture";
import { entity } from "@civicsmith/world/substrate-entities";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { actions, deadlinesFile, readAction, settleClock } from "../../contract.ts";
import { cited } from "./passages.ts";
import { day, opened, stated, words, world } from "./world.ts";

const LISTED = { project: null, kind: null, state: null, move: null, to: null, restsOn: null, basisMoved: false };

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:9egx2d — The Action dashboard
  "an action whose only date can't be reckoned lists that date, until another has a day": async (state, env) => {
    const w = world(state, env);
    const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"), { kind: "other" });
    const next = async () => {
      const listed = (await w.done("ann", actions, { ...LISTED, after: null, limit: 50 })).items[0]?.next;
      assert.deepEqual((await w.done("ann", readAction, { action })).action.next, listed);
      return listed;
    };
    assert.equal(await next(), null);
    // Five business days after 30 December reach into 2027, whose closed days the town's list doesn't hold.
    const rule = { basis: "rule", rule: "records_answer", anchor: { at: day("2026-12-30") }, office: null };
    const open = await stated(w, action, { basis: rule });
    const untold = await next();
    assert.deepEqual([untold?.clock, untold?.stands], [open.clock, "undetermined"]);
    const due = untold?.due ?? assert.fail("the day is withheld from nobody");
    assert.equal("undetermined" in due && due.why.fills.year, "2027");

    const dated = await stated(w, action, { basis: { basis: "window", date: day("2027-01-20") } });
    assert.equal((await next())?.clock, dated.clock);
    const why = words("Not owed.");
    await w.done("ann", settleClock, { clock: dated.clock, as: { waived: true }, why });
    assert.equal((await next())?.clock, open.clock);
    await w.done("ann", settleClock, { clock: open.clock, as: { waived: true }, why });
    assert.equal(await next(), null);
  },

  // canon:3x3dej — Every deadline names its basis, one of five kinds, and a duty takes only the first four
  // canon:fgdedr — Only a rule may be called a deadline the law sets
  "a file names the rule that a day is counted by, and no law as what sets it, where no paper gives the event's day":
    async (state, env) => {
      const w = world(state, env);
      const action = await opened(w, await entity(w, "office", "Harbour Master", "ann"), { kind: "other" });
      daysReadOf(w).gives = () => false;
      const passage = cited((await bring(w, "The board meets soon.")).document);
      const { id: event } = await w.done("ann", holdEventFound, {
        ...{ kind: "meeting", status: "scheduled", passage, directness: "direct" },
        ...{ where: null, concerns: [], within: null },
        date: { passage, kind: "meeting", value: day("2026-12-23"), method: "read" },
      } as never);
      await stated(w, action, { basis: { basis: "rule", rule: "records_answer", anchor: { event }, office: null } });
      await stated(w, action, { basis: { basis: "dependency", precedes: event, lead: 1, why: "It comes first" } });
      const { file } = await w.done("ann", deadlinesFile, { actions: [action] });
      const says = file.replaceAll("\r\n ", "");
      assert.match(
        says,
        /DESCRIPTION:Counted by Test Stat\. § 1\.140\. A day that it goes by can't be found in the words/,
      );
      assert.match(says, /: It comes first\. No law sets this day\. A day that it goes by can't be found in the words/);
      assert.doesNotMatch(says, /Due by law/);
    },
});
