// The words of `slice/docket-inbox`'s codes, and of the fields its refusals tell. What whoever gives a response is told
// before they give it is read by them on the case's docket and by the member who files a response for somebody, so it
// speaks of whoever sends it; the rest of what a sender is told speaks to them.

import type * as DocketInbox from "@civicsmith/slice-docket-inbox";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which field it is about. The contract has no type of them. */
type Told =
  | "case"
  | "contact"
  | "demand"
  | "demand_kind"
  | "document"
  | "edition"
  | "name"
  | "order"
  | "reason"
  | "summary"
  | "why";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | DocketInbox.SenderClaims
  | DocketInbox.SenderTold
  | DocketInbox.ClaimSetAsideFor
  | At<DocketInbox.ResponseSuggestion, "kind">
  | At<DocketInbox.DocketInboxPlace, "at">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  docket: ["case", "document", "edition", "reaction", "reason", "response", "statement", "summary"],
} as const satisfies Elsewhere<Met>;

export const docketInbox = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    contact: "How to reach the sender",
    demand: "The demand",
    demand_kind: "The kind of demand",
    name: "The name",
    order: "The court order",
    why: "Why this seems to be a response",
    subject: "Somebody the case is about",
    holder: "Somebody the team gave the right to have their responses listed",
    other: "Somebody else",
    subject_is_listed:
      "A response from somebody the case is about, or from somebody given the same right, is always listed.",
    withdrawal_is_told:
      "If whoever sent such a response takes it back before it is listed, the docket still says that a response came and was withdrawn, and on which day, without their name or any of its text. Where the case is about one person or body alone, and nobody else was given the same right, readers can tell whose it was.",
    stays_listed: "Once a response is listed it stays there, even if whoever sent it takes it back.",
    tell_us_to_take_back:
      "Whoever sends a response can take it back by writing to the team in any way, saying which one they mean; the number they are given helps. It can still be listed before somebody has read that.",
    listed_whole: "Your response is published whole, as you send it and under the name you give, or not at all.",
    team_decides: "Any other response is listed only if the team chooses to.",
    only_you_redact:
      "Only you can leave something out of your response. The team may decline one that comes with parts blacked out.",
    private_person:
      "If your response names a private person, it is listed as received, with its date, your name and the reason, and without its text. You can send it again without that name.",
    home_details:
      "If a person's home address or phone number is in it, yours too, your response is listed as received, without its text. An office's is fine. You can send it again without that.",
    sold_standard:
      "If a whole copy of a standard that is sold is in it or attached to it, or a member finds that it makes one up with responses of yours listed before, your response is listed as received, without its text. Quoting from one is fine. You can send it again without the copy.",
    photo_details:
      "If it is published, what you send goes just as you send it. A photo may tell where and when it was taken, and a document who wrote it.",
    contact_stays: "How to reach you is seen by the team's members and never published.",
    not_evidence: "A response changes no finding by itself.",
    not_from_them: "It is not from the person it says it is from.",
    no_response: "It is no response to this case.",
    file_stayed: "Its file stayed behind when the team's copy was put back.",
    sent_before: "They sent the same before, that was filed, and they haven't taken it back.",
    suggestion: "A suggestion",
    claim: "Why something sent was not taken as a response",
  },
  ELSEWHERE,
);
