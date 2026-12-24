// The words of `slice/ai-accounts`'s codes.

import type * as AiAccounts from "@civicsmith/slice-ai-accounts";
import type * as AiCatalog from "@civicsmith/slice-ai-catalog";
import type * as AiUse from "@civicsmith/slice-ai-use";
import { type At, type Codes, type Elsewhere, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | AiAccounts.AssistantReach
  | At<AiCatalog.OwnerGiven, "kind">
  | AiCatalog.ConnectWay
  | AiAccounts.Connection
  | keyof AiAccounts.AccountUses
  | AiAccounts.Exploring
  | At<AiCatalog.Unattended, "answer">
  | At<AiCatalog.Unattended, "because">
  | At<AiAccounts.Amount, "in">
  | At<AiAccounts.AccountLimit, "covers">
  | At<AiAccounts.AccountLimit, "counts">
  | At<AiAccounts.AccountLimit, "does">
  | AiAccounts.AiUse
  | At<AiAccounts.AccountHealth, "state">
  | AiAccounts.OpeningFor
  | AiCatalog.SignInEnd
  | AiAccounts.AtProvider
  | AiCatalog.PrivacyCheck
  | At<AiCatalog.UnreadEntry, "of">
  | At<AiCatalog.AiList, "format">
  | At<AiCatalog.ListedStanding, "standing">
  | At<AiCatalog.ListedStanding, "because">
  | AiCatalog.Metered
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
  | At<AiCatalog.Estimate, "from">
  | At<AiCatalog.AiTest, "state">
  | AiCatalog.TestNotKnown
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-ai-list/1": "format",
} as const satisfies Unworded<Met>;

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

export const aiAccounts = vocabulary<Met, typeof UNMET, typeof ELSEWHERE>()(
  {
    team: "Your team's account",
    members: "Each member's own account",
    team_and_members: "Your team's account, and members' own",
    none: "No assistant",
    project: "A project's account",
    own: "Your own account",
    key: "With a key",
    key_at_gateway: "With a key kept by your hosting provider",
    federated: "With a sign-in between your team's Civicsmith and the provider",
    reference: "With a key kept somewhere else",
    built_in: "With what your hosting provider has built in",
    program: "By signing in through the provider's own program",
    program_key: "With a key, through the provider's own program",
    keyholder: "By signing in at the provider",
    keyholder_token: "With a key made for a subscription",
    held: "Connected",
    awaited: "Waiting for its key",
    refused: "Refused by its provider",
    not_needed: "Needs no key",
    standing: "Reading what turns up for standing questions",
    suggestion: "Suggestions",
    reply: "Tasks started when a reply comes",
    no: "No",
    ask_every_day: "Ask first, each day",
    yes: "Yes",
    allowed: "Allowed",
    ruled_out: "Not allowed",
    not_clear: "Not clear",
    two_meanings: "because the provider's words can be read in two ways",
    silent: "because the provider does not say",
    not_read: "because nobody has read the provider's words on it",
    not_judged: "because nobody has judged it yet",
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
    code_pasted: "The provider shows you a code, and you enter it here.",
    code_shown: "You enter the code shown here on the provider's page.",
    page_only: "You finish on the provider's page.",
    returned: "The provider sends you back here.",
    address_pasted: "You copy the address of the last page and enter it here.",
    token_entered: "You enter a key the provider makes for you.",
    nothing: "There was nothing to withdraw at the provider.",
    withdrawn: "The provider withdrew it.",
    lapses: "It stops working at the provider by itself after a while.",
    may_stay: "It may still work at the provider. Withdraw it on the provider's own page.",
    no_training: "What you send is not used to train AI",
    no_human_reading: "Nobody at the provider reads what you send",
    retention_stated: "The provider says how long it keeps what you send",
    place_and_law_stated: "The provider says where it keeps it and under which law",
    no_onward_passing: "What you send is not passed on to others",
    limits_and_notice_hold: "The provider's promises hold, and it says when they change",
    developer_origin: "It is known who made the AI",
    plan: "A plan",
    ai: "An AI",
    listed: "Listed",
    watch: "Being watched",
    lapsed: "No longer tested",
    retired: "No longer listed",
    provider_retires_it: "because its provider is ending it",
    answers_changed: "because its answers have changed",
    another_model_answered: "because another model answered in its place",
    team_results_differ: "because teams' tests came out otherwise",
    errors_reported: "because teams reported errors",
    failed_retest: "because it failed when tested again",
    other: "for another reason",
    input: "What is sent",
    output: "What is written",
    cache_read: "What is read again",
    cache_write: "What is kept to be read again",
    cache_write_long: "What is kept longer to be read again",
    search: "Searches",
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
    stopped: "Stopped",
    another_owner: "Another owner's account",
    own_acts: "from what this has cost before",
    list: "from the list of prices",
    gate: "from the test",
    running: "Running",
    stopping: "Being stopped",
    found: "Found",
    failed: "Failed",
    test_not_known: "The tester no longer has this test.",
  },
  ELSEWHERE,
);

