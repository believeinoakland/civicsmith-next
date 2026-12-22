// The contract of `found/html-capture`: what a captured page needs in order to be shown as it looked, worked out over
// bytes already fetched. It reads a page's markup for the parts it names (stylesheets, images, fonts, media, scripts),
// plans which of them a capture fetches and in what order, records what became of each, and makes the render
// companion: the derived copy of the page whose every part reference names a held capture by its digest and whose
// links cannot leave the record unaided. It also reads what a listing page lists. It never fetches, hashes or stores: the caller does each fetch the plan asks
// for and reports its outcome. Pure: no storage, no clock, no words; a refusal is a returned code.

import type { NotFetched } from "@civicsmith/found-recognisers";
import type { BoundKey } from "@civicsmith/found-runtime-limits";
import {
  classifyReference as classifyReferenceImpl,
  fragmentOf as fragmentOfImpl,
  normalizeAddress as normalizeAddressImpl,
  normalizeCitation as normalizeCitationImpl,
  originOf as originOfImpl,
} from "./src/address.ts";
import { captureLimits as captureLimitsImpl, pageBounds as pageBoundsImpl } from "./src/limits.ts";
import {
  linkTypes as linkTypesImpl,
  linkWrapper as linkWrapperImpl,
  readLinkWrapper as readLinkWrapperImpl,
} from "./src/links.ts";
import { linkTextMax as linkTextMaxImpl, readListing as readListingImpl } from "./src/listing.ts";
import { asksPassword as asksPasswordImpl } from "./src/password.ts";
import {
  beginCapture as beginCaptureImpl,
  finishCapture as finishCaptureImpl,
  manifestOf as manifestOfImpl,
  nextFetch as nextFetchImpl,
  planJson as planJsonImpl,
  readPlan as readPlanImpl,
  resumeCapture as resumeCaptureImpl,
  settleFetch as settleFetchImpl,
} from "./src/plan.ts";
import {
  fetchPolicy as fetchPolicyImpl,
  fetchPriority as fetchPriorityImpl,
  partFetchSpread as partFetchSpreadImpl,
  reusableKinds as reusableKindsImpl,
  reuseDecision as reuseDecisionImpl,
} from "./src/policy.ts";
import {
  lazyBackgroundAttributes as lazyBackgroundAttributesImpl,
  lazyImageAttributes as lazyImageAttributesImpl,
  scanPage as scanPageImpl,
  srcsetCandidates as srcsetCandidatesImpl,
} from "./src/scan.ts";

// ---- the parts a page names ----

/** What kind of thing a part is, which decides whether it is fetched and in what order. */
export type PartKind =
  /** A stylesheet: a `<link rel=stylesheet>`, a preload as a style, or an `@import` target. */
  | "stylesheet"
  /** Something a stylesheet or a `style` attribute names with `url()`, or a lazy attribute as a background. */
  | "css-asset"
  /** A font preloaded by the page. */
  | "font"
  /** A page icon. */
  | "icon"
  /** An image: `<img>`, a picture's source, an image input, an SVG image or use, a poster. */
  | "image"
  /** A video, an audio, a rendition of either, or a text track. */
  | "media"
  /** A script the page loads: held because it was served, never referenced by the companion. */
  | "script";

/** Where in the page a reference was found: the document's own body, or the site's furniture around it. */
export type Region = "body" | "furniture";

/** One candidate of a `srcset`: its address and the descriptor after it, empty where none was written. */
export interface SrcsetCandidate {
  readonly url: string;
  readonly descriptor: string;
}

/** A `srcset` family a reference belongs to: how many candidates it has, and whether this one was collapsed into the
 *  largest, which alone is fetched. */
export interface SrcsetFamily {
  readonly size: number;
  readonly collapsed: boolean;
}

/** A reference a page makes to a part it needs: the address as the page gives it (its character references decoded,
 *  trimmed), its kind, the element and
 *  attribute it was found in (`img[src]`, `link[rel=stylesheet]`, `style`), its region and the basis of that region
 *  (`<nav>`, `role=navigation`, `<article>`, or `default` where no region was open), and its `srcset` family. */
export interface Reference {
  readonly ref: string;
  readonly kind: PartKind;
  readonly where: string;
  readonly region: Region;
  readonly regionBasis: string;
  readonly family?: SrcsetFamily;
}

/** A link the page's furniture carries: the `href` as the page gives it (decoded, trimmed) and the basis of the first furniture region it
 *  was met in. */
export interface ChromeLink {
  readonly href: string;
  readonly basis: string;
}

/** A page read for its parts: every reference in document order, and every link that sits in furniture anywhere on
 *  the page, once each. */
export interface PageScan {
  readonly ok: true;
  readonly references: readonly Reference[];
  readonly chrome: readonly ChromeLink[];
  /** How many link `href`s the page carries, counted against the links bound. */
  readonly links: number;
}

