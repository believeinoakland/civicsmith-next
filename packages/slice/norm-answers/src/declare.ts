// What the package declares of itself: its name, its scope, what it depends on, and its bounds.
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-norm-answers");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const NORM_ANSWERS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      ...["store", "ops", "record", "scheduler", "work", "authority"].map((name) => `kernel-${name}`),
      ...["capture", "text"].map((name) => `intake-${name}`),
      ...["entities", "norm-binding", "norms", "organisations", "time"].map((name) => `substrate-${name}`),
      ...["citing", "content", "import", "inquiry", "project-stances"].map((name) => `slice-${name}`),
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const NORM_ANSWERS_MAX = Object.freeze({
  laid: 200,
  leftOut: 1000,
  asked: 30,
  reason: 2000,
  sums: 1000,
  handedFrom: 200,
} as const);
