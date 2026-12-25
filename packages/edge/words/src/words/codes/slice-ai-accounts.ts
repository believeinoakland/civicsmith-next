// The words of `slice/ai-accounts`'s codes, and of `slice/ai-use`'s, which that package still answers.

import type * as AiAccounts from "@civicsmith/slice-ai-accounts";
import type * as AiUse from "@civicsmith/slice-ai-use";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | AiAccounts.AssistantReach
  | AiAccounts.Connection
  | keyof AiAccounts.AccountUses
  | AiAccounts.Exploring
  | At<AiAccounts.Amount, "in">
  | At<AiAccounts.AccountLimit, "covers">
  | At<AiAccounts.AccountLimit, "counts">
  | At<AiAccounts.AccountLimit, "does">
  | AiAccounts.AiUse
  | At<AiAccounts.AccountHealth, "state">
  | AiAccounts.OpeningFor
  | AiAccounts.AtProvider
  | AiUse.ProjectKeptAway
  | AiUse.MemberNotServed
  | AiUse.NoAccount
  | AiUse.AccountOff
  | AiUse.UseSwitchedOff
  | AiUse.UnattendedRuledOut
  | AiUse.SuggestionsOff
  | AiAccounts.AccountStopped
  | AiUse.NoAiOffered
  | AiUse.LimitReached
  | AiUse.FreeAmountUsed
  | AiUse.NoCredit
  | AiUse.RoomTaken
  | AiUse.PayerNotAgreed
  | AiUse.ProviderDown
  | AiUse.RecipientNotTold
  | AiUse.PickNotOpen
  | At<AiUse.AiAttention, "whose">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "ai-gate": [
    "ask",
    "check",
    "draft",
    "transcribe",
    "interview",
    "case_account",
    "explain_rule",
    "investigate",
    "extract",
    "explore",
  ],
} as const satisfies Elsewhere<Met>;

export const aiAccounts = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    team: "Your team's account",
    members: "Each member's own account",
    team_and_members: "Your team's account, and members' own",
    none: "No assistant",
    held: "Connected",
    awaited: "Waiting for its key",
    refused: "Has to be connected again",
    not_needed: "Needs no key",
    standing: "Reading what turns up for standing questions",
    suggestion: "Suggestions",
    reply: "Tasks started when a reply comes",
    no: "No",
    ask_every_day: "Ask first, each day",
    yes: "Yes",
    money: "money",
    tokens: "units of text the provider counts",
    calls: "calls",
    all: "everything",
    everyone: "all members together",
    each_member: "each member by themselves",
    stop: "Stop",
    alert: "Tell somebody",
    connection_test: "Testing the connection",
    answering: "Working",
    at_provider_limit: "At its provider's limit",
    no_credit: "No credit left at its provider",
    down: "Its provider is not answering",
    one_member: "for one member",
    group_of_members: "for a group of members",
    nothing: "There was nothing to withdraw at the provider.",
    withdrawn: "The provider withdrew it.",
    lapses: "It stops working at the provider by itself after a while.",
    may_stay: "It may still work at the provider. Withdraw it on the provider's own page.",
    project_kept_away: "This project keeps its material away from AI.",
    member_not_served: "The assistant can't work for this member now.",
    no_account: "Nobody has connected an account the assistant could work with.",
    account_off: "The account that pays for this is switched off.",
    use_switched_off: "The account that would pay does not pay for this kind of work.",
    unattended_ruled_out: "The provider of this account does not allow work while nobody is there.",
    suggestions_off: "Suggestions are switched off.",
    account_stopped: "This account was stopped, because it would have cost your hosting account money.",
    no_ai_offered: "None of the AIs this account reaches may be used for this work.",
    limit_reached: "The account has reached its limit.",
    free_amount_used: "What the built-in AI does for nothing is used up for today.",
    room_taken: "What is left within the limit is taken by work already under way.",
    payer_not_agreed: "Another account would pay for this, and you have not agreed to that yet.",
    provider_down: "The provider is not answering, or very slowly.",
    recipient_not_told: "You have not been told yet who would receive what is sent.",
    pick_not_open: "You can't use that account here now.",
    another_owner: "Another owner's account",
  },
  ELSEWHERE,
);