/** The page is larger, in UTF-8 bytes, than its bound, and is not read. */
export type PageTooLarge = "page_too_large";
/** The page names more parts than the references bound allows, and is not planned. */
export type TooManyReferences = "too_many_references";
/** The page carries more links than the links bound allows, and is not planned. */
export type TooManyLinks = "too_many_links";

/** Why a page is not read: the code, the measured size or count, and the bound with its key. */
export interface PageRefusal {
  readonly ok: false;
  readonly code: PageTooLarge | TooManyReferences | TooManyLinks;
  readonly size: number;
  readonly bound: number;
  readonly key: BoundKey;
}

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
/**
 * Reads a page's markup, decoded to text, for every reference it makes to a part it needs, and for the links its
 * furniture carries, as HTML's tokenizer reads it. Comments and the text of raw-text elements (scripts, styles, titles,
 * text areas) are not markup, and a template's content names no part; a reference to a bare `#fragment` names a part of
 * the page itself and is not a part. A `noscript` is raw text as HTML reads it where scripts run, and that text is read
 * once more as markup, as a browser without scripts reads it, for its parts and links alone: every reference in it is a
 * reference of the page (its `where` begins `noscript `), counted against the same bounds, and it opens no region and
 * sets no base. On an `<img>` or a `<source>`, each of `lazyImageAttributes` names a part as `src` or `srcset` does (a
 * `srcset`-form value a family of its own), unless its value names no address (a switch or a word, a number, a bare
 * `#`, a `{{template}}` never filled in); on any element, a raw-text one too, each of `lazyBackgroundAttributes` names
 * css-assets, as a `style` attribute does. A `srcset` family keeps its largest candidate and marks the rest collapsed.
 * Furniture is `<nav>`, `<header>`, `<footer>`, `<aside>` or a landmark role saying the same; a role outranks an
 * element's name, and inside `<article>` or `<main>` everything is the body's. Work is linear in the page. A page over
 * its size bound, or naming more parts or links than the bounds allow, is refused.
 */
export const scanPage: (html: string) => PageScan | PageRefusal = scanPageImpl;

// canon:vvhtje — Render companion
/** The attributes from which a lazy-loading script fills an `<img>`'s or a `<source>`'s `src` (form `src`) or `srcset`
 *  (form `srcset`) when the picture comes into view: `data-src`, `data-lazy-src`, `data-original`, `data-lazy`,
 *  `data-lazyload`, `data-echo`, `data-defer-src`, `data-actualsrc`; `data-srcset`, `data-lazy-srcset`,
 *  `data-original-srcset`, `data-lazyload-srcset`. The companion runs no script, so the capture reads them itself. A
 *  value names an address where it starts at a scheme or a `/`, `./` or `../`, ends in a file extension or carries a
 *  query, or is a relative path (`photos/12`); a word, a number, a ratio, a bare `#` or a `{{template}}` names none. The
 *  native `loading="lazy"` needs nothing: its `src` names the picture. */
export const lazyImageAttributes: Readonly<Record<string, "src" | "srcset">> = lazyImageAttributesImpl;

// canon:vvhtje — Render companion
/** The attributes from which a lazy-loading script fills any element's background image. Form `background`, one address
 *  or a CSS image value holding `url( … )` or `image-set( … )`: `data-bg`, `data-bg-hidpi`, `data-bg-multi`,
 *  `data-bg-multi-hidpi`, `data-bg-src`, `data-background`, `data-background-image` (which may part several addresses
 *  by commas), `data-lazy-bg`, `data-lazy-background`. Form `srcset`, a candidate list or an `image-set`'s, its
 *  addresses in `url( … )` or quoted, alternatives for other screens parted by ` | `, each a family of its own:
 *  `data-bgset`, `data-bg-set`, `data-background-image-set`. A value that is a word, a number, a colour, a gradient,
 *  settings or a `{{template}}` never filled in names no picture: outside `url( … )` and `image-set( … )`, an address
 *  starts at a scheme or a `/`, `./` or `../`, ends in a file extension, or carries a query. A relative path with none
 *  of these (`banners/12`) is not read, since a theme's words look the same (`bg-black/50`). */
export const lazyBackgroundAttributes: Readonly<Record<string, "background" | "srcset">> = lazyBackgroundAttributesImpl;

/** The candidates of a `srcset` value by HTML's own rule: an address runs to whitespace, so it may hold commas, and
 *  only the descriptor after it ends at a comma outside parentheses. Empty addresses are left out. */
export const srcsetCandidates: (value: string) => readonly SrcsetCandidate[] = srcsetCandidatesImpl;

