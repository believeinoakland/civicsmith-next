// The words of `slice/ai-use`'s codes.

import type * as AiUse from "@civicsmith/slice-ai-use";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | AiUse.ProjectKeptAway
  | AiUse.MemberNotServed
  | AiUse.NoAccount
  | AiUse.AccountOff
  | AiUse.UseSwitchedOff
  | AiUse.UnattendedRuledOut
  | AiUse.SuggestionsOff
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
  "ai-accounts": ["no_credit", "team"],
} as const satisfies Elsewhere<Met>;

export const aiUse = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    project_kept_away: "This project keeps its material away from AI.",
    member_not_served: "The assistant can't work for this member now.",
    no_account: "Nobody has connected an account the assistant could work with.",
    account_off: "The account that pays for this is switched off.",
    use_switched_off: "The account that would pay does not pay for this kind of work.",
    unattended_ruled_out: "The provider of this account does not allow work while nobody is there.",
    suggestions_off: "Suggestions are switched off.",
    no_ai_offered: "None of the AIs this account reaches may be used for this work.",
    limit_reached: "A limit leaves the account no room for this.",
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

export const aiUseMovedFromWhy = vocabulary<Codes<At<AiUse.Chosen, "movedFrom.why">>>()({
  limit: "because a limit on the account before left no room",
  free_amount_used: "because the account before has used its free amount for today",
  no_credit: "because the account before has no credit left",
  no_ai_offered: "because the account before reaches no AI that is offered now",
  unattended_ruled_out: "because the account before may not be used while its member is away",
  down: "because the provider of the account before is not answering",
  changed: "because somebody changed which account pays",
});

export const aiUseAiAttentionAbout = vocabulary<Codes<At<AiUse.AiAttention, "about">>>()({
  limit: "A limit leaves no room for more of what it covers.",
  stopped: "An account was stopped, because it would have cost your hosting account money.",
  alert: "Use, with anything set aside for it, came to an amount you asked to be told of.",
  no_credit: "An account has no credit left.",
  free_amount_used: "The free amount is used up for today.",
  exploring: "Something to explore today",
  loan_limit: "A limit on a loan leaves no room for more of what it covers.",
  limit_unmeasurable: "A limit can't be measured any more.",
  objection: "An account's AI objected when it was told how the account is used.",
  looks_on: "It pays for looking through documents kept to certain projects.",
  reconnect: "It has to be connected again.",
  warning_changed: "A warning has changed.",
  ai_ending: "An AI is ending.",
  plan_ending: "A plan is ending.",
  another_model: "Another model answered than the one chosen.",
  term: "A provider's new term takes effect soon.",
  left_list: "It left the list.",
  project_without: "A project you work in has no account of its own any more.",
  account_removed: "An account was removed.",
  list_old: "The list of AIs is out of date.",
  no_list: "There is no list of AIs.",
  test_done: "A test is finished.",
  retests_off: "Testing again is switched off.",
  gateway_name: "An AI of your team's own needs the name you give it at your hosting provider.",
  left_at_gateway:
    "Something Civicsmith made at your hosting provider for a removed AI has to be deleted there by hand.",
});
