// What the package declares: itself, and the fixed values of its contract.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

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
