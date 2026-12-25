// What the package declares of itself, and the values its contract states in full.
import { declareIdKind, type IdKind } from "@civicsmith/kernel-grammar";
import { type CorpusScope, type PackageDeclaration, parsePackageName } from "@civicsmith/kernel-store";
import { TABLES } from "./tables.ts";
import { must } from "./values.ts";

const nameOf = (words: string) => must(parsePackageName(`@civicsmith/${words}`), words);
export const PACKAGE_NAME = nameOf("intake-gathering");
/** What every write names as its producer. */
export const PRODUCED_BY = { component: PACKAGE_NAME, version: "0.1.0" } as const;

export const CAPTURE_REQUEST_ID: IdKind<"CREQ"> = must(
  declareIdKind("CREQ", "opaque", null, false),
  "the id kind of a request",
);

export const GATHERING_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([CAPTURE_REQUEST_ID]),
  dependsOn: Object.freeze(
    [
      "kernel-authority",
      "kernel-dimension",
      "kernel-notice",
      "kernel-ops",
      "kernel-provenance",
      "kernel-record",
      "kernel-scheduler",
      "kernel-store",
      "intake-captured-files",
      "intake-capture",
      "intake-fetch",
      "intake-member-sign-ins",
      "slice-looks",
    ].map(nameOf),
  ),
}) as PackageDeclaration<CorpusScope>;

export const UPLOAD_PART_BYTES = 8_388_608;
