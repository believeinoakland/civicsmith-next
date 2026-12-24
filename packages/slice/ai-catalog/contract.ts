// The contract of `slice/ai-catalog`: which AIs there are, and which may be used. The list held, its reader, and each
// fact of it with its page and day; the AIs an owner allows and the checks required of them, those a team writes itself
// among them; a team's own AI and its tests; and what is kept away from all AI.
//
// Whose accounts there are, how each is connected and set, is `slice/ai-accounts`'s, and which account serves a piece
// of work is `slice/ai-use`'s. For now this contract only passes items on from `slice/ai-accounts`: each is declared,
// explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs one of these items
// takes it from here.

// ---- the handle ----

export type { AiAccountsRoot as AiCatalogRoot } from "@civicsmith/slice-ai-accounts";

// ---- ids and names ----

export type { AiId, AiPlanId, AiProviderId, AiTestId, Day, Money } from "@civicsmith/slice-ai-accounts";
export { AI_TEST_ID } from "@civicsmith/slice-ai-accounts";

// ---- who owns an account ----

export type { OwnerGiven } from "@civicsmith/slice-ai-accounts";

// ---- the list of AIs: facts with their page and date ----

export type {
  AdapterSettings,
  AiList,
  AskedBy,
  CheckAnswer,
  CheckId,
  ConnectWay,
  Fact,
  ListedAi,
  ListedForm,
  ListedPlan,
  ListedStanding,
  ListedWords,
  ListFormatUnknown,
  ListMalformed,
  Metered,
  MoneySpan,
  OwnSearchGiven,
  PlanSignIn,
  PlanTerm,
  PriceLine,
  PrivacyCheck,
  SharedResult,
  SignInEnd,
  Span,
  TeamCheckId,
  TermsRead,
  TypicalUse,
  Unattended,
  UnattendedBy,
  UnreadEntry,
} from "@civicsmith/slice-ai-accounts";
export { doubtfulWords, readAiList, wayLimits } from "@civicsmith/slice-ai-accounts";

// ---- what the composition root gives ----

export type { AdapterServed, ListSource, SecretForm, SendToService, SignedList } from "@civicsmith/slice-ai-accounts";

// ---- what is kept from AI, for who judges a call ----

export { keepAwayReader } from "@civicsmith/slice-ai-accounts";

// ---- codes shared by the ops ----

export type {
  AiUnknown,
  ArgumentsMalformed,
  OwnerCode,
  PlanUnknown,
  ReasonMissing,
} from "@civicsmith/slice-ai-accounts";

// ---- refusals its acts and the accounts share ----

export type { LimitsNotTold, NameMalformed } from "@civicsmith/slice-ai-accounts";

// ---- which AIs may be used ----

export type {
  CheckLocked,
  CheckStanding,
  CheckUnknown,
  NotAllowedAbove,
  TeamCheck,
  TeamCheckAnswer,
  WordsMissing,
} from "@civicsmith/slice-ai-accounts";
export { allowAis, answerCheck, removeCheck, requireCheck, writeCheck } from "@civicsmith/slice-ai-accounts";

// ---- keeping material away from AI ----

export type { KeptAway } from "@civicsmith/slice-ai-accounts";
export { keepFromAi, keptFromAi } from "@civicsmith/slice-ai-accounts";

// ---- who receives what is sent ----

export type { Recipient } from "@civicsmith/slice-ai-accounts";

// ---- looking ----

export type { CatalogEntry, ListState, NotOffered } from "@civicsmith/slice-ai-accounts";
export { aiCatalog, aiResults } from "@civicsmith/slice-ai-accounts";

// ---- use added up ----

export type { UseTotals } from "@civicsmith/slice-ai-accounts";

// ---- a team's own AI that is not listed ----

export type {
  AdapterUnknown,
  AddressRefused,
  AiTest,
  OwnAi,
  ResultsUnsealed,
  ServiceUnavailable,
  TestAbsent,
  TestNotKnown,
  TestRunning,
} from "@civicsmith/slice-ai-accounts";
export {
  aiTestHolds,
  aiTests,
  estimateTest,
  removeOwnAi,
  saveOwnAi,
  sendTestResults,
  startTest,
  stopTest,
  switchRetests,
} from "@civicsmith/slice-ai-accounts";

// ---- what work would take ----

export type { Estimate } from "@civicsmith/slice-ai-accounts";
