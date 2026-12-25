// What the package declares: itself and its two id kinds, and, once each is written, its bundles, its items and its ops
// with the parsers their arguments enter by.
import { declareIdKind, type IdKind, type Outcome } from "@civicsmith/kernel-grammar";
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";
import { TABLES } from "./tables.ts";

const nameOf = (words: string): PackageName => {
  const parsed = parsePackageName(`@civicsmith/${words}`);
  if (!parsed.ok) throw new Error(`${words} is no package's name`);
  return parsed.value;
};
export const PACKAGE_NAME: PackageName = nameOf("slice-register-imports");

const must = <T>(made: Outcome<T, string>, words: string): T => {
  if (!made.ok) throw new Error(`${words} isn't well formed: ${made.code}`);
  return made.value;
};
export const IMPORT_ID: IdKind<"RIMP"> = must(declareIdKind("RIMP", "opaque", null, false), "an import's id kind");
export const ALERT_ID: IdKind<"RALERT"> = must(declareIdKind("RALERT", "opaque", null, false), "an alert's id kind");

export const REGISTER_IMPORTS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([IMPORT_ID, ALERT_ID]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "found-civil-time",
      "found-register-files",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-interpretation",
      "intake-review",
      "intake-withholding",
      "kernel-authority",
      "kernel-credentials",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-follow-readings",
      "slice-following",
      "slice-looks",
      "slice-operations",
      "slice-register-list",
      "slice-registers",
      "slice-standing-acts",
      "substrate-entities",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;
