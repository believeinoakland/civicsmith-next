// The contract of `found/recognisers`: the recognizers of how a page was built (its host stack), of what kind of
// document a text is (its content type), and the layered judgment of change between two captures of one address that
// rests on both. Every axis has one recognizer shape and one registry shape; a registry is made by the caller and
// holds what the caller registers. A content type reads a document by the words of the view it is given: the words a
// jurisdiction's clerks, staff and systems write are its profiles' document-word keys, and the words of its language
// are the shared list for the view's language; a type whose words the view lacks answers no with its stated code.
// Pure: no storage, no clock, no words; a refusal is a returned code.

import type { ByteInput } from "@civicsmith/found-formats-container";
import type {
  BodyLevel,
  ContactPlace,
  JsonValue,
  LanguageWords,
  LanguageWordsCode,
  View,
} from "@civicsmith/found-jurisdictions";
import { assessChange as assessChangeImpl } from "./src/assess.ts";
import {
  bySeverity as bySeverityImpl,
  changeCatalogue as changeCatalogueImpl,
  change as changeImpl,
  isMeaningful as isMeaningfulImpl,
  worstSignificance as worstSignificanceImpl,
} from "./src/changes.ts";
import {
  diffEntities as diffEntitiesImpl,
  entity as entityImpl,
  flatten as flattenImpl,
  furnitureRecurs as furnitureRecursImpl,
  readAgain as readAgainImpl,
  referential as referentialImpl,
  selfNaming as selfNamingImpl,
  temporal as temporalImpl,
} from "./src/content/entities.ts";
import { heldView as heldViewImpl } from "./src/content/held.ts";
import { matchersOf as matchersOfImpl } from "./src/content/matchers.ts";
import { numberNamer as numberNamerImpl } from "./src/content/numbered.ts";
import {
  CLASSIFY_LIMITS as classifyLimitsImpl,
  contentRegistry as contentRegistryImpl,
} from "./src/content/registry.ts";
import {
  contentTypes as contentTypesImpl,
  registerContentTypes as registerContentTypesImpl,
} from "./src/content/types/index.ts";
import { classificationView as classificationViewImpl } from "./src/content/view.ts";
import {
  allMatches as allMatchesImpl,
  anyMatch as anyMatchImpl,
  codePatterns as codePatternsImpl,
  enactmentNumber as enactmentNumberImpl,
  enactmentPatterns as enactmentPatternsImpl,
  inProse as inProseImpl,
  lineEnd as lineEndImpl,
  practiceValue as practiceValueImpl,
  vocabPatterns as vocabPatternsImpl,
  vocabRegex as vocabRegexImpl,
  vocabulary as vocabularyImpl,
} from "./src/content/vocab.ts";
import { counted as countedImpl } from "./src/content/windows.ts";
import {
  confidenceRank as confidenceRankImpl,
  confidences as confidencesImpl,
  makeRegistry as makeRegistryImpl,
} from "./src/ladder.ts";
import {
  flattenText as flattenTextImpl,
  glyphs as glyphsImpl,
  makeLocator as makeLocatorImpl,
  readText as readTextImpl,
} from "./src/readtext.ts";
import {
  compare as compareImpl,
  digests as digestsImpl,
  fidelity as fidelityImpl,
  profileRecord as profileRecordImpl,
  unescapeHtml as unescapeHtmlImpl,
} from "./src/stack/digests.ts";
import { stackRegistry as stackRegistryImpl } from "./src/stack/registry.ts";

// ---- the one ladder and the one registry shape ----

/** How sure a recognizer is: certain (a signal only this thing produces), likely, possible, none. */
// canon:yrvfxq — One confidence ladder for every axis: certain, likely, possible, none
export type Confidence = "certain" | "likely" | "possible" | "none";

/** The ladder, most sure first. */
// canon:yrvfxq — One confidence ladder for every axis: certain, likely, possible, none
export const confidences: readonly Confidence[] = confidencesImpl;

/** Where a confidence sits on the ladder, for comparing two (none 0 to certain 3); anything else ranks with none. */
export const confidenceRank: (confidence: unknown) => number = confidenceRankImpl;

/** What a recognizer saw. A signal holds no words: its code, and a count or the document's own text where one applies. */
export interface Signal {
  readonly code: SignalCode;
  readonly count?: number;
  readonly text?: string;
}

/** What a recognizer saw, by kind. */
export type SignalCode =
  /** The WebForms view state field. */
  | "viewstate_field"
  /** The WebForms event validation field. */
  | "eventvalidation_field"
  /** The WebForms form element. */
  | "aspnet_form"
  /** An `x-powered-by` header naming ASP.NET (text: the header). */
  | "x_powered_by"
  /** An `x-aspnet-version` header (text: the header). */
  | "x_aspnet_version"
  /** A `server` header naming IIS (text: the header). */
  | "server_iis"
  /** An empty mount point for a script to fill. */
  | "empty_mount"
  /** A Next.js data island. */
  | "next_data"
  /** An Angular version marker. */
  | "angular"
  /** A React root marker. */
  | "react_root"
  /** A reporting application's asset path. */
  | "opengov"
  /** A hydration payload. */
  | "hydration"
  /** A body of markup with no links and no prose. */
  | "no_links_no_prose"
  /** WordPress theme asset paths. */
  | "wp_content"
  /** WordPress core asset paths. */
  | "wp_includes"
  /** A WordPress API link. */
  | "wp_json"
  /** A generator meta element naming WordPress (text: its content). */
  | "generator"
  /** Block editor markup. */
  | "block_editor"
  /** Links to a meeting's detail page by id. */
  | "meeting_detail_links"
  /** An address naming a calendar. */
  | "calendar_address"
  /** A date-range control. */
  | "date_range_control"
  /** Agenda and minutes columns. */
  | "agenda_minutes_columns"
  /** File numbers alone on their lines (count). */
  | "file_number_lines"
  /** `Subject:` and `Recommendation:` item blocks. */
  | "item_blocks"
  /** The document names itself as its kind on as many lines as page furniture recurs (count). */
  | "self_named_furniture"
  /** The document names itself as its kind on fewer lines, as a reference also does (count). */
  | "self_named_once"
  /** Meeting front matter: a roll call, or a line of the jurisdiction's furniture. */
  | "front_matter"
  /** Motions made and carried or failed. */
  | "motions"
  /** Roll-call vote tally labels (count). */
  | "tally_labels"
  /** A meeting that convened and adjourned at stated times. */
  | "convened_adjourned"
  /** An attendance roster. */
  | "attendance_roster"
  /** A memorandum header block at the top (count: its labels). */
  | "memo_header"
  /** The report template's section headings (count). */
  | "template_sections"
  /** A staff sign-off. */
  | "staff_signoff"
  /** The document names itself in a title line (text: the line, for a directory). */
  | "self_titled"
  /** An enacting formula in the operative voice. */
  | "enacting_formula"
  /** A recital chain (count). */
  | "recital_chain"
  /** An instrument caption. */
  | "instrument_caption"
  /** Codification phrases and code citations (count). */
  | "codification"
  /** Section headings of a code the view names (count; text: the code's label). */
  | "code_headings"
  /** A header naming a policy series and number (text: as printed). */
  | "policy_header"
  /** Header fields read (count). */
  | "header_fields"
  /** Distinct contact addresses at one organization's domain (count; text: the domain). */
  | "addresses_at_one_domain"
  /** As above, among the addresses read before the bound on them stopped the reading. */
  | "addresses_at_one_domain_cut"
  /** Distinct phone numbers (count). */
  | "phone_numbers";

/** What one recognizer answered. `why` says which no, where a recognizer refuses for want of what the view gives. */
// canon:0sz3k9 — Every axis uses one recognizer shape
export interface Detection {
  readonly match: boolean;
  readonly confidence: Confidence;
  readonly signals?: readonly Signal[];
  readonly why?: DetectWhy;
}

