// What the package declares to the store and to ops: its name, its tables, its one id kind and its dependencies.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-success-records");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const SUCCESS_ID: IdKind<"GAIN"> = must(
  declareIdKind("GAIN", "opaque", null, false),
  "the id kind of a success",
);

export const SUCCESS_RECORDS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([SUCCESS_ID]),
  dependsOn: Object.freeze(
    [
      "intake-text",
      "kernel-authority",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-store",
      "kernel-work",
      "slice-breach-effects",
      "slice-case-checks",
      "slice-content",
      "slice-determinations",
      "slice-find",
      "slice-import",
      "slice-inquiry",
      "slice-norm-answers",
      "slice-project-stances",
      "slice-public-docket",
      "slice-publication",
      "slice-question-reading",
      "substrate-entities",
      "substrate-norm-binding",
      "substrate-norms",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;
