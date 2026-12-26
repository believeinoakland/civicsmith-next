// What the package declares: itself. Its ops, with the parsers their arguments enter by, are declared here too.
import { type PackageDeclaration, type ProjectScope, parsePackageName } from "@civicsmith/kernel-store";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

/** A package's declared name, from its words after `@civicsmith/`. */
export const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-case-checks");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CASE_CHECKS_PACKAGE: PackageDeclaration<ProjectScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "project",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-review",
      "kernel-ops",
      "kernel-store",
      "slice-citing",
      "slice-content",
      "slice-question-reading",
      "substrate-organisations",
      "substrate-standards",
    ].map(nameOf),
  ),
}) as PackageDeclaration<ProjectScope>;
