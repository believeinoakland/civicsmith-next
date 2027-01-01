// The contract of `found/passages`: what every dimension cites and two packages share without storage. The content
// extent (which part of a document) with its one grammar, its canonical form, its test of coverage and its check
// against what the record knows of the document; and the instrument, its versions and its portions (a path with the
// passage it points at), the shape norms and contracts both hold, with the instrument's key composed only from the
// jurisdiction's profiles; and the content address, taken over a capture, an extent's canonical form and a chain's.
// Pure: no storage, no clock, no words; the one hash is the caller's.

import type { Validity } from "@civicsmith/found-civil-time";
import type { Conflict, View } from "@civicsmith/found-jurisdictions";
import { contentAddress as contentAddressImpl } from "./src/address.ts";
import { checkExtentBounds as checkExtentBoundsImpl } from "./src/bounds.ts";
import {
  canonicalExtent as canonicalExtentImpl,
  citedAs as citedAsImpl,
  readExtent as readExtentImpl,
} from "./src/extent.ts";
import {
  instrumentKey as instrumentKeyImpl,
  referencedInstrument as referencedInstrumentImpl,
  sameInstrument as sameInstrumentImpl,
} from "./src/instrument.ts";
import {
  checkPortion as checkPortionImpl,
  parsePortionPath as parsePortionPathImpl,
  portionPathMax as portionPathMaxImpl,
} from "./src/portion.ts";
import { portionRelation as portionRelationImpl } from "./src/portion-relation.ts";
import {
  extentCovers as extentCoversImpl,
  extentRelation as extentRelationImpl,
  extentsBeside as extentsBesideImpl,
  passageWithin as passageWithinImpl,
} from "./src/relation.ts";

// ---- the extent ----

/** A rectangle as four finite numbers, `[x0, y0, x1, y1]`, in PDF default user space; written in either corner
 *  order, and read with its corners ordered. */
export type Rect = readonly [number, number, number, number];

/** The one coordinate space a rectangle is addressed in: PDF default user space. A rectangle stated in any other
 *  space is refused by name. */
export type RectSpace = "user";

/** What a piece of content is cited as: the body's text, an image's own bytes, or an item of the document's
 *  envelope (a tracked change, a comment, a core property, a speaker note), which is the document's bytes and still
 *  not what the document says. */
export type CitedAs = "text" | "bytes" | "envelope";

/** The kinds of extent, every one with a reader that produces it. */
export type ExtentKind =
  /** The whole document. */
  | "document"
  /** A page of a PDF, or a region of one; or a standalone image (a photo or a scan that is its own document), whose
   *  one page is page 0. */
  | "pdf-page"
  /** One cell of a sheet. */
  | "sheet-cell"
  /** A range of cells of a sheet. */
  | "sheet-range"
  /** A slide of a deck, or one shape on it. */
  | "slide-shape"
  /** A paragraph of a word-processing document, a plain text or a web page, or one run in it. */
  | "doc-para"
  /** A table of a word-processing document, or one cell of it. */
  | "doc-table"
  /** An image, cited as its own bytes or as the text read from it. */
  | "image"
  /** A part of a document outside its body text: a footnote, endnote, header, footer, comment, tracked deletion,
   *  text box, speaker note, master text or cell note. */
  | "doc-part"
  /** An item of the document's envelope. */
  | "envelope";

/** The items an envelope extent names. */
export type EnvelopeItem = "tracked-change" | "comment" | "core-property" | "speaker-note";

/** What every extent carries: its kind and the form a person reads ("page 14", "Sheet1!C7"), which the reader that
 *  knows the container produces. The human form is never part of the canonical form, so two extents differing only
 *  in it are one address. */
// canon:3sz03j — Extent
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export interface ExtentBase<K extends ExtentKind> {
  readonly kind: K;
  readonly ref: string;
}

/** The whole document. A citation that names no part is this extent; there is no empty or unstated extent. */
// canon:twyb3n — A citation that names no part means the whole document; an extent is never empty
export interface DocumentExtent extends ExtentBase<"document"> {}

