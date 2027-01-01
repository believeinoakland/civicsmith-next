// A date of an option whose cited paper is held and can't be read any more: it goes by what was found as its basis was
// written.
import assert from "node:assert/strict";
import { registerDayReader } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { type OptionAsked, PLANS_PACKAGE, remindMeOfOption } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { datesOf } from "./family.ts";
import { decides, opens, option, reads, words, world, writes } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a day found missing as an option was written stays so while that can't be told, through a writing that leaves it":
    async (state, env) => {
      const w = world(state, env);
      let given: boolean | null = false;
      value(registerDayReader(datesOf(w), () => given));
      const one = await deeds.breach(w);
      const about = [{ determination: one.determination, norm: one.norm, portion: null }];
      const { plan } = await opens(w, { about });
      const to = { is: "office", office: one.office } as const;
      const { document } = await bring(w, "The office answers soon.");
      const by = (day: string) =>
        ({
          ...{ basis: "commitment", date: { value: day, precision: "day", zone: "America/Los_Angeles" } },
          cites: { document, extent: paragraph(0) },
        }) as const;
      const dated = (date: string | null, basis: OptionAsked["dates"][number]["basis"]) =>
        option([plan.about[0]?.matter ?? ""], { dates: [{ date, says: words("They answer"), basis }], to });
      const made = await writes(w, plan.plan, dated(null, by("2026-12-24")));
      const date = made.dates[0]?.date ?? assert.fail("the option has its date");
      // Nobody has read the plan's checks since, and now the paper can't be read.
      given = null;
      await decides(w, plan.plan, [made.option], "chosen");
      await w.done("ann", remindMeOfOption, { plan: plan.plan, option: made.option, date, on: "2026-12-23" });
      await deeds.breathe();
      w.clock.advance(3 * DAY);
      const now = async () => {
        const { checks } = await reads(w, plan.plan);
        const items = (await w.items("ann", PLANS_PACKAGE)).filter(
          ({ kind }) => String(kind.name) === "option_reminder",
        );
        return [
          checks.filter(({ check }) => check === "date_passed").map(({ stands }) => stands),
          items.map(({ deadline }) => deadline),
        ];
      };
      assert.deepEqual(await now(), [["undetermined"], [null]]);
      await writes(w, plan.plan, dated(date, null), made.option);
      assert.deepEqual(await now(), [["undetermined"], [null]]);
      await writes(w, plan.plan, dated(date, by("2026-12-24")), made.option);
      assert.deepEqual(await now(), [["undetermined"], [null]], "the same basis sent again");
      // Another day is asked for itself, and of that nothing can be told.
      await writes(w, plan.plan, dated(date, by("2026-12-23")), made.option);
      assert.deepEqual(await now(), [["holds"], [{ day: "2026-12-23" }]]);
    },
});