/** Takes a page's markup, decoded to text, and returns whether it has a field for a password, by which a page served in
 *  a document's place is told for one that asks for a sign-in. It is read from the fields a browser would show, one in
 *  a template or a `noscript` or marked `hidden` left out, and never from the page's words. A page that shows a field
 *  so beside its own matter, as a site's furniture may, has one too, and a page that asks for the name first has none;
 *  what a script would add is not seen. Work is linear in the page. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export const asksPassword: (html: string) => boolean = asksPasswordImpl;

// ---- addresses ----

/** Whether the caller will let an absolute address be fetched: the same fence that guards the page's own address. */
export type Fence = (url: string) => boolean;

/** A scheme other than `http:` or `https:`, such as `javascript:` or `data:`, read from the parsed address. */
export type RefusedScheme = "refused_scheme";
/** The reference does not resolve to an address against its base: the same text fails so every time, so it is final. */
export type Unresolvable = "unresolvable";
/** The address resolved, but the fence refused it. */
export type RefusedLocator = "refused_locator";

/** A reference resolved and fenced: the absolute address without its fragment, or why it will not be carried. */
export type Classified =
  | { readonly ok: true; readonly url: string }
  | { readonly ok: false; readonly code: RefusedScheme; readonly scheme: string; readonly url: string }
  | { readonly ok: false; readonly code: Unresolvable; readonly final: true; readonly url: string }
  | { readonly ok: false; readonly code: RefusedLocator; readonly url: string };

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
/** Resolves a reference against the address it is relative to and fences it. Never throws on the reference's text. */
export const classifyReference: (ref: string, base: string, fence: Fence) => Classified = classifyReferenceImpl;

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
/**
 * The form two addresses are compared in: scheme and host lower-cased, the default port and the fragment dropped, the
 * query's parameters sorted as written (never re-encoded). A path's case, a trailing slash and every parameter are
 * kept. Text that is not an address is returned trimmed. Never throws.
 */
export const normalizeAddress: (url: string) => string = normalizeAddressImpl;

// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
/** The form a citation is compared in: the normalized address with the trimmed fragment kept where it is not empty, so
 *  two links into different parts of one document are two citations. Never throws. */
export const normalizeCitation: (url: string) => string = normalizeCitationImpl;

/** The trimmed fragment an address names, or null where it names the whole document. */
export const fragmentOf: (url: string) => string | null = fragmentOfImpl;

/** Whose an address is beside the page: the same host, the same site (approximately: the last two labels of the
 *  host, so a public suffix of two labels reads as one site; an IP address is a site of its own), another party's, or
 *  unknown when it does not parse or names no host. */
export type Origin =
  | { readonly origin: "same_host"; readonly host: string }
  | { readonly origin: "same_site"; readonly host: string; readonly approximate: true }
  | { readonly origin: "third_party"; readonly host: string }
  | { readonly origin: "unknown"; readonly host: null };

/** The origin of an absolute address beside the page's host, compared without case. */
export const originOf: (url: string, baseHost: string | null) => Origin = originOfImpl;

// ---- what a listing lists ----

/** What a listing is, told by its first element: a web page of links; a feed (`rss`, `RDF` or `feed`); a sitemap
 *  (`urlset`); or an index of sitemaps (`sitemapindex`), whose entries are more sitemaps and no documents. A feed may
 *  hold only what is latest, so an entry gone from one is no sign that its document is. */
export type ListingForm = "page" | "feed" | "sitemap" | "sitemap_index";

/** One link of a page, item of a feed or entry of a sitemap, in the listing's order; one address may be listed twice.
 *  `url` is absolute, on the web, without its fragment; the caller fences it. `text` is its words, spaces run together:
 *  a page's link as it shows, the text of an image in it among them, else the label or title it carries; an item's
 *  title; `null` where it has none, as in every sitemap. `cut` is whether the words went on past `linkTextMax`.
 *  `region` is where a page's link stands and `regionBasis` what says so, as `Reference` has them. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export interface ListingEntry {
  readonly url: string;
  readonly text: string | null;
  readonly cut: boolean;
  readonly region: Region;
  readonly regionBasis: string;
}

/** The most characters kept of one entry's words. */
// canon:1080ds — A sweep's term is one bounded line, a literal or a safe regular expression, matched in linear time
export const linkTextMax: number = linkTextMaxImpl;

/** A listing read whole. `leftOut` counts what it lists that cannot be followed: an item with no address, an address
 *  of another scheme (`mailto:`), one that does not resolve, and one longer than 8,192 characters. One that names an
 *  entity the text declares for itself does not resolve, nor does a relative one whose base is longer than 1,024
 *  characters without its query. An entry never closed is listed by what was read whole in it, and one that stands in
 *  a part of it never closed either is counted as having no address. `endless` is whether
 *  a feed or sitemap stops before its first element closes, as a file cut short does, so that more may have been
 *  listed; of a page it is never said, since a page's markup need not close. */
