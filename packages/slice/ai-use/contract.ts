// The contract of `slice/ai-use`: which account serves a piece of work, and what it took. The room held on an account
// and the choice of it, what one call presents and carries, the calls counted, a provider's trouble, the name a member
// goes by with a provider; what was used and what it cost; and what waits for an account's owners.
//
// The accounts, how each is connected and set, and their limits are `slice/ai-accounts`'s, and which AIs there are and
// may be used is `slice/ai-catalog`'s. For now this contract only passes items on from `slice/ai-accounts`: each is
// declared, explained, bound and started in that package, and this one keeps and starts nothing. Whoever needs one of
// these items takes it from here.

// ---- the handle ----

export type { AiAccountsRoot as AiUseRoot } from "@civicsmith/slice-ai-accounts";

// ---- a member's budget ----

export type { MyBudget } from "@civicsmith/slice-ai-accounts";

// ---- looking ----

export type { ServedBy } from "@civicsmith/slice-ai-accounts";
export { myAi } from "@civicsmith/slice-ai-accounts";

// ---- what was used, and what it cost ----

export type { AiAttention, AttentionItem, SpanMalformed, UseLine } from "@civicsmith/slice-ai-accounts";
export { aiAttention, aiUse, markAttentionSeen } from "@civicsmith/slice-ai-accounts";

// ---- counts sent to Civicsmith ----

export { shareCounts } from "@civicsmith/slice-ai-accounts";

// ---- what the assistant's seam asks ----

export type {
  AccountOff,
  AccountsForWork,
  ActEstimate,
  CallAllowed,
  CallCredential,
  CallMade,
  ChooseCode,
  ChooseDetail,
  Chosen,
  EndUserId,
  FalseAlarms,
  FreeAmountUsed,
  HoldAbsent,
  LimitReached,
  MemberNotServed,
  NoAccount,
  NoAiOffered,
  NoCredit,
  NotAnswered,
  NotThisAccounts,
  OpenedSignIn,
  OpeningSent,
  PayerNotAgreed,
  PickNotOpen,
  ProjectKeptAway,
  ProviderDown,
  ProviderTrouble,
  QuestionHidden,
  RecipientNotTold,
  Room,
  RoomTaken,
  SuggestionsOff,
  UnattendedRuledOut,
  UseAsked,
  UseHoldId,
  UseSwitchedOff,
} from "@civicsmith/slice-ai-accounts";
export { accountsForWork } from "@civicsmith/slice-ai-accounts";
