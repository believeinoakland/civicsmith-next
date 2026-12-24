// What the package declares: itself, the kinds of id it mints, and every op, each in the file of the section whose work
// it is.
import type { CorpusScope, PackageDeclaration } from "@civicsmith/kernel-store";
import { CALIBRATION_ID, PACKAGE_NAME, PART_ASK_ID, packageNamed } from "./package.ts";
import { TABLES } from "./tables.ts";

export const ACQUISITION_PACKAGE: PackageDeclaration<CorpusScope> = Object.freeze({
  name: PACKAGE_NAME,
  scope: "corpus",
  tables: TABLES,
  idKinds: Object.freeze([PART_ASK_ID, CALIBRATION_ID]),
  // Every package of `dependencies` whose ops, tables or rows it reaches; a call to any other's op is refused.
  dependsOn: Object.freeze(
    [
      ...["kernel-store", "kernel-ops", "kernel-record", "kernel-scheduler", "kernel-notice", "kernel-work"],
      ...["intake-capture", "intake-file-safety", "slice-looks"],
      ...["substrate-entities", "substrate-ties", "substrate-time"],
    ].map(packageNamed),
  ),
}) as PackageDeclaration<CorpusScope>;

export { calibrations, measureEngine, recordCalibration, restingOnWorse, signalEngine } from "./ops-calibrating.ts";
export { compareCaptures, contentOf } from "./ops-kinds.ts";
export { cellsIn, interpretedParts, interpretPart, openPart, proposedParts } from "./ops-parts.ts";
export {
  acceptReading,
  askForReading,
  declineReading,
  documentsNaming,
  openReadingProposals,
  proposeReading,
  READING_WORK,
  statedReadings,
  stateReading,
  withdrawStated,
} from "./ops-proposing.ts";
export {
  besideText,
  linesOf,
  pagesOf,
  picturesOf,
  pictureTriesOf,
  readAgain,
  readingsOf,
  readText,
  rereadCost,
  transcribePages,
  transcriptionCost,
  unreadOf,
} from "./ops-showing.ts";
export { textOf } from "./ops-standing.ts";
export { CALIBRATION_ID, PART_ASK_ID };