export const aiAccountsAccountOwnerKind = vocabulary<Codes<At<AiAccounts.AccountOwner, "kind">>>()({
  member: "A member",
  team: "Your team",
  project: "A project",
});

export const aiAccountsAccountLimitPer = vocabulary<Codes<At<AiAccounts.AccountLimit, "per">>>()({
  day: "a day",
  month: "a month",
});

export const aiAccountsConnectionGivenWay = vocabulary<
  Codes<At<AiAccounts.ConnectionGiven, "way">>,
  Record<never, never>,
  { "ai-catalog": readonly ["key", "key_at_gateway", "federated", "reference"] }
>()(
  {
    built_in: "With what your hosting provider has built in",
  },
  { "ai-catalog": ["key", "key_at_gateway", "federated", "reference"] },
);

const CATALOG_CHANGES = {
  "ai-catalog.catalog-change.what": [
    "allowed",
    "check_required",
    "check_written",
    "check_removed",
    "check_answered",
    "kept_away",
    "own_ai_saved",
    "own_ai_removed",
    "retests_switched",
  ],
} as const satisfies Elsewhere<Codes<At<AiAccounts.AiChange, "what">>>;

export const aiAccountsAiChangeWhat = vocabulary<
  Codes<At<AiAccounts.AiChange, "what">>,
  Record<never, never>,
  typeof CATALOG_CHANGES
>()(
  {
    stopped: "The account was stopped.",
    removed: "Removed",
    assistant_chosen: "How your team uses the assistant was chosen.",
    connected: "Connected",
    reconnected: "Connected again",
    key_entered: "A key was entered.",
    switched: "Switched on or off",
    warning_accepted: "A warning was accepted.",
    uses_set: "What it pays for was changed.",
    exploring_set: "Whether it pays for exploring was changed.",
    ais_set: "The AIs it reaches were changed.",
    opened: "Opened to others",
    lent: "Lent to a project",
    loan_ended: "A loan ended.",
    stop_cleared: "Allowed to go on",
    connection_refused: "It has to be connected again.",
    opening_sent: "The provider was told whose use it is for.",
    ordered: "The order of accounts was changed.",
    limits_set: "Limits were changed.",
    past_free_agreed: "An administrator agreed to pay beyond the free amount.",
    counts_shared: "Whether counts are shared was changed.",
  },
  CATALOG_CHANGES,
);

export const aiAccountsMovedFromWhy = vocabulary<Codes<At<AiUse.Chosen, "movedFrom.why">>>()({
  limit: "because the account before reached a limit",
  free_amount_used: "because the account before has used its free amount for today",
  no_credit: "because the account before has no credit left",
  no_ai_offered: "because the account before reaches no AI that is offered now",
  unattended_ruled_out: "because the account before may not be used while its member is away",
  down: "because the provider of the account before is not answering",
  changed: "because somebody changed which account pays",
});

export const aiAccountsAiAttentionAbout = vocabulary<Codes<At<AiUse.AiAttention, "about">>>()({
  limit: "A limit was reached.",
  stopped: "An account was stopped, because it would have cost your hosting account money.",
  alert: "An amount you asked to be told of was reached.",
  no_credit: "An account has no credit left.",
  free_amount_used: "The free amount is used up for today.",
  exploring: "Something to explore today",
  loan_limit: "A limit on a loan was reached.",
  limit_unmeasurable: "A limit can't be measured any more.",
  objection: "Somebody objected.",
  reconnect: "It has to be connected again.",
  warning_changed: "A warning has changed.",
  ai_ending: "An AI is ending.",
  plan_ending: "A plan is ending.",
  another_model: "Another model answered than the one chosen.",
  term: "Its time is running out.",
  left_list: "It left the list.",
  account_removed: "An account was removed.",
  list_old: "The list of AIs is out of date.",
  no_list: "There is no list of AIs.",
  test_done: "A test is finished.",
  retests_off: "Testing again is switched off.",
  gateway_name: "An AI of your team's own needs the name you give it at your hosting provider.",
  left_at_gateway:
    "Something Civicsmith made at your hosting provider for a removed AI has to be deleted there by hand.",
});
