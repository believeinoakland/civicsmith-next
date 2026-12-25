// The words of `intake/review`'s codes.

import type * as Review from "@civicsmith/intake-review";
import { type AnswerOf, type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<Review.AddressVersion, "by">
  | Review.LinkVerdict
  | Review.ReleaseCaution
  | Review.GradeTooLow
  | Review.NeverInABatch
  | Review.AttestationsUnverified
  | At<Review.AsideAct, "act">
  | At<Review.StandingEntry, "did">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  capture: ["captured", "weighed", "graded", "released", "retired"],
} as const satisfies Elsewhere<Met>;

export const review = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    publisher: "from its publisher",
    archive: "from a web archive",
    stated: "the address is only stated",
    no_address: "with no address",
    contemporaneous: "The version the page pointed at",
    superseded: "A later version than the page pointed at",
    undetermined: "Undetermined",
    grade_too_low: "Its grade is below B.",
    never_in_a_batch: "It is crucial or contested, so it is released by itself, never together with others.",
    attestations_unverified: "It is crucial or contested, and you did not confirm what members have vouched for.",
    neither_co_attested_nor_corroborated: "Nobody else has vouched for it, and nothing else supports it.",
    never_weighed: "Nobody has said how much rests on it.",
    page_incomplete: "Some parts of the page are missing.",
    shell: "Only the frame of the page was captured, without its text.",
    set_aside: "Set aside",
    restored: "Taken up again",
  },
  ELSEWHERE,
);

export const reviewOriginBy = vocabulary<Codes<At<AnswerOf<typeof Review.originsDeclared>, "origin.by">>>()({
  declaration: "because a member said so",
  address: "by the address it came from",
});

export const reviewFurnitureBasis = vocabulary<Codes<At<Review.Furniture, "basis">>>()({
  pages: "because it stands on many pages alike",
  place: "by where it stands",
  member: "because a member said so",
});

export const reviewPageLinkPartition = vocabulary<Codes<At<Review.PageLink, "partition">>>()({
  refused: "To an address Civicsmith does not go to",
  deferred: "Left for later",
  inside: "On this page",
  alongside: "On the same site",
});

export const reviewVerdictBasis = vocabulary<Codes<Review.VerdictBasis>>()({
  archive: "by a web archive",
  timestamp: "by a timestamp",
  watched: "because the address was watched all that time",
  both_sides: "because copies from before and after are the same",
});

export const reviewNotInAbatch = vocabulary<Codes<Review.NotInABatch>>()({
  crucial: "It is crucial.",
  contested: "It is contested.",
  contested_unread: "It can't be told whether it is contested.",
});

/** Why a document was brought in: each says where its reason is. */
export const reviewWhyBroughtIn = vocabulary<Codes<Review.WhyBroughtIn>>()({
  given: "A member gave a reason for bringing it in.",
  asked_for: "It came in under a request that a member made for its address, which is its reason.",
  with_a_case: "It came with a case that your team brought in, which is its reason.",
  none_yet: "Nobody has given a reason yet for bringing this one in.",
  none_needed: "It needs no reason, as far as you can see.",
  cannot_be_told: "Whether it needs a reason can't be told.",
});
