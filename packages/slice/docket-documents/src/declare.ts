// What the package declares: itself. It holds nothing.
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function nameOf(words: string): PackageName {
  const name = parsePackageName(`@civicsmith/${words}`);
  if (!name.ok) throw new TypeError(`docket-documents: ${words} names no package (${name.code})`);
  return name.value;
}

export const DOCKET_DOCUMENTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: nameOf("slice-docket-documents"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-record",
      "intake-attestations",
      "intake-capture",
      "intake-file-safety",
      "intake-sources",
      "slice-public-docket",
      "slice-publication",
      "slice-renditions",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;
