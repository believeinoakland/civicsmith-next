// What this package declares: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`withholding: ${name} is not a package's name`);
  return parsed.value;
}

export const WITHHOLDING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-withholding"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-provenance"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/intake-attestations"),
    named("@civicsmith/intake-capture"),
    named("@civicsmith/intake-fetch"),
    named("@civicsmith/intake-gathering"),
    named("@civicsmith/intake-review"),
    named("@civicsmith/slice-looks"),
  ]),
});
