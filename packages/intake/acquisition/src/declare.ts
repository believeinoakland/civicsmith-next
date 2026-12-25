// What acquisition declares: its package, its id kinds, its kind of work, and its ops with the parsers their arguments
// enter by from outside. A parser checks only each argument's type; what each holds is judged by the op.
import type { ArgumentsMalformed } from "@civicsmith/kernel-authority";
import { declareIdKind, type IdKind, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type AuthoredNature,
  type CallerClass,
  declareOp,
  type LookNature,
  type ModelUse,
  type Op,
  type ProposeNature,
  type Weight,
} from "@civicsmith/kernel-ops";
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import {
  declareWorkKind,
  parseAcceptance,
  parseOpenProposalsAsked,
  parseProposed,
  parseSettingAside,
  type WorkKind,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import * as uses from "./model-uses.ts";
import { named, PACKAGE_NAME } from "./names.ts";
import { accept, must, refuse } from "./outcome.ts";
import { TABLES } from "./tables.ts";

// canon:dcw5xt — An id carries no count and is never issued again
export const PART_ASK_ID: IdKind<"PART"> = must(
  declareIdKind("PART", "opaque", null, false),
  "the id kind of a request to interpret",
);
// canon:dcw5xt — An id carries no count and is never issued again
export const CALIBRATION_ID: IdKind<"CAL"> = must(
  declareIdKind("CAL", "opaque", null, false),
  "the id kind of a calibration",
);

// canon:kgdkx4 — The corpus: captures, their text and the text index, team-wide and append-only
export const ACQUISITION_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([PART_ASK_ID, CALIBRATION_ID]),
  dependsOn: Object.freeze(
    [
      ...["grammar", "store", "ops", "record", "scheduler", "work", "notice", "authority"].map(
        (name) => `kernel-${name}`,
      ),
      ...["entities", "ties", "time"].map((name) => `substrate-${name}`),
      "intake-capture",
      "intake-file-safety",
      "intake-review",
      "intake-withholding",
      "slice-looks",
    ].map((name) => named(`@civicsmith/${name}`)),
  ),
}) as PackageDeclaration<CorpusScope>;

// ---- parsers ----

export type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type Check = (value: unknown) => boolean;

const isObject = (value: unknown): value is { readonly [key: string]: unknown } =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether a value is text that reads back as it was given: a lone surrogate is stored as another character. */
const text: Check = (value) => typeof value === "string" && !/\p{Surrogate}/u.test(value);
const number: Check = (value) => typeof value === "number" && Number.isFinite(value);
const page: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
const row: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 1;
const word =
  (...words: readonly string[]): Check =>
  (value) =>
    typeof value === "string" && words.includes(value);
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
const list =
  (check: Check, most: number): Check =>
  (value) =>
    Array.isArray(value) && value.length <= most && value.every(check);
const oneOf =
  (...checks: readonly Check[]): Check =>
  (value) =>
    checks.some((check) => check(value));

/** Whether a value is an object holding each of the fields given, of its type, and none but those and the optional. */
const fields =
  (checks: Readonly<Record<string, Check>>, optional: Readonly<Record<string, Check>> = {}): Check =>
  (value) =>
    isObject(value) &&
    Object.keys(value).every((key) => Object.hasOwn(checks, key) || Object.hasOwn(optional, key)) &&
    Object.entries(checks).every(([key, check]) => Object.hasOwn(value, key) && check(value[key])) &&
    Object.entries(optional).every(([key, check]) => !Object.hasOwn(value, key) || check(value[key]));

/** Whether a value is plain JSON of no great depth. */
const plainTo =
  (depth: number): Check =>
  (value) =>
    value === null ||
    typeof value === "boolean" ||
    text(value) ||
    number(value) ||
    (depth > 0 && Array.isArray(value) && value.every(plainTo(depth - 1))) ||
    (depth > 0 &&
      isObject(value) &&
      Object.entries(value).every(([key, held]) => text(key) && plainTo(depth - 1)(held)));
const json = plainTo(8);
const record: Check = (value) => isObject(value) && json(value);

const parser =
  <A>(
    checks: Readonly<Record<string, Check>>,
    optional: Readonly<Record<string, Check>> = {},
  ): ((input: unknown) => Outcome<A, ArgumentsMalformed>) =>
  (input) =>
    fields(checks, optional)(input) ? accept(input as A) : refuse("arguments_malformed");

