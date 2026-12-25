// What this package declares to the store and to ops: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`interpretation: ${name} is not a package's name`);
  return parsed.value;
}

export const INTERPRETATION_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-interpretation"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/intake-capture"),
    named("@civicsmith/intake-review"),
    named("@civicsmith/intake-withholding"),
    named("@civicsmith/intake-file-safety"),
    named("@civicsmith/intake-text"),
    named("@civicsmith/intake-acquisition"),
    named("@civicsmith/slice-looks"),
  ]),
});