export const aiAccountsCheckAnswerMet = vocabulary<Codes<At<AiCatalog.CheckAnswer, "met">>>()({
  no: "Not met",
  yes: "Met",
  with_exceptions: "Met, with exceptions",
});

export const aiAccountsAccountOwnerKind = vocabulary<Codes<At<AiAccounts.AccountOwner, "kind">>>()({
  member: "A member",
  team: "Your team",
  project: "A project",
});

export const aiAccountsNotOfferedBy = vocabulary<Codes<At<AiCatalog.NotOffered, "by">>>()({
  team: "by your team",
  project: "by the project",
});

export const aiAccountsPlanSignInBy = vocabulary<Codes<At<AiCatalog.PlanSignIn, "by">>>()({
  program: "through the provider's own program",
  keyholder: "at the provider",
});

export const aiAccountsFactBy = vocabulary<Codes<At<AiCatalog.Fact<string>, "by">>>()({
  team: "Your team",
  provider: "The provider",
  civicsmith: "Civicsmith",
});

export const aiAccountsCheckStandingBy = vocabulary<Codes<At<AiCatalog.CheckStanding, "by">>>()({
  member: "Your own check",
  team: "Required by your team",
  project: "Required by the project",
});

export const aiAccountsAccountLimitPer = vocabulary<Codes<At<AiAccounts.AccountLimit, "per">>>()({
  day: "a day",
  month: "a month",
});

export const aiAccountsListedPlanMoney = vocabulary<Codes<At<AiCatalog.ListedPlan, "money">>>()({
  none: "What it costs can't be told.",
  reported: "The provider says what it costs.",
  priced: "Worked out from the provider's prices",
});

export const aiAccountsOwnSearchGiven = vocabulary<Codes<AiCatalog.OwnSearchGiven>>()({
  none: "It does not search the web by itself here.",
  results_given: "It searches the web by itself, and what it found can be shown.",
  results_not_given: "It searches the web by itself, and its provider doesn't let what it found be shown.",
});

export const aiAccountsConnectionGivenWay = vocabulary<
  Codes<At<AiAccounts.ConnectionGiven, "way">>,
  Record<never, never>,
  { "ai-accounts": readonly ["key", "key_at_gateway", "federated", "reference"] }
>()(
  {
    built_in: "With what your hosting provider has built in",
  },
  { "ai-accounts": ["key", "key_at_gateway", "federated", "reference"] },
);

export const aiAccountsListedPlanKind = vocabulary<Codes<At<AiCatalog.ListedPlan, "kind">>>()({
  built_in: "Built in by your hosting provider",
  pay_per_use: "Paid by use",
  subscription: "Subscription",
});

export const aiAccountsAiChangeWhat = vocabulary<Codes<At<AiAccounts.AiChange, "what">>>()({
  stopped: "The account was stopped.",
  removed: "Removed",
  allowed: "Which AIs may be used was changed.",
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
  connection_refused: "Its provider refused it.",
  opening_sent: "The provider was told whose use it is for.",
  ordered: "The order of accounts was changed.",
  check_required: "A check is now required.",
  check_written: "A check was written.",
  check_removed: "A check was removed.",
  check_answered: "A check was answered.",
  limits_set: "Limits were changed.",
  past_free_agreed: "An administrator agreed to pay beyond the free amount.",
  kept_away: "Material was kept away from AI.",
  own_ai_saved: "An AI of your team's own was saved.",
  own_ai_removed: "An AI of your team's own was removed.",
  counts_shared: "Whether counts are shared was changed.",
  retests_switched: "Testing again was switched on or off.",
});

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
});

export const aiAccountsNotOfferedWhy = vocabulary<Codes<At<AiCatalog.NotOffered, "why">>>()({
  retired: "it is no longer listed",
  lapsed: "it is no longer tested",
  not_allowed: "not allowed",
  check_not_met: "a check it doesn't pass",
  check_has_exceptions: "a check it passes only with exceptions",
  check_unanswered: "a check nobody has answered yet",
  part_not_passed: "it didn't pass the test for this work",
  part_not_tested: "it hasn't been tested for this work",
  part_not_rated: "it has no result for this work",
  model_gone: "its provider no longer has it",
  plan_ended: "the plan has ended",
  way_ended: "this way of connecting has ended",
  needs_newer_release: "it needs a newer release of Civicsmith",
});

export const aiAccountsUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
