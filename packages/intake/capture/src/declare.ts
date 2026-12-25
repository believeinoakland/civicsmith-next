// What the package declares of itself, and the values its contract states in full.
import { declareIdKind, type IdKind, type Outcome, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import { declareOp, type Op, shapes } from "@civicsmith/kernel-ops";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { fields, must, number, oneOf, orNull, parser, text } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-capture");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const INFORMATION_ID: IdKind<"INFO"> = must(
  declareIdKind("INFO", "opaque", "sequential", false, true),
  "the id kind of a document",
);
export const ARRIVAL_ID: IdKind<"ARRV"> = must(
  declareIdKind("ARRV", "opaque", null, false),
  "the id kind of an arrival",
);

// canon:d44hbf — An information item's states
// canon:p8n46s — Verifying a captured item is a named member's act
const STATES = {
  states: ["collected", "verified", "retired"],
  legacyStates: [],
  transitions: [
    { from: "collected", to: "verified", binds: true },
    { from: "verified", to: "retired", binds: true },
  ],
  retired: ["retired"],
  lowest: "collected",
} as const;
export const INFORMATION = must(
  declareBundleType(must(parseObjectTypeName("information"), "the type of a document"), INFORMATION_ID, [
    { version: 1, headings: [], machine: STATES },
  ]),
  "the type of a document",
) as BundleType & Pick<typeof C.INFORMATION, "name" | "kind">;

export const CAPTURE_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([INFORMATION_ID, ARRIVAL_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-authority",
      "kernel-dimension",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-store",
      "intake-captured-files",
      "intake-attestations",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const WORDS_MAX = 2000;
export const REASON_MAX = 500;
export const FETCHED_CEILING = "B";
export const RECEIVED_CEILING = "B";
export const CAPTURE_PAGE_MAX = 200;

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _C, infer _N> ? A : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer C, infer _N> ? C : never;
type Weighs = typeof C.weighDocument;
type Observes = typeof C.observationsOf;
/** Each op's parser; the door uses it for a request, and `start.ts` for a call by another package. */
export const PARSE = {
  weighDocument: parser<ArgsOf<Weighs>>({
    document: text,
    weighing: fields({
      classification: oneOf("fact", "analysis", "judgment"),
      criticality: oneOf("crucial", "supporting"),
    }),
    reason: text,
  }),
  observationsOf: parser<ArgsOf<Observes>>({ document: text, after: orNull(text), limit: number }),
};
const base = { owner: PACKAGE_NAME, applies: "one", target: null, dryRun: false } as const;
type Parses<O> = (input: unknown) => Outcome<ArgsOf<O>, CodesOf<O>>;

// canon:yyjr09 — Classify material as fact, analysis or judgment
export const weighDocument: Weighs = must(
  declareOp({
    ...base,
    name: "weigh_document",
    classes: ["interface"],
    nature: "authored",
    weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
    parse: PARSE.weighDocument as Parses<Weighs>,
  }),
  "the op weigh_document",
);
export const observationsOf: Observes = must(
  declareOp({
    ...base,
    name: "observations_of",
    classes: ["interface", "assistant"],
    nature: "look",
    parse: PARSE.observationsOf as Parses<Observes>,
    model: {
      purpose: "Lists when and how a document's same bytes came again after it was first captured, newest first.",
      args: shapes.record("Which document's.", {
        document: shapes.text("The document's id."),
        after: shapes.orNull(
          shapes.text("The position the page before answered as `next`, or null for the first page."),
        ),
        limit: shapes.whole("How many to answer at most.", { least: 1, most: CAPTURE_PAGE_MAX }),
      }),
    },
  }),
  "the op observations_of",
);
