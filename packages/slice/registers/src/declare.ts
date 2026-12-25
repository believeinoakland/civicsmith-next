// What the package declares: itself, and, once each is written, its ops with the parsers their arguments enter by.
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
export const PACKAGE_NAME: PackageName = nameOf("slice-registers");

export const REGISTERS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      "found-civil-time",
      "found-jurisdictions",
      "found-passages",
      "found-register-files",
      "intake-capture",
      "intake-captured-files",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-ops",
      "kernel-passages",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-content",
      "slice-follow-readings",
      "slice-looks",
      "slice-register-list",
      "slice-standing-acts",
      "substrate-entities",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;