const limit: Check = (value) => typeof value === "number";
const paged = { after: orNull(text), limit };
const ofDocument = { document: text, ...paged };
export const isPurpose: Check = fields({ question: orNull(text), project: orNull(text) });

const nameStated = fields({
  kind: text,
  key: orNull(text),
  label: orNull(text),
  place: json,
  quote: text,
  facts: record,
});
/** A list no longer than any list here may be: how many is too many is refused by its own code. */
const LIST_MOST = 10_000;
const cell = fields({ row: number, column: number, rows: number, columns: number, text });
const isContent = oneOf(
  fields({ of: word("names"), names: list(nameStated, LIST_MOST) }),
  fields({ of: word("table"), place: json, rows: number, columns: number, cells: list(cell, LIST_MOST) }),
  fields({ of: word("cleaned"), place: json, text }),
  fields({ of: word("parts"), for: isPurpose, parts: list(fields({ part: json, quote: text }), LIST_MOST) }),
);
const grade: Check = () => true;
/** What offers a grade for what it names is told so by its own code, so it is let through to where that is judged. */
// canon:ex1kd2 — A machine-proposed reading carries an AI step, and its grade is computed: B or C, never A
const withGrades: Check = (value) => {
  if (!isObject(value) || value.of !== "names" || !Array.isArray(value.names)) return false;
  const nameOf = fields(
    { kind: text, key: orNull(text), label: orNull(text), place: json, quote: text, facts: record },
    { grade },
  );
  return Object.keys(value).length === 2 && value.names.length <= LIST_MOST && value.names.every(nameOf);
};
const proposal: Check = fields({
  document: text,
  machine: orNull(fields({ function: text, version: text })),
  proposes: oneOf(isContent, withGrades),
});
export const isProposal = (value: unknown): value is C.ReadingProposal => proposal(value);

// ---- weights ----

const rung = (is: Exclude<Weight["rung"], null>, effectOutside = false): Weight => ({
  rung: is,
  neverUndone: false,
  effectOutside,
});
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
const without = (ground: "machinery" | "observation"): Weight => ({
  rung: null,
  ground,
  neverUndone: false,
  effectOutside: false,
});

// ---- ops ----

const SESSION: readonly CallerClass[] = ["interface"];
const BOTH: readonly CallerClass[] = ["interface", "assistant"];
/** The kinds of thing an op here acts on. */
export const DOCUMENT_KIND = "document";
export const PROPOSAL_KIND = "reading_proposal";
export const STATED_KIND = "stated_reading";

type Spec = {
  readonly name: string;
  readonly args: Readonly<Record<string, Check>>;
  readonly optional?: Readonly<Record<string, Check>>;
  readonly on?: string;
  readonly model?: ModelUse;
  readonly classes?: readonly CallerClass[];
  readonly parse?: (input: unknown) => Outcome<unknown, ArgumentsMalformed>;
};

/** What every op states. Each op's codes hold the parser's own, so its parser is given as one that may refuse with any
 *  of them. */
const common = <A, Codes extends string>(spec: Spec) => ({
  owner: PACKAGE_NAME,
  name: spec.name,
  classes: spec.classes ?? (spec.model === undefined ? SESSION : BOTH),
  applies: "one" as const,
  target: spec.on ?? null,
  dryRun: false,
  parse: (spec.parse ?? parser<A>(spec.args, spec.optional)) as (
    input: unknown,
  ) => Outcome<A, ArgumentsMalformed & Codes>,
  model: spec.model,
});

const lookOp = <A, T extends JsonValue, Codes extends string>(spec: Spec): Op<A, T, Codes, LookNature> =>
  must(declareOp<A, "one", T, Codes, LookNature>({ ...common<A, Codes>(spec), nature: "look" }), `the op ${spec.name}`);

const authoredOp = <A, T extends JsonValue, Codes extends string>(
  spec: Spec & { readonly weighs: Weight },
): Op<A, T, Codes, AuthoredNature> =>
  must(
    declareOp<A, "one", T, Codes, AuthoredNature>({
      ...common<A, Codes>(spec),
      nature: "authored",
      weight: spec.weighs,
    }),
    `the op ${spec.name}`,
  );

