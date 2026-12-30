// What the package declares: itself, and the fixed values of its contract.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-interpretation");
/** Opaque, with no slug: an id tells nothing, not even how many there are. */
export const PART_ASK_ID: IdKind<"PART"> = must(
  declareIdKind("PART", "opaque", null, false),
  "the id kind of a request to interpret",
);

export const INTERPRETATION_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([PART_ASK_ID]),
  // Every package of `dependencies` whose handle, ops or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-passages",
      "kernel-record",
      "kernel-scheduler",
      "kernel-work",
      "intake-capture",
      "intake-file-safety",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "slice-looks",
      "substrate-entities",
      "substrate-ties",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const WHAT_IS_READ: typeof C.WHAT_IS_READ = Object.freeze({
  always: Object.freeze(["profile", "text", "content"] as const),
  whenAsked: Object.freeze(["cells", "names", "dates", "agenda_files"] as const),
});
export const NAMES_MAX: typeof C.NAMES_MAX = 200;
export const DATA_MAX: typeof C.DATA_MAX = 50;
export const TABLE_CELLS_MAX: typeof C.TABLE_CELLS_MAX = 2_000;
export const CLEANED_MAX: typeof C.CLEANED_MAX = 20_000;
export const PARTS_MAX: typeof C.PARTS_MAX = 50;
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;
