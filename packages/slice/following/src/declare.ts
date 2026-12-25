// What the package declares: itself and its two id kinds, and, once each is written, its ops with the parsers their arguments
// enter by.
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
export const PACKAGE_NAME: PackageName = nameOf("slice-following");

const must = <T>(made: Outcome<T, string>, words: string): T => {
  if (!made.ok) throw new Error(`${words} isn't well formed: ${made.code}`);
  return made.value;
};
export const FOLLOW_ID: IdKind<"FOLLOW"> = must(declareIdKind("FOLLOW", "opaque", null, false), "a follow's id kind");
export const POLICY_WATCH_ID: IdKind<"PWATCH"> = must(
  declareIdKind("PWATCH", "opaque", null, false),
  "the id kind of a policy's watch",
);

export const FOLLOWING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([FOLLOW_ID, POLICY_WATCH_ID]),
  dependsOn: Object.freeze(
    [
      "intake-capture",
      "intake-fetch",
      "intake-gathering",
      "intake-interpretation",
      "kernel-authority",
      "kernel-grammar",
      "kernel-notice",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "kernel-work",
      "slice-follow-readings",
      "slice-looks",
      "slice-operations",
      "slice-standing-acts",
      "substrate-entities",
      "substrate-norms",
      "substrate-time",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;
