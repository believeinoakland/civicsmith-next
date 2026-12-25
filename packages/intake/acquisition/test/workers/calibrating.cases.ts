import assert from "node:assert/strict";
import { pagesOf, readingsOf } from "@civicsmith/intake-text";
import type { Id, Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { Op } from "@civicsmith/kernel-ops";
import { readFrontier } from "@civicsmith/slice-looks";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type CalibratedEngine,
  type Calibration,
  calibrations,
  liveCalibration,
  measureEngine,
  PROBE_CADENCE_DAYS,
  type RestsOnWorse,
  recordCalibration,
  restingOnWorse,
  signalEngine,
} from "../../contract.ts";
import { pdfOf, SCAN } from "./files.ts";
import { ocrStandIn } from "./workers.ts";
import { DAY, DUES, HOUR, type Who, type World, world } from "./world.ts";

const ENGINE = "tesseract";
type Told<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type Measurement = typeof recordCalibration extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
const CADENCE = PROBE_CADENCE_DAYS * DAY;
const told = (w: World, at: number) => new Date(w.clock.now() + at).toISOString() as Instant;
/** Every calibration a member is told of, newest first, a page of two at a time; and the engines being measured. */
async function kept(w: World, engine: string | null = null) {
  const items: Calibration[] = [];
  let engines: readonly CalibratedEngine[] = [];
  let after: string | null = null;
  do {
    const page: Told<typeof calibrations> = await w.done("bo", calibrations, { engine, after, limit: 2 });
    items.push(...page.items);
    engines = page.engines;
    after = page.next;
  } while (after !== null);
  return { items, engines };
}
const dueOf = async (w: World) => {
  const [engine] = (await kept(w)).engines;
  return engine ?? assert.fail("no engine is being measured");
};
async function resting(w: World, who: Who) {
  const items: RestsOnWorse[] = [];
  let after: string | null = null;
  do {
    const page: Told<typeof restingOnWorse> = await w.done(who, restingOnWorse, { engine: null, after, limit: 1 });
    items.push(...page.items);
    after = page.next;
  } while (after !== null);
  return items.sort((one, other) => (one.document < other.document ? -1 : 1));
}