/** Why a recognizer answered no. */
export type DetectWhy =
  /** The view supplies no policy series or no policy header labels. */
  | "no_policy_vocabulary"
  /** No line opens with a policy series the view names, beside its header labels. */
  | "no_series_line"
  /** The header names a series but carries no number that series reads. */
  | "no_series_number"
  /** The view gives no `agenda_words` for a use an agenda is read by: masthead, furniture, blocks. */
  | "no_agenda_words"
  /** The view gives no `minutes_words` for a use minutes are read by: masthead, outcome language, frame, roster. */
  | "no_minutes_words"
  /** The view gives no `report_words` for a use a report is read by: memorandum header, recommendation, sign-off. */
  | "no_report_words"
  /** The view gives no `calendar_words` for a use a calendar is read by: range label, document column, status, address
   *  word. */
  | "no_calendar_words"
  /** The view gives no `law_words` for a use an instrument, a policy's definitions or a report's citations are read
   *  by. */
  | "no_law_words"
  /** The view gives no `policy_words` for a use a policy is read by. */
  | "no_policy_words"
  /** The view gives no `directory_words` for a use a staff directory is read by. */
  | "no_directory_words"
  /** The view names no language, its profiles disagree on it, or it names one with no shared list: no date, number
   *  or unit in words can be read. */
  | "no_language";

/**
 * A recognizer: one question about a capture, answered with how sure it is. `key` is its machine name and the code a
 * member's label for it is bound to at the edge; `version` changes whenever its judgment could change; a `fallback`
 * never matches and is reached only by falling through.
 */
// canon:n31qtm — Recognizer
// canon:vxxwb2 — A recognizer's version changes whenever its judgment could change
export interface Recogniser<C> {
  readonly key: string;
  readonly version: number;
  readonly fallback?: boolean;
  detect(ctx: C): Detection;
}

/** A recognizer a registry asked that matched, or whose detect threw (`confidence` null, `error` set). */
export interface Considered {
  readonly key: string;
  readonly confidence: Confidence | null;
  readonly signals: readonly Signal[];
  /** The recognizer's detect threw, so it is listed with no confidence and judged nothing. */
  readonly error?: "detect_threw";
}

/** A registry's answer: the member, how sure, what it saw, every match met, and whether anything matched. */
export interface Recognition<M> {
  readonly member: M | null;
  readonly confidence: Confidence;
  readonly signals: readonly Signal[];
  readonly considered: readonly Considered[];
  readonly matched: boolean;
}

/** One axis's recognizers in order, most specific first. */
export interface Registry<C, M extends Recogniser<C>> {
  /** Appends a member and returns it. */
  register(member: M): M;
  /** The members in order. */
  all(): M[];
  /** The member marked `fallback`, else the last, else null. */
  fallbackMember(): M | null;
  /** The first certain match, else the most sure match, else the fallback at none. Throws what a detect throws. */
  recognise(ctx: C): Recognition<M>;
}

/** A new, empty registry for an axis: a new axis is one more registry of this shape. */
// canon:rt43pb — A registry holds one axis's recognizers in order, the first certain match wins, and its fallback is the conservative one
// canon:bh8kb5 — Adding a stack, a content type, a format or an axis is writing a recognizer and registering it
export const makeRegistry: <C, M extends Recogniser<C>>() => Registry<C, M> = makeRegistryImpl;

// ---- the stack axis ----

/** A caller's running count of characters examined, which recognizers add to. */
export interface WorkCount {
  chars: number;
}

/** What a caller knows of a page: its response headers (lower-case names), address, content type, declared charset, a
 *  name for its refusals, its decoded text, and a work count. */
export interface PageContext {
  readonly headers?: Readonly<Record<string, string>>;
  readonly locator?: string | null;
  readonly contentType?: string | null;
  readonly charset?: string | null;
  readonly name?: string | null;
  readonly text?: string;
  readonly work?: WorkCount;
}

/** A literal marker found in a page's text. */
export type PageMark =
  /** A reference this site makes to its own `/wp-content/` files, WordPress's themes and uploads. */
  | "wp_content"
  /** A reference this site makes to its own `/wp-includes/` files, WordPress's core scripts. */
  | "wp_includes"
  /** A reference this site makes to its own `/wp-json/` interface, WordPress's REST routes. */
  | "wp_json"
  /** Next.js's `__NEXT_DATA__` payload. */
  | "next_data"
  /** Angular's `ng-version` attribute. */
  | "ng_version"
  /** React's `data-reactroot` attribute. */
  | "react_root"
  /** The `/reporting-classic-app/` path of a client-rendered reporting portal. */
  | "opengov"
  /** A `window.__NUXT__`, `__INITIAL_STATE__` or `__PRELOADED_STATE__` hydration payload. */
  | "hydration"
  /** WebForms' `id="aspnetForm"` form. */
  | "aspnet_form"
  /** A WordPress block editor's `wp-block-` id or class. */
  | "wp_block";

/** The facts of a page's text, read in one bounded pass: its length and its body's, its anchors with an `href`,
 *  paragraphs and closed tags, whether it opens `<html>` or `<body>`, an empty mount point, the WebForms fields, a
 *  WordPress generator, its Open Graph type, and the literal markers it holds. */
export interface PageFacts {
  readonly length: number;
  readonly bodyLength: number;
  readonly anchors: number;
  readonly paras: number;
  readonly tags: number;
  readonly htmlOrBody: boolean;
  readonly mount: boolean;
  readonly viewstate: boolean;
  readonly eventValidation: boolean;
  readonly generator: string | null;
  readonly ogArticle: boolean;
  readonly ogWebsite: boolean;
  readonly marks: ReadonlySet<PageMark>;
}

/** A page as a stack recognizer is handed it: what the caller knows, and the facts of its text. */
export interface Page {
  readonly context: PageContext;
  readonly facts: PageFacts;
}

/** A page's three kinds of region: its substance, the furniture around it, and machinery rebuilt on every response. */
export type Region = "evidentiary" | "presentational" | "mechanical";

/** A rule naming one kind of region: each pattern is global with three groups, the middle one normalized. A pattern
 *  must do work linear in the text: no run that can cross the start of another of its matches, and no unbounded
 *  repetition of more than one character class. A pattern that throws normalizes nothing. */
export interface NormalisingRule {
  readonly key: string;
  readonly region: Region;
  readonly patterns: readonly RegExp[];
}

/** What a page is, by its address and markup: a record of one thing, an index, an article, a page, a shell. */
export type DocumentKind = "record" | "index" | "page" | "article" | "shell" | "unknown";

/** Why a part was not fetched on purpose: it was never the document's under any handler. */
export type NotFetched =
  /** The part belongs to another party, such as an advertiser. */
  | "third_party"
  /** The part lies outside the document, such as a link to another page. */
  | "outside_the_document"
  /** The part is one of a `srcset` family of which one member was fetched. */
  | "collapsed_srcset_family";

/** A part a page names (a stylesheet, an image), whether it is held, and why not: a `NotFetched` code where it was not
 *  fetched on purpose, any other reason where fetching it failed. */
export interface Subresource {
  readonly ok: boolean;
  readonly kind?: string;
  readonly url?: string;
  readonly reason?: NotFetched | (string & {});
}

/**
 * A stack recognizer: how a page was built, and what follows for comparing two captures of it. `textual` handlers
 * read the page's text; `shell` marks a handler whose certain match is a page assembled in the browser; only a
 * `conservative` handler's rules are trusted without a certain match. `rules`, `boundary`, `renderCritical` and
 * `ignorable` answer in the safe direction when absent or when they throw.
 */
export interface StackHandler extends Recogniser<Page> {
  readonly textual: boolean;
  readonly shell?: boolean;
  readonly conservative?: boolean;
  /** What a member is told of a page this handler recognizes, where it speaks up. */
  readonly warning?: "shell_captured";
  kind?(page: Page, confidence: Confidence): DocumentKind | undefined;
  rules?(page: Page): readonly NormalisingRule[];
  /** The element holding the document (`main`, `article`): everything before its first opening tag and after its last
   *  closing tag is presentational. Null where the handler names none. */
  boundary?(page: Page): string | null;
  renderCritical?(part: Subresource): boolean;
  ignorable?(part: Subresource): boolean;
}

