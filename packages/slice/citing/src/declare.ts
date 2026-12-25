// What the package declares: itself and its bounds, and, once each is written, its ops with the parsers their
// arguments enter by.
import {
  type MeaningScope,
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
export const PACKAGE_NAME: PackageName = nameOf("slice-citing");

export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-scheduler",
      "kernel-notice",
      "kernel-work",
      "intake-text",
      "intake-capture",
      "intake-review",
      "intake-interpretation",
      "substrate-entities",
      "slice-content",
      "slice-bias",
      "slice-question-keeping",
      "slice-inquiry",
      "slice-question-reading",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** The most legs a basis or a version holds. */
export const LEGS_MAX: 500 = 500;
/** The most versions a question has. */
export const VERSIONS_MAX: 200 = 200;