/** A page of a PDF by its index from zero, with a region of it and the run a chunk of it is, when stated. The text read
 *  from a standalone image is placed at page 0 of it, never with a region: a standalone image has no user space. */
export interface PdfPageExtent extends ExtentBase<"pdf-page"> {
  readonly page: number;
  readonly rect?: Rect;
  readonly space?: RectSpace;
  readonly run?: number;
}

/** One cell of the sheet named as the container spells it, in A1 notation (`$` markers and either case allowed). */
export interface SheetCellExtent extends ExtentBase<"sheet-cell"> {
  readonly sheet: string;
  readonly cell: string;
}

/** A range of cells, `A1:B2` or one cell standing for a one-cell range, in either corner order. */
export interface SheetRangeExtent extends ExtentBase<"sheet-range"> {
  readonly sheet: string;
  readonly range: string;
  readonly run?: number;
}

/** A slide by its number, with one shape on it and a run of that shape, when stated. */
export interface SlideShapeExtent extends ExtentBase<"slide-shape"> {
  readonly slide: number;
  readonly shape?: number;
  readonly run?: number;
}

/** A paragraph by its index from zero, with one run of it when stated: of a word-processing document, which is
 *  addressed by paragraph, never by page; of a plain text; or of a web page's visible text, as `found/formats` reads
 *  it from the captured page, where a table's row is one paragraph. */
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
export interface DocParaExtent extends ExtentBase<"doc-para"> {
  readonly para: number;
  readonly run?: number;
}

/** A table of a word-processing document by its index from zero, with one cell of it in A1 notation when stated. */
export interface DocTableExtent extends ExtentBase<"doc-table"> {
  readonly table: number;
  readonly cell?: string;
}

/** An image: the container member it is, or the page (and region) of a PDF it is painted on, never both. Cited as
 *  its own bytes unless stated as text read from it. */
export type ImageExtent = ImageMemberExtent | ImagePaintedExtent;

/** An image named by the container member it is (`part`). */
export interface ImageMemberExtent extends ExtentBase<"image"> {
  readonly citedAs?: "bytes" | "text";
  readonly part: string;
  readonly page?: never;
  readonly rect?: never;
  readonly space?: RectSpace;
}

/** An image named by the page of a PDF it is painted on, by its index from zero, and the region, when stated. */
export interface ImagePaintedExtent extends ExtentBase<"image"> {
  readonly citedAs?: "bytes" | "text";
  readonly part?: never;
  readonly page: number;
  readonly rect?: Rect;
  readonly space?: RectSpace;
}

/** A part of a document outside its body text: the container part it sits in, and the element reference the reader
 *  gives it, which is part of its address. */
export interface DocPartExtent extends ExtentBase<"doc-part"> {
  readonly part: string;
  readonly element: string;
}

/** An item of the envelope: its item kind, the container part its bytes sit in, the paragraph or shape it is
 *  anchored at (none for a core property), its name (stated for a core property, null where the item has none), and
 *  its ordinal from zero among items of its kind sharing that part, anchor and name. */
export interface EnvelopeExtent extends ExtentBase<"envelope"> {
  readonly item: EnvelopeItem;
  readonly part: string;
  readonly at: DocParaExtent | SlideShapeExtent | null;
  readonly name: string | null;
  readonly n: number;
}

/** Which part of a document a piece of content is: one grammar for every kind. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export type Extent =
  | DocumentExtent
  | PdfPageExtent
  | SheetCellExtent
  | SheetRangeExtent
  | SlideShapeExtent
  | DocParaExtent
  | DocTableExtent
  | ImageExtent
  | DocPartExtent
  | EnvelopeExtent;

/** What an extent's field is refused for. */
export type ExtentFieldFault =
  /** A required field is absent. */
  | "missing"
  /** An index or number that is not a whole number at or above its least value. */
  | "not_whole"
  /** A cell or range that is not A1 notation. */
  | "not_a1"
  /** A rectangle that is not four finite numbers. */
  | "not_rect"
  /** Text that is empty once trimmed. */
  | "blank"
  /** A value outside the field's closed list. */
  | "not_listed"
  /** A field the kind does not have. */
  | "unknown";