/** A page's stack identified: the handler (the conservative one at none when nothing matched), how sure, what it saw,
 *  every match met, its kind, `shell` when this page is one, and why when nothing recognized it. */
export interface Identification {
  readonly handler: StackHandler;
  readonly confidence: Confidence;
  readonly signals: readonly Signal[];
  readonly considered: readonly Considered[];
  readonly kind?: DocumentKind;
  readonly shell?: true;
  /** Nothing recognized the page: it is treated conservatively, nothing assumed to be decoration. */
  readonly why?: "no_handler_recognised";
}

/** The stack registry: the built-in handlers in order (a shell first, the conservative fallback last), and any the
 *  caller registers. */
export interface StackRegistry {
  register(handler: StackHandler): StackHandler;
  all(): StackHandler[];
  /** Always an answer: an unrecognized page gets the conservative handler, never an error. */
  identify(ctx: PageContext | null | undefined): Identification;
}

/** A new stack registry holding the built-in handlers. */
// canon:x0m0ts — The three axes
// canon:pvnzgn — Only three host stacks are measured
export const stackRegistry: () => StackRegistry = stackRegistryImpl;

/** Decodes the six entities a page's keys are written with (`&amp;`, `&#39;`, `&quot;`, `&lt;`, `&gt;`, `&nbsp;`), in
 *  one pass, for reading keys out of markup; never for rewriting what the record holds. */
export const unescapeHtml: (s: string) => string = unescapeHtmlImpl;

/** How much one rule normalized. */
export interface Applied {
  readonly rule: string;
  readonly region: Region;
  readonly count: number;
  readonly bytes: number;
}

/** How a page's text was decoded. */
export interface DecodedAs {
  readonly name: string;
  readonly assumed: boolean;
  readonly replaced: number;
  readonly replacedRatio: number;
  readonly disagree: readonly number[];
}

/**
 * A page's three digests (SHA-256, hex): `identity` of the raw bytes, `rendition` with the mechanical regions
 * normalized, `evidentiary` with the presentational ones too. A handler that is not textual, or a page in an encoding
 * that cannot be decoded, gives the identity for all three and `textual: false`.
 */
export interface Digests {
  readonly identity: string;
  readonly rendition: string;
  readonly evidentiary: string;
  readonly applied: readonly Applied[];
  readonly textual: boolean;
  readonly boundaryMissed?: boolean;
  readonly mechanicalBytes?: number;
  readonly presentationalBytes?: number;
  readonly encoding?: DecodedAs;
  readonly undecodable?: { readonly code: "encoding-unsupported"; readonly name: string | null };
  /** The page is in an encoding that cannot be decoded, so it is compared byte for byte. */
  readonly why?: "encoding_unsupported";
}

/** A page's digests under a handler; the rules are chosen from the context, so two captures compared share them. */
export const digests: (bytes: ByteInput, handler: StackHandler, ctx?: PageContext) => Digests = digestsImpl;

/** Two captures compared byte-wise: identical bytes; undetermined (the bytes differ and no certain or conservative
 *  handler can say how); changed substance; restyled (only furniture moved); unchanged (only machinery moved). */
export type ByteVerdict = "identical" | "undetermined" | "changed" | "restyled" | "unchanged";

/** A comparison with whether the evidence changed (null where it cannot be said), both captures' identity digests,
 *  and both captures' full digests, which are null when the comparison was settled on the raw bytes (identical, or
 *  undetermined) before anything was decoded or normalized. */
export interface Comparison {
  readonly verdict: ByteVerdict;
  readonly evidentiaryChange: boolean | null;
  readonly handler: string;
  readonly confidence: Confidence;
  readonly identities: { readonly before: string; readonly after: string };
  readonly artifacts: readonly string[];
  readonly applied: readonly Applied[];
  readonly digests: { readonly before: Digests; readonly after: Digests } | null;
}

/** Two captures of one address compared under a handler identified at a confidence. */
// canon:2x3pt2 — When only machinery moved the answer is "unchanged", when only furniture moved "restyled", and both are confirmations
// canon:6c70ab — When the stack was only likely, the answer is "undetermined"
export const compare: (
  before: ByteInput,
  after: ByteInput,
  handler: StackHandler,
  ctx?: PageContext,
  confidence?: Confidence,
) => Comparison = compareImpl;

/** Whether a held rendition is faithful (everything render-critical held), degraded (only parts that are not critical
 *  missing, and named), or insufficient (a critical part missing, so the render is refused). */
export interface Fidelity {
  readonly level: "faithful" | "degraded" | "insufficient";
  readonly missing: readonly Subresource[];
  readonly critical: readonly Subresource[];
}

/** The fidelity of a rendition from its manifest of parts. */
export const fidelity: (
  manifest: { readonly subresources?: readonly Subresource[] } | null,
  handler: StackHandler,
) => Fidelity = fidelityImpl;

/** What the record keeps of how a page was profiled, written onto the capture. */
export interface ProfileRecord {
  readonly handler: string;
  readonly handlerVersion: number;
  readonly confidence: Confidence;
  readonly signals: readonly Signal[];
  readonly documentKind: DocumentKind;
  readonly considered: readonly Considered[];
  readonly at: string;
  readonly note: "no_handler_recognised" | null;
}

/** The profile record of an identification at the caller's time `at`. */
// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
// canon:hgs6js — Profile
export const profileRecord: (id: Identification, at: string) => ProfileRecord = profileRecordImpl;

// ---- the shared catalog of change kinds ----

/** A kind of change, each graded once in the catalog. */
export type ChangeKind =
  | "delisted"
  | "possibly_delisted"
  | "cancelled"
  | "rescheduled"
  | "status_changed"
  | "moved"
  | "agenda_withdrawn"
  | "minutes_withdrawn"
  | "agenda_replaced"
  | "minutes_replaced"
  | "renamed"
  | "scheduled"
  | "agenda_published"
  | "minutes_published"
  | "item_pulled"
  | "item_changed"
  | "item_added"
  | "outcome_changed"
  | "recommendation_changed"
  | "instrument_changed"
  | "substance_changed";

/** How much a member should be troubled: significant (should look), a notice (recorded, shown on request), routine. */
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
export type Significance = "significant" | "notice" | "routine";

/** What a change says beyond its type: the entity's key and label, what it was and is, which facts moved. */
export interface ChangeDetail {
  readonly [detail: string]: unknown;
}

/** One change, its significance the catalog's. */
export interface Change extends ChangeDetail {
  readonly type: ChangeKind;
  readonly significance: Significance;
}

/** Each kind of change with its fixed significance. */
// canon:j44fan — Change kinds come from one shared catalog
export const changeCatalogue: Readonly<Record<ChangeKind, Significance>> = changeCatalogueImpl;

/** A change of a type, its significance drawn from the catalog whatever the detail carries. */
export const change: (type: ChangeKind, detail?: ChangeDetail) => Change = changeImpl;

/** The worst significance among changes, or null when there are none. */
export const worstSignificance: (changes: readonly Change[]) => Significance | null = worstSignificanceImpl;

/** Whether changes are meaningful: exactly when the worst is significant. Derived, never stored beside the grade. */
// canon:w40nt5 — An outcome is graded once as significant, a notice or routine, and whether it is meaningful is derived from that grade
export const isMeaningful: (changes: readonly Change[]) => boolean = isMeaningfulImpl;

/** The changes worst first, as a new list, changes of one grade keeping their order. */
export const bySeverity: (changes: readonly Change[]) => Change[] = bySeverityImpl;

// ---- the content-type axis ----

/** What watching a kind of document does: watch its substance, watch its membership (which entries a list holds and
 *  whether each still says what it said), or nothing, for a shell. */
export type Watching = "substance" | "membership" | "unmonitorable";

/** Where in the container a reference was read: a PDF page (no geometry: `rect` null) or an office paragraph, by its
 *  index from zero. `ref` is the producer's own name for that part where it gave one, else null: a name for a member
 *  to read is bound at the edge, never made here. Only a locator built from the producer's segment map gives one. */
export type SourceRef =
  | { readonly kind: "pdf-page"; readonly ref: string | null; readonly page: number; readonly rect: null }
  | { readonly kind: "doc-para"; readonly ref: string | null; readonly para: number; readonly run: null };

