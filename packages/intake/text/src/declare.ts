// What the package declares: itself, and the fixed values of its contract.
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-text");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const TEXT_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  // Every package of `dependencies` whose handle, ops or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record", "intake-capture", "intake-file-safety", "intake-withholding"].map(
      nameOf,
    ),
  ),
}) as PackageDeclaration<CorpusScope>;

export const ACQUISITION_PAGE_MAX: typeof C.ACQUISITION_PAGE_MAX = 200;
export const ASSISTANT_READS: typeof C.ASSISTANT_READS = Object.freeze({
  pages: 5,
  units: 200,
  cells: 2_000,
  items: 50,
  characters: 30_000,
});
