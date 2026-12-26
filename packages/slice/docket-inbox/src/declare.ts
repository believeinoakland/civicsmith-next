// What the package declares: itself, and the values its contract states. Its ops are declared here as they are written.
import { type MeaningScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("slice-docket-inbox");

export const DOCKET_INBOX_PACKAGE: PackageDeclaration<MeaningScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "meaning",
  tables: TABLES,
  idKinds: Object.freeze([]),
  dependsOn: Object.freeze(
    [
      "kernel-store",
      "kernel-ops",
      "kernel-notice",
      "kernel-scheduler",
      "kernel-work",
      "intake-capture",
      "intake-inbox",
      "intake-withholding",
      "slice-docket",
      "slice-public-docket",
      "slice-publication",
    ].map(nameOf),
  ),
}) as PackageDeclaration<MeaningScope>;

export const SUBMISSION_BOUNDS: typeof C.SUBMISSION_BOUNDS = Object.freeze({ perSender: 5, inAll: 60, minutes: 60 });
export const SUBMISSION_BYTES_MAX: typeof C.SUBMISSION_BYTES_MAX = 8_388_608;