/** The container part an offset into the flat text falls in, or null; never throws. */
export type Locate = (offset: number) => SourceRef | null;

/** One stretch of the flat text and the container part it came from. */
export interface Segment {
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef;
}

/** An entity's facts: the values whose change may mean something, named so a diff says which moved. */
export type Facts = Readonly<Record<string, JsonValue>>;

/**
 * Where an item of a meeting's agenda stands, as offsets in the text its reader was given, each of a line's first
 * character. An agenda's item is read in the form its clerks write: its subject, with what is recommended, before the
 * line that holds its number alone, and its files after. So an item ends where the next one `opens`, by the text; where
 * that is `null`, what stands between the two numbers is told to be neither's.
 *
 * `opens` is where the label line of its own subject begins: the one subject line that stands since the number before,
 * whichever item that was of. It is `null` where none does; where two do, since the first may be of an item whose number
 * was not read; and where the numbers of two items of one rank (`2.2`, `2.3`) stand after the one, which is then the
 * first item's: never a place that may be another item's. No subject is carried past the number it was read for.
 * `keyed` is where the line of its number begins. A number is an item's only alone on its line, and then not where the
 * sentence it is in shows itself: the line above ends in a comma, or the one below goes on in small letters, with no
 * item number on the last line above that is not empty. `ends`, of the last number alone, is there where a subject line stands after it and no
 * number after that: where the first such line begins, for what follows is of an item whose number was not read.
 *
 * Three things the reader can't know. A sentence broken in no such way, that ends with a number by itself on its last
 * line, is read as an item. An item with no item number before its own, and a line in small letters after it, is left
 * out as part of a sentence; then no later item opens at the subject before it, nor takes it, unless the line above is
 * no label's, ends in small letters and has no stop, as a sentence that the number stands in does. And text that is missing from what the reader was given may have held a number: where any is
 * missing between `opens` and `keyed`, the subject may be of the item whose number is gone, so whoever knows of the gap
 * takes that `opens` for `null`.
 */
// canon:8ghvb1 — Undetermined is a first-class answer
export interface Stretch {
  readonly opens: number | null;
  readonly keyed: number;
  readonly ends?: number;
}

/** An entity a content type found: `key` assigned by the source (an id, a file number, an address), never a position
 *  or a person's name; `label` the document's own words for it, or null; `source` where it was first read and
 *  `occurrences` every place, once there are two, each only what the locator answered. An item of an agenda, and no
 *  other entity, has its `stretch`, and in `stretchesAgain` one for each later place that gives its number, in order,
 *  absent where there is none: there too the item before it ends. They are no facts: a change that only moves them is
 *  none. */
export interface Entity {
  readonly key: string;
  readonly kind: string;
  readonly label: string | null;
  readonly facts: Facts;
  readonly source?: SourceRef;
  readonly occurrences?: readonly (SourceRef | null)[];
  readonly stretch?: Stretch;
  readonly stretchesAgain?: readonly Stretch[];
}

/** A content type's reading of a text: its entities, and the document's own facts beside them; with `why`, nothing
 *  was read, because the view lacks words the type reads by. */
export interface Reading {
  readonly entities: readonly Entity[];
  readonly why?: DetectWhy;
  /** What was found in the text's lines and left out of every entity, each named once: telephone numbers, street
   *  addresses. A staff directory's entries hold neither, whoever's they are, since a line that names an office may
   *  give the number or the home of the person it names; so an office's own is read in the document alone, and a change
   *  of it is not told. Both are found as `found/jurisdictions`' `contactFinder` finds them, in a line whose cells tabs
   *  part also with each heading over a cell put before it (`tableDown` of `found/redaction`). Any other number of seven
   *  digits or more in a cell or a line is left out too, run together or in groups that signs or blanks part, whatever cell a comma parts from it, and isn't
   *  named here, since nothing says that it is a telephone's; but none in an e-mail address or a link, nor a date, years,
   *  hours, an amount with its sign, commas or cents, a postal code, a piece of a word, or short numbers in a list. */
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  readonly leftOut?: readonly ContactPlace["is"][];
  readonly [fact: string]: unknown;
}

/** What a content type is asked about: the text (the classification view's window of a long one), the view of the
 *  active jurisdiction profiles, the page's address and headers, which part of the whole text this is, the shared work
 *  count, the stack handler and kind, and the supplied sheets. */
export interface ClassifyContext {
  readonly text: string;
  readonly view: View;
  readonly locator?: string | null;
  readonly headers?: Readonly<Record<string, string>>;
  readonly window?: { readonly from: number; readonly to: number; readonly of: number };
  readonly work?: WorkCount & { readonly limit?: number };
  readonly handler?: StackHandler;
  readonly kind?: DocumentKind;
  readonly sheets?: readonly { readonly text?: unknown }[];
}

/** What a content type's reader is handed: the whole text, its pages, the time it was read, the locator, what else the
 *  text was recognized as, and the producer's supplied structure (null for a bare string). */
export interface ReadContext extends ClassifyContext {
  readonly pages: readonly unknown[];
  readonly at: string | null;
  readonly locate: Locate;
  alsoSatisfies(): readonly string[];
  readonly supplied: SuppliedText | null;
}

/** What two readings are judged with: the view, and the caller's time. */
export interface AssessContext {
  readonly view: View;
  readonly now: string;
}

/** What connections are derived with: as for judging, and the graded changes. */
export interface ConnectionContext extends AssessContext {
  readonly changes: readonly Change[];
}

/** What a type verified unchanged between two readings. */
export interface Confirmed {
  readonly entries: number;
  readonly intact: number;
  readonly [detail: string]: unknown;
}

/** A content type's judgment of two readings: whether meaningful (null where nothing may be claimed), the worst grade,
 *  the changes, what was verified unchanged, and why. */
export interface Assessment {
  readonly meaningful: boolean | null;
  readonly significance: Significance | null;
  readonly changes: readonly Change[];
  readonly confirmed: Confirmed | null;
  readonly why: AssessmentWhy;
  readonly [detail: string]: unknown;
}

/** Why a content type judged two readings as it did. */
export type AssessmentWhy =
  /** The generic type: the substance changed, and what kind of document this is has not been worked out. */
  | "substance_changed_undescribed"
  /** The calendar's meetings could not be read on one side, so nothing is claimed. */
  | "calendar_unread"
  /** Meetings changed, or moved out of the range shown. */
  | "calendar_changes"
  /** Every meeting is unchanged. */
  | "calendar_unchanged"
  /** The agenda's items could not be read on one side. */
  | "agenda_unread"
  /** Items were added, pulled or changed. */
  | "agenda_changes"
  /** Every item is unchanged. */
  | "agenda_unchanged"
  /** The minutes' matters could not be read on one side. */
  | "minutes_unread"
  /** Matters were added, withdrawn or changed, or their outcomes moved. */
  | "minutes_changes"
  /** Every matter is unchanged. */
  | "minutes_unchanged"
  /** Nothing could be read from the report on one side. */
  | "report_unread"
  /** The report's references changed; its recommendation did not. */
  | "report_changes"
  /** Changes, the recommendation among them. */
  | "report_changes_and_recommendation"
  /** The recommendation and every reference are unchanged. */
  | "report_unchanged"
  /** Nothing could be read from the instrument on one side. */
  | "instrument_unread"
  /** The instrument's text, sections or references changed. */
  | "instrument_changes"
  /** The instrument is unchanged. */
  | "instrument_unchanged"
  /** Neither a header nor sections could be compared. */
  | "policy_unread"
  /** The policy's header fields or sections changed. */
  | "policy_changes"
  /** Every header field and section compared is unchanged. */
  | "policy_unchanged"
  /** No entry could be read from the directory on one side. */
  | "directory_unread"
  /** Entries were added, removed or changed. */
  | "directory_changes"
  /** Every entry is unchanged. */
  | "directory_unchanged"
  /** The rows of a list, a register or a table could not be compared: one side holds none, or they are of different
   *  lists. */
  | "rows_unread"
  /** Rows were added, removed or changed. */
  | "rows_changes"
  /** Every row is unchanged. */
  | "rows_unchanged";

