// What the package declares: itself, and the values its contract states. Its ops are declared here as they are written.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket");
export const FILING_ID: IdKind<"DFIL"> = must(declareIdKind("DFIL", "opaque", null, false), "the id kind of a filing");

export const DOCKET_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([FILING_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "intake-attestations",
      "intake-capture",
      "intake-file-safety",
      "intake-sources",
      "intake-withholding",
      "slice-public-docket",
      "slice-publication",
      "slice-renditions",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const DOCKET_PAGE_MAX: typeof C.DOCKET_PAGE_MAX = 200;
export const DOCKET_TEXT_MAX: typeof C.DOCKET_TEXT_MAX = Object.freeze({
  reason: 2000,
  summary: 600,
  says: 2000,
  name: 200,
  origin: 500,
  note: 2000,
});
