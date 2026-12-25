// What this package declares to the store and to ops: its name, the meaning scope and what it depends on.
import {
  type MeaningScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`money-sums: ${name} is not a package's name`);
  return parsed.value;
}

export const MONEY_SUMS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: named("@civicsmith/substrate-money-sums"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-record"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/substrate-entities"),
    named("@civicsmith/substrate-money"),
    named("@civicsmith/substrate-time"),
    named("@civicsmith/substrate-traverse"),
  ]),
});