/** Two documents about each other. */
export interface Referential {
  readonly connection: "referential";
  readonly from: string;
  readonly to: string;
  readonly relation: string;
}

/** One thing after another; with `expectedBy`, an absence with a date. */
export interface Temporal {
  readonly connection: "temporal";
  readonly from: string;
  readonly to: string | null;
  readonly relation: string;
  readonly at: string | null;
  readonly expectedBy: string | null;
  readonly why?: TemporalWhy;
}

/** What a temporal connection says of an expected thing. */
export type TemporalWhy =
  /** No profile states how long minutes usually take for the body that met, or whether what one states is for that body
   *  isn't known, so when they are due is unknown. */
  | "minutes_due_no_practice"
  /** The practice's period could not be counted from this meeting. */
  | "minutes_due_uncounted"
  /** The meeting was held longer ago than minutes usually take here. */
  | "minutes_overdue"
  /** The meeting has taken place and its minutes are not yet due. */
  | "minutes_not_yet_due"
  /** The meeting is upcoming and offers no agenda yet. */
  | "meeting_upcoming";

/** A connection: referential and temporal are different things, never one edge type. */
export type Connection = Referential | Temporal;

/**
 * A content type: what a document is, as distinct from how it was built. It detects; reads (`parse`) entities with
 * stable keys and the document's facts; judges (`assess`) whether a change between two readings is meaningful, from
 * the shared catalog; and derives connections. It takes every local word from the view, never from code.
 */
// canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
export interface ContentType extends Recogniser<ClassifyContext> {
  readonly watching: Watching;
  parse?(ctx: ReadContext): Reading;
  assess?(before: Reading, after: Reading, ctx: AssessContext): Assessment;
  connections?(before: Reading, after: Reading, ctx: ConnectionContext): readonly Connection[];
}

/** A type registered, or refused: with no key, or with no detect. */
export type Registered =
  | { readonly ok: true; readonly key: string; readonly replaced: boolean }
  | {
      readonly ok: false;
      readonly code: /** The type has no key, so a registry could not name it. */
        | "no_key"
        /** The type has no detect, so it could never be asked. */
        | "no_detect";
    };

/** What a classification is asked about: as a content type is, the view optional (the held profiles' when absent). */
export type ClassifyInput = Omit<ClassifyContext, "view" | "window" | "work"> & {
  readonly view?: View | null;
  readonly [more: string]: unknown;
};

/** The view a long text was classified from, offsets into the text. */
export interface ClassificationView {
  readonly view: string;
  readonly of: number;
  readonly chars: number;
  readonly headChars: number;
  readonly windows: readonly { readonly from: number; readonly to: number }[];
  readonly sheetHeads: readonly { readonly from: number; readonly to: number }[];
  readonly headsUsed: boolean;
}

/** A text classified: the type (the registered fallback at none when none matched, or the no-type answer when no
 *  fallback is registered), how sure, what it saw, every match met, what else the text is, the view used for a long
 *  text, the work the detects did and the type the budget stopped before, and why where nothing recognized it. */
export interface Classification {
  readonly type: ContentType;
  readonly confidence: Confidence;
  readonly signals: readonly Signal[];
  readonly considered: readonly Considered[];
  readonly also: readonly Considered[];
  readonly classifiedOver?: Omit<ClassificationView, "view">;
  readonly work: { readonly chars: number; readonly limit: number; readonly stoppedBefore: string | null };
  readonly why?: ClassifyWhy;
}

/** Why a classification found no type. */
export type ClassifyWhy =
  /** No registered type is a fallback, so the text is read as no type: nothing is read and no change described. */
  | "no_type_registered"
  /** No registered type recognized the text: it is read as the fallback, reporting change without describing it. */
  | "no_type_recognised";

/**
 * The content registry: empty until types are registered, in the order that decides. A type whose key is held
 * replaces it in its slot. `classify` takes the first certain detection in order, else the most sure, else the
 * fallback; a text over 2 MiB is classified from a stated view, and the detects share a work budget. `also` asks every
 * other type once and changes no verdict. A detect that throws in the main walk throws from `classify`.
 */
// canon:rt43pb — A registry holds one axis's recognizers in order, the first certain match wins, and its fallback is the conservative one
export interface ContentRegistry {
  register(type: ContentType): Registered;
  all(): ContentType[];
  classify(input: ClassifyInput): Classification;
  /** As `classify`, giving the thread back through `yieldNow` before each detect on a text over 256 KiB. */
  classifyYielding(input: ClassifyInput, yieldNow?: () => unknown): Promise<Classification>;
  /** Every registered type other than `selfKey` and the fallback whose detect matches. */
  alsoFor(input: ClassifyInput, selfKey: string): Considered[];
}

/** A new, empty content registry. */
export const contentRegistry: () => ContentRegistry = contentRegistryImpl;

/** The built-in content types in their registration order: meeting calendar, minutes, agenda, staff report,
 *  ordinance or resolution, policy, staff directory, and the generic fallback. */
// canon:x0m0ts — The three axes
export const contentTypes: readonly ContentType[] = contentTypesImpl;

/** Registers every built-in type a registry does not already hold, in order; how many it added. */
export const registerContentTypes: (registry: ContentRegistry) => number = registerContentTypesImpl;

/** A content type whose detect and parse add the characters they examine to `ctx.work` (a detect at most once its
 *  window). */
export const counted: (type: ContentType) => ContentType = countedImpl;

/** The view of every profile the copy holds, test profiles excepted: what a classification reads with none given. */
// canon:rzcxsc — With no jurisdiction profile set, a copy recognizes local documents through every profile it holds
export const heldView: () => View = heldViewImpl;

// ---- helpers for writing a content type ----

/** A text with every white-space run one space, for matching a phrase a producer may wrap anywhere. */
export const flatten: (text: string) => string = flattenImpl;

/** How many lines, trimmed, match a pattern: a masthead recurs once per page, a reference once or twice. */
export const selfNaming: (text: string, re: RegExp) => number = selfNamingImpl;

/** The count `selfNaming` takes for page furniture: three. */
export const furnitureRecurs: number = furnitureRecursImpl;

/** An entity; `source` only when the locator answered, and `stretch` only where it is given. */
export const entity: (
  key: string,
  kind: string,
  label: string | null,
  facts: Facts,
  source?: SourceRef | null,
  stretch?: Stretch,
) => Entity = entityImpl;

/** Records a reference read again as another occurrence of its entity, which it changes in place, with its stretch where
 *  one is given. */
export const readAgain: (entity: Entity, source: SourceRef | null, stretch?: Stretch) => void = readAgainImpl;

/** Two entity sets by key: gone, appeared, and altered with which facts moved. */
export interface Diff {
  readonly gone: readonly Entity[];
  readonly appeared: readonly Entity[];
  readonly altered: readonly {
    readonly entity: Entity;
    readonly was: Entity;
    readonly moved: readonly { readonly fact: string; readonly was: JsonValue; readonly now: JsonValue }[];
  }[];
  readonly beforeCount: number;
  readonly afterCount: number;
}

/** Two entity sets diffed by key, naming the facts that moved. */
export const diffEntities: (before: readonly Entity[], after: readonly Entity[]) => Diff = diffEntitiesImpl;

/** A referential connection. */
export const referential: (from: string, to: string, relation: string) => Referential = referentialImpl;

/** A temporal connection. */
export const temporal: (
  from: string,
  to: string | null,
  relation: string,
  detail?: { readonly at?: string | null; readonly expectedBy?: string | null; readonly why?: TemporalWhy },
) => Temporal = temporalImpl;

/** A profile's pattern. */
export interface Pattern {
  readonly re: string;
  readonly flags?: string;
}

/** A vocabulary entry of the view: its pattern and whatever else its key carries. */
export interface VocabularyEntry {
  readonly pattern?: Pattern;
  readonly key?: string;
  readonly label?: string;
  readonly field?: string;
  readonly [more: string]: unknown;
}

/** A pattern with what a reader needs to know of the entry that gave it. */
export interface TaggedPattern<T> {
  readonly re: RegExp;
  readonly tag: T;
}

