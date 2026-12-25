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
export const PACKAGE_NAME: PackageName = nameOf("slice-question-reading");

export const QUESTION_READING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-record",
      "kernel-scheduler",
      "kernel-dimension",
      "intake-text",
      "intake-capture",
      "intake-review",
      "intake-sources",
      "substrate-entities",
      "substrate-norms",
      "substrate-ties",
      "substrate-organisations",
      "substrate-obligations",
      "substrate-analysis",
      "slice-content",
      "slice-publication",
      "slice-question-keeping",
      "slice-inquiry",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

/** The most items one page of a read holds. */
export const INQUIRY_PAGE_MAX: 200 = 200;
/** The most subjects `questionsNaming` is asked of at once. */
export const NAMING_MAX: 200 = 200;
