// The words of `slice/ai-accounts`'s codes.

import type * as AiAccounts from "@civicsmith/slice-ai-accounts";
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
  | AiAccounts.AccountStopped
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
    limited_look: "Looking through documents kept to certain projects",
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
    account_stopped: "This account was stopped, because it would have cost your hosting account money.",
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
    key_store_begun: "A key to your team's Cloudflare account was asked for.",
    key_store_removed: "The key to your team's Cloudflare account was taken away.",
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

/** How the team's way to its key store stands. */
export const aiAccountsKeyStoreStandingState = vocabulary<Codes<At<AiAccounts.KeyStoreStanding, "state">>>()({
  not_installed: "Your team's Civicsmith was installed without the part that keeps keys. An update can add it.",
  no_gateway: "Your team's Civicsmith was installed without leave for AI gateways. An update can add it.",
  none: "Nothing is set up yet, so your team can't keep an AI key.",
  not_told: "The part of Civicsmith that keeps keys did not answer, so this can't be told now.",
  held: "In your team's Cloudflare account.",
  ended: "The key to your team's Cloudflare account no longer works.",
});

export const aiAccountsKeyStoreStandingGateways = vocabulary<Codes<At<AiAccounts.KeyStoreStanding, "gateways">>>()({
  every: "The key reaches every AI gateway in the account.",
  one: "The key has the smaller right. An AI that isn't on Civicsmith's list has to be added by hand at Cloudflare; the page for that AI shows how.",
});