/** A form of an enactment space's numbers. */
export interface EnactmentForm {
  readonly pattern: Pattern;
  readonly normal?: readonly (
    | string
    | { readonly group?: number; readonly upper?: boolean; readonly unpad?: boolean; readonly default?: string }
  )[];
  readonly clean?: {
    readonly strip?: readonly Pattern[];
    readonly spaces?: "remove" | "collapse";
    readonly upper?: boolean;
  };
}

/** A practice value of the view, with the unit its profile counts it in. */
export interface PracticeValue {
  readonly value: number;
  readonly basis: JsonValue;
  readonly count: string | null;
  /** The levels of the bodies whose practice it is, and of no other's; null where the profile doesn't say. */
  readonly bodies: readonly BodyLevel[] | null;
}

/** The entries of one vocabulary key of the view. */
export const vocabulary: (view: View, key: string) => VocabularyEntry[] = vocabularyImpl;

/** A profile pattern compiled, wrapped and with reader flags added (only its own `i` and `u` kept), or null. */
export const vocabRegex: (
  pattern: unknown,
  wrap?: ((source: string) => string) | null,
  extra?: string,
) => RegExp | null = vocabRegexImpl;

/** The compiled patterns of one vocabulary key. */
export const vocabPatterns: (
  view: View,
  key: string,
  wrap?: ((source: string) => string) | null,
  extra?: string,
) => RegExp[] = vocabPatternsImpl;

/** A wrapper: a name ending a line. */
export const lineEnd: (source: string) => string = lineEndImpl;

/** A wrapper: a reference bounded by non-letters in prose (group 1). */
export const inProse: (source: string) => string = inProseImpl;

/** Whether any pattern matches. */
export const anyMatch: (patterns: readonly RegExp[], s: string) => boolean = anyMatchImpl;

/** Every match of several global patterns, in order, overlaps dropped (the earlier, then the longer, kept). */
export const allMatches: <T>(tagged: readonly TaggedPattern<T>[], s: string) => { m: RegExpExecArray; tag: T }[] =
  allMatchesImpl;

/** The enactment space's recognizers, one per kind of instrument (the number in group `num`). */
export const enactmentPatterns: (
  view: View,
  options?: { readonly blankNumber?: boolean },
) => TaggedPattern<{ readonly kind: string; readonly forms: readonly EnactmentForm[] }>[] = enactmentPatternsImpl;

/** An instrument's number as its space's form normalizes it, or null where no form reads it. */
export const enactmentNumber: (forms: readonly EnactmentForm[], text: string | undefined | null) => string | null =
  enactmentNumberImpl;

/** The view's codes of law, each a recognizer for a citation of one of its parts (the part in group `sec`) by the word
 *  the view's `law_words` give a part (`code_part`); none where the view gives no such word. */
export const codePatterns: (view: View) => TaggedPattern<{ readonly key: string; readonly label: string }>[] =
  codePatternsImpl;

/** A practice value of the view, or null when no profile supplies one. */
export const practiceValue: (view: View, name: string) => PracticeValue | null = practiceValueImpl;

// ---- the structure readings a content type returns ----

/** An instrument's form of law: an instrument enacts; a code section is a codifier's page of a code. */
export type LawForm = "instrument" | "code";

/** A section with its extent in the text read. */
export interface Section {
  readonly path: readonly string[];
  readonly number: string;
  readonly heading: string | null;
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef | null;
}

/** Why a text is not divided into sections. */
export type SectionsWhy =
  /** No line opens with a section number of a code the view names, then a title. */
  | "no_code_heading"
  /** The view gives no section-number form for any code. */
  | "no_code_forms"
  /** No `SECTION 1.` heading opens a line of the instrument. */
  | "no_instrument_heading"
  /** The text is neither an instrument nor a code section. */
  | "neither_form"
  /** As above, and the view gives no section-number form. */
  | "neither_form_no_code_forms"
  /** No outline heading opens a line of the policy after its header. */
  | "no_outline";

/** Why a passage is in no section. */
export type UnplacedWhy =
  /** It stands before the first heading. */
  | "before_first_heading"
  /** The text was not divided into sections. */
  | "text_not_divided";

/** A passage defining a term. */
export interface Definition {
  readonly term: string;
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef | null;
  readonly section: readonly string[] | null;
  readonly why?: UnplacedWhy;
}

/** A passage that excepts, with the section numbers it cites. */
export interface Exception {
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef | null;
  readonly section: readonly string[] | null;
  readonly cites: readonly string[];
  readonly why?: UnplacedWhy;
}

/** A field of a policy's header. */
export type HeaderField =
  | "type"
  | "number"
  | "title"
  | "effective"
  | "supersedes"
  | "reference"
  | "coordinator"
  | "review_due"
  | "revision_cycle";

/** A header field's value as written, with its extent; a date field's calendar date (null for a placeholder, with
 *  why); a type's series; a number's normal form; and `measured` on a field read right too rarely to rely on. */
export interface PolicyHeaderValue {
  readonly text: string;
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef | null;
  readonly date?: string | null;
  readonly why?: "placeholder_date";
  readonly key?: string;
  readonly series?: string;
  readonly normal?: string;
  readonly measured?: "below_target";
}

/** Why a header field was not read. */
export type HeaderFieldWhy =
  /** A date label with no calendar date beside or below it. */
  | "no_date_beside"
  /** A label with nothing beside it. */
  | "nothing_beside"
  /** A number in a form the series does not read. */
  | "number_form"
  /** No line opens with a policy series the view names. */
  | "no_series_named"
  /** No label the view gives for the field is in the block. */
  | "no_label";

/** A policy's header block: each field read, those missing and why, and its extent. */
export type PolicyHeader = Partial<Record<HeaderField, PolicyHeaderValue>> & {
  readonly missing: readonly HeaderField[];
  readonly missingWhy: Partial<Record<HeaderField, HeaderFieldWhy>>;
  readonly start: number;
  readonly end: number;
  readonly blockCut?: true;
};

/** Why no header block was read. */
export type HeaderWhy =
  /** The view gives no policy series and no header labels. */
  | "no_series_or_labels"
  /** No series anchors a header and no label is printed in the text. */
  | "no_block"
  /** As above, looked for in the first 16 KiB, where a header stands. */
  | "no_block_in_scan";

/** A passage stating to whom or what a policy applies. */
export interface Applicability {
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef | null;
  readonly section: readonly string[] | null;
  readonly why?: UnplacedWhy;
}

/** A row of a responsible-party and action table. */
export interface Responsibility extends Applicability {
  readonly party: string;
  readonly action: string;
  readonly step: string;
}

/** A table whose columns cannot be told apart, listed unread. */
export interface ResponsibilityUnread {
  readonly start: number;
  readonly end: number;
  readonly source: SourceRef | null;
  readonly section: readonly string[] | null;
  readonly why: /** A first action stands with no party's name beside it or on the short lines above it. */
    | "no_party_numbering"
    /** A party's action runs on to the next party's with no sentence ending it. */
    | "action_unbounded"
    /** No numbered action was found under the table's heading. */
    | "table_no_action"
    | UnplacedWhy;
}

/** A period's unit, where the text states it plainly. */
export type TimeframeUnits = "minutes" | "hours" | "days" | "business_days" | "weeks" | "months" | "years";

/** A passage stating a period or a time limit: a reading, never a deadline. */
export interface Timeframe extends Applicability {
  readonly text: string;
  readonly amount?: number;
  readonly units?: TimeframeUnits;
}

/** A policy's readings. */
export interface PolicyReadings {
  readonly header: PolicyHeader | null;
  readonly headerWhy: HeaderWhy | null;
  readonly sections: readonly Section[];
  readonly sectionsWhy: SectionsWhy | null;
  readonly sectionDigests: Readonly<Record<string, string>>;
  readonly definitions: readonly Definition[];
  readonly applicability: readonly Applicability[];
  readonly responsibilities: readonly Responsibility[];
  readonly responsibilitiesUnread: readonly ResponsibilityUnread[];
  readonly timeframes: readonly Timeframe[];
  readonly counts: Readonly<Record<string, number>>;
}

