// A date of an option whose day wasn't found in the words cited for it: what the plan points out, what its reminder says,
// and what is told to who may not see the document.
import assert from "node:assert/strict";
import { registerDayReader, stateClock } from "@civicsmith/slice-action-dates";
import { holdEventFound } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, DUES, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { PLANS_PACKAGE, remindMeOfOption, startOption, whereItStands } from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { datesOf } from "./family.ts";
import { decides, opens, option, read, reads, starting, words, world, writes } from "./world.ts";

/** What a case says of whether the passage of a document gives the day of a date: that can't be told, until it does. */
function passagesOf(w: World) {
  const found = new Map<string, boolean | null>();
  value(registerDayReader(datesOf(w), (_ctx, { document }) => found.get(document) ?? null));
  return found;
}
const on = (day: string) => ({ value: day, precision: "day", zone: "America/Los_Angeles" }) as const;
const cited = (document: string) => ({ document, extent: paragraph(0) });
const date = (basis: unknown) => ({ date: null, says: words("They answer"), basis });
const breachOf = (one: deeds.Breach) => ({ determination: one.determination, norm: one.norm, portion: null });

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:xenz0n — One date gives one reminder
  "no check says that a day passed which its passage doesn't give, and the reminder of it comes with no day it is due by":
    async (state, env) => {
      const w = world(state, env);
      const gives = passagesOf(w);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const to = { is: "office", office: one.office } as const;
      const { document } = await bring(w, "The office answers soon.");
      const promised = { basis: "commitment", date: on("2026-12-24"), cites: cited(document) } as const;
      const states = option([plan.about[0]?.matter ?? ""], { dates: [date(promised)] as never, to });
      const made = await writes(w, plan.plan, states);
      await decides(w, plan.plan, [made.option], "chosen");
      const ask = { plan: plan.plan, option: made.option, date: made.dates[0]?.date ?? "", on: "2026-12-23" };
      await w.done("ann", remindMeOfOption, ask);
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
      assert.deepEqual(await now(), [["holds"], [{ day: "2026-12-24" }]]);
      gives.set(document, false);
      assert.deepEqual(await now(), [["undetermined"], [null]]);

      // On the action's clock it is still the one date.
      const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
      await deeds.breathe();
      const stated = {
        says: words("They answer"),
        owedBy: "them",
        law: null,
        proposed: null,
        basis: promised,
      } as const;
      const { clock } = await w.done("ann", stateClock, { action, entry: null, states: stated } as never);
      assert.deepEqual([clock.stands, clock.isDueUnfound], ["undetermined", true]);
      const [dated] = (await read(w, plan.plan, made.option)).dates;
      assert.deepEqual([dated?.onClock, dated?.isDueUnfound], [clock.clock, true]);
      const waits = async () =>
        (await w.done("ann", whereItStands, { plan: plan.plan })).waits
          .filter((one) => one.clock === clock.clock)
          .map(({ due, isDueUnfound }) => [due !== null, isDueUnfound]);
      assert.deepEqual(await waits(), [[true, true]]);
      gives.set(document, true);
      assert.deepEqual(await waits(), [[true, undefined]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who may not see the document is told of such a date what they are of one by an event they may not see": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const one = await deeds.breach(w);
    const { plan } = await opens(w, { about: [breachOf(one)] });
    const limited = async (says: string) => cited((await bring(w, says, { limitedTo: [DUES] } as never)).document);
    const [promise, notice] = [await limited("The office answers soon."), await limited("The council meets.")];
    daysReadOf(w).gives = () => false;
    const { id: event } = await w.done("ann", holdEventFound, {
      ...{ kind: "meeting", status: "scheduled", passage: notice, directness: "direct" },
      ...{ where: null, concerns: [], within: null },
      date: { passage: notice, kind: "meeting", value: on("2027-01-11"), method: "read" },
    } as never);
    const made = await writes(
      w,
      plan.plan,
      option([plan.about[0]?.matter ?? ""], {
        dates: [
          date({ basis: "commitment", date: on("2027-01-10"), cites: promise }),
          date({ basis: "dependency", precedes: event, lead: 1, why: "The papers are read before it." }),
        ] as never,
      }),
    );
    const shown = async (who: Who) =>
      (await read(w, plan.plan, made.option, who)).dates.map(({ date: _, says, ...rest }) => ({
        ...rest,
        says: says.words,
      }));
    assert.deepEqual(
      (await shown("bo")).map(({ due }) => due === null),
      [false, true],
    );
    gives.set(promise.document, false);
    const [byPassage, byEvent] = await shown("bo");
    assert.deepEqual(byPassage, byEvent);
    // Who sees both is told that the day wasn't found, until the passage gives it.
    const unfound = async () => (await shown("ann")).map(({ due, isDueUnfound }) => [due !== null, isDueUnfound]);
    assert.deepEqual(await unfound(), [
      [true, true],
      [true, true],
    ]);
    gives.set(promise.document, true);
    assert.deepEqual(await unfound(), [
      [true, undefined],
      [true, true],
    ]);
  },
});
