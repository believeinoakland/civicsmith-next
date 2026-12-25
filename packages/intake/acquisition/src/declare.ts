// What the package declares: itself, the fixed values of its contract, and its ops with the parsers their arguments
// enter by.
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AnswerFor,
  type Applies,
  type AuthoredNature,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  shapes as says,
  type Weight,
} from "@civicsmith/kernel-ops";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { type Check, listOf, must, number, object, orNull, parser, someOf, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-acquisition");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const CALIBRATION_ID: IdKind<"CAL"> = must(
  declareIdKind("CAL", "opaque", null, false),
  "the id kind of a calibration",
);

export const ACQUISITION_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([CALIBRATION_ID]),
  // Every package of `dependencies` whose handle, ops or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-notice",
      "kernel-scheduler",
      "intake-capture",
      "intake-file-safety",
      "intake-interpretation",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "slice-looks",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const STEP_TRIES: typeof C.STEP_TRIES = 3;
export const REREAD_DOCUMENTS_MAX: typeof C.REREAD_DOCUMENTS_MAX = 200;
export const PROBE_CADENCE_DAYS: typeof C.PROBE_CADENCE_DAYS = 30;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Parser<A> = (input: unknown) => Outcome<A, "arguments_malformed">;
const base = { owner: PACKAGE_NAME, classes: ["interface"], target: null, dryRun: false } as const;

/** An act of a member's own session. */
const act = <A, M extends Applies, T extends AnswerFor<M>, K extends string>(
  name: string,
  parse: Parser<A>,
  applies: M,
  weight: Weight,
): Op<A, T, K, AuthoredNature> =>
  must(
    declareOp<A, M, T, K, AuthoredNature>({
      ...base,
      name,
      applies,
      nature: "authored",
      weight,
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );
/** A read of a member's session, and of the assistant where `model` tells it what the read is for. */
const look = <A, T extends JsonValue, K extends string>(
  name: string,
  parse: Parser<A>,
  model?: ModelUse,
): Op<A, T, K, LookNature> =>
  must(
    declareOp<A, "one", T, K, LookNature>({
      ...base,
      name,
      applies: "one",
      nature: "look",
      ...(model === undefined ? {} : { classes: ["interface", "assistant"], model }),
      parse: parse as unknown as (input: unknown) => Outcome<A, K>,
    }),
    `the op ${name}`,
  );

const any: Check = () => true;
const is =
  (word: string): Check =>
  (value) =>
    value === word;
const shapes: readonly Check[] = [
  object({ again: is("unread") }),
  object({ again: is("whole") }),
  object({ again: is("pages"), pages: someOf(number) }),
  object({ again: is("pictures"), pictures: is("unread") }),
  object({ again: is("pictures"), pictures: listOf(any) }),
];
const documents = listOf(object({ document: text, what: (value) => shapes.some((shape) => shape(value)) }));
const transcription = { document: text, pages: someOf(number), project: orNull(text), account: text };
/** Any JSON whose texts can be held, and small enough that two stand in one row, which holds two megabytes. */
const JSON_MAX = 250_000;
const json: Check = (value) => {
  const held = JSON.stringify(value);
  return held !== undefined && held.length <= JSON_MAX && !/(^|[^\\])(\\\\)*\\ud[89a-f]/.test(held);
};
const page = { engine: orNull(text), after: orNull(text), limit: number };
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  rereadCost: parser<ArgsOf<typeof C.rereadCost>>({ documents }),
  readAgain: parser<ArgsOf<typeof C.readAgain>>({ documents, seen: text, reason: text }),
  transcriptionCost: parser<ArgsOf<typeof C.transcriptionCost>>(transcription),
  transcribePages: parser<ArgsOf<typeof C.transcribePages>>({ ...transcription, seen: text, reason: text }),
  textOf: parser<ArgsOf<typeof C.textOf>>({ document: text }),
  calibrations: parser<ArgsOf<typeof C.calibrations>>(page),
  recordCalibration: parser<ArgsOf<typeof C.recordCalibration>>(
    {
      ...{ engine: text, version: text, at: text, letter: orNull(text), probe: text, inputs: json, scores: json },
      ...{ figures: (value) => value === "accuracy" || value === "agreement", decision: text },
    },
    { regrade: any },
  ),
  measureEngine: parser<ArgsOf<typeof C.measureEngine>>({ engine: text, version: text, probe: orNull(text) }),
  signalEngine: parser<ArgsOf<typeof C.signalEngine>>(
    { engine: text, source: text, probeBy: orNull(text) },
    { letter: any, scores: any },
  ),
  restingOnWorse: parser<ArgsOf<typeof C.restingOnWorse>>(page),
};

const reasoned = { rung: "reasoned", neverUndone: false, effectOutside: false } as const;
export const rereadCost: typeof C.rereadCost = look("reread_cost", PARSE.rereadCost);
export const readAgain: typeof C.readAgain = act("read_again", PARSE.readAgain, "proceed_and_report", reasoned);
export const transcriptionCost: typeof C.transcriptionCost = look("transcription_cost", PARSE.transcriptionCost);
/** The pictures of the pages leave the team, which nothing takes back. */
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const transcribePages: typeof C.transcribePages = act("transcribe_pages", PARSE.transcribePages, "one", {
  ...reasoned,
  effectOutside: true,
});

export const textOf: typeof C.textOf = look("text_of", PARSE.textOf, {
  purpose:
    "Says where a document's text stands: held for its safety check, waiting, being read, read in whole or in part, or not read and why; and what its reading is.",
  args: says.record("Which document.", { document: says.text("The document's id.") }),
});
export const calibrations: typeof C.calibrations = look("calibrations", PARSE.calibrations);
export const restingOnWorse: typeof C.restingOnWorse = look("resting_on_worse", PARSE.restingOnWorse);
// canon:8arjxb — The capability needed for the provenance and calibration acts
export const recordCalibration: typeof C.recordCalibration = act(
  "record_calibration",
  PARSE.recordCalibration,
  "one",
  reasoned,
);
export const measureEngine: typeof C.measureEngine = act("measure_engine", PARSE.measureEngine, "one", {
  ...reasoned,
  rung: "reversible",
});
export const signalEngine: typeof C.signalEngine = act("signal_engine", PARSE.signalEngine, "one", {
  rung: null,
  ground: "observation",
  neverUndone: false,
  effectOutside: false,
});
