// A date of an option whose cited paper tells only later whether it gives the day, and then can't be read any more: it goes
// by what the daily round found last, and by nothing that a read was told.
import assert from "node:assert/strict";
import { registerDayReader } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import type { OptionAsked } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { datesOf } from "./family.ts";
import { opens, option, reads, words, world, writes } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "what a later round finds of an option's day holds once it can't be told, and what a read is told isn't kept": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    let given: boolean | null = null;
    value(registerDayReader(datesOf(w), () => given));
    const one = await deeds.breach(w);
    const about = [{ determination: one.determination, norm: one.norm, portion: null }];
    const { plan } = await opens(w, { about });
    const { document } = await bring(w, "A scan of a letter.");
    const promised = {
      ...{ basis: "commitment", date: { value: "2026-12-24", precision: "day", zone: "America/Los_Angeles" } },
      cites: { document, extent: paragraph(0) },
    } as const;
    const dated = (date: string | null, basis: OptionAsked["dates"][number]["basis"]) =>
      option([plan.about[0]?.matter ?? ""], { dates: [{ date, says: words("They answer"), basis }] });
    const made = await writes(w, plan.plan, dated(null, promised));
    const date = made.dates[0]?.date ?? assert.fail("the option has its date");
    const passes = async (time: number) => {
      await deeds.breathe();
      await w.pass(time);
    };
    /** What the plan says of whether the day passed, by what the text tells now. */
    const passed = async (tells: boolean | null) => {
      given = tells;
      const { checks } = await reads(w, plan.plan);
      return checks.filter(({ check }) => check === "date_passed").map(({ stands }) => stands);
    };
    await passes(4 * DAY);
    assert.deepEqual(await passed(null), ["holds"]);
    assert.deepEqual(await passed(false), ["undetermined"]);
    assert.deepEqual(await passed(null), ["holds"]);

    given = false;
    await passes(DAY);
    assert.deepEqual(await passed(null), ["undetermined"]);
    // Writing the option again, with the date left as it is, takes along what was found.
    await writes(w, plan.plan, dated(date, null), made.option);
    assert.deepEqual(await passed(null), ["undetermined"]);

    given = true;
    await passes(DAY);
    assert.deepEqual(await passed(null), ["holds"]);
  },
});
