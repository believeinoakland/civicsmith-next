// The contract of `slice/case-judging`: how a published case is checked. Whether each sentence says what its cites
// hold; the publication checks, those judged from the document alone and those that need the record; whether a passage
// stands in a document's carried text; which records of the team's a case names; and the case file's paths and
// manifest.
//
// The case document, its words and its pages are `slice/case-document`'s, and what a finding rests on is
// `slice/case-facts`'s. For now this contract only passes items on from `slice/case-document`: each is declared,
// explained and bound in that package, and this one holds no code. Whoever needs one of these items takes it from here.

// ---- sentences ----

export type {
  SentenceContradicted,
  SentenceFactNotCited,
  SentenceFault,
  SentenceUnsupported,
} from "@civicsmith/slice-case-document";
export { checkSentences } from "@civicsmith/slice-case-document";

// ---- the case document ----

export type { RecordNamed } from "@civicsmith/slice-case-document";
export { recordsNamed } from "@civicsmith/slice-case-document";

// ---- the publication checks ----

export type { CheckFault, DocumentCheck, HourToldBy, RecordCheck } from "@civicsmith/slice-case-document";
export { CHECKS, checkCaseDocument } from "@civicsmith/slice-case-document";

// ---- the evidence's text ----

export type {
  ExtractedTextMalformed,
  PassageAddressDiffers,
  PassageNotFound,
  PassageNotLookedFor,
  PassageTextNotCarried,
} from "@civicsmith/slice-case-document";
export { checkPassage, checkPassages, writeExtractedText } from "@civicsmith/slice-case-document";

// ---- the case file ----

export type {
  CaseFileEntry,
  Manifest,
  ManifestFault,
  ManifestFaultCode,
  ManifestFile,
  ManifestMalformed,
} from "@civicsmith/slice-case-document";
export {
  caseFilePath,
  checkManifest,
  MANIFEST_PATH,
  partDigest,
  readCaseFilePath,
  readManifest,
  writeManifest,
} from "@civicsmith/slice-case-document";