export interface Listing {
  readonly ok: true;
  readonly form: ListingForm;
  readonly entries: readonly ListingEntry[];
  readonly leftOut: {
    readonly no_address: number;
    readonly refused_scheme: number;
    readonly unresolvable: number;
    readonly too_long: number;
  };
  readonly endless: boolean;
}

/** The text holds no element, or it is XML of a kind that is no listing: nothing is known of what it lists. */
export type NotAListing = "not_a_listing";

/** Why a listing is not read. */
export type ListingRefusal =
  PageRefusal | { readonly ok: false; readonly code: NotAListing } | { readonly ok: false; readonly code: BaseInvalid };

/**
 * Reads what a listing page lists: its markup decoded to text, and the address it was served at, which relative
 * addresses resolve against. A page's links are its `<a>` and `<area>` elements with an `href`, a `noscript`'s among
 * them, as a browser running no script shows them; a link into the page itself (`#top`), one in a template and one a
 * script would write are none. A page's first `<base href>` that names a web address stands in for its own address, and so,
 * in a feed or sitemap, does an `xml:base` for what stands in its element. An item's address is its `link`: the text, or
 * an `href`, of several the first that is `rel="alternate"` or names no `rel`, else the first; with no `link`, a `guid`
 * that is a web address and does not say `isPermaLink="false"`. An entry quoted in another's text is none. It is read
 * within `pageBounds`, whatever its form, its entries counted against the links bound, or a sitemap's own, and refused
 * past one, never read in part. It follows nothing. Work is linear in the text. Never throws.
 */
// canon:vvbs2x — A sweep follows one hop from its listing pages, stays in scope, and only the instance fetches for it
// canon:b3kt11 — A member may follow a whole policy portal, within each site's terms
export const readListing: (listing: { readonly text: string; readonly base: string }) => Listing | ListingRefusal =
  readListingImpl;

// ---- what is fetched ----

/** Whether a reference is fetched: yes because it lays the page out, was served with it or is in the document;
 *  no with the code saying why it is not the document's. */
export type Policy =
  | { readonly fetch: true; readonly why: "layout" | "served_with_the_page" | "in_the_document" }
  | { readonly fetch: false; readonly code: NotFetched };

// canon:6zw72x — A document has three kinds of region: evidentiary, presentational and mechanical
/**
 * Whether a capture fetches a reference: a collapsed `srcset` candidate never; stylesheets, their assets, fonts and
 * icons always, whatever their region or origin; another party's script, image or media never; the page's own
 * scripts always; an image or media in furniture never; the rest, in the document, always.
 */
export const fetchPolicy: (reference: Reference, origin: Origin["origin"]) => Policy = fetchPolicyImpl;

/** The order a reference is fetched in, lowest first: stylesheets, then their assets and fonts, icons, images, media,
 *  and scripts last; within one kind the body's before furniture's. Equal values keep discovery order. */
export const fetchPriority: (reference: Pick<Reference, "kind" | "region">) => number = fetchPriorityImpl;

// ---- reusing what a host served before ----

/** The kinds whose bytes may stand in from an earlier capture of the same host: furniture, never evidence. */
export const reusableKinds: readonly PartKind[] = reusableKindsImpl;

/** What the record holds of an address on the page's host: its digest and size, its content type, the distinct pages
 *  it was seen on (and the earlier captures that name no page), when and by which capture it was last fetched, and
 *  since when it has been stable, each instant an ISO 8601 text. */
export interface KnownAsset {
  readonly sha256: string;
  readonly size?: number;
  readonly contentType?: string;
  readonly documents?: number;
  readonly documentsUndetermined?: number;
  readonly lastFetched?: string;
  readonly lastFetchedBy?: string | null;
  readonly stableSince?: string;
  readonly changes?: number;
}

/** Why an earlier capture's bytes do not stand in. */
export type NoReuse =
  /** The record holds nothing for the address. */
  | "not_seen_before"
  /** The part is evidence, which is always fetched. */
  | "evidence_is_always_fetched"
  /** The address was seen on fewer pages than the floor. */
  | "not_yet_shared_across_documents"
  /** Only captures that name no page could lift it over the floor. */
  | "shared_across_documents_undetermined"
  /** The record does not say when it was last fetched. */
  | "no_fetch_record"
  /** It was last fetched longer ago than the window. */
  | "last_seen_served_too_long_ago";

/** Whether an earlier capture's bytes stand in: with how long ago they were fetched, how long they have been stable
 *  (null where unknown) and how often they changed; or why not, with the age where that was the reason. */
export type ReuseDecision =
  | {
      readonly reuse: true;
      readonly fetchedAgeMs: number;
      readonly stableForMs: number | null;
      readonly changes: number;
    }
  | { readonly reuse: false; readonly why: NoReuse; readonly ageMs?: number };