// ---- reading text from anywhere ----

/** A producer's text field: all pages' text newline-joined, per-page text, or office paragraphs; its undetermined
 *  markers and counts; and any sheets. */
export interface SuppliedText {
  readonly document?: string;
  readonly pages?: readonly unknown[];
  readonly paragraphs?: readonly unknown[];
  readonly sheets?: readonly { readonly text?: unknown }[];
  readonly undetermined?: readonly unknown[];
  readonly counts?: unknown;
  readonly [more: string]: unknown;
}

/** A size refusal a producer's marker states: the file's size and the limit, in bytes. */
export interface SizeRefusal {
  readonly size: number;
  readonly bound: number;
}

/** A text flattened: where it came from, its glyphs, the undetermined count and reasons, a size refusal, its segment
 *  map, and why it has none. */
export interface TextFlattened {
  readonly text: string;
  readonly source: "string" | "document" | "pages" | "paragraphs" | null;
  readonly chars: number;
  readonly undetermined: number;
  readonly reasons: readonly string[];
  readonly sizeRefusal: SizeRefusal | null;
  readonly segments: readonly Segment[];
  readonly positionWhy: PositionWhy | null;
}

/** Why a text carries no positions. */
export type PositionWhy =
  /** A bare string carries no container structure. */
  | "bare_string"
  /** No text was supplied. */
  | "nothing_supplied"
  /** The producer's document text is not its pages joined, so a page is not guessed. */
  | "document_not_pages_joined"
  /** The producer's document text is not its paragraphs joined. */
  | "document_not_paragraphs_joined"
  /** The producer emitted document text with no itemized parts beside it. */
  | "document_without_items"
  /** The producer's items carry no part index. */
  | "items_without_index";

/** A text flattened, with its segment map earned over a document string only by an exact join. */
export const flattenText: (supplied: unknown) => TextFlattened = flattenTextImpl;

/** The total locator over a segment map. */
export const makeLocator: (segments: readonly Segment[]) => Locate = makeLocatorImpl;

/** A text's decoded glyphs: no white space, U+FFFD or NUL; a surrogate pair once. */
export const glyphs: (text: string) => number = glyphsImpl;

/** The bounds of a classification view, in characters. */
export interface ViewLimits {
  readonly view: number;
  readonly head: number;
  readonly slack: number;
  readonly windows: number;
  readonly window: number;
  readonly sheetHeads: number;
  readonly sheetHead: number;
}

/** The protective bounds of classification: a text over `wholeMax` characters is classified from a view of at most
 *  `view.view`; detects are given the thread back over `yieldAt`; their work is bounded at `workFactor` times the text
 *  for each type. */
export const classifyLimits: {
  readonly wholeMax: number;
  readonly yieldAt: number;
  readonly workFactor: number;
  readonly view: ViewLimits;
} = classifyLimitsImpl;

/** The view a long text is classified from: sheet heads, the head, and windows of whole lines to its end. */
export const classificationView: (
  text: string,
  sheets?: readonly { readonly text?: unknown }[] | null,
  limits?: ViewLimits,
) => ClassificationView = classificationViewImpl;

/** The registries a reading or an assessment consults. */
export interface Recognisers {
  readonly stacks: StackRegistry;
  readonly types: ContentRegistry;
}

/** What a caller knows of a text it reads: as of a page, the view of its active profiles, and when it was read. */
export interface ReadInput extends PageContext {
  readonly view?: View | null;
  readonly at?: string | null;
}

/** Why no reading was produced. */
export type NotReadWhy =
  /** A producer's marker says the text was over the size that is read. */
  | "size_refused"
  /** Every region of the text is undetermined: a reading over text nobody decoded would be invented. */
  | "text_undetermined"
  /** No text was supplied. */
  | "no_text"
  /** More of the text is undetermined than decoded: a reading over the fragment would misrepresent it. */
  | "mostly_undetermined";

/** A text read: refused, with why; or the stack (advisory, from extracted text), the classification, and the type's
 *  reading or why there is none, with the decode's completeness and where positions could come from. */
export type TextReading =
  | {
      readonly determined: false;
      readonly partial: boolean;
      readonly chars: number;
      readonly undetermined: number;
      readonly reasons: readonly string[];
      readonly sizeRefusal: SizeRefusal | null;
      readonly why: NotReadWhy;
    }
  | {
      readonly determined: true;
      readonly partial: boolean;
      readonly chars: number;
      readonly undetermined: number;
      readonly reasons: readonly string[];
      readonly sizeRefusal: SizeRefusal | null;
      readonly textFrom: TextFlattened["source"];
      readonly positionParts: number;
      readonly positionWhy: PositionWhy | null;
      readonly stack: Identification;
      readonly classification: Classification;
      readonly parsed: Reading | null;
      /** Why there is no reading: null where the type read the text. */
      readonly parseError: /** The type declares no reader. */
        | "no_reader"
        /** The type's reader threw. */
        | "reader_threw"
        | null;
      readonly classifiedOver?: Omit<ClassificationView, "view">;
      /** Read over a full decode, or over a partial one with its shortfall stated. */
      readonly why: "full_decode" | "partial_decode";
    };

/** Reads text from anywhere: flattens it, refuses what may not honestly be read, identifies the stack, classifies, and
 *  hands the type's reader the locator and the supplied structure. */
// canon:xrh45y — The stack axis run over extracted text is advisory context, never a verdict about the document
// canon:dr9exe — From capture to reading
export const readText: (supplied: unknown, ctx: ReadInput, recognisers: Recognisers) => TextReading = readTextImpl;

// ---- what a text states: amounts, dates, periods, requirements ----

/** One thing found in a text: where it starts and ends there, by offset, and the words as written. */
export interface Matched {
  readonly start: number;
  readonly end: number;
  readonly words: string;
}

/** An amount of money, or two joined as a range. `figure` is the amount written as `found/calc`'s `parseFigure` takes
 *  it, which that function then reads or says why it cannot: its sign, digits and magnitude as printed, a qualifier
 *  ("about") before them, with the sign and the digits put in where the text names its currency or its number in words
 *  ("fifty dollars" is `$50`, "10 cents" `$0.10`), a range's ends joined by "to", and a hundred multiplied out ("$5
 *  hundred thousand" is `$500 thousand`). Where what is written makes no one amount, `figure` is its words with a `?`
 *  after them, which that function refuses: words that make no number, words and digits that differ, digits in groups
 *  parted by spaces, two amounts side by side ("$3 or 4 million"), or a second number that may be a range's end or a
 *  count ("$5 to 10"). `bracketed` is whether brackets of its own close it in, which
 *  in a table commonly says that it is below zero, and in a sentence does not: only where the amount and its brackets
 *  are all of the text given are they part of the words and of the figure. */
// canon:r36beb — "Find in this", and browse
export interface AmountMatched extends Matched {
  readonly figure: string;
  readonly bracketed: boolean;
}

/** A calendar date, as `YYYY-MM-DD`; `null` where the words do not name one whole day that there is: no year, or two
 *  digits of one; two days joined; a day its month lacks; a month and its year after the number of a thing ("December
 *  2026" in "Resolution 14 of December 2026"), that number being no part of it; or numbers that two orders read differently, in a view whose
 *  locale does not say which is meant, as one that names no region does not. Four digits after a day that are no likely
 *  year (1700 to 2199), or that count something, are no part of it ("March 3 2500 residents"). */
// canon:r36beb — "Find in this", and browse
// canon:8ghvb1 — Undetermined is a first-class answer
export interface DateMatched extends Matched {
  readonly date: string | null;
}

/** A length of time: how many, `null` where the words name no one number (a range, two numbers side by side, words that
 *  make no number, a number and the one in brackets after it that differ, digits in groups parted by spaces, or a minus
 *  sign, which may be a list's mark); of what; and the words before it that make a limit of it ("within"), outside
 *  `words` and without the article or "approximately" after them, `null` where none that the language's list holds stand
 *  there. It says how long and never from when. */
