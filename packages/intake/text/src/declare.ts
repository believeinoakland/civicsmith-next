// What this package declares to the store and to ops: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`text: ${name} is not a package's name`);
  return parsed.value;
}

export const TEXT_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-text"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/intake-capture"),
    named("@civicsmith/intake-withholding"),
    named("@civicsmith/intake-file-safety"),
    named("@civicsmith/intake-acquisition"),
  ]),
});
