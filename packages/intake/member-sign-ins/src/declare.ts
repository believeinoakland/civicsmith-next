// What this package declares: its name, the corpus and what it depends on.
import {
  type CorpusScope,
  type PackageDeclaration,
  type PackageName,
  parsePackageName,
} from "@civicsmith/kernel-store";

function named(name: string): PackageName {
  const parsed = parsePackageName(name);
  if (!parsed.ok) throw new TypeError(`member-sign-ins: ${name} is not a package's name`);
  return parsed.value;
}

export const MEMBER_SIGN_INS_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: named("@civicsmith/intake-member-sign-ins"),
  scope: "corpus",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze([
    named("@civicsmith/kernel-grammar"),
    named("@civicsmith/kernel-store"),
    named("@civicsmith/kernel-ops"),
    named("@civicsmith/kernel-scheduler"),
    named("@civicsmith/kernel-members"),
    named("@civicsmith/kernel-authority"),
    named("@civicsmith/intake-fetch"),
  ]),
});