/** The instant the decision is made, in milliseconds, with the window (24 hours when left out) and the floor of
 *  distinct pages (2 when left out). */
export interface ReuseOptions {
  readonly now: number;
  readonly freshWindowMs?: number;
  readonly minDocuments?: number;
}

/**
 * Whether the bytes the record holds for an address stand in for a fetch now: only for a reusable kind, seen on at
 * least the floor of distinct pages, and last fetched within the window of `now`. A reused part says so on its record.
 */
export const reuseDecision: (
  reference: Pick<Reference, "kind">,
  known: KnownAsset | null,
  options: ReuseOptions,
) => ReuseDecision = reuseDecisionImpl;

// ---- the plan of a capture ----

/** How much a capture will spend: fetches (`count`), bytes of one part (`partBytes`), bytes of all parts
 *  (`budgetBytes`), and the depth to which stylesheets are read (`cssDepth`: the page is 0, what it names 1, and a
 *  stylesheet at the depth is captured but not read). */
export interface CaptureLimits {
  readonly count: number;
  readonly partBytes: number;
  readonly budgetBytes: number;
  readonly cssDepth: number;
}

/** The most a capture spends, frozen; a caller may set any limit lower, never higher. */
export const captureLimits: CaptureLimits = captureLimitsImpl;

/** The bounds a page is read within: its UTF-8 bytes, how many references and links it may carry, and how many entries a
 *  sitemap may, each with the key of the reading ceiling it is. */
export interface PageBounds {
  readonly bytes: { readonly bound: number; readonly key: BoundKey };
  readonly references: { readonly bound: number; readonly key: BoundKey };
  readonly links: { readonly bound: number; readonly key: BoundKey };
  readonly sitemapEntries: { readonly bound: number; readonly key: BoundKey };
}

/** The bounds every page is read within, frozen. */
export const pageBounds: PageBounds = pageBoundsImpl;

declare const planBrand: unique symbol;
/** A capture in progress: the parts still to take up, the records of those taken up, and what bounds it. Made by
 *  `beginCapture` or `readPlan`, changed only by the calls here, and stored between invocations by `planJson`. */
export interface CapturePlan {
  readonly [planBrand]: true;
}

/** What a capture is planned within: lower limits, and the platform's outbound-request ceiling as last observed
 *  (null when never observed), less a margin (5 when left out) and the requests already spent in this invocation (1,
 *  the page's own, when left out). */
export interface PlanOptions {
  readonly limits?: Partial<CaptureLimits>;
  readonly platformCeiling?: number | null;
  readonly platformMargin?: number;
  readonly alreadySpent?: number;
}

/** A limit or a platform figure that is not a whole number at or above zero, or a limit above `captureLimits`. */
export type LimitInvalid = "limit_invalid";
/** The page's own address does not parse. */
export type BaseInvalid = "base_invalid";

/** Why a capture is not planned. */
export type PlanRefusal =
  | PageRefusal
  | { readonly ok: false; readonly code: LimitInvalid; readonly limit: string }
  | { readonly ok: false; readonly code: BaseInvalid };

// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
/**
 * Plans the capture of a page's parts: reads the page (refused as `scanPage` refuses), and puts every reference in the
 * work list in fetch-priority order, each relative to the page's first `<base href>` where it names a web address, and
 * to the page's address `base` otherwise.
 */
export const beginCapture: (
  page: { readonly html: string; readonly base: string },
  options?: PlanOptions,
) => { readonly ok: true; readonly plan: CapturePlan } | PlanRefusal = beginCaptureImpl;

/** A part the caller is asked to fetch: its absolute address, the reference that named it, the depth it was found
 *  at, and the address of the stylesheet that named it (null for the page). */
export interface FetchStep {
  readonly url: string;
  readonly reference: Reference;
  readonly depth: number;
  readonly from: string | null;
}

/** What the plan is given to take a part up: the fence, and the instant (ISO 8601) at which this run decided. */
export interface StepContext {
  readonly fence: Fence;
  readonly at: string;
}

// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
/**
 * The next part to fetch, or null when nothing is left to fetch in this invocation. Takes up the work list in order,
 * recording on the way, each stamped `at`, every reference that is refused, not the document's, past the fetch count,
 * past the byte budget, or held back by the platform ceiling (the last outstanding, for `resumeCapture`). An address
 * has one record: a second reference to an address already taken up resolves to its record, and is taken up again,
 * in that record's place, only where the record says this capture chose not to fetch it and this reference would be
 * fetched. Asked again before the step is settled, it gives the same step.
 */
export const nextFetch: (plan: CapturePlan, context: StepContext) => FetchStep | null = nextFetchImpl;

