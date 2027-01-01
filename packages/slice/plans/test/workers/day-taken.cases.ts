// A date put on an action for the first time while its paper can't be read: it takes over what the option that the action
// was started from keeps of that passage and day, and nothing once the action has had such a date of its own.
import assert from "node:assert/strict";
import { registerDayReader, stateClock } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, value } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { closePlan, startOption } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { datesOf } from "./family.ts";
import { decides, opens, option, read, reads, started, starting, words, world, writes } from "./world.ts";

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:4vgeqc — A missed date is shown as a question with its derivation until a determination shows that the norm was not followed
  "an action's first date takes over what its option found of the day, and a later one goes by the action's own":
    async (state, env) => {
      const w = world(state, env);
      let given: boolean | null = false;
      value(registerDayReader(datesOf(w), () => given));
      const one = await deeds.breach(w);
      const { plan } = await opens(w, {
        about: [{ determination: one.determination, norm: one.norm, portion: null }],
      });
      const serves = [plan.about[0]?.matter ?? ""];
      const to = { is: "office", office: one.office } as const;
      const { document } = await bring(w, "The office answers soon.");
      const by = (day: string) =>
        ({
          ...{ basis: "commitment", date: { value: day, precision: "day", zone: "America/Los_Angeles" } },
          cites: { document, extent: paragraph(0) },
        }) as const;
      const says = words("They answer");
      const dates = [{ date: null, says, basis: by("2026-12-24") }];
      const made = await writes(w, plan.plan, option(serves, { dates, to }));
      given = null;
      await decides(w, plan.plan, [made.option], "chosen");
      await deeds.breathe();
      const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
      const beside = await started(w, plan.plan, serves, one);
      await deeds.breathe();
      w.clock.advance(3 * DAY);
      const states = async (of: string, day: string) => {
        const asked = { says, owedBy: "them", law: null, proposed: null, basis: by(day) } as const;
        const { clock } = await w.done("ann", stateClock, { action: of, entry: null, states: asked });
        return [clock.stands, clock.isDueUnfound ?? false];
      };
      assert.deepEqual(await states(action, "2026-12-24"), ["undetermined", true]);
      assert.deepEqual(await states(action, "2026-12-23"), ["overdue", false], "another day of the passage");
      assert.deepEqual(await states(beside, "2026-12-24"), ["overdue", false], "an action of another option");

      // The plan is closed with what it found, and then the action's own date is found to be in the paper after all.
      await deeds.breathe();
      const { seen } = await reads(w, plan.plan);
      await w.done("ann", closePlan, { plan: plan.plan, seen, reason: words("It is over."), differently: null });
      await deeds.breathe();
      given = true;
      await w.pass(DAY);
      given = null;
      assert.equal((await read(w, plan.plan, made.option)).dates[0]?.isDueUnfound, true);
      assert.deepEqual(await states(action, "2026-12-24"), ["overdue", false]);
    },
});
