// The contract of `slice/case-facts`: what a finding of a published case rests on, as the case states it. A member, a
// source and a day; the legs of a finding; each document, how it travels and its sealed fingerprint; each calculation
// and the bytes of its inputs; and what was searched, what happened and what was done.
//
// The case document itself, its words and its pages are `slice/case-document`'s, and the checks of a case are
// `slice/case-judging`'s. For now this contract only passes items on from `slice/case-document`: each is declared,
// explained and bound in that package, and this one holds no code. Whoever needs one of these items takes it from here.

// ---- when ----

export type { CaseDay, CaseMoment } from "@civicsmith/slice-case-document";
export { dayOf } from "@civicsmith/slice-case-document";

// ---- who, and what is withheld ----

export type {
  Credit,
  EntryRef,
  HowTheyKnow,
  NamedSource,
  OrderRef,
  Recipient,
  RelayedSource,
  ShownGenuine,
  UnnamedSource,
  WithheldSource,
} from "@civicsmith/slice-case-document";

// ---- the findings and what they rest on ----

export type {
  AcceptedWork,
  AgainstOffice,
  CaseFalsifier,
  CaseIndependence,
  CaseLeg,
  CaseLegFacts,
  ChainFinding,
  CitedConnection,
  CitedEdition,
  CitedOccurrence,
  CitedPassage,
  CitedStandard,
  CitedVersion,
  ConcludedUnder,
  DividedFrom,
  LegRests,
  OfficePart,
  StandardAccess,
  StandardBinding,
} from "@civicsmith/slice-case-document";

// ---- the evidence ----

export type {
  Attestation,
  AttestationByDay,
  ContentAuthor,
  ContentAuthorByDay,
  CustodyHop,
  CustodyHopByDay,
  EarlierTimestamp,
  HomeDetail,
  LeftOutOfCopy,
  LeftVisible,
  Material,
  MemberAttestation,
  OriginalSecret,
  PixelsDigest,
  RegisterExtract,
  RegisterFile,
  ReleasedFromHold,
  SelfAttested,
  Travels,
  UseLimit,
  VouchedByDay,
} from "@civicsmith/slice-case-document";
export {
  COVERED_MARK,
  pixelsDigest,
  sealedFingerprint,
  sealedOriginal,
  startPixelsDigest,
} from "@civicsmith/slice-case-document";

// ---- the calculations ----

export type {
  CalculationInput,
  CalculationInputMalformed,
  CalculationKind,
  CalculationOutput,
  CalculationResults,
  CalculationSettings,
  CalculationStep,
  CalculationTerms,
  CaseCalculation,
  IdentifierReadings,
  MoneyFactsGiven,
  RecipeCalculation,
  WorkbookBinding,
  WorkbookCalculation,
  WorkbookCheck,
  WorkbookMethodNote,
  WorkbookRecompute,
  WorkingCalendar,
} from "@civicsmith/slice-case-document";
export {
  calculationKey,
  calculationResults,
  evaluationOptions,
  readCalculationInput,
  writeCalculationInput,
} from "@civicsmith/slice-case-document";

// ---- what was searched, what happened and what was done ----

export type {
  LevelSearched,
  Look,
  OutwardAct,
  RiskTier,
  Searched,
  SearchLevel,
  SearchOutcome,
  TimelineItem,
} from "@civicsmith/slice-case-document";

// ---- the evidence's text ----

export type { ExtractedUnit } from "@civicsmith/slice-case-document";