/** What became of the part the plan asked for. */
export type FetchOutcome =
  /** The source served it: its bytes, their digest, the status and content type, and when the fetch was issued. */
  | {
      readonly outcome: "fetched";
      readonly bytes: Uint8Array;
      readonly sha256: string;
      readonly status?: number;
      readonly contentType?: string;
      readonly fetchedAt: string;
    }
  /** An earlier capture's bytes stand in (`reuseDecision`), with what the record says of them, and their bytes where
   *  the caller read them back (a stylesheet is then read for its own references). */
  | {
      readonly outcome: "reused";
      readonly known: KnownAsset;
      readonly bytes?: Uint8Array;
    }
  /** The fetch failed: the status, the caller's code where it named one (such as a host cooling off), and when it was
   *  issued. */
  | {
      readonly outcome: "failed";
      readonly status?: number | null;
      readonly reason?: string;
      readonly fetchedAt: string;
    }
  /** The runtime refused another outbound request before this one left. */
  | { readonly outcome: "platform_limit" };

// canon:mqs8ht — A failed supporting file is recorded as failed
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
/**
 * Records the outcome of the step `nextFetch` gave and answers whether the caller keeps the fetched bytes under their
 * digest: not when they are over the part bound, which is recorded as too large. A failure is the source's refusal
 * unless the caller named a code; a code other than `source_refused` or `fetch_failed` is `fetch_failed` with the
 * caller's code beside it. A platform refusal is recorded once, observes the ceiling, and holds back everything after
 * it. A stylesheet fetched or reused with its bytes, short of the depth limit, is read for its own references, each
 * relative to the stylesheet. Settling with no step given is a defect and throws.
 */
export const settleFetch: (plan: CapturePlan, outcome: FetchOutcome) => { readonly keep: boolean } = settleFetchImpl;

/** Puts back in the work list every part held back as outstanding, dropping its row, for a new invocation with the
 *  platform figures it is given (as `beginCapture` takes them); limits stay as planned. */
export const resumeCapture: (
  plan: CapturePlan,
  options?: Omit<PlanOptions, "limits">,
) => { readonly ok: true } | { readonly ok: false; readonly code: LimitInvalid; readonly limit: string } =
  resumeCaptureImpl;

/** The plan as plain data, to be stored and read back with `readPlan`. It holds no copy of the page. */
export const planJson: (plan: CapturePlan) => unknown = planJsonImpl;

/** Stored plan data that is not a plan this package wrote. */
export type PlanUnreadable = "plan_unreadable";

/** A plan read back from what `planJson` gave, checked as data from outside. */
export const readPlan: (
  value: unknown,
) => { readonly ok: true; readonly plan: CapturePlan } | { readonly ok: false; readonly code: PlanUnreadable } =
  readPlanImpl;

// ---- what became of each part ----

/** Why a part is not held: refused, failed, not the document's (`NotFetched`), or held back by a bound. */
export type PartReason =
  | RefusedScheme
  | Unresolvable
  | RefusedLocator
  | NotFetched
  /** The source answered with a failure, or nothing the caller named. */
  | "source_refused"
  /** The fetch failed for a reason the caller named that is not the source's answer. */
  | "fetch_failed"
  /** The source served more bytes than the part bound. */
  | "too_large"
  /** The fetch count was reached before this part. */
  | "cap_reached"
  /** The byte budget was spent before this part. */
  | "budget_exhausted"
  /** Held back so the invocation ends before the platform's observed ceiling, or after it refused: outstanding. */
  | "deferred"
  /** The runtime refused the request before it left: outstanding, and says nothing of the source. */
  | "platform_limit";

/** One part a page or a stylesheet named, and what became of it: the address (absolute, or the reference as written
 *  where it did not resolve) beside its normalized form, the reference, the depth and the stylesheet that named it,
 *  its region and origin, when this run decided, and either the held bytes' digest and size or the reason they are
 *  not held. A reused part says so, with the capture whose fetch served it (null where the record names none) and when;
 *  only a part whose fetch was issued in this capture carries `fetchedAt`. A stylesheet read for its references lists
 *  each with the digest it resolved to (null where not held). */
export interface PartRecord {
  readonly url: string;
  readonly addressNorm: string;
  readonly ref: string;
  readonly kind: PartKind;
  readonly via: string;
  readonly from: string | null;
  readonly depth: number;
  readonly region: Region;
  readonly regionBasis: string;
  readonly origin: Origin["origin"];
  readonly host: string | null;
  readonly approximate?: true;
  readonly family?: SrcsetFamily;
  readonly consideredAt: string;
  readonly ok: boolean;
  readonly status: number | null;
  readonly reason?: PartReason;
  readonly final?: true;
  readonly scheme?: string;
  readonly fetchReason?: string;
  readonly bound?: number;
  readonly size?: number;
  readonly sha256?: string;
  readonly contentType?: string;
  readonly fetchedAt?: string;
  readonly fetchedThisCapture?: boolean;
  readonly reusedFrom?: string | null;
  readonly reusedFromFetchedAt?: string | null;
  readonly reusedStableSince?: string | null;
  readonly reusedSeenInDocuments?: number;
  readonly rewrite?: readonly { readonly ref: string; readonly sha256: string | null }[];
}

