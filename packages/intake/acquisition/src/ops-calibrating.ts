// The ops of `calibrating/`: how faithful an engine was measured to be.
import type * as C from "../contract.ts";
import { type ArgsOf, act, declared, look } from "./ops.ts";
import { json, number, oneOf, orNull, parser, SCORES_CHARACTERS, text } from "./values.ts";

const measured = (value: unknown): boolean => json(value) && JSON.stringify(value).length <= SCORES_CHARACTERS;
const page = { engine: orNull(text), after: orNull(text), limit: number };
const PARSE = {
  calibrations: parser<ArgsOf<typeof C.calibrations>>(page),
  recordCalibration: parser<ArgsOf<typeof C.recordCalibration>>(
    {
      engine: text,
      version: text,
      at: text,
      letter: orNull(text),
      probe: text,
      inputs: measured,
      scores: measured,
      figures: oneOf("accuracy", "agreement"),
      decision: text,
    },
    // Let through, so that the act can say why it is refused.
    { regrade: json },
  ),
  measureEngine: parser<ArgsOf<typeof C.measureEngine>>({ engine: text, version: text, probe: orNull(text) }),
  signalEngine: parser<ArgsOf<typeof C.signalEngine>>(
    { engine: text, source: text, probeBy: orNull(text) },
    { letter: json, scores: json },
  ),
  restingOnWorse: parser<ArgsOf<typeof C.restingOnWorse>>(page),
};

export const calibrations: typeof C.calibrations = look("calibrations", PARSE.calibrations, null);
export const recordCalibration: typeof C.recordCalibration = act("record_calibration", PARSE.recordCalibration, {
  rung: "reasoned",
});
export const measureEngine: typeof C.measureEngine = act("measure_engine", PARSE.measureEngine, {
  rung: "reversible",
});
export const signalEngine: typeof C.signalEngine = act("signal_engine", PARSE.signalEngine, {
  rung: null,
  ground: "observation",
});
export const restingOnWorse: typeof C.restingOnWorse = look("resting_on_worse", PARSE.restingOnWorse, null);

export const CALIBRATING_OPS = {
  calibrations: declared(calibrations, PARSE.calibrations),
  recordCalibration: declared(recordCalibration, PARSE.recordCalibration),
  measureEngine: declared(measureEngine, PARSE.measureEngine),
  signalEngine: declared(signalEngine, PARSE.signalEngine),
  restingOnWorse: declared(restingOnWorse, PARSE.restingOnWorse),
};