export const textOf: typeof C.textOf = lookOp({
  name: "text_of",
  args: { document: text },
  model: uses.TEXT_OF_USE,
});
export const unreadOf: typeof C.unreadOf = lookOp({ name: "unread_of", args: ofDocument, model: uses.UNREAD_OF_USE });
export const picturesOf: typeof C.picturesOf = lookOp({
  name: "pictures_of",
  args: ofDocument,
  model: uses.PICTURES_OF_USE,
});
export const pictureTriesOf: typeof C.pictureTriesOf = lookOp({
  name: "picture_tries_of",
  args: { ...ofDocument, picture: json },
  model: uses.PICTURE_TRIES_OF_USE,
});
export const pagesOf: typeof C.pagesOf = lookOp({ name: "pages_of", args: ofDocument, model: uses.PAGES_OF_USE });
export const readingsOf: typeof C.readingsOf = lookOp({
  name: "readings_of",
  args: ofDocument,
  model: uses.READINGS_OF_USE,
});
export const readText: typeof C.readText = lookOp({
  name: "read_text",
  args: { document: text, from: orNull(oneOf(fields({ after: text }), fields({ place: json }))), limit },
  model: uses.READ_TEXT_USE,
});
export const linesOf: typeof C.linesOf = lookOp({
  name: "document_lines",
  args: { ...ofDocument, of: oneOf(fields({ page }), fields({ picture: json })) },
  model: uses.LINES_OF_USE,
});
export const besideText: typeof C.besideText = lookOp({
  name: "beside_text",
  args: { ...ofDocument, what: word("table", "image", "name", "link", "envelope", "active") },
  model: uses.BESIDE_TEXT_USE,
});
export const contentOf: typeof C.contentOf = lookOp({
  name: "content_of",
  args: ofDocument,
  model: uses.CONTENT_OF_USE,
});
export const documentsNaming: typeof C.documentsNaming = lookOp({
  name: "find_documents_naming",
  args: { names: oneOf(fields({ key: text }), fields({ label: text })), ...paged },
  model: uses.DOCUMENTS_NAMING_USE,
});
export const interpretedParts: typeof C.interpretedParts = lookOp({
  name: "interpreted_parts",
  args: ofDocument,
  model: uses.INTERPRETED_PARTS_USE,
});
// canon:x2ecqv — A member's own search, view or read is not an observation
export const openPart: typeof C.openPart = authoredOp({
  name: "open_part",
  weighs: without("machinery"),
  on: DOCUMENT_KIND,
  args: { document: text, part: json },
});
export const interpretPart: typeof C.interpretPart = authoredOp({
  name: "interpret_part",
  weighs: rung("reversible"),
  on: DOCUMENT_KIND,
  args: { document: text, part: json, for: isPurpose },
});
export const proposedParts: typeof C.proposedParts = lookOp({
  name: "proposed_parts",
  args: { ...ofDocument, for: isPurpose },
});
export const cellsIn: typeof C.cellsIn = lookOp({
  name: "cells_in",
  args: { document: text, part: json, fromRow: orNull(row) },
  model: uses.CELLS_IN_USE,
});

const whatAgain = oneOf(
  fields({ again: word("unread", "whole") }),
  fields({ again: word("pages"), pages: list(page, LIST_MOST) }),
  fields({ again: word("pictures"), pictures: oneOf(word("unread"), list(json, LIST_MOST)) }),
);
const documents = list(fields({ document: text, what: whatAgain }), LIST_MOST);
export const rereadCost: typeof C.rereadCost = lookOp({ name: "reread_cost", args: { documents } });
export const readAgain: typeof C.readAgain = authoredOp({
  name: "read_again",
  weighs: rung("reasoned"),
  args: { documents, seen: text, reason: text },
});
const transcription = { document: text, pages: list(page, LIST_MOST), project: orNull(text), account: text };
export const transcriptionCost: typeof C.transcriptionCost = lookOp({
  name: "transcription_cost",
  args: transcription,
});
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export const transcribePages: typeof C.transcribePages = authoredOp({
  name: "transcribe_pages",
  weighs: rung("reasoned", true),
  on: DOCUMENT_KIND,
  args: { ...transcription, seen: text, reason: text },
});

export const askForReading: typeof C.askForReading = authoredOp({
  name: "ask_for_reading",
  weighs: rung("reversible"),
  on: DOCUMENT_KIND,
  args: { document: text, part: json, seeks: word("names", "table", "cleaned", "parts"), for: orNull(isPurpose) },
});

