import assert from "node:assert/strict";
import { appendStep, layerChain } from "@civicsmith/found-text-chain";
import type { Id } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DAY, TIPS } from "@civicsmith/world";
import { limit } from "@civicsmith/world/intake-capture";
import type * as C from "../../contract.ts";
import {
  ACQUISITION_PACKAGE,
  calibrations,
  liveCalibration,
  measureEngine,
  recordCalibration,
  restingOnWorse,
  signalEngine,
} from "../../contract.ts";
import { nextOwed, restOn } from "../../src/calibrating/index.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import { came, landed, type Own, paragraph, world } from "./world.ts";

const measured = (w: Own, more: object = {}) => ({
  engine: "eye",
  version: "1",
  at: new Date(w.clock.now()).toISOString(),
  letter: "A" as string | null,
  probe: "ten agendas",
  inputs: { pages: 10 },
  scores: [0.99],
  figures: "accuracy" as const,
  decision: "Whether scans of agendas may be quoted.",
  ...more,
});
/** Lands a text whose chain rests on a calibration. */
async function rests(w: Own, on: C.Calibration, text: string): Promise<Id<string>> {
  const document = await came(w, text, "text/plain");
  const layer = layerChain({ container: "txt" });
  assert.ok(layer.ok);
  const { engine, version, letter: cap, calibration, by: measuredBy } = on;
  const chain = appendStep(layer.chain, { step: "ai", engine, version, cap, calibration, measuredBy });
  assert.ok(chain.ok);
  landed(w, document, [paragraph(0, text)], { chain: chain.chain });
  State.of(w.acquiring).transact(null, (tx) => accept(restOn(State.of(w.acquiring), tx, document, chain.chain)));
  return document;
}

