// What the package declares: itself and its bounds, and, once each is written, its ops with the parsers their arguments
// enter by.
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
export const PACKAGE_NAME: PackageName = nameOf("slice-follow-readings");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const FOLLOW_READINGS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-acquisition",
      "intake-capture",
      "intake-fetch",
      "intake-file-safety",
      "intake-gathering",
      "intake-interpretation",
      "intake-review",
      "intake-text",
      "intake-withholding",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "slice-looks",
      "slice-operations",
      "slice-standing-acts",
      "substrate-entities",
      "substrate-norms",
      "substrate-organisations",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const FOLLOW_LIMITS = Object.freeze({
  identifierChars: 100,
  keyChars: 200,
  listings: 10,
  prefixes: 20,
} as const);