// canon:r36beb — "Find in this", and browse
// canon:8ghvb1 — Undetermined is a first-class answer
export interface PeriodMatched extends Matched {
  readonly amount: number | null;
  readonly unit: TimeframeUnits;
  readonly limit: string | null;
}

/**
 * The matchers of one view, each taking a text and answering what it finds in reading order, no two overlapping. They
 * give the same answer each time, read by the view's language alone and record nothing; what they miss is no evidence
 * that nothing is there. Work is linear in the text. An offset is into the text given; one line break reads as a space.
 *
 * - `amounts`: a currency sign and digits, or a number and a currency's name, with a magnitude ("million") and as a
 *   range. A bare number is none, and a part in words ("half a million", "five and a half million") is not read.
 * - `dates`: a month named with a day, and a weekday before it; or a day, a month and a year in digits. A month with no
 *   day, or a name in small letters that its language capitalizes ("may 3 people"), is none. No number of a thing is
 *   taken for a day (`numberNamer`).
 * - `periods`: a number, in digits or words, and a unit of time. "A year" is none, nor is a calendar year's number
 *   before a unit ("the 2025 year-end").
 * - `requirements`: each whole sentence that says somebody shall or must do something, once. It is told by its words
 *   alone, and no force is given to it.
 */
// canon:r36beb — "Find in this", and browse
export interface Matchers {
  readonly language: string;
  readonly amounts: (text: string) => readonly AmountMatched[];
  readonly dates: (text: string) => readonly DateMatched[];
  readonly periods: (text: string) => readonly PeriodMatched[];
  readonly requirements: (text: string) => readonly Matched[];
}

/** Takes a view and returns its matchers, made once for the many texts of one request; or refuses, where the view names
 *  no language or no words are held for it: another language's are never used. */
// canon:r36beb — "Find in this", and browse
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const matchersOf: (
  view: View,
) => { readonly ok: true; readonly matchers: Matchers } | { readonly ok: false; readonly code: LanguageWordsCode } =
  matchersOfImpl;

/** Takes a language's words and returns what tells, of a number that stands before a month's name with no ending of a
 *  day's ("14th"), whether it is the number of a thing and no day. It takes what stands before the number, of which it
 *  looks at the last 80 characters, with its line breaks; and whether "of" alone stands between the number and the month.
 *  With "of" the number is a day only where a word or a mark that leads to one stands before it ("signed the 14 of
 *  December", "dated: 14 of December"), or where its line begins with it, and never after a thing's name ("Resolution 14 of
 *  December", "pages 12 to 14 of December"). Without "of" it is a day unless such a name stands before it in its own line
 *  ("Item 14 December"), or a letter or two, or a year with letters before it or none, and a hyphen ("2026-14 December", "PLN22-14 December"): a date after a comma or in the
 *  line beneath stays one, but after the numbers of several things, which a comma parts too ("Items 2, 3 May"). The matchers' `dates` go by it, and so does
 *  whoever reads the dates of a sentence. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const numberNamer: (words: LanguageWords) => (before: string, isOf: boolean) => boolean = numberNamerImpl;

// ---- change between two captures ----

/** What a change assessment is told: as of a page, the view, when each capture was taken, and the caller's time. */
export interface ChangeContext extends PageContext {
  readonly view?: View | null;
  readonly beforeAt?: string | null;
  readonly afterAt?: string | null;
  readonly now: string;
}

/** A layer of the assessment. */
export type Layer =
  /** Which stack built the page. */
  | "stack"
  /** Whether any byte differs. */
  | "bytes"
  /** Whether the difference is noteworthy. */
  | "noteworthy"
  /** What type of content the page is. */
  | "content_type"
  /** Whether the change is meaningful for that type. */
  | "meaning"
  /** What the change connects to. */
  | "connections";

/** What a layer said. */
export type TrailNote =
  /** The stack was identified, with its handler, confidence and signals. */
  | "stack_identified"
  /** The captures could not be compared. */
  | "not_compared"
  /** The two captures are the same bytes. */
  | "identical_bytes"
  /** The bytes differ, with the start of each identity digest. */
  | "bytes_differ"
  /** The stack is not certain, so no difference is narrowed. */
  | "stack_not_certain"
  /** Only machinery differs, with how much was normalized. */
  | "only_machinery"
  /** Only the surroundings differ, with how much was normalized. */
  | "only_surroundings"
  /** The substance differs. */
  | "substance_differs"
  /** The content type could not be decided. */
  | "type_undecided"
  /** The content type was identified, with its confidence and signals. */
  | "type_identified"
  /** The type declares no reader or no judgment. */
  | "reader_missing"
  /** The type's reader threw on a capture. */
  | "reader_failed"
  /** The type's judgment threw. */
  | "assess_failed"
  /** The type could not say. */
  | "reader_undecided"
  /** The type judged the change, with how many changes and whether meaningful. */
  | "type_assessed"
  /** The type's connections threw, so none are given. */
  | "connections_failed"
  /** The type found connections, with how many. */
  | "connections_implied";

/** One step of the trail. */
export interface TrailEntry {
  readonly layer: Layer;
  readonly note: TrailNote;
  readonly [detail: string]: unknown;
}

/** The verdict of an assessment: unwatchable (a shell); identical; undetermined; unchanged; restyled; changed
 *  (meaningfully, or where the substance differs and nothing can be said of what); routine. */
export type ChangeVerdict =
  "unwatchable" | "identical" | "undetermined" | "unchanged" | "restyled" | "changed" | "routine";

/** Why an assessment answered as it did. */
export type ChangeWhy =
  /** The page is built in the browser: what was captured is the empty frame. */
  | "shell_captured"
  /** The two captures could not be compared, so nothing is claimed. */
  | "not_compared"
  /** The source served exactly the bytes the record holds. */
  | "same_bytes"
  /** The bytes differ and the stack is not recognized well enough to say whether it matters. */
  | "stack_not_certain"
  /** Only machinery the site rebuilds on every visit differs. */
  | "only_machinery"
  /** Only the surroundings, such as navigation, differ. */
  | "only_surroundings"
  /** Which kind of document this is could not be decided, so what changed is not described. */
  | "type_undecided"
  /** The type declares no reader or no judgment. */
  | "reader_missing"
  /** The type's reader could not read one of the captures. */
  | "reader_failed"
  /** The type could not compare the two readings. */
  | "assess_failed"
  /** The type could not say (its own why is `typeWhy`). */
  | "reader_undecided"
  /** The type judged the change (its own why is `typeWhy`). */
  | "type_assessed";

/** What was verified unchanged: identical bytes, the same substance, or what the type confirmed. */
export type Confirmation =
  | { readonly kind: "identical_bytes"; readonly hash: string; readonly at: string | null }
  | { readonly kind: "same_substance"; readonly digest: string; readonly at: string | null }
  | { readonly kind: "type_confirmed"; readonly detail: Confirmed; readonly at: string | null };

/** Change between two captures, assessed: the verdict, whether meaningful (null where nothing may be claimed), the
 *  worst grade and the changes, the connections, the content type once reached, a confirmation, why, the trail, the
 *  layer it stopped at, and the profile of the stack. */
export interface ChangeAssessment {
  readonly verdict: ChangeVerdict;
  readonly meaningful: boolean | null;
  readonly significance?: Significance | null;
  readonly changes: readonly Change[];
  readonly connections: readonly Connection[];
  readonly contentType?: string;
  readonly confirmation?: Confirmation | null;
  readonly why: ChangeWhy;
  readonly typeWhy?: AssessmentWhy;
  readonly trail: readonly TrailEntry[];
  readonly stoppedAt: Layer;
  readonly profile: ProfileRecord;
}

/** Change between two captures of one address, assessed by layers, stopping at the first that settles it. */
// canon:h3c4k6 — Change between two captures of one address is assessed by one entry point, in layers
// canon:r63ywg — Every result of a change check carries a trail saying where the reasoning stopped
// canon:6ktk56 — A confirmation survives a change: on a list, what did not move is still reported
export const assessChange: (
  before: ByteInput,
  after: ByteInput,
  ctx: ChangeContext,
  recognisers: Recognisers,
) => ChangeAssessment = assessChangeImpl;
