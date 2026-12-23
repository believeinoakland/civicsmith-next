// How faithful an engine is: measurements recorded and never made, signals, and the documents that rest on one since
// found worse.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  calibrations,
  liveCalibration,
  measureEngine,
  passageText,
  readAgain,
  recordCalibration,
  rereadCost,
  restingOnWorse,
  signalEngine,
} from "../../contract.ts";
import { pdf, SCAN } from "./made.ts";
import { DAY, DUES, fakeOcr, value, world } from "./support.ts";

const page = { after: null, limit: 200 };
const ENGINE = "tesseract-wasm";
const measured = (at: string, letter: string | null, more: object = {}) => ({
  engine: ENGINE,
  version: "0.11.0",
  at,
  letter,
  probe: "forty photographed pages",
  inputs: { pages: 40 },
  scores: { characters: 0.97 },
  figures: "accuracy" as const,
  decision: "whether a scan's text may be quoted",
  ...more,
});

export const Cases = casesObject({
  // canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
  // canon:23q1dy — Asking which calibration is live for an engine version answers that calibration or nothing, never the nearest
  // canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
  // canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
  "a worse measurement raises what rests on the earlier, and changes no chain or cap until it is read again": async (
    state,
    env,
  ) => {
    const ocr = fakeOcr();
    ocr.say("page 0", ["The harbor lease"]);
    const w = await world(state, env, { ocr });
    const first = await w.done("ann", recordCalibration, measured("2026-12-01T00:00:00Z", "B"));
    assert.deepEqual([first.restingOnWorse, first.calibration.by, first.calibration.supersedes], [0, "ann", null]);
    const document = await w.read(pdf([SCAN]));
    const hidden = await w.read(pdf([SCAN], "another"), { limitedTo: [DUES] }, "cy");
    const ann = await w.as("ann");
    const place = { kind: "pdf-page", ref: "page 1", page: 0 } as const;
    const cap = () => value(passageText(w.acquiring, ann, document, place)).cap;
    assert.deepEqual(cap(), { letter: "B" }, "its live measurement stands in place of what the worker states");
    const second = await w.done("bo", recordCalibration, measured("2026-12-10T00:00:00Z", "C"));
    assert.equal(second.restingOnWorse, 1, "bo does not see the other document");
    assert.deepEqual(second.calibration.supersedes, { calibration: first.calibration.calibration, drift: "worse" });
    assert.deepEqual(cap(), { letter: "B" });
    assert.equal(liveCalibration(w.acquiring, ENGINE, "0.11.0")?.letter, "C");
    assert.equal(liveCalibration(w.acquiring, ENGINE, "0.10.0"), null);
    assert.deepEqual((await w.shown(document)).better, ["calibration_worse"]);
    const resting = async (who: "bo" | "cy") =>
      (await w.done(who, restingOnWorse, { engine: null, ...page })).items.map((one) => one.document);
    assert.deepEqual(await resting("bo"), [document]);
    assert.deepEqual([...(await resting("cy"))].sort(), [document, hidden].sort());
    const [item] = (await w.items("bo")).filter(({ summary }) => summary.code === "engine_measures_worse");
    assert.deepEqual(
      item?.instances.map((one) => one.id),
      [document],
    );
    const documents = [{ document, what: { again: "pages", pages: [0] } as const }];
    const { seen } = await w.done("ann", rereadCost, { documents });
    await w.done("ann", readAgain, { documents, seen, reason: "it measures worse" });
    await w.settle();
    assert.deepEqual(cap(), { letter: "C" });
    assert.deepEqual(await resting("bo"), []);
    assert.equal((await w.items("bo")).length, 0);
    const listed = await w.done("ann", calibrations, { engine: ENGINE, ...page });
    assert.deepEqual(
      listed.items.map(({ letter, supersededBy }) => [letter, supersededBy]),
      [
        ["C", null],
        ["B", second.calibration.calibration],
      ],
    );
  },

  // canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
  "a measurement that names no probe, no letter of the scale or a date out of order is refused by why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const refused = (given: object) => w.refused("ann", recordCalibration, given as never);
    const good = measured("2026-12-10T00:00:00Z", "B");
    for (const wrong of [
      { engine: " " },
      { probe: "" },
      { decision: "x".repeat(201) },
      { inputs: {} },
      { scores: null },
    ])
      assert.equal(await refused({ ...good, ...wrong }), "measurement_malformed", JSON.stringify(wrong));
    assert.equal(await refused({ ...good, letter: "D" }), "letter_malformed");
    assert.equal(await refused({ ...good, at: "yesterday" }), "instant_malformed");
    assert.equal(await refused({ ...good, at: "2027-01-01T00:00:00Z" }), "measurement_misdated");
    assert.equal(await refused({ ...good, regrade: true }), "cannot_regrade");
    await w.done("ann", recordCalibration, good);
    assert.equal(await refused({ ...good, at: "2026-12-09T00:00:00Z" }), "measurement_misdated");
    const other = await w.done("ann", recordCalibration, {
      ...good,
      at: "2026-12-11T00:00:00Z",
      letter: null,
      probe: "another probe",
    });
    assert.equal(other.calibration.supersedes?.drift, "incomparable");
    w.here.idle.add("ann");
    assert.equal(await refused(good), "capability_missing");
  },

  // canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
  // canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
  // canon:153d8a — The recalibration consumer never manufactures a measurement
  // canon:aqe6nw — What a consumer costs a team
  "a measurement is owed at once for an engine never measured, then by its cadence, and sooner by a signal": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const engines = async () => (await w.done("ann", calibrations, { engine: null, ...page })).engines;
    assert.deepEqual(await engines(), []);
    assert.equal(
      await w.refused("ann", signalEngine, { engine: ENGINE, source: "its maker", probeBy: null }),
      "engine_unmeasured",
    );
    const on = await w.done("ann", measureEngine, { engine: ENGINE, version: "0.11.0", probe: "forty pages" });
    assert.notEqual(on?.owedSince, null);
    await w.done("ann", recordCalibration, measured("2026-12-20T00:00:00Z", "B"));
    const [after] = await engines();
    assert.deepEqual([after?.owedSince, after?.nextDue], [null, "2027-01-19T00:00:00.000Z"]);
    const signal = { engine: ENGINE, source: "its maker's notes", probeBy: "2026-12-25T00:00:00Z" };
    assert.equal(await w.refused("ann", signalEngine, { ...signal, letter: "A" }), "signal_not_measurement");
    assert.equal((await w.done("ann", signalEngine, signal)).nextDue, "2026-12-25T00:00:00.000Z");
    assert.equal(
      (await w.done("ann", signalEngine, { ...signal, probeBy: "2027-06-01T00:00:00Z" })).nextDue,
      "2026-12-25T00:00:00.000Z",
      "never back",
    );
    // One made before the signal measured the engine as it was before it.
    await w.done("ann", recordCalibration, measured("2026-12-21T00:00:00Z", "B"));
    assert.equal((await engines())[0]?.signals.length, 2);
    await w.pass(5 * DAY);
    const [owed] = await engines();
    assert.equal(owed?.owedSince, "2026-12-25T00:00:00.000Z");
    assert.equal(
      (await w.done("ann", calibrations, { engine: null, ...page })).items.length,
      2,
      "nothing was measured by itself",
    );
    assert.equal(await w.done("ann", measureEngine, { engine: ENGINE, version: "0.11.0", probe: null }), null);
    assert.deepEqual(await engines(), []);
    // Another version was never measured, whatever was measured of the engine before it.
    await w.done("ann", recordCalibration, measured("2026-12-26T00:00:00Z", "B", { engine: "another" }));
    const now = w.clock.now();
    const next = await w.done("ann", measureEngine, { engine: "another", version: "0.12.0", probe: "forty pages" });
    assert.equal(next?.owedSince, new Date(now).toISOString());
    assert.equal(liveCalibration(w.acquiring, "another", "0.12.0"), null);
  },
});
