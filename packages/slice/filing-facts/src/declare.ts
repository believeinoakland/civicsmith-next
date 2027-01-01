// What this package declares to the store, and the most that a value may hold.
import type { MeaningScope, PackageDeclaration } from "@civicsmith/kernel-store";
import { parsePackageName } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const FILING_FACTS_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: nameOf("slice-filing-facts"),
  scope: "meaning",
  tables: Object.freeze([]),
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    ["kernel-store", "kernel-ops", "kernel-record"]
      .concat("intake-capture", "intake-text")
      .concat("substrate-analysis", "substrate-entities", "substrate-norms", "substrate-obligations")
      .concat("substrate-organisations", "substrate-time")
      .concat("slice-inquiry", "slice-question-reading", "slice-content", "slice-publication", "slice-public-read")
      .concat("slice-import", "slice-project-stances", "slice-determinations", "slice-breach-effects", "slice-action")
      .concat("slice-action-dates")
      .map(nameOf),
  ),
});

export const FILLED_MAX = 65_536;
