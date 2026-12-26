// What the package declares: itself, and the values its contract states. Its ops are declared here as they are written.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-signing");
export const PLACING_ID: IdKind<"DPLC"> = must(
  declareIdKind("DPLC", "opaque", null, false),
  "the id kind of a placing",
);

export const DOCKET_SIGNING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([PLACING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-notice",
      "kernel-record",
      "kernel-scheduler",
      "intake-capture",
      "intake-file-safety",
      "intake-review",
      "intake-withholding",
      "slice-content",
      "slice-contradiction",
      "slice-docket",
      "slice-inquiry",
      "slice-public-docket",
      "slice-publication",
      "slice-renditions",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;
