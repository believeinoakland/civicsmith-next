// What this package declares: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`attestations: ${name} is not a package's name`);
  return parsed.value;
}

export const ATTESTATIONS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-attestations"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-provenance"),
    named("@civicsmith/intake-fetch"),
    named("@civicsmith/intake-member-sign-ins"),
  ]),
});