export const Cases = casesObject({
  "an engine has one live calibration, given for its own version alone": async (state, env) => {
    const w = world(state, env);
    const first = await w.done("ann", recordCalibration, measured(w));
    assert.equal(first.calibration.by, "ann");
    await w.pass(DAY);
    const second = await w.done("bo", recordCalibration, measured(w, { version: "2", letter: null }));
    assert.deepEqual(second.calibration.supersedes, { calibration: first.calibration.calibration, drift: "worse" });
    assert.equal(liveCalibration(w.acquiring, "eye", "1"), null);
    assert.equal(liveCalibration(w.acquiring, "eye", "2")?.letter, null);
    const other = await w.done("ann", recordCalibration, measured(w, { figures: "agreement" }));
    assert.equal(other.calibration.supersedes?.drift, "incomparable");
    const page = await w.done("ann", calibrations, { engine: "eye", after: null, limit: 2 });
    assert.deepEqual(
      page.items.map(({ version, supersededBy }) => [version, supersededBy]),
      [
        ["1", null],
        ["2", other.calibration.calibration],
      ],
    );
    const rest = await w.done("ann", calibrations, { engine: "eye", after: page.next, limit: 2 });
    assert.deepEqual([rest.items.length, rest.next], [1, null]);
  },

  "what is no measurement is refused, each by its own name": async (state, env) => {
    const w = world(state, env);
    const code = (more: object, who: Parameters<typeof w.refused>[0] = "ann") =>
      w.refused(who, recordCalibration, measured(w, more));
    assert.equal(await code({ letter: "D" }), "letter_malformed");
    assert.equal(await code({ scores: {} }), "measurement_malformed");
    assert.equal(await code({ decision: " " }), "measurement_malformed");
    assert.equal(await code({ at: "yesterday" }), "instant_malformed");
    assert.equal(await code({ at: "2099-01-01T00:00:00Z" }), "measurement_misdated");
    assert.equal(await code({ regrade: null }), "cannot_regrade");
    assert.equal(await code({}, { unsigned: "ann" }), "not_a_session");
    w.here.members.set("dee", { ...w.here.members.get("dee"), contributes: false } as never);
    assert.equal(await code({}, "dee"), "capability_missing");
    assert.equal(await code({}), "accepted");
    assert.equal(await code({ at: "2020-01-01T00:00:00Z" }), "measurement_misdated");
    const signal = { engine: "eye", source: "its maker", probeBy: null };
    assert.equal(await w.refused("ann", signalEngine, { ...signal, letter: "A" }), "signal_not_measurement");
    assert.equal(await w.refused("ann", signalEngine, { ...signal, engine: "ear" }), "engine_unmeasured");
  },

  "a measurement is owed at once, then a month after the last or by a signal, and is only ever said to be": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const own = State.of(w.acquiring);
    assert.equal(nextOwed(own), null);
    const on = await w.done("ann", measureEngine, { engine: "eye", version: "1", probe: "ten agendas" });
    assert.equal(on?.owedSince, on?.nextDue);
    await w.settle();
    assert.equal(nextOwed(own), null);
    await w.done("ann", recordCalibration, measured(w));
    const due = (days: number) => new Date(w.clock.now() + days * DAY).toISOString();
    const [monthly, early] = [due(30), due(10)];
    assert.equal(nextOwed(own), monthly);
    await w.pass(DAY);
    const signalled = await w.done("ann", signalEngine, { engine: "eye", source: "its maker", probeBy: early });
    assert.deepEqual([signalled.nextDue, signalled.owedSince], [early, null]);
    // Of what stood before the signal: it is no answer to it.
    await w.done("ann", recordCalibration, measured(w, { at: new Date(w.clock.now() - 1_000).toISOString() }));
    assert.equal(nextOwed(own), early);
    await w.pass(12 * DAY);
    const { engines, items } = await w.done("ann", calibrations, { engine: null, after: null, limit: 10 });
    assert.deepEqual([engines[0]?.owedSince, engines[0]?.signals.length, items.length], [early, 1, 2]);
    assert.equal(nextOwed(own), null);
    await w.done("ann", recordCalibration, measured(w));
    assert.deepEqual(
      (await w.done("ann", calibrations, { engine: null, after: null, limit: 1 })).engines[0]?.signals,
      [],
    );
    // No measurement is of another version than its own.
    await w.pass(DAY);
    const next = await w.done("ann", measureEngine, { engine: "eye", version: "2", probe: "ten agendas" });
    assert.deepEqual([next?.owedSince, next?.nextDue], [due(0), due(0)]);
    // Nor does one of another version take the place of what is owed.
    await w.done("ann", recordCalibration, measured(w));
    const [still] = (await w.done("ann", calibrations, { engine: null, after: null, limit: 1 })).engines;
    assert.deepEqual([still?.version, still?.owedSince], ["2", due(0)]);
    const off = { engine: "eye", version: "1", probe: null };
    assert.equal(await w.done("ann", measureEngine, off), null);
    assert.equal(nextOwed(own), null);
    // Nothing was owed while its measuring was off, by a signal from before neither.
    const again = { ...off, probe: "ten agendas" };
    await w.done("ann", measureEngine, again);
    await w.done("ann", signalEngine, { engine: "eye", source: "its maker", probeBy: null });
    await w.done("ann", measureEngine, off);
    await w.pass(DAY);
    assert.equal((await w.done("ann", measureEngine, again))?.owedSince, due(0));
  },

  "what rests on a measurement since found worse is told to whoever may see it, until it is no longer so": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { calibration: was } = await w.done("ann", recordCalibration, measured(w));
    const open = await rests(w, was, "The Board met.");
    const fenced = await rests(w, was, "The Board met in private.");
    await limit(w, fenced, [TIPS]);
    const { calibration: now, restingOnWorse: count } = await w.done("cy", recordCalibration, {
      ...measured(w, { letter: "C" }),
    });
    assert.equal(count, 1);
    const asked = { engine: null, after: null, limit: 10 };
    const seen = await w.done("bo", restingOnWorse, asked);
    assert.deepEqual(seen.items.map(({ document }) => document).sort(), [open, fenced].sort());
    assert.deepEqual((await w.done("cy", restingOnWorse, asked)).items, [
      {
        document: open,
        engine: "eye",
        was: { calibration: was.calibration, letter: "A" },
        now: { calibration: now.calibration, letter: "C" },
      },
    ]);
    const one = await w.done("bo", restingOnWorse, { ...asked, limit: 1 });
    const two = await w.done("bo", restingOnWorse, { ...asked, limit: 1, after: one.next });
    assert.deepEqual([...one.items, ...two.items], seen.items);
    const told = async (who: string) =>
      (await w.items(who, ACQUISITION_PACKAGE))
        .filter(({ kind }) => kind.name === "engine_measures_worse")
        .map(({ instances, detail }) => [instances.map(({ id }) => id).sort(), detail.values]);
    const values = { was: "A", now: "C" };
    assert.deepEqual(await told("bo"), [[[open, fenced].sort(), values]]);
    assert.deepEqual(await told("cy"), [[[open], values]]);
    // Measured by another probe, it is neither better again nor worse than that.
    await w.pass(1_000);
    await w.done("ann", recordCalibration, measured(w, { probe: "ten ledgers" }));
    assert.deepEqual((await w.done("cy", restingOnWorse, asked)).items[0]?.now.calibration, now.calibration);
    assert.deepEqual(await told("cy"), [[[open], values]]);
    State.of(w.acquiring).transact(null, (tx) => accept(restOn(State.of(w.acquiring), tx, open, null)));
    assert.deepEqual(await told("cy"), []);
    await w.pass(1_000);
    await w.done("ann", recordCalibration, measured(w));
    assert.deepEqual(await told("bo"), []);
    assert.deepEqual((await w.done("bo", restingOnWorse, asked)).items, []);
  },
});