export const proposeReading: typeof C.proposeReading = must(
  declareOp<
    ArgsOf<typeof C.proposeReading>,
    "one",
    AnswerOf<typeof C.proposeReading>,
    CodesOf<typeof C.proposeReading>,
    ProposeNature
  >({
    owner: PACKAGE_NAME,
    name: "propose_reading",
    classes: BOTH,
    applies: "one",
    target: null,
    dryRun: false,
    nature: "propose",
    model: uses.PROPOSE_READING_USE,
    parse(input) {
      const read = parseProposed<C.ReadingProposal>(input);
      return read.ok && !isProposal(read.value.proposal) ? refuse("arguments_malformed") : read;
    },
  }),
  "the op propose_reading",
);
type AnswerOf<O> = O extends Op<infer _A, infer T, infer _C, infer _N> ? T : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;

/** The kind of work whose results `proposeReading` receives. */
export const READING_WORK: WorkKind<C.ReadingWork, C.ReadingProposal> = must(
  declareWorkKind<C.ReadingWork, C.ReadingProposal>("reading_work", proposeReading, false),
  "the kind of work that reads a document",
);

export const openReadingProposals: typeof C.openReadingProposals = lookOp({
  name: "open_reading_proposals",
  args: {},
  model: uses.OPEN_READING_PROPOSALS_USE,
  parse(input) {
    if (!isObject(input) || !Object.hasOwn(input, "document") || !orNull(text)(input.document))
      return refuse("arguments_malformed");
    const { document, ...asked } = input;
    const read = parseOpenProposalsAsked(asked);
    return read.ok ? accept({ ...read.value, document }) : read;
  },
});

export const acceptReading: typeof C.acceptReading = authoredOp({
  name: "accept_reading",
  weighs: rung("reversible"),
  on: PROPOSAL_KIND,
  args: {},
  parse(input) {
    const read = parseAcceptance<C.ReadingProposal>(input);
    if (!read.ok) return read;
    const { taken } = read.value;
    return "content" in taken && !isProposal(taken.content) ? refuse("arguments_malformed") : read;
  },
});
export const declineReading: typeof C.declineReading = authoredOp({
  name: "decline_reading",
  weighs: rung("reasoned"),
  on: PROPOSAL_KIND,
  args: {},
  parse: parseSettingAside,
});
export const stateReading: typeof C.stateReading = authoredOp({
  name: "state_reading",
  weighs: rung("reasoned"),
  on: DOCUMENT_KIND,
  args: {
    document: text,
    names: list(
      fields(
        { kind: text, key: orNull(text), label: orNull(text), place: json, quote: text, facts: record },
        { grade },
      ),
      LIST_MOST,
    ),
    justification: text,
  },
});
export const withdrawStated: typeof C.withdrawStated = authoredOp({
  name: "withdraw_stated",
  weighs: rung("reasoned"),
  on: STATED_KIND,
  args: { stated: text, reason: text },
});
export const statedReadings: typeof C.statedReadings = lookOp({
  name: "stated_readings",
  args: ofDocument,
  model: uses.STATED_READINGS_USE,
});

export const compareCaptures: typeof C.compareCaptures = lookOp({
  name: "compare_captures",
  args: { before: text, after: text },
  classes: ["interface", "assistant", "scheduler"],
  model: uses.COMPARE_CAPTURES_USE,
});

export const calibrations: typeof C.calibrations = lookOp({
  name: "calibrations",
  args: { engine: orNull(text), ...paged },
});
export const recordCalibration: typeof C.recordCalibration = authoredOp({
  name: "record_calibration",
  weighs: rung("reasoned"),
  args: {
    engine: text,
    version: text,
    at: text,
    letter: orNull(text),
    probe: text,
    inputs: json,
    scores: json,
    figures: word("accuracy", "agreement"),
    decision: text,
  },
  optional: { regrade: json },
});
export const measureEngine: typeof C.measureEngine = authoredOp({
  name: "measure_engine",
  weighs: rung("reversible"),
  args: { engine: text, version: text, probe: orNull(text) },
});
export const signalEngine: typeof C.signalEngine = authoredOp({
  name: "signal_engine",
  weighs: without("observation"),
  args: { engine: text, source: text, probeBy: orNull(text) },
  optional: { letter: json, scores: json },
});
export const restingOnWorse: typeof C.restingOnWorse = lookOp({
  name: "resting_on_worse",
  args: { engine: orNull(text), ...paged },
});
