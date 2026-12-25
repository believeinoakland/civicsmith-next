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
export const PACKAGE_NAME: PackageName = nameOf("slice-inquiry");

export const INQUIRY_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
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
      "substrate-norms",
      "slice-question-keeping",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** How long a question the machine surfaced waits for a member, in days. */
export const SURFACED_WAITS_DAYS: 30 = 30;