/** The four partitions of a link: inside this document, another file held in this capture, deferred to the store at
 *  read time, or refused. */
export type LinkType = "anchor" | "intra" | "deferred" | "refused";

/** The partitions, in order. */
export const linkTypes: readonly LinkType[] = linkTypesImpl;

// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
// canon:6ptqqv — Whether a deferred link's target is held is decided at read time
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
/** One link the page carried, once per citation: the `href` as written, its partition, its address (the page's own for
 *  an anchor, null where refused), the instant of the capture's first finish, its origin, fragment and normalized
 *  citation, the digest it resolves to when intra, that nothing was held at capture when deferred, why it was
 *  refused, and whether it sat in furniture with that region's basis. */
export interface LinkRecord {
  readonly ref: string;
  readonly type: LinkType;
  readonly address: string | null;
  readonly asOf: string;
  readonly origin?: Origin["origin"];
  readonly host?: string | null;
  readonly approximate?: true;
  readonly fragment?: string | null;
  readonly citation?: string;
  readonly sha256?: string;
  readonly heldAtCapture?: false;
  readonly reason?: RefusedScheme | Unresolvable | RefusedLocator;
  readonly scheme?: string;
  readonly chrome: boolean;
  readonly chromeBasis: string | null;
}

// canon:08b9zg — No live link survives in a render companion, and no address is lost
/** What a link becomes in the companion: an anchor stays itself, an intra link names its capture, a deferred link
 *  carries its address encoded (a lone surrogate becoming U+FFFD), and a refused link names nothing. */
export const linkWrapper: {
  readonly anchor: (fragment: string) => string;
  readonly intra: (sha256: string) => string;
  readonly deferred: (url: string) => string;
  readonly refused: () => string;
} = linkWrapperImpl;

/** A wrapper read back, or null where the value is no wrapper. A deferred wrapper that does not decode reads as refused. */
export const readLinkWrapper: (
  value: string,
) =>
  | { readonly type: "refused" }
  | { readonly type: "deferred"; readonly url: string }
  | { readonly type: "intra"; readonly sha256: string }
  | { readonly type: "anchor"; readonly fragment: string }
  | null = readLinkWrapperImpl;

/** The clocks a part's fetch instant is on: `capture`, stamped as this capture issued the request; `record`, when an
 *  earlier capture's fetch of a reused part was filed. The two are never ordered against each other. */
export type SpreadClock = "capture" | "record";

/** The earliest and latest instants of one clock, how many parts it holds, and the span between them. */
export interface ClockSpread {
  readonly parts: number;
  readonly earliest: string;
  readonly latest: string;
  readonly spanMs: number;
}

/** When the held parts of a composite capture were fetched: per clock; overall only when one clock holds them all;
 *  `undetermined` counts held parts whose instant is absent or unreadable. */
export interface PartFetchSpread {
  readonly parts: number;
  readonly undetermined: number;
  readonly clocks: { readonly capture?: ClockSpread; readonly record?: ClockSpread };
  readonly state: "no_instants" | "one_clock" | "two_clocks_not_compared";
  readonly clock: SpreadClock | null;
  readonly earliest: string | null;
  readonly latest: string | null;
}

/** The temporal spread of the held parts among `records`. */
export const partFetchSpread: (records: readonly PartRecord[]) => PartFetchSpread = partFetchSpreadImpl;

/** Every record in one bucket, and the finer counts beside them. */
export interface CaptureCounts {
  readonly fetched: number;
  readonly failed: number;
  readonly refused: number;
  readonly skipped: number;
  readonly platformLimited: number;
  readonly deferred: number;
  readonly reused: number;
  readonly scriptsHeldUnreferenced: number;
  readonly bytes: number;
  readonly notFetched: { readonly [K in NotFetched]: number };
  readonly byOrigin: { readonly same_host: number; readonly same_site: number; readonly third_party: number };
  readonly links: { readonly [K in LinkType]: number };
}

/** The platform as this capture met it: whether the runtime refused, the count at which it did (null when it never
 *  did, so the ceiling is at least `spent`), the ceiling the plan used, and the requests spent in this invocation. */
export interface PlatformReport {
  readonly limited: boolean;
  readonly observedCeiling: number | null;
  readonly ceilingUsed: number | null;
  readonly spent: number;
}

/** A capture's parts as they stand, with the companion. `complete` is said apart from any grade: false when a bound
 *  cut the work, a part is outstanding, or a stylesheet named more parts than the references bound left room for
 *  (`referencesOverBound`). */