/** The value is not an extent: not an object, or its kind is none of the grammar's. Such an extent covers nothing and
 *  no content is made from it. */
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export interface ExtentUnreadable {
  readonly ok: false;
  readonly code: "extent_unreadable";
}

/** The kind names a region of a web page's markup (a node or a selector), which no reader produces; refused by its
 *  kind's name. A paragraph of a web page is not this: its reader produces it, as `doc-para`. */
// canon:1p1nf9 — An extent inside a web page is refused by name while no reader produces one
export interface ExtentUnproduced {
  readonly ok: false;
  readonly code: "extent_unproduced";
  readonly kind: string;
}

/** A field of the extent is refused: the field's path (such as `rect` or `at.para`) and why. */
export interface ExtentFieldInvalid {
  readonly ok: false;
  readonly code: "extent_field_invalid";
  readonly field: string;
  readonly fault: ExtentFieldFault;
}

/** A rectangle is stated in a space other than user space, which is refused before any number in it is read. */
export interface ExtentNotUserSpace {
  readonly ok: false;
  readonly code: "extent_not_user_space";
  readonly space: string;
}

/** The extent carries no form a person can read. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export interface ExtentRefMissing {
  readonly ok: false;
  readonly code: "extent_ref_missing";
}

/** Takes a value from outside (a stored row, a request, a reader's output) and returns it as an extent of the grammar,
 *  its kind judged before its fields, or refuses it. The form a person reads stays as it was sent where the extent's own
 *  fields bear it out, being one of the forms that the readers write for just that place; else it is written anew from
 *  them, and nothing of what was sent for it is in the answer. The names that a place holds in its fields are held to its
 *  document as far as that is known: a sheet's and a part's by `checkExtentBounds`, and a part's element's and an item's
 *  by `nameOutside` of `intake/text`. Never throws. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export const readExtent: (
  value: unknown,
) =>
  | { readonly ok: true; readonly extent: Extent }
  | ExtentUnreadable
  | ExtentUnproduced
  | ExtentFieldInvalid
  | ExtentNotUserSpace
  | ExtentRefMissing = readExtentImpl;

declare const canonicalBrand: unique symbol;

/** An extent's canonical form: the text the content address is taken over. */
export type CanonicalExtent = string & { readonly [canonicalBrand]: true };

/** Takes an extent and returns its one canonical form: fields fixed per kind, an absent field written as null, a
 *  rectangle's corners ordered, a cell or range in A1 without `$` and in upper case, a range always with both corners,
 *  the sheet name as the container spelled it, and the human form left out. Two extents of one kind that mean one
 *  passage give one form. A cell and the one-cell range of it keep their kinds' forms, and `extentRelation` reads
 *  them as the same: the form is fixed byte for byte as content addresses were already taken over it (a part's
 *  element reference written `ref`), so no imported content address moves. */
export const canonicalExtent: (extent: Extent) => CanonicalExtent = canonicalExtentImpl;

declare const contentAddressBrand: unique symbol;

/** A content address: the SHA-256, as 64 lower-case hexadecimal characters, that names one passage of one capture
 *  under one chain. Nothing allocates it, and two members who cite the same passage get the same one. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
export type ContentAddress = string & { readonly [contentAddressBrand]: true };

/** Takes the capture's SHA-256, an extent, the canonical form of the chain its text was produced by (`null` where no
 *  chain applies, as for an image cited as itself, or none is held) and the record's one hash over a string's UTF-8,
 *  and returns the passage's content address. It is taken over the canonical JSON of `{v: 1, capture_sha, extent,
 *  chain}`, the extent and the chain each as its canonical text and an absent chain as null: byte for byte the form
 *  imported addresses were taken over, so none moves. The chain is given as `found/text-chain`'s `canonicalChain`
 *  writes it: any other text gives another address. Never throws. */
