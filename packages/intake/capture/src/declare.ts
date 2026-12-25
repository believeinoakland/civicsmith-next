// What the package declares of itself, and the values its contract states in full.
import { declareIdKind, type IdKind, parseObjectTypeName } from "@civicsmith/kernel-grammar";
import { type BundleType, declareBundleType } from "@civicsmith/kernel-record";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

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
