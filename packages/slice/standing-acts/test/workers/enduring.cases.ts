// Being stopped at any instant, a purge, a start refused, and what is held in a copy put back.
import assert from "node:assert/strict";
import { readBundle } from "@civicsmith/kernel-record";
import * as kernelStore from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import {
  actHistory,
  actSeen,
  expungeStandingWords,
  haltAct,
  STANDING_ACTS_PACKAGE,
  standingActsRebuild,
  standingWordsExpungedUnderHold,
  startStandingActs,
  stopAct,
} from "../../contract.ts";
import { DAY, HOUR, HUSH, holding, TIPS, value, WEEK, type World, world } from "./support.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;

export const Cases = casesObject({
  // canon:97q32s — A member authors every transition that binds
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "what the system stops is written to the act's own record by its next run": async (state, env) => {
    const w = await world(state, env);
    const { act, version } = await w.make("sam", "watch", { project: HUSH });
    value(await w.through("ann", (tx) => haltAct(w.holds.watch, tx, null, act, "gone" as never)));
    await w.settle();
    const held = readBundle(w.aboveRecord, await w.as("sam"), act);
    assert.ok(held.ok && String(held.value.state) === "stopped" && held.value.version !== version);
    assert.equal(readBundle(w.aboveRecord, await w.as("ann"), act).ok, false);
  },
  "a purge of an act clears all that is held of it here": async (state, env) => {
    const w = await world(state, env);
    const { act } = await w.make("ann", "watch");
    await w.settle();
    const ours = () => holding(w, act).filter((name) => name.includes("slice_standing_acts"));
    assert.ok(ours().length > 0);
    value(
      await kernelStore.purge(w.store, value(kernelStore.parseStoreName("oakland-team")), {
        form: "bundle",
        bundle: act,
      }),
    );
    assert.deepEqual(ours(), []);
    await w.pass(WEEK + DAY);
  },
  "a start is refused where a package below refuses its registration, and names both": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(startStandingActs(w.start), {
      ok: false,
      code: "registration_refused",
      package: "@civicsmith/intake-fetch",
      packageCode: "unattended_gate_registered",
    });
  },
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back every act stands as it stood, and the feed of what went under a hold goes on past the last":
    async (state, env) => {
      const old = await world(state, env);
      const watch = await old.make("ann", "watch", { project: TIPS });
      const sweep = await old.inForce();
      const stopped = await old.make("ann", "request");
      await old.pass(HOUR);
      await old.done("ann", stopAct, { act: stopped.act, reason: "Enough." });
      old.here.hold = true;
      await old.done("ann", expungeStandingWords, { item: { act: stopped.act, instead: null }, ground: UNLAWFUL });
      const { next } = standingWordsExpungedUnderHold(old.acts, null, 9);
      assert.ok(next !== null);
      const told = async (w: World) =>
        Promise.all(
          [watch, sweep, stopped].map(async ({ act }) => [
            { ...actSeen(w.acts, await w.as("ann"), act), over: null },
            (await w.done("ann", actHistory, { act, after: null, limit: 9 })).items,
          ]),
        );
      const before = await told(old);
      const copy = takeCopy(kernelStore, state, old.store, STANDING_ACTS_PACKAGE.name);
      await state.storage.deleteAll();
      const w = await world(state, env);
      w.clock.advance(2 * HOUR);
      putBack(kernelStore, w.store, STANDING_ACTS_PACKAGE.name, copy);
      const differ = () => differing(state, copy).filter((table) => table.startsWith("corpus/slice-standing-acts/"));
      assert.deepEqual(
        differ().sort(),
        ["reached", "under_hold"].map((name) => `corpus/slice-standing-acts/${name}`),
      );
      rebuilt(standingActsRebuild(w.acts));
      const once = JSON.stringify(differing(state, copy));
      rebuilt(standingActsRebuild(w.acts));
      assert.equal(JSON.stringify(differing(state, copy)), once, "done again, it comes to the same");
      assert.deepEqual(await told(w), before);

      w.here.hold = true;
      const { act } = await w.make("ann", "request");
      await w.done("ann", stopAct, { act, reason: "Enough." });
      await w.done("ann", expungeStandingWords, { item: { act, instead: null }, ground: UNLAWFUL });
      const { expunged } = standingWordsExpungedUnderHold(w.acts, next, 9);
      assert.deepEqual(
        expunged.map(({ over }) => over),
        [act],
      );
      await w.wake();
      await w.pass(DAY);
      assert.ok(w.turns.some(([one]) => one === watch.act) && w.turns.some(([one]) => one === sweep.act));
    },
});
