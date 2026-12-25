// What this package declares: its name, its scope and what it depends on. It keeps no table yet.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(`@civicsmith/${name}`);
  if (!parsed.ok) throw new TypeError(`attestations: the package name ${name} was refused (${parsed.code})`);
  return parsed.value;
}

export const ATTESTATIONS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("intake-attestations"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "intake-fetch",
      "intake-member-sign-ins",
      "kernel-grammar",
      "kernel-ops",
      "kernel-provenance",
      "kernel-scheduler",
      "kernel-store",
    ].map(named),
  ),
});