// canon:yvq76s — The content address is computed from the capture, the canonical extent and the chain
// canon:7wxjyv — An image cited as itself has no chain and no cap, and answers "does not apply"
export const contentAddress: (
  captureSha256: string,
  extent: Extent,
  chain: string | null,
  sha256: (text: string) => string,
) => ContentAddress = contentAddressImpl;

/** What `citedAs` an extent is: `bytes` for an image unless stated as text, `envelope` for an envelope item, and `text`
 *  for every other kind. */
export const citedAs: (extent: Extent) => CitedAs = citedAsImpl;

/** How two extents of one document stand: the same part; the second strictly inside the first (`narrower`); the
 *  first inside the second (`wider`); neither inside the other; or `unreadable`, when either names what the grammar
 *  cannot place against the other. */
export type ExtentRelation = "same" | "narrower" | "wider" | "disjoint" | "unreadable";

/** Takes two extents of one document and returns how the second stands to the first, on their canonical forms. The
 *  whole document holds every other extent; a page holds its regions; a paragraph its runs; a slide its shapes; a
 *  sheet its cells; and a moved citation (another page, paragraph, slide or sheet) is `disjoint`, never narrower.
 *  Every case the grammar cannot place is something other than `narrower`. Never throws. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:wz9xm7 — An extent of an unknown or unreadable kind covers nothing
export const extentRelation: (outer: Extent, inner: Extent) => ExtentRelation = extentRelationImpl;

/** Takes two extents of one document and returns whether the first covers the second: `same` or `narrower`. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export const extentCovers: (outer: Extent, inner: Extent) => boolean = extentCoversImpl;

/** Takes the extents of one document and returns a reader that gives, for any extent of it, the places in that list,
 *  in order, of those `extentRelation` finds the same, narrower or wider. Each is read once, and an extent is set only
 *  against those on its own page, sheet, slide, paragraph or table. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export const extentsBeside: (held: readonly Extent[]) => (extent: Extent) => readonly number[] = extentsBesideImpl;

// ---- an extent against its document ----

/** The kind of document an extent is tested against, as its reader identified it; `null` when the record has not
 *  identified it. */
export type ContainerKind =
  "pdf" | "word-processing" | "spreadsheet" | "presentation" | "web-page" | "image" | "plain-text" | null;

/** A count the record holds, or `null` when it holds none: undetermined, never zero and never an error. */
// canon:xcb82e — A count the record does not hold is undetermined, never zero and never an error
export type HeldCount = number | null;

/** One sheet as the record knows it: the grid the format can hold (`null` in a dimension the format fixes no size
 *  for), and, under its own name, the range the capture used, so "empty at capture" and "outside the grid" stay two
 *  facts. */
// canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
export interface SheetFacts {
  readonly formatRows: number | null;
  readonly formatColumns: number | null;
  readonly usedRange: string | null;
}

/** What the record knows of one document, each fact `null` where it holds none: its kind; its pages and their boxes (by
 *  page index; a standalone image is one page whatever is held); its paragraphs (a web page's are those of its
 *  visible text), slides (and each slide's shapes, by slide number), tables and sheets; the container members it holds
 *  (images, parts); and the image regions painted on each page. A map with no entry for a page or slide holds no fact
 *  for it, never zero: a page that paints no image is an entry with no regions. */
export interface DocumentFacts {
  readonly container: ContainerKind;
  readonly pages: HeldCount;
  readonly pageBoxes: ReadonlyMap<number, Rect> | null;
  readonly paragraphs: HeldCount;
  readonly slides: HeldCount;
  readonly shapes: ReadonlyMap<number, number> | null;
  readonly tables: HeldCount;
  readonly sheets: ReadonlyMap<string, SheetFacts> | null;
  readonly parts: readonly string[] | null;
  readonly pageImages: ReadonlyMap<number, readonly Rect[]> | null;
}

/** The level at which a bound could not be checked. */
export type BoundLevel =
  | "container_kind"
  | "page_count"
  | "page_box"
  | "paragraph_count"
  | "slide_count"
  | "shape_list"
  | "table_count"
  | "table_grid"
  | "sheet_list"
  | "sheet_grid"
  | "part_list"
  | "envelope_items"
  | "page_images"
  /** A part's element references: the record holds no list of them. */
  | "part_elements"
  /** A run of a page, range, shape or paragraph: the record holds no count of a unit's runs. */
  | "run_count";

