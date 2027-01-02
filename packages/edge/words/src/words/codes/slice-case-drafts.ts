// The words of `slice/case-drafts`'s codes.

import type * as CaseDrafts from "@civicsmith/slice-case-drafts";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** What a refusal tells as a fact of its own: which text of an entry it is about, and what is wrong with it. The contract
 *  has no type of them. `slice/review-copies` passes them on, said to be this package's. */
type Told =
  | "to"
  | "for"
  | "what"
  | "why"
  | "explanation"
  | "name"
  | "team"
  | "work_title"
  | "address"
  | "sentences"
  | "exclusions"
  | "blank"
  | "several_lines"
  | "not_plain"
  | "contact"
  | "has_the_name"
  | "person_title"
  | "person_fact"
  | "beside"
  | "findings"
  | "open_words"
  | "open_says"
  | "open_shown"
  | "unsettled_on"
  | "to_come";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | Told
  | CaseDrafts.DraftPart
  | At<CaseDrafts.DraftCite, "to">
  | CaseDrafts.DraftStatedAs
  | At<CaseDrafts.DraftStands, "as">
  | At<CaseDrafts.Drafting, "is">
  | CaseDrafts.AccountFraming
  | At<CaseDrafts.DraftingAsked, "is">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  "case-document": [
    "fact",
    "question",
    "opinion",
    "own_reason",
    "title",
    "addressed",
    "area",
    "findings",
    "account",
    "left_out",
    "says",
    "why_this_subject",
    "scope",
    "acknowledgment",
    "what_changed",
    "people",
    "related_work",
    "comments",
    "exclusions",
  ],
} as const satisfies Elsewhere<Met>;

export const caseDrafts = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    disclosures: "The team's explanations",
    rules: "Rules set beside an act",
    timeline_out: "Events left out of the timeline",
    person_facts: "Facts about people that this case gives",
    person_fact: "Which fact",
    beside: "Why they are named beside such a fact",
    offices: "Phone numbers, street addresses and email addresses of offices",
    to: "Whom it is addressed to",
    for: "What it is for",
    what: "What is left out",
    why: "Why",
    explanation: "The team's explanation",
    name: "Name",
    person_title: "The title that stands in place of the name, or beside it",
    team: "Team",
    work_title: "Title of the work",
    address: "Address",
    sentences: "Sentences",
    open_words: "Words of the rule that are open",
    open_says: "What is said of the open words",
    open_shown: "What shows it",
    unsettled_on: "The day on which nothing the team held settled the words",
    to_come: "That day hasn't come yet.",
    blank: "It is empty.",
    several_lines: "It has to be on one line.",
    not_plain: "It holds a character that can't be shown.",
    contact: "It holds a phone number or a street address.",
    has_the_name: "It holds the name that it stands for.",
    finding: "A finding",
    leg: "Something a finding rests on",
    material: "A document or other material",
    calculation: "A calculation",
    timeline: "The timeline",
    action: "An action",
    determination: "A determination",
    outcome: "An outcome",
    level: "A level of searching",
    look: "A search",
    exclusion: "Something left out",
    lens: "The declared bias",
    contradiction: "A contradiction",
    previous_edition: "The previous edition",
    commentary: "Commentary",
    narrative: "Narrative",
    new_case: "A new case",
    next_edition: "The next edition",
    published: "Published",
    flags: "Sentences to look at again",
    in_time: "In the order things happened",
    by_question: "Question by question",
    by_rule: "Rule by rule",
  },
  ELSEWHERE,
);

export const caseDraftsLastChangeWhat = vocabulary<Codes<At<CaseDrafts.LastChange, "what">>>()({
  words: "Its words changed.",
  evidence: "Its evidence changed.",
  comment: "Somebody commented.",
  acknowledgment: "Somebody wrote that they read what it leaves out.",
  case: "Its case changed.",
});
