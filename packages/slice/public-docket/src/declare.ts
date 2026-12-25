// What this package declares to the store and to ops.
import {
  type PackageDeclaration,
  type PackageName,
  type PublishedScope,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`public-docket: the package name ${name} is malformed`);
  return parsed.value;
}

export const PUBLIC_DOCKET_PACKAGE: PackageDeclaration<PublishedScope> = Object.freeze({
  name: named("@civicsmith/slice-public-docket"),
  scope: "published",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/slice-publication"),
  ]),
});
