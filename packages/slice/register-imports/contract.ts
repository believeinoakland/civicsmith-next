// The contract of `slice/register-imports`: bringing rows in from a public register. The plan of an import and what it
// would add; the imports, with their filters and readings; watching what a project brought in, or one filer, license or
// docket by its number; the outside services that send alerts, and the team's key to each; and what the assistant
// proposes of all this.
//
// What registers there are, and the rows held of them, are `slice/registers`'s. For now this contract only passes items
// on from `slice/registers`: each is declared, explained, bound and started in that package, and this one keeps and
// starts nothing. Whoever needs one of these items takes it from here.

// ---- the handle ----

export type { Registers as RegisterImports } from "@civicsmith/slice-registers";

// ---- ids, the key of an alert service, and what runs by itself ----

export type { AlertId, ImportId, RegistersConsumer } from "@civicsmith/slice-registers";
export { ALERT_ID, ALERT_KEY, IMPORT_ID } from "@civicsmith/slice-registers";

// ---- a filter begun from a project ----

export type { ProjectFacts, ProjectFactsReader } from "@civicsmith/slice-registers";
export { prefillFilter, registerProjectFacts } from "@civicsmith/slice-registers";

// ---- what an import would add ----

export type {
  ImportFor,
  ImportFrom,
  ImportPlan,
  ImportRefused,
  NotWatched,
  PlanCount,
  PlanId,
  PlanUnknown,
} from "@civicsmith/slice-registers";
export { planImport, readPlan, stopCounting } from "@civicsmith/slice-registers";

// ---- bringing one in ----

export type {
  ImportReading,
  ImportUnknown,
  NothingUnderWay,
  PlanCounting,
  PlanStale,
  ReadingCut,
  ReadingUnderWay,
  RegisterImport,
  StandingId,
  StandingUnknown,
  Unwatchable,
} from "@civicsmith/slice-registers";
export {
  importReadings,
  importRegister,
  imports,
  readImportAgain,
  setStandingEnd,
  setWatched,
  stopReading,
  takeOverStanding,
} from "@civicsmith/slice-registers";

// ---- the rows of a reading ----

export type { ReadingUnknown } from "@civicsmith/slice-registers";
export { readingRows } from "@civicsmith/slice-registers";

// ---- removing what members wrote ----

export type { NothingToExpunge, RegisterWordsItem } from "@civicsmith/slice-registers";
export { expungeRegisterWords } from "@civicsmith/slice-registers";

// ---- watching a filer, a license or a docket by its number ----

export type { IdentifierUnnamed, NoAnswerForOne } from "@civicsmith/slice-registers";
export { identifierSubject } from "@civicsmith/slice-registers";

// ---- alerts from an outside service ----

export type {
  Alert,
  AlertNotRunning,
  AlertService,
  AlertServiceName,
  AlertsFull,
  KeyRefused,
  KeysUnready,
  NotConnected,
  ServiceUnknown,
} from "@civicsmith/slice-registers";
export {
  alertServices,
  alerts,
  askForAlert,
  connectAlerts,
  disconnectAlerts,
  stopAlert,
} from "@civicsmith/slice-registers";

// ---- the assisted part ----

export type {
  ProposalUnknown,
  RegisterProposal,
  RegisterProposalRefused,
  RegisterWork,
} from "@civicsmith/slice-registers";
export {
  acceptForRegisters,
  askForRegisters,
  declineForRegisters,
  openRegisterProposals,
  proposeForRegisters,
  REGISTER_WORK,
} from "@civicsmith/slice-registers";

// ---- for `slice/following` ----

export type { InterestNotRead, InterestTurn, InterestTurns } from "@civicsmith/slice-registers";
export { interestSource, registerInterestTurns, standingBehind } from "@civicsmith/slice-registers";

// ---- what members are told ----

export type { AlertCameCode, AlertsUnreadCode, ImportEndedCode, StandingPausedCode } from "@civicsmith/slice-registers";
export { ALERT_CAME, ALERTS_UNREAD, IMPORT_ENDED, REGISTERS_ITEMS, STANDING_PAUSED } from "@civicsmith/slice-registers";