export interface CaptureResult {
  readonly companion: string;
  readonly records: readonly PartRecord[];
  readonly links: readonly LinkRecord[];
  readonly counts: CaptureCounts;
  readonly limits: CaptureLimits;
  readonly discovered: number;
  readonly attempted: number;
  readonly truncated: boolean;
  readonly budgetExhausted: boolean;
  readonly referencesOverBound: number;
  readonly outstanding: number;
  readonly complete: boolean;
  readonly platform: PlatformReport;
  readonly spread: PartFetchSpread;
  readonly generated: string;
}

/** What the companion is made with: the fence, the digest of the page's raw bytes, and the instant (ISO 8601) it is
 *  made at; a plan finished before keeps its first instant, so links keep the date they were first recorded. */
export interface FinishContext {
  readonly fence: Fence;
  readonly primarySha: string;
  readonly at: string;
}

// canon:ydwpgt — The render companion is derived, labeled and separately hashed, with its scripts removed
// canon:08b9zg — No live link survives in a render companion, and no address is lost
// canon:2c79mb — Every link is put in one of four partitions
// canon:61jach — A rendered capture's completeness is stated apart from its grade
/**
 * The capture as it stands and its render companion: the page written out again so it parses one way, with scripts,
 * frames, objects, `noscript`, comments, `<base>`, a refreshing `<meta>`, an SVG animation of an address, event
 * handlers, integrity, nonce and the page's own `data-link` and `data-href` removed; every part reference replaced by
 * `about:capture#<sha256>` of its held bytes, or `about:capture#unavailable` where none are held (a script always);
 * every `srcset` narrowed to the candidates held; every link wrapped (an `href` of a link, an `<a>` or an `<area>`, a
 * form's action, a citation or a long description), with its partition and address beside it; every link inside a
 * `noscript` recorded though the `noscript` is removed; an image a lazy loader fills shown as the page showed it: an
 * `<img>` or `<source>` with a `lazyImageAttributes` attribute or a class naming `lazy`, whose `src` (and `srcset`,
 * where written) is absent, empty or a `data:` placeholder, has those slots pointed at its first held lazy address,
 * else at the held first image of a `noscript` beside it (nothing but space and comments between), else at
 * `about:capture#unavailable`, never left a blank pixel, while the record of each address says why it is not held, be
 * it a failed fetch, a bound or the fetch policy; a slot naming a real address (a `/blank.gif`) is treated the same
 * where a lazy attribute naming an address fills it (a `srcset` only a `srcset`-form one, unless it names nothing but
 * the address in `src`), and an `<img>` with only the class gives way to a held `noscript` image beside it, that
 * address staying a reference of the page with its own record; an element with a `lazyBackgroundAttributes` attribute
 * given that background in its `style`, over what the page's styles, important or not, leave there until its loader
 * runs: the first attribute with a held picture, else `about:capture#unavailable`, its pictures alone where its value
 * is not one a browser would take for a `background-image`; the lazy attributes themselves rewritten as `src`, `srcset`
 * and `style` are; and, after the document's own `<head>` or at the start, a label naming it derived from `primarySha`
 * at its instant and a content security policy that lets it reach nothing. Every link is recorded, once per citation.
 * `html` is the page the plan began with. Callable again after `resumeCapture`.
 */
export const finishCapture: (plan: CapturePlan, html: string, context: FinishContext) => CaptureResult =
  finishCaptureImpl;

/** The snapshot manifest: the index a viewer verifies every substituted byte against. */
export interface Manifest {
  readonly version: 1;
  readonly derived: true;
  readonly of: string;
  readonly ofSha256: string;
  readonly render: string;
  readonly renderSha256: string;
  readonly placeholderScheme: "about:capture#<sha256>";
  readonly unavailable: string;
  readonly generated: string;
  readonly limits: CaptureLimits;
  readonly discovered: number;
  readonly attempted: number;
  readonly truncated: boolean;
  readonly budgetExhausted: boolean;
  readonly referencesOverBound: number;
  readonly outstanding: number;
  readonly complete: boolean;
  readonly platform: PlatformReport;
  readonly partFetchSpread: PartFetchSpread;
  readonly counts: CaptureCounts;
  readonly subresources: readonly PartRecord[];
  readonly links: readonly LinkRecord[];
}

// canon:pnfpzw — The raw bytes as served are the primary evidence, and every derived file says it is derived
/** The manifest of a finished capture, given the page's file and digest and the companion's file and digest. */
export const manifestOf: (
  result: CaptureResult,
  files: {
    readonly primaryFile: string;
    readonly primarySha: string;
    readonly companionFile: string;
    readonly companionSha: string;
  },
) => Manifest = manifestOfImpl;
