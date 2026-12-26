// What the package declares to the store and to ops: its name, its one table and its dependencies.
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { PACKAGE_NAME } from "./name.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);

export const ACTION_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    ["kernel-notice", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-store"]
      .concat("slice-action-keeping", "slice-citing", "slice-determinations", "slice-inquiry", "slice-project-stances")
      .concat("slice-steps", "slice-success-records")
      .concat("substrate-calendar", "substrate-entities", "substrate-norms", "substrate-organisations")
      .map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;
