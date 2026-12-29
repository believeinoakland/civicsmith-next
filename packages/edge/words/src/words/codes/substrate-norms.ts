// The words of `substrate/norms`'s codes.

import type * as NormBinding from "@civicsmith/substrate-norm-binding";
import type * as Norms from "@civicsmith/substrate-norms";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Norms.SourceMatch, "differs">
  | At<Norms.SourceMatch, "why">
  | At<Norms.Held, "state">
  | Norms.CopyKind
  | At<Norms.PassageStanding, "newerCapture">
  | At<Norms.InForceReason, "excludedBy">
  | At<Norms.InForceReason, "boundNotStated">
  | Norms.HeldState
  | Norms.Force
  // The word that `substrate/norm-binding` takes from here.
  | Extract<At<NormBinding.Binding, "answer">, "benchmark">
  | At<Norms.KnownThrough, "as">
  | Norms.Comparator
  | Norms.RelationRole
  | Norms.RefusedPart
>;

export const norms = vocabulary<Met>()({
  kind: "of another kind",
  issuer: "from somebody else",
  no_source_matches: "because the places your team works in name no such source",
  profiles_withheld: "because the places your team works in disagree",
  no_profile_active: "because your team has chosen no place to work in yet",
  text: "Its text is held.",
  cited: "Cited, not seen",
  not_found: "Looked for, not found",
  official: "Official copy",
  codifier: "Copy from the publisher of the code",
  in_force: "In force",
  draft: "Draft",
  superseded: "Replaced",
  production: "Copy handed over on request",
  vendor_model: "Model text from a vendor",
  undetermined: "Undetermined",
  held: "A newer copy is held.",
  none: "There is no newer copy.",
  unread: "A newer copy has not been read yet.",
  start: "when it began",
  end: "when it ended",
  requires: "Requires",
  recommends: "Recommends",
  allows: "Allows",
  mandatory: "Required",
  discretionary: "At the discretion of {holder}",
  benchmark: "Benchmark · not binding on {body}",
  retrieved: "as last captured",
  stated: "as its source says",
  at_least: "At least",
  at_most: "At most",
  within: "Within",
  amends: "Amends",
  repeals: "Repeals",
  renumbers: "Renumbers",
  recodifies: "Moves to another place in the code",
  refers_to: "Refers to",
  defines: "Defines a word in",
  excepts: "Makes an exception to",
  implements: "Carries out",
  incorporates: "Takes in",
  citation: "Citation",
  reason: "Reason",
  issuer_name: "Who issued it",
  search_place: "Place searched",
  search_request: "Request for records",
  passage: "The part's passage",
  requirement: "What the part requires",
  from: "The rule the relation starts from",
  to: "The rule the relation leads to",
  whole_text: "The rule's text",
  portion_passage: "The passage of the part named",
});

export const normsInForceAnswerAnswer = vocabulary<
  Codes<At<Norms.InForceAnswer, "answer">>,
  Record<never, never>,
  { norms: readonly ["undetermined"] }
>()(
  {
    in_force: "In force",
    not_in_force: "Not in force",
    overridden: "Overridden by another rule",
  },
  { norms: ["undetermined"] },
);
