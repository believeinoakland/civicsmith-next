// The words of `slice/ai-catalog`'s codes.

import type * as AiCatalog from "@civicsmith/slice-ai-catalog";
import { type AnswerOf, type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<AiCatalog.OwnerGiven, "kind">
  | AiCatalog.ConnectWay
  | At<AiCatalog.Unattended, "answer">
  | At<AiCatalog.Unattended, "because">
  | AiCatalog.SignInEnd
  | AiCatalog.PrivacyCheck
  | At<AiCatalog.UnreadEntry, "of">
  | At<AiCatalog.AiList, "format">
  | At<AiCatalog.ListedStanding, "standing">
  | At<AiCatalog.ListedStanding, "because">
  | AiCatalog.Metered
  | At<AiCatalog.Estimate, "from">
  | At<AiCatalog.AiTest, "state">
  | AiCatalog.TestNotKnown
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "civicsmith-ai-list/1": "format",
} as const satisfies Unworded<Met>;

export const aiCatalog = vocabulary<Met, typeof UNMET>()({
  team: "Your team's account",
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
  allowed: "Allowed",
  ruled_out: "Not allowed",
  not_clear: "Not clear",
  two_meanings: "because the provider's words can be read in two ways",
  silent: "because the provider does not say",
  not_read: "because nobody has read the provider's words on it",
  not_judged: "because nobody has judged it yet",
  code_pasted: "The provider shows you a code, and you enter it here.",
  code_shown: "You enter the code shown here on the provider's page.",
  page_only: "You finish on the provider's page.",
  returned: "The provider sends you back here.",
  address_pasted: "You copy the address of the last page and enter it here.",
  token_entered: "You enter a key the provider makes for you.",
  no_training: "What you send is not used to train AI",
  no_human_reading: "By default, nobody at the provider reads what you send",
  retention_stated: "The provider says how long it keeps what you send",
  place_and_law_stated: "The provider says where the AI runs and under whose law",
  no_onward_passing: "What you send is passed on to nobody whom the provider does not name",
  limits_and_notice_hold:
    "What your team keeps away from AI stays away, and each member is told before first use who receives what they send",
  developer_origin: "The AI's developer is not a Chinese organization",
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
  stopped: "Stopped",
  own_acts: "from what this has cost before",
  list: "from what such work has typically taken, by Civicsmith's list of AIs",
  gate: "from the test",
  running: "Running",
  stopping: "Being stopped",
  found: "Found",
  failed: "Failed",
  test_not_known: "The tester no longer has this test.",
});

export const aiCatalogCheckAnswerMet = vocabulary<Codes<At<AiCatalog.CheckAnswer, "met">>>()({
  no: "Not met",
  yes: "Met",
  with_exceptions: "Met, with exceptions",
});

export const aiCatalogNotOfferedBy = vocabulary<Codes<At<AiCatalog.NotOffered, "by">>>()({
  team: "by your team",
  project: "by the project",
});

export const aiCatalogPlanSignInBy = vocabulary<Codes<At<AiCatalog.PlanSignIn, "by">>>()({
  program: "through the provider's own program",
  keyholder: "at the provider",
});

export const aiCatalogFactBy = vocabulary<Codes<At<AiCatalog.Fact<string>, "by">>>()({
  team: "Your team",
  provider: "The provider",
  civicsmith: "Civicsmith",
});

export const aiCatalogCheckStandingBy = vocabulary<Codes<At<AiCatalog.CheckStanding, "by">>>()({
  member: "Your own check",
  team: "Required by your team",
  project: "Required by the project",
});

export const aiCatalogListedPlanMoney = vocabulary<Codes<At<AiCatalog.ListedPlan, "money">>>()({
  none: "What it costs can't be told.",
  reported: "The provider says what it costs.",
  priced: "Worked out from the provider's prices",
});

export const aiCatalogOwnSearchGiven = vocabulary<Codes<AiCatalog.OwnSearchGiven>>()({
  none: "It does not search the web by itself here.",
  results_given: "It searches the web by itself, and what it found can be shown.",
  results_not_given: "It searches the web by itself, and its provider doesn't let what it found be shown.",
});

export const aiCatalogListedPlanKind = vocabulary<Codes<At<AiCatalog.ListedPlan, "kind">>>()({
  built_in: "Built in by your hosting provider",
  pay_per_use: "Paid by use",
  subscription: "Subscription",
});

export const aiCatalogCatalogChangeWhat = vocabulary<Codes<At<AiCatalog.CatalogChange, "what">>>()({
  allowed: "Which AIs may be used was changed.",
  check_required: "Whether a check is required was changed.",
  check_written: "A check was written.",
  check_removed: "A check was removed.",
  check_answered: "A check was answered.",
  kept_away: "Whether material is kept away from AI was changed.",
  own_ai_saved: "An AI of your team's own was saved.",
  own_ai_removed: "An AI of your team's own was removed.",
  retests_switched: "Testing again was switched on or off.",
});
export const aiCatalogNotOfferedWhy = vocabulary<Codes<At<AiCatalog.NotOffered, "why">>>()({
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

export const aiCatalogAtGatewayState = vocabulary<Codes<At<AiCatalog.AtGateway, "state">>>()({
  not_needed: "Needs no key",
  to_be_told: "Your hosting provider is being told of it.",
  told: "Added at your hosting provider",
  to_be_typed: "It has to be added at your hosting provider by hand.",
  typed: "Added at your hosting provider by hand",
});

export const aiCatalogAtGatewayBecause = vocabulary<Codes<At<AiCatalog.AtGateway, "because">>>()({
  declined: "because your team has not given Civicsmith the permission to do it",
  not_installed: "because it had no working key to your team's Cloudflare account",
  refused: "because your hosting provider did not take it",
  changed_there: "because somebody has changed there what Civicsmith added",
  put_back: "because this Civicsmith was made from your team's copy, and what the earlier one added is not in it",
});

export const aiCatalogRemoveOwnAiAtGateway = vocabulary<
  Codes<At<AnswerOf<typeof AiCatalog.removeOwnAi>, "atGateway">>
>()({
  nothing: "Civicsmith had added nothing for it at your hosting provider.",
  not_known:
    "This Civicsmith was made from your team's copy. What the earlier one added for this AI may still be at your hosting provider: if so, delete it there by hand.",
  gone: "What Civicsmith added for it at your hosting provider is deleted.",
  to_be_taken_away: "What Civicsmith added for it at your hosting provider will be deleted soon.",
  left: "What Civicsmith added for it at your hosting provider has to be deleted there by hand.",
});

export const aiCatalogUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
