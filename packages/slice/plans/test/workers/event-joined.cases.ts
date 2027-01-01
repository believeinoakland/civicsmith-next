// A date of an option that is counted from an event which was joined to another since.
import assert from "node:assert/strict";
import { askForDate, holdEvent, mergeEvents } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type Who } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import * as deeds from "./deeds.ts";
import { opens, option, read, words, world, writes } from "./world.ts";

export const Cases = casesObject({
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a date counted from a hidden event stays without its day and its basis once that is joined to an open one": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { about: [{ question, infraction: false }] });
    const { document } = await bring(w, "The board meets on the 29th.", { limitedTo: [DUES] });
    const passage = { document, extent: paragraph(0) };
    const on = { value: "2026-12-29", precision: "day", zone: "America/Los_Angeles" } as const;
    const { id: datedFact } = await w.done("ann", askForDate, { passage, kind: "meeting", value: on, method: "typed" });
    const meeting = async (attestation: unknown) =>
      (
        await w.done("ann", holdEvent, {
          ...{ kind: "meeting", status: "scheduled", where: null, concerns: [], within: null, attestation },
        } as never)
      ).id;
    const hidden = await meeting({ datedFact, passage });
    const open = await meeting({ testimony: { basis: "The clerk said so.", date: on } });
    const basis = { basis: "dependency", precedes: hidden, lead: 1, why: "We write before it." } as const;
    const dates = [{ date: null, says: words("We write"), basis }];
    const made = await writes(w, plan.plan, option([plan.about[0]?.matter ?? ""], { dates }));
    /** Whether the day is told, and what it is counted from. */
    const told = async (who: Who) => {
      const [date] = (await read(w, plan.plan, made.option, who)).dates;
      return [date?.due != null, date?.basis != null];
    };
    const now = async () => [await told("ann"), await told("bo")];
    const expected = [
      [true, true],
      [false, false],
    ];
    assert.deepEqual(await now(), expected);
    w.clock.advance(60_000);
    await deeds.breathe();
    await w.done("ann", mergeEvents, { keep: open, absorb: hidden, reason: "One meeting." });
    await deeds.breathe();
    assert.deepEqual(await now(), expected);
    // Whoever writes the option again and leaves the date's basis as it was, not seeing it, doesn't come to see it so.
    w.clock.advance(60_000);
    const [date] = (await read(w, plan.plan, made.option, "bo")).dates;
    const same = [{ date: date?.date ?? null, says: words("We write"), basis: null }];
    await writes(w, plan.plan, option([plan.about[0]?.matter ?? ""], { dates: same }), made.option, "bo");
    assert.deepEqual(await now(), expected);
    // Given again by who knows it, it is of the one meeting, which each is told by the id that they know.
    w.clock.advance(60_000);
    const again = [{ date: date?.date ?? null, says: words("We write"), basis }];
    await writes(w, plan.plan, option([plan.about[0]?.matter ?? ""], { dates: again }), made.option, "ann");
    const from = async (who: Who) => {
      const its = (await read(w, plan.plan, made.option, who)).dates[0]?.basis;
      return its != null && "precedes" in its ? its.precedes : null;
    };
    assert.deepEqual([await from("ann"), await from("bo")], [hidden, open]);
    assert.deepEqual(await told("bo"), [true, true]);
  },
});