export const Cases = casesObject({
  // canon:hgaf6r — A calibration names the engine and version, is dated, records who measured it, and carries its probe inputs and scores
  // canon:bjhded — An engine has one live calibration; a later one supersedes it and the earlier stays in the record
  // canon:23q1dy — Asking which calibration is live for an engine version answers that calibration or nothing, never the nearest
  "each measurement is kept as it was made, the last recorded is live for its own version alone, and none takes away another":
    async (state, env) => {
      const w = await world(state, env);
      const { calibration: first, restingOnWorse: none } = await w.calibrate("B");
      const { by, decision, inputs, letter, scores, supersedes } = first;
      assert.deepEqual(
        [by, decision, inputs, letter, scores, supersedes, none],
        ["ann", "whether to rest on it", { pages: 10 }, "B", { right: 0.9 }, null, 0],
      );
      assert.deepEqual(liveCalibration(w.acquiring, ENGINE, "5.5"), first);
      const { calibration: second } = await w.calibrate(null);
      const { calibration: third } = await w.calibrate("A", "another probe", { version: "6.0" });
      assert.deepEqual(
        [second.supersedes, third.supersedes],
        [
          { calibration: first.calibration, drift: "worse" },
          { calibration: second.calibration, drift: "incomparable" },
        ],
      );
      assert.equal(liveCalibration(w.acquiring, ENGINE, "5.5"), null);
      assert.equal(liveCalibration(w.acquiring, ENGINE, "6.0")?.calibration, third.calibration);
      const { items } = await kept(w, ENGINE);
      assert.deepEqual(
        items.map(({ calibration, letter: given, supersededBy }) => [calibration, given, supersededBy]),
        [
          [third.calibration, "A", null],
          [second.calibration, null, third.calibration],
          [first.calibration, "B", second.calibration],
        ],
      );
      assert.deepEqual((await kept(w, "another engine")).items, []);
    },
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  // canon:hbnqn7 — Recording a calibration re-grades nothing, in either direction
  // canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
  "a measurement that says too little, or asks for more, is refused with what is wrong of it": async (state, env) => {
    const w = await world(state, env);
    await w.calibrate("B");
    const right = {
      ...{ engine: ENGINE, version: "5.5", at: w.when(), letter: "B", probe: "ten pages", inputs: { pages: 10 } },
      ...{ scores: [0.9], figures: "agreement", decision: "whether to rest on it" },
    } as const;
    const record = async (more: Partial<Measurement>, who: Who = "ann") => {
      const answer = await w.ask(who, recordCalibration, { ...right, ...more });
      return answer.ok ? "recorded" : [answer.code, ...("facts" in answer ? [answer.facts] : [])];
    };
    const field = (value: string) => ({ name: "field", value });
    assert.deepEqual(await record({ probe: " " }), ["measurement_malformed", [field("probe")]]);
    assert.deepEqual(await record({ scores: {} }), ["measurement_malformed", [field("scores")]]);
    const long = [field("decision"), { name: "size", value: 201 }, { name: "bound", value: 200 }];
    assert.deepEqual(await record({ decision: "a".repeat(201) }), ["measurement_malformed", long]);
    assert.deepEqual(await record({ letter: "D" }), ["letter_malformed"]);
    assert.deepEqual(await record({ at: "2026-02-31" as Instant }), ["instant_malformed"]);
    const large = [field("scores"), { name: "size", value: 250_002 }, { name: "bound", value: 250_000 }];
    assert.deepEqual(await record({ scores: "a".repeat(250_000) }), ["measurement_malformed", large]);
    const now = w.when();
    assert.deepEqual(await record({ at: told(w, HOUR) }), ["measurement_misdated", [{ name: "latest", value: now }]]);
    assert.deepEqual(await record({ at: told(w, -HOUR) }), [
      "measurement_misdated",
      [{ name: "earliest", value: now }],
    ]);
    assert.deepEqual(await record({ regrade: "the scans of May" }), ["cannot_regrade"]);
    assert.deepEqual(await record({}, "dee"), ["capability_missing"]);
    const signal = async (more: Record<string, JsonValue>) => {
      const given = { engine: ENGINE, source: "its makers", probeBy: null, ...more };
      const answer = await w.ask("ann", signalEngine, given);
      return answer.ok ? "kept" : answer.code;
    };
    assert.equal(await signal({ letter: null }), "signal_not_measurement");
    assert.equal(await signal({ engine: "another" }), "engine_unmeasured");
    assert.equal((await kept(w)).items.length, 1);
  },
  // canon:cpp0gx — An engine never probed is due at once; otherwise a probe is due within a fixed interval of the last
  // canon:80avd5 — A signal that an engine may have changed can bring the next probe forward, and nothing else
  // canon:153d8a — The recalibration consumer never manufactures a measurement
  // canon:aqe6nw — What a consumer costs a team
  "an engine is owed a measurement once its measuring is on, each thirty days, and earlier by a signal alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    assert.deepEqual((await kept(w)).engines, []);
    const turn = (version: string, probe: string | null) =>
      w.done("ann", measureEngine, { engine: ENGINE, version, probe });
    const on = w.when();
    assert.equal((await turn("5.5", "ten pages"))?.owedSince, on);
    await w.pass(HOUR);
    const measured = w.clock.now();
    await w.calibrate("B");
    const cadence = new Date(measured + CADENCE).toISOString();
    assert.deepEqual([(await dueOf(w)).owedSince, (await dueOf(w)).nextDue], [null, cadence]);

    const signal = (probeBy: string | null) =>
      w.done("bo", signalEngine, { engine: ENGINE, source: "its makers", probeBy });
    assert.equal((await signal(told(w, CADENCE + DAY))).nextDue, cadence, "never back");
    const sooner = told(w, 5 * DAY);
    assert.equal((await signal(sooner)).nextDue, sooner);
    await w.pass(DAY);
    // Made before the last signal was given, it answers the two before that one alone.
    const at = w.when();
    await w.pass(HOUR);
    const last = await signal(null);
    assert.equal(last.owedSince, w.when());
    await w.calibrate("B", "ten pages", { at });
    const left = await dueOf(w);
    assert.deepEqual([left.signals.length, left.owedSince], [1, last.owedSince]);
    await w.calibrate("B");
    const again = told(w, CADENCE);
    assert.deepEqual([(await dueOf(w)).signals, (await dueOf(w)).nextDue], [[], again]);
    await w.pass(CADENCE + DAY);
    assert.deepEqual([(await dueOf(w)).owedSince, (await kept(w)).items.length], [again, 3]);

    // A measurement of another version leaves the one that is measured owed from then on.
    await w.calibrate("B");
    await w.calibrate("B", "ten pages", { version: "6.0" });
    const { owedSince, version } = await dueOf(w);
    assert.deepEqual([version, owedSince], ["5.5", w.when()]);
    await signal(null);
    assert.equal(await turn("5.5", null), null);
    assert.deepEqual((await kept(w)).engines, []);
    await w.pass(DAY);
    assert.deepEqual([(await turn("6.0", "ten pages"))?.owedSince, (await dueOf(w)).signals], [null, []]);
  },
  // canon:hpv385 — A newer calibration that is worse raises an obligation over the transcriptions that relied on the earlier, and changes none of them
  // canon:wcnrqy — The frontier is the list of the next repairs
  // canon:m3nb22 — A count is a disclosure
  "documents that rest on a measurement since found worse are told to whoever sees them, unchanged, until they are read again":
    async (state, env) => {
      const w = await world(state, env, ocrStandIn());
      const { calibration: was } = await w.calibrate("B");
      const open = await w.bring(pdfOf([SCAN]));
      const limited = await w.bring(pdfOf([SCAN, SCAN]), { limitedTo: [DUES] });
      const text = await w.bring("The council met.");
      const chainOf = async (document: Id<string>) =>
        (await w.done("ann", readingsOf, { document, after: null, limit: 5 })).items.map(({ chain }) => chain);
      const chain = await chainOf(open);
      assert.ok(JSON.stringify(chain).includes(was.calibration));
      const { calibration: now, restingOnWorse: rest } = await w.calibrate("C");
      assert.equal(rest, 2);
      const row = (document: Id<string>) => ({
        document,
        engine: ENGINE,
        was: { calibration: was.calibration, letter: "B" },
        now: { calibration: now.calibration, letter: "C" },
      });
      assert.deepEqual(await resting(w, "ann"), [open, limited].sort().map(row));
      assert.deepEqual(await resting(w, "bo"), [row(open)]);
      const better = await Promise.all([open, text].map(async (document) => (await w.standing(document)).better));
      assert.deepEqual(better, [["calibration_worse"], []]);
      const asked = { level: "content", part: "candidates", after: null, limit: 10 };
      const { entries } = await w.done("bo", readFrontier, asked);
      const repairs = (entries.items as readonly object[]).map((one) => "repair" in one && one.repair);
      assert.deepEqual(repairs, ["calibration_worse"]);
      assert.deepEqual(await chainOf(open), chain);

      await w.askAgain("bo", [{ document: open, what: { again: "pages", pages: [0] } }]);
      await w.settle();
      assert.deepEqual(await resting(w, "bo"), []);
      assert.deepEqual((await w.standing(open)).better, []);
      const { items } = await w.done("ann", pagesOf, { document: open, after: null, limit: 5 });
      assert.equal(items.length, 1);
    },
});