/** Why a bound could not be checked. */
export type BoundUnchecked =
  /** The record holds no such fact for the document. */
  | "not_held"
  /** The format fixes no size in that dimension, so there is no bound to check, stated as such. */
  | "format_unbounded";

/** The extent lies outside its document: which field, the value it names, and the figure it is outside (the page
 *  count, the deck's slides, the paragraph count, the format's grid); a sheet the document does not have, and a region
 *  of a standalone image, which has no user space, carry no figure. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export interface ExtentOutside {
  readonly ok: false;
  readonly code: "extent_outside";
  readonly field: string;
  readonly value: string | number;
  readonly figure: number | null;
}

/** The extent's kind, or the kind of an envelope item's anchor, does not address this kind of document: a page of a
 *  word-processing document, a shape anchoring a comment in one, any place in a web page but a paragraph of its
 *  visible text, the one place its reader produces, a paragraph, cell or shape of a standalone image, or a part
 *  outside the body or an envelope item of a plain text or a standalone image, which hold none. */
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
// canon:1p1nf9 — An extent inside a web page is refused by name while no reader produces one
export interface ExtentWrongContainer {
  readonly ok: false;
  readonly code: "extent_wrong_container";
  readonly kind: ExtentKind;
  readonly container: Exclude<ContainerKind, null>;
}

/** An image is named by a container member, and the document is not a container that holds members. */
export interface ExtentNotAContainer {
  readonly ok: false;
  readonly code: "extent_not_a_container";
}

/** An image is cited by page and region where the record holds that the page paints no image there. */
export interface ExtentNoImagePainted {
  readonly ok: false;
  readonly code: "extent_no_image_painted";
  readonly page: number;
}

/** Whether an extent lies inside its document; an extent that does not read as one of the grammar is refused as
 *  `readExtent` refuses it. */
export type ExtentBounds =
  /** Inside, including a cell that exists and is empty. */
  | { readonly ok: true; readonly within: "inside" }
  /** Admitted, with the bound that could not be checked, at which level, and why. */
  | { readonly ok: true; readonly within: "undetermined"; readonly level: BoundLevel; readonly why: BoundUnchecked }
  | ExtentOutside
  | ExtentWrongContainer
  | ExtentNotAContainer
  | ExtentNoImagePainted
  | ExtentUnreadable
  | ExtentUnproduced
  | ExtentFieldInvalid
  | ExtentNotUserSpace
  | ExtentRefMissing;

/** Takes an extent and what the record knows of its document, and returns whether the extent lies inside it. A bound
 *  the facts do not settle is admitted as undetermined in one fixed shape, never refused and never read as zero. In a
 *  web page a paragraph is judged as in any document of paragraphs, and every other place is refused; a standalone
 *  image is one page, page 0, and any page past it is outside the document.
 *  The check that an extent resolves is `slice/content`'s `passageReader`, which reads the facts of the document and
 *  calls this; the composition root registers it with `kernel/passages`. Never throws. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:xcb82e — A count the record does not hold is undetermined, never zero and never an error
export const checkExtentBounds: (extent: Extent, facts: DocumentFacts) => ExtentBounds = checkExtentBoundsImpl;

// ---- passages ----

/** A passage: one extent of one captured document, the document named by the caller's own reference (the record's
 *  capture or content address, which this package holds opaque). */
export interface Passage<D extends string = string> {
  readonly document: D;
  readonly extent: Extent;
}

/** Takes a passage and the passages a text is held as, and returns whether the passage lies within them: of the same
 *  document, and an extent that one of them covers, or the cells of a sheet or a region of a page that several of
 *  them cover together. Never throws. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
export const passageWithin: <D extends string>(passage: Passage<D>, held: readonly Passage<D>[]) => boolean =
  passageWithinImpl;

// ---- the instrument ----

/** The active profiles read as one: a combination's view and the facts it withheld. */
export interface Jurisdiction {
  readonly view: View;
  readonly conflicts: readonly Conflict[];
}

