// A run stopped at any instant, one that waits as its team's copy is taken, and a start that a package below refuses.
import assert from "node:assert/strict";
import { captureRebuild } from "@civicsmith/intake-capture";
import { arm } from "@civicsmith/kernel-scheduler";
import * as kernelStore from "@civicsmith/kernel-store";
import { operationsRebuild } from "@civicsmith/slice-operations";
import { standingActsRebuild } from "@civicsmith/slice-standing-acts";
import { casesObject } from "@civicsmith/workers-test/cases";
import { differing, putBack, rebuilt, takeCopy } from "@civicsmith/workers-test/copies";
import { ratifySweep, SWEEPS_PACKAGE, startSweeps, sweepRuns, sweepsRebuild } from "../../contract.ts";
import { draft, inForce, runs } from "./acts.ts";
import { HOUR, linksPage, SITE, type World, world } from "./support.ts";

const TEXT = "The council met on 4 May.\n\nThe fee is 40 dollars.\n";
const at = (name: string) => `${SITE}/council/${name}`;
/** Writes to one of sweeps' tables as a program stopped in the middle would have left it. */
const left = (w: World, table: string, change: string, ...values: readonly (string | number | null)[]): void =>
  void w.state.storage.sql.exec(change.replaceAll("TABLE", `corpus__slice_sweeps__${table}`), ...values);
const ofSite = (w: World): number => w.asked.filter((address) => address.startsWith(SITE)).length;
const own = (table: string) => `corpus/slice-sweeps/${table}`;
const serve = (w: World, away: boolean): void => {
  w.pages.set(at("a.txt"), { type: "text/plain", body: TEXT });
  const list = linksPage([at("a.txt"), "The first"], [at("b.txt"), "The second"]);
  w.pages.set(at("list"), { type: "text/html", body: list });
  for (const address of [at("b.txt"), at("more")])
    w.pages.set(address, away ? "browser absent" : { type: "text/plain", body: `What was away at ${address}.\n` });
};

export const Cases = casesObject({
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  // canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
  "a run of a sweep stopped before it could note what it fetched takes that up, and asks for nothing twice": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const agenda = `${SITE}/council/a.txt`;
    w.pages.set(agenda, { type: "text/plain", body: TEXT });
    w.pages.set(`${SITE}/council/list`, { type: "text/html", body: linksPage([agenda, "Agenda"]) });
    const { sweep, version } = await draft(w, "ann");
    await w.done("ann", ratifySweep, { sweep, version });
    await w.settle();
    const all = async () => (await w.done("ann", sweepRuns, { sweep, after: null, limit: 5 })).items;
    const before = await all();
    assert.equal(before[0]?.filed, 1);
    left(w, "run_link", "UPDATE TABLE SET state = 'asking', found = NULL, filed = 0, document = NULL");
    left(w, "swept", "UPDATE TABLE SET filed = 0, document = NULL, asked_ms = NULL");
    left(w, "run", "UPDATE TABLE SET ended = NULL, fetch_ms = ?", w.clock.now());
    const asked = ofSite(w);
    await arm(w.start.scheduler);
    await w.settle();
    assert.equal(ofSite(w), asked);
    const [after] = await all();
    assert.deepEqual([after?.filed, after?.fetched[0]?.document], [1, before[0]?.fetched[0]?.document]);
  },
  // canon:v0y95w — A team's copy is put back only into a new and empty Civicsmith, once, after the whole of it is checked there
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  "in a copy put back a run goes on, and asks again for what it waited for": async (state, env) => {
    const old = await world(state, env);
    serve(old, true);
    const { sweep } = await inForce(old, { pages: [at("list"), at("more")] });
    await old.pass(HOUR);
    const [open] = await runs(old, sweep);
    assert.deepEqual([open?.ended, open?.pages.map(({ read }) => read)], [null, ["read", "waiting"]]);

    const copy = takeCopy(kernelStore, state, old.store, SWEEPS_PACKAGE.name);
    await state.storage.deleteAll();
    const w = await world(state, env);
    w.clock.advance(2 * HOUR);
    serve(w, false);
    putBack(kernelStore, w.store, SWEEPS_PACKAGE.name, copy);
    const differ = () => differing(state, copy).filter((table) => table.startsWith(own("")));
    // Neither a capture under way nor how far a feed was read leaves with a copy.
    assert.deepEqual(differ(), [own("open"), own("reached")]);
    rebuilt(captureRebuild(w.capturing));
    rebuilt(standingActsRebuild(w.acts));
    rebuilt(operationsRebuild(w.operating));
    rebuilt(sweepsRebuild(w.sweeping));
    assert.deepEqual(differ().sort(), ["open", "reached", "run", "run_link", "run_page"].map(own));
    const once = JSON.stringify(differing(state, copy));
    rebuilt(sweepsRebuild(w.sweeping));
    assert.equal(JSON.stringify(differing(state, copy)), once, "done again, it comes to the same");

    // What a member's browser presents doesn't leave with a copy, and is read again at an act of theirs.
    await draft(w, "ann");
    await w.wake();
    await w.pass(HOUR);
    const [run, ...more] = await runs(w, sweep);
    assert.deepEqual([run?.run, run?.ended?.cut, more], [1, null, []]);
    assert.deepEqual(
      run?.fetched.map(({ address, filed }) => [address, filed]),
      [
        [at("a.txt"), true],
        [at("b.txt"), true],
      ],
      JSON.stringify(run),
    );
  },
  "sweeps refuses to start where a package below refuses its registration, and names both": async (state, env) => {
    const w = await world(state, env);
    assert.deepEqual(startSweeps(w.start), {
      ok: false,
      code: "registration_refused",
      package: "@civicsmith/slice-standing-acts",
      packageCode: "slot_filled",
    });
  },
});
