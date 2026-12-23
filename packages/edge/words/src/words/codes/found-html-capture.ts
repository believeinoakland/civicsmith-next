// The words of `found/html-capture`'s codes.

import type * as HtmlCapture from "@civicsmith/found-html-capture";
import { type At, type Codes, type Elsewhere, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | HtmlCapture.PartReason
  | HtmlCapture.RefusedScheme
  | HtmlCapture.Unresolvable
  | HtmlCapture.RefusedLocator
  | HtmlCapture.PageTooLarge
  | HtmlCapture.TooManyReferences
  | HtmlCapture.TooManyLinks
  | HtmlCapture.PartKind
  | HtmlCapture.LinkType
  | At<HtmlCapture.Origin, "origin">
>;

/** Codes of other packages among them, by the vocabulary that has their words. */
const ELSEWHERE = {
  recognisers: ["outside_the_document", "collapsed_srcset_family"],
} as const satisfies Elsewhere<Met>;

export const htmlCapture = vocabulary<Met, Record<never, never>, typeof ELSEWHERE>()(
  {
    source_refused: "The site refused to give it.",
    fetch_failed: "It could not be fetched.",
    too_large: "It is too large.",
    cap_reached: "The page has more parts than are fetched.",
    budget_exhausted: "The page's parts together are larger than is kept.",
    deferred: "It is left for later.",
    platform_limit: "It was more than could be fetched at once.",
    refused_scheme: "Its address is not a web address.",
    unresolvable: "Its address can't be read.",
    refused_locator: "Its address leads somewhere Civicsmith does not go.",
    stylesheet: "Style sheet",
    "css-asset": "Picture or font used by a style sheet",
    font: "Font",
    icon: "Icon",
    image: "Picture",
    media: "Sound or video",
    script: "Script",
    page_too_large: "The page is too large.",
    too_many_references: "The page has too many parts.",
    too_many_links: "The page has too many links.",
    anchor: "A place on the same page",
    intra: "A page of the same site",
    refused: "An address Civicsmith does not go to",
    same_host: "The same site",
    same_site: "Another part of the same site",
    third_party: "Another site",
    unknown: "Unknown",
  },
  ELSEWHERE,
);
