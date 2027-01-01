// A date of an option whose cited paper the record holds no more: what the plan points out, what its reminder says, and
// who still reads the day.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import { registerDayReader, stateClock } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { PLANS_PACKAGE, remindMeOfOption, startOption } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { datesOf } from "./family.ts";
import { decides, opens, option, read, reads, starting, words, world, writes } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:xenz0n — One date gives one reminder
  "no day whose paper is gone reads as passed, and who could see the paper alone still reads it": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    // It gives the day while it is held, and nobody can tell afterwards.
    let given: boolean | null = true;
    value(registerDayReader(datesOf(w), () => given));
    const one = await deeds.breach(w);
    const about = [{ determination: one.determination, norm: one.norm, portion: null }];
    const { plan } = await opens(w, { about });
    const to = { is: "office", office: one.office } as const;
    const { document } = await bring(w, "The office answers by 24 December.", { limitedTo: [DUES] });
    const date = { value: "2026-12-24", precision: "day", zone: "America/Los_Angeles" } as const;
    const basis = { basis: "commitment", date, cites: { document, extent: paragraph(0) } } as const;
    const says = words("They answer");
    const states = option([plan.about[0]?.matter ?? ""], { dates: [{ date: null, says, basis }], to });
    const made = await writes(w, plan.plan, states);
    await decides(w, plan.plan, [made.option], "chosen");
    const ask = { plan: plan.plan, option: made.option, date: made.dates[0]?.date ?? "", on: "2026-12-23" };
    await w.done("ann", remindMeOfOption, ask);
    await deeds.breathe();
    w.clock.advance(3 * DAY);
    const now = async () => {
      const { checks } = await reads(w, plan.plan);
      const items = (await w.items("ann", PLANS_PACKAGE)).filter(({ kind }) => String(kind.name) === "option_reminder");
      const untold: boolean[] = [];
      for (const who of ["ann", "bo"] as const)
        untold.push((await read(w, plan.plan, made.option, who)).dates[0]?.due === null);
      return [
        checks.filter(({ check }) => check === "date_passed").map(({ stands }) => stands),
        items.map(({ deadline }) => deadline),
        untold,
      ];
    };
    assert.deepEqual(await now(), [["holds"], [{ day: "2026-12-24" }], [false, false]]);
    const why = { ground: { ground: "unlawful_to_hold" }, reason: "It names a child." } as const;
    await w.done("ann", expungeDocument, { document, ...why });
    given = null;
    await deeds.breathe();
    assert.deepEqual(await now(), [["undetermined"], [null], [false, true]]);

    // On the action's clock it is still the one date.
    const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
    await deeds.breathe();
    const stated = { says, owedBy: "them", law: null, proposed: null, basis } as const;
    const { clock } = await w.done("ann", stateClock, { action, entry: null, states: stated });
    assert.deepEqual([clock.stands, clock.isDueUnfound], ["undetermined", true]);
    assert.equal((await read(w, plan.plan, made.option)).dates[0]?.onClock, clock.clock);
  },
});