declare const instrumentKeyBrand: unique symbol;

/** An instrument's key, shaped as a work identifier, `/eli/<jurisdiction>/<issuer>/<number>`, or
 *  `/eli/<jurisdiction>/<issuer>/<series>/<number>` for a source in a series: the jurisdiction's segment from the
 *  profiles' `instrument_key`, the issuer's segment from the matched `standard_sources` entry and the series' from its
 *  `series.key`, so series sharing an issuer never share a key; and the instrument's own number or section path as the
 *  citation states it, a series' number in the series' `normal` form where the profile states one, as one segment
 *  (white space removed, a path separator written as a hyphen, lower-cased). Made only by this package's
 *  composition. */
// canon:w2kx0b — Instrument
// canon:3nfd2b — Norms that share an instrument key are its versions
export type InstrumentKey = string & { readonly [instrumentKeyBrand]: true };

/** Why an instrument's key cannot be composed. */
export type InstrumentKeyUndetermined =
  /** The active profiles state no jurisdiction segment for the key. */
  | "jurisdiction_unstated"
  /** The profiles disagree on the jurisdiction segment, so it is withheld. */
  | "jurisdiction_withheld"
  /** No source of the profiles has a citation pattern the citation matches. */
  | "citation_unmatched"
  /** The matched source states no issuer segment, or names a series with no series segment. */
  | "source_keyless"
  /** The citation states no number or section path. */
  | "number_unstated";

/** An instrument's key, composed: the key, the source matched (its `source` as the profile names it), and the
 *  bases of the two profile facts it was composed from. */
export interface InstrumentKeyComposed {
  readonly ok: true;
  readonly key: InstrumentKey;
  readonly source: string;
  readonly basis: readonly string[];
}

/** An instrument's key that cannot be composed, with why, and the source the citation matched (its `source` as the
 *  profile names it), or `null` where it matched none. */
export interface InstrumentKeyNotComposed {
  readonly ok: false;
  readonly code: InstrumentKeyUndetermined;
  readonly source: string | null;
}

/** Takes the jurisdiction and a citation as written, and returns the instrument's key composed from profile data and
 *  the number or section path the citation states, or why it cannot be. The source is the first of the profiles'
 *  `standard_sources` whose citation pattern matches; a series' own number names the instrument; else the number ending
 *  what the pattern matched, read in the section form of the code the source names from where that number begins, so
 *  no other number in the text is taken. Anything after the number names a portion. No place is named in code. Never
 *  throws. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
// canon:sqnf2v — No jurisdiction in the product's code
export const instrumentKey: (
  jurisdiction: Jurisdiction,
  citation: string,
) => InstrumentKeyComposed | InstrumentKeyNotComposed = instrumentKeyImpl;

/** A reference a reading of a document makes to an instrument: a code and a section of it, or a citation's text
 *  (tried over its label, then its key, then the reference itself). */
export type InstrumentReference =
  | { readonly kind: "code_section"; readonly code: string; readonly section: string }
  | { readonly kind: "citation"; readonly texts: readonly string[] };

/** Takes the jurisdiction and a reference, and returns the key of the instrument it names, with how it was read, or
 *  null when none can be composed. A code and section names the source whose `code` is that code, the section read
 *  from its first digit as a citation's number is, so either reference to one instrument gives one key. Never throws. */
// canon:0cqtb8 — An instrument's key is composed only from profile data and the instrument's own number or section path
export const referencedInstrument: (
  jurisdiction: Jurisdiction,
  reference: InstrumentReference,
) => { readonly key: InstrumentKey; readonly how: "code_section" | "citation" } | null = referencedInstrumentImpl;

/** One version of an instrument: its key, and the period its text stood over, in the common validity form. Two
 *  holdings that share a key are versions of one instrument. */
// canon:a49v27 — Version, of an instrument
// canon:3nfd2b — Norms that share an instrument key are its versions
export interface Version {
  readonly instrument: InstrumentKey;
  readonly period: Validity;
}

