// The words of `slice/guides`'s codes.

import type * as Guides from "@civicsmith/slice-guides";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Guides.GuideBody, "purpose">
  | At<Guides.DocumentKind, "by">
  | At<Guides.GuideOrigin, "from">
  | At<Guides.GuideStanding, "state">
  | At<Guides.GuidePlace, "field">
  | Guides.WithheldFromAssistant
  | Guides.ProcedureLabel
  | At<Guides.ProfileGuides, "state">
  | At<Guides.ProfileGuide, "status">
  | At<Guides.ProcedureSaid, "procedure">
>;

export const guides = vocabulary<Met>()({
  reading: "For reading documents",
  procedure: "For a procedure",
  recognized: "A kind of document Civicsmith recognizes",
  named: "A kind of document a member named",
  civicsmith: "Comes with Civicsmith",
  member: "Written by a member",
  another_team: "From another team",
  library: "In Civicsmith's library",
  own: "Your own",
  copy: "A copy of another team's",
  team: "Your team's",
  retired: "Retired",
  document: "A document",
  action: "An action",
  loosens_rules: "Some of its words would loosen a rule the assistant always keeps.",
  language_unlisted:
    "The assistant isn't given this guide, because its check can't read the language it's written in. You can use it as ever.",
  rules_unread: "Whether its words fit the assistant's rules can't be told just now.",
  legal_information_not_legal_advice: "This is information about the law. It is not legal advice.",
  held: "Held",
  undetermined: "Undetermined",
  missing: "Missing",
  none_needed: "None is needed",
  not_given: "Not given",
  researched: "Researched",
  ruled: "Decided by the makers of Civicsmith",
  followed: "This guide was followed.",
  none: "No guide was followed.",
  route: "What to do",
  where: "Where",
  after: "After what",
  citation: "Source",
  label: "Name",
  lookFor: "What to look for",
  expect: "What to expect",
});

export const guidesSharedFor = vocabulary<Codes<Guides.SharedFor>>()({
  civicsmith: "For Civicsmith's library",
  another_team: "For another team",
});

export const guidesGuideActDid = vocabulary<Codes<At<Guides.GuideAct, "did">>>()({
  withdrawn: "Taken back",
  retired: "Retired",
  written: "Written",
  adopted: "Taken up by the team",
  shared: "Shared",
  taken_in: "Brought in",
  text_expunged: "Words were removed for good.",
});
