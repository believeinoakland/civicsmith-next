// What this package declares to the store and to ops: its name, the meaning scope and what it depends on.
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`citing: ${name} is not a package's name`);
  return parsed.value;
}

export const CITING_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: named("@civicsmith/slice-citing"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/intake-capture"),
    named("@civicsmith/intake-interpretation"),
    named("@civicsmith/intake-review"),
    named("@civicsmith/intake-text"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/slice-bias"),
    named("@civicsmith/slice-content"),
    named("@civicsmith/slice-inquiry"),
    named("@civicsmith/slice-question-reading"),
  ]),
});