/** Takes two versions and returns whether they are versions of one instrument: whether their keys are one. */
// canon:3nfd2b — Norms that share an instrument key are its versions
export const sameInstrument: (a: Version, b: Version) => boolean = sameInstrumentImpl;

// ---- portions and requirements ----

/** The most characters a portion path holds. */
export const portionPathMax: 200 = portionPathMaxImpl;

declare const portionPathBrand: unique symbol;

/** A path within an instrument (a section, a clause, a paragraph), as the instrument writes it: non-blank once
 *  trimmed, at most `portionPathMax` characters, held trimmed. */
export type PortionPath = string & { readonly [portionPathBrand]: true };

/** A value given as a portion path is not a string, is blank once trimmed, or is longer than `portionPathMax`. */
export type PortionPathInvalid = "portion_path_invalid";

/** Takes a value from outside and returns it as a portion path, or refuses it. */
export const parsePortionPath: (
  value: unknown,
) => { readonly ok: true; readonly path: PortionPath } | { readonly ok: false; readonly code: PortionPathInvalid } =
  parsePortionPathImpl;

/** What one portion is to another of the same instrument: the same; `within` it; `around` it, the other lying in this
 *  one; `apart` from it, so that neither holds anything of the other; or `unsettled`, where the paths don't say. */
export type PortionRelation = "same" | "within" | "around" | "apart" | "unsettled";

/** Takes two paths within one instrument, and whether it is a law (a statute, a regulation or an ordinance), and returns
 *  what the second is to the first, as their numbering shows it. It reads the paths alone: neither the text nor where a
 *  portion begins is asked, so it doesn't know whether either exists. "5(a)" lies in "5", and "5(b)" is apart from it.
 *  "5.1" and "5A" are apart from "5" in a law, as "Chapter 5.1" is from "Chapter 5", and unsettled in anything else, or
 *  of an item, a table or the like, where the longer may lie in the shorter. A number with more points than one, or with
 *  a letter after a point, is unsettled against its beginning in a law too ("2.20" may be the chapter of "2.20.040", and
 *  "2.20.030A" may be "2.20.030(A)"). Unsettled too: a path it can't read, such as a list, a name, or a word it doesn't know; one that names a
 *  larger part against one that doesn't ("Part 3" and "12"); and marks of different styles, or without the number they
 *  are of ("5(a)" and "5(1)", "(a)" and "12(a)"). Paths that a member wrote short may mislead it: "(a)" of one section
 *  and "(a)(1)" of another read as one in the other. */
// canon:xhmky6 — Portion, of an instrument
export const portionRelation: (one: PortionPath, other: PortionPath, isLaw: boolean) => PortionRelation =
  portionRelationImpl;

/** One thing a portion requires, held as a quoted passage of its text, never as a paraphrase. */
// canon:z0gcss — Requirement, of a norm
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export interface Requirement<D extends string = string> {
  readonly quoted: Passage<D>;
}

/** A portion of an instrument: its path, the passage it points at, and what it requires. */
// canon:xhmky6 — Portion, of an instrument
// canon:fgppdq — A portion's passage must be part of the norm's held text
export interface Portion<D extends string = string> {
  readonly path: PortionPath;
  readonly passage: Passage<D>;
  readonly requires: readonly Requirement<D>[];
}

/** A portion's passage, or one of its requirements' quoted passages, is not part of the held text; `which` is
 *  `passage` or the requirement's index. */
export interface PortionNotInText {
  readonly ok: false;
  readonly code: "portion_not_in_text";
  readonly which: "passage" | number;
}

/** Takes a portion and the passages the holding's text is held as, and returns the portion when its passage and
 *  every requirement's quoted passage lie within that text, or refuses it naming the first that does not. */
// canon:fgppdq — A portion's passage must be part of the norm's held text
// canon:7vq4xv — What a portion requires is held as quoted passages of its text, never as a paraphrase
export const checkPortion: <D extends string>(
  portion: Portion<D>,
  heldText: readonly Passage<D>[],
) => { readonly ok: true; readonly portion: Portion<D> } | PortionNotInText = checkPortionImpl;
