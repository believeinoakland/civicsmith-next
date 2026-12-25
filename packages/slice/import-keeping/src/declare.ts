// What this package declares to the store and to ops.
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { IMPORT_ID, IMPORTED_EDITION_ID } from "./ids.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import { TABLES } from "./tables.ts";

const DEPENDENCIES = [
  ...["authority", "grammar", "ops", "provenance", "record", "scheduler", "store"].map((name) => `kernel-${name}`),
  "found-signatures",
  ...["capture", "fetch", "file-safety", "gathering", "withholding"].map((name) => `intake-${name}`),
  ...["basis", "case-document", "case-facts", "case-judging", "public-docket", "public-read", "publication"].map(
    (name) => `slice-${name}`,
  ),
  "tool-case-checker",
];

export const IMPORT_KEEPING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([IMPORT_ID, IMPORTED_EDITION_ID]),
  dependsOn: Object.freeze(DEPENDENCIES.map((name) => must(parsePackageName(`@civicsmith/${name}`), name))),
}) as PackageDeclaration<MeaningScope>;
