// The contract of `found/formats-pdf`: the one PDF reader. It reads assembled PDF bytes, with no fetch, no store and no
// font engine, and answers the document's outbound links in the four partitions, its tier-1 text page by page decoded
// through each font's own `/ToUnicode` map, every image each page paints with its rectangle, each page's box, every
// place the file can act when opened, and its title; it reads a large document by ranges of pages, one page as a PDF of
// its own from a range source, a file too large to hold as a copy without its pictures, and states a page and its
// painted images as plain data for the image decoders. Pure: no storage, no clock, no words. Every input is untrusted
// bytes held to a `found/runtime-limits` row; every refusal and every place it cannot resolve is a returned code, never
// a throw and never a guess.

import type { BoundKey } from "@civicsmith/found-runtime-limits";
import { readActive as readActiveImpl } from "./src/active.ts";
import { openPdf as openPdfImpl } from "./src/document.ts";
import { pageFacts as pageFactsImpl } from "./src/facts.ts";
import { isFilling as isFillingImpl } from "./src/filling.ts";
import { pageImages as pageImagesImpl } from "./src/images.ts";
import { pdfTitle as pdfTitleImpl } from "./src/metadata.ts";
import { weightOf } from "./src/object-table.ts";
import { pageSource as pageSourceImpl } from "./src/page-source.ts";
import { pageShowsText as pageShowsTextImpl } from "./src/pages.ts";
import { classifyProducer as classifyProducerImpl } from "./src/producer.ts";
import {
  openPdfRange as openPdfRangeImpl,
  readPdf as readPdfImpl,
  readPdfRange as readPdfRangeImpl,
} from "./src/reading.ts";
import { pdfWithoutPictures as pdfWithoutPicturesImpl } from "./src/without-pictures.ts";

// ---- values ----

declare const sha256Brand: unique symbol;
/** A SHA-256 digest as 64 lowercase hexadecimal characters. */
export type Sha256Hex = string & { readonly [sha256Brand]: true };

/** A rectangle `[x0, y0, x1, y1]` in the page's default user space, in points. */
export type Rect = readonly [number, number, number, number];

/** A PDF name, `#xx` escapes decoded. */
export interface PdfName {
  readonly t: "name";
  readonly v: string;
}

/** A PDF string: `raw`, its bytes exactly as the file states them (escapes and hex digits decoded, an odd final hex
 *  digit read as followed by 0); `v`, its text, UTF-16BE after an `FE FF` mark, otherwise one code unit a byte. A
 *  caller that writes a string back writes `raw`. */
export interface PdfString {
  readonly t: "str";
  readonly v: string;
  readonly raw: Uint8Array;
}

/** An indirect reference. */
export interface PdfRef {
  readonly t: "ref";
  readonly n: number;
  readonly g: number;
}

/** An array. */
export interface PdfArray {
  readonly t: "arr";
  readonly items: readonly PdfValue[];
}

/** A dictionary's entries by key; a key such as `constructor` is an ordinary key. */
export type PdfDictMap = Readonly<Record<string, PdfValue>>;

/** A dictionary. */
export interface PdfDict {
  readonly t: "dict";
  readonly map: PdfDictMap;
}

/** A PDF value as the reader parses it: null, a boolean, a number, a name, a string, a reference, an array or a
 *  dictionary. */
export type PdfValue = null | boolean | number | PdfName | PdfString | PdfRef | PdfArray | PdfDict;

/** A stream object: its dictionary, and where its data begins in the file; its bytes are read through the document. */
export interface PdfStream {
  readonly t: "stream";
  readonly dict: PdfDictMap;
  readonly start: number;
}

/**
 * An opened PDF: every object read by the file's own cross-reference chain, a lenient scan where the chain does not
 * validate, the newest revision winning, and its pages in page-tree order. No method throws on malformed input; a read
 * that cannot resolve answers null.
 */
export interface PdfDocument {
  /** The pages in page order; 0 when none could be found. */
  readonly pageCount: number;
  /** The resolved dictionary of the page at `pageIndex` from zero, or null outside `[0, pageCount)` or unresolvable. */
  pageDict(pageIndex: number): PdfDictMap | null;
  /** The value a reference chain leads to (64 hops at most), a non-reference unchanged; null when unresolvable. A
   *  value of another reader's making is taken as it is. */
  resolve(value: unknown): PdfValue | PdfStream;
  /** The dictionary of a dictionary or stream, references followed; null for anything else. */
  dictOf(value: unknown): PdfDictMap | null;
  /** A stream's raw, still-filtered bytes: by its `/Length` where an `endstream` follows it, else to the next
   *  `endstream`; null when it has none. */
  streamRawBytes(stream: PdfStream): Uint8Array | null;
  /** A stream's bytes through its filter chain (ASCII85, ASCIIHex, then Flate, PNG predictors undone), held to its
   *  kind's ceiling before it is held, filtered or not; null for any other filter, a TIFF predictor, a failure or a
   *  stream over its ceiling, never empty bytes in their place. Its kind is what its dictionary states (an image, an
   *  object or cross-reference stream, an embedded file, a `/Type /CMap`), else a page's content. Never rejects. */
  streamDecoded(stream: PdfStream): Promise<Uint8Array | null>;
  /** Whether the file carries the standard security handler, or its newest trailer an `/Encrypt` entry. */
  isEncrypted(): boolean;
  /** The latest revision as a rewrite reads it; null when no trailer can be read. */
  revision(): PdfRevision | null;
}

/** Opens a PDF: a document over `bytes`, or null when they are not a `Uint8Array` carrying the signature and its
 *  version (`%PDF-1.7`) in their first 1,024 bytes. Never rejects. */
export const openPdf: (bytes: unknown) => Promise<PdfDocument | null> = openPdfImpl;

/** The objects that a value leads to: their numbers in ascending order; the highest number that any of them names, there
 *  or not; whether every stream among them has an end; and of the references among them that lead to nothing, that of the
 *  lowest number, null where each leads somewhere. */
export interface PdfReached {
  readonly numbers: readonly number[];
  readonly highest: number;
  readonly isWhole: boolean;
  readonly lost: PdfRef | null;
}

/**
 * The latest revision of a PDF for a rewrite, however many objects it has: each is parsed as it is asked for, and what
 * is kept to be asked for again is held within a bound by its weight, so a value may be parsed anew each time and is
 * known by its number, never by identity. What it reads over its life is bounded too (`limit.pdf.work_bytes` and a
 * multiple of the file's length). Past that every answer is null, whatever the file holds, and `isSpent` says so: a
 * caller that finds null asks it before it takes the null for an answer. No method throws.
 */
export interface PdfRevision {
  /** The newest trailer. */
  readonly trailer: PdfDictMap;
  /** What `from` leads to, itself included where it is a reference; null once spent. */
  reached(from: PdfValue): PdfReached | null;
  /** The value of the object `num`, as `PdfDocument.resolve` answers a reference to it. */
  object(num: number): PdfValue | PdfStream;
  /** As `PdfDocument.streamRawBytes`. */
  streamRawBytes(stream: PdfStream): Uint8Array | null;
  /** As `PdfDocument.streamDecoded`. */
  streamDecoded(stream: PdfStream): Promise<Uint8Array | null>;
  /** Whether the stream last asked for was not given since it comes to more than its ceiling. */
  isOver(): boolean;
  /** Whether what it may read is spent. */
  isSpent(): boolean;
  /** Lets go of all that is kept to be asked for again, for a caller about to need the memory; it is read anew. */
  release(): void;
}

/** What a value weighs in memory, in bytes about, by the figures `limit.pdf.object_weight` is counted in. */
export const pdfWeight: (value: PdfValue | PdfStream) => number = weightOf;

// ---- refusals and notes ----

/** Why bytes are not read as a PDF. */
export type NotAPdfCode =
  /** The input is not a `Uint8Array`. */
  | "not-bytes"
  /** No `%PDF-` signature with its version (`%PDF-1.7`) in the first 1,024 bytes. */
  | "not-a-pdf";

/** Bytes not read as a PDF. */
export interface NotAPdf {
  readonly ok: false;
  readonly code: NotAPdfCode;
}

/** A whole reading declined before its text because it would not fit a reader's memory: the version and pages it has,
 *  the file's bytes, the memory the reading needs (rounded up) and the limit, both in MB, and the share of pages that
 *  show text it was estimated with. A routing answer, not a refusal of the file: such a document, within its kind's
 *  published limit, is read by ranges (`openPdfRange`). Final: the same bytes are declined again for a whole reading. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export interface TooLargeToRead {
  readonly ok: false;
  readonly code: "too-large-to-read";
  readonly final: true;
  readonly key: "limit.pdf.need_mb";
  readonly version: string;
  readonly pages: number;
  readonly bytes: number;
  readonly needMb: number;
  readonly limitMb: number;
  readonly textShare: number;
}

/** A reading that failed for a reason the reader did not foresee: nothing of it is given, and nothing is guessed. */
export interface PdfUnreadable {
  readonly ok: false;
  readonly code: "pdf-unreadable";
}

/** A recovery the reader made, or what of the file it could not read. `textLost` is whether text may be missing for it
 *  that no marker tells of: a page that is not among the pages, or words of one that is, by objects that were not read.
 *  Where is not known, so it may be anywhere in the document. The reader says it as it makes the note, and a code may be
 *  said either way, so nobody judges it by the code. `true` does not say that text is missing, which the reader can't
 *  know: an object it lost may have been a page or a picture. `false` says that every word is given or that what is not
 *  has its marker (`Marker`): so of a stream, a font's map or a page that was not decoded, of an encrypted document,
 *  and of a picture or an attached file over its limit. */
// canon:8ghvb1 — Undetermined is a first-class answer
export type Note = {
  readonly textLost: boolean;
} & (
  | /** The cross-reference chain did not validate; objects were read by a scan of the file. */
  { readonly code: "xref-reconstructed" }
  /** The file is damaged or cut short and was read as far as it goes. */
  | { readonly code: "structure-reconstructed" }
  /** Of the pages the page tree declares, `missing` could not be found. */
  | { readonly code: "pages-missing"; readonly missing: number; readonly declared: number }
  /** The page tree yielded no page; every `/Type /Page` object was taken in object-number order. */
  | { readonly code: "page-order-by-object-number" }
  /** An object stream could not be decoded, or doesn't say what is in it; the objects in it are lost. */
  | { readonly code: "objstm-undecodable" }
  /** The document is encrypted; no page was read. */
  | { readonly code: "encrypted" }
  /** A Form XObject's stream could not be decoded. */
  | { readonly code: "form-stream-undecodable" }
  /** A page's content stream could not be decoded. */
  | { readonly code: "content-stream-undecodable" }
  /** A page's text could not be read for a reason the reader did not foresee. */
  | { readonly code: "text-extraction-error" }
  /** A Flate stream carried `bytes` after its own end; its data was kept. */
  | { readonly code: "flate-trailing-bytes"; readonly bytes: number }
  /** The document's title could not be decoded exactly, is longer than the reader reads, is no text, or was not found
   *  where the file says it is, so none is given. */
  | { readonly code: "title-undecodable" }
  /** The author, or a date, that the document states of itself could not be decoded exactly, is longer than the reader
   *  reads, is no text, or was not found where the file says it is, so it is not given. */
  | { readonly code: "property-undecodable"; readonly property: "author" | "created" | "modified" }
  /** Links may be missing that no link tells of: a page's annotations or one of them, or the files attached to the whole
   *  or some of them, were not found where the file says they are, or are no such thing; or a file may be named where the
   *  reader could not look (`ActiveItem`). Other notes that text may be missing say it of links too, and an encrypted
   *  file has none looked for. */
  | { readonly code: "links-unread" }
  /** A structure passed a protective ceiling and was read no further: its code, the size found and the figure. With
   *  `limit.pdf.work_bytes`, a part of the reading was: reading the file, the same parts of it named again and again among
   *  them, would cost more than the figure, which grows with the file's length; with
   *  `limit.pdf.object_weight`, an object or what would have been held together weighs more once parsed. Markers and
   *  other notes say what is missing for either, or `textLost` does. */
  | { readonly code: "over-bound"; readonly key: BoundKey; readonly size: number; readonly bound: number }
  /** A stream passed its kind's ceiling and was not held. */
  | { readonly code: "stream-over-bound"; readonly key: BoundKey }
);

// ---- links ----

/** A link's partition: a place inside this document, a file captured alongside, an address resolved when read, an
 *  address not carried, or one that could not be resolved. */
// canon:2c79mb — Every link is put in one of four partitions
export type LinkPartition = "anchor" | "intra" | "deferred" | "refused" | "undetermined";

/** Where a link sits: its page from zero and its annotation's `/Rect` (null when absent or malformed); null for an
 *  embedded file that no attachment annotation of a page names, which has no element. */
export type LinkSource = { readonly page: number; readonly rect: Rect | null } | null;

/** Why a link's anchor text is not a complete reading. */
export type AnchorWhy =
  /** The link has no page rectangle. */
  | "no-rect"
  /** Tier 1 read no text on its page. */
  | "text-not-read"
  /** Every glyph on the page was placed and none lies in the rectangle. */
  | "no-text-in-rect"
  /** None placed inside, and the page has glyphs it could not place. */
  | "positions-unknown"
  /** Text found, and the page has glyphs it could not place. */
  | "partly-unplaced"
  /** Nothing decoded inside, and a code under the rectangle decoded to nothing. */
  | "undecodable"
  /** Text found, and a code under the rectangle decoded to nothing. */
  | "partly-undecodable";

/** The text tier 1 shows under a link: each glyph whose ink point lies in the rectangle, in showing order, runs joined
 *  by one space; `why` null only for a complete reading. */
export interface AnchorText {
  readonly text: string | null;
  readonly why: AnchorWhy | null;
  readonly tier: 1;
}

/** Why a link could not be resolved. */
export type LinkWhy =
  /** A URI action with no URI string. */
  | "uri-action-without-uri"
  /** The destination is absent. */
  | "dest-absent"
  /** A named destination found in neither `/Dests` nor the name tree; `dest` names it. */
  | "named-dest-unresolved"
  /** The destination's page is not in the page tree. */
  | "dest-page-not-in-tree"
  /** The destination's page number is outside the document. */
  | "dest-page-out-of-range"
  /** The destination array does not begin with a page. */
  | "dest-first-not-page"
  /** The destination is of no shape a destination takes. */
  | "dest-shape-unknown"
  /** The embedded file's specification does not resolve, or was replaced by a later saving with the stream it names. */
  | "embedded-filespec-unresolved"
  /** The specification holds no embedded stream. */
  | "embedded-stream-absent"
  /** The embedded stream could not be decoded, or passed its ceiling, or those before it took all that may be read of
   *  such streams together. */
  | "embedded-stream-undecodable"
  /** An action the reader does not follow (`GoToR`, `Launch` and others); `action` names it. */
  | "unsupported-action"
  /** A link annotation with neither an action nor a destination. */
  | "link-without-action-or-dest";

/** A link to a page of this document: the page from zero, its open-parameter fragment, and the destination's own name
 *  (null for an explicit array). */
export interface AnchorLink {
  readonly partition: "anchor";
  readonly target: { readonly page: number; readonly fragment: string; readonly dest: string | null };
  readonly source: LinkSource;
  readonly anchor: AnchorText;
}

/** An embedded file, addressed by its content: its SHA-256, its filing label (not its address, and null for none
 *  or one longer than an information string that is read) and its size. Every
 *  stream that a file specification embeds is one, with those that go with it (`/RF`), wherever the specification
 *  stands: the catalog's list, an attachment annotation, `/AF` of any object, an action, rich media, or an object
 *  nothing leads to; and so is one that calls itself an embedded file, or that a later saving replaced. Each is told
 *  once for each place in the list, up to 65,536 of them, and each annotation that names it, or once where none does. An `active` item
 *  `embedded-file` tells it too. What is not looked for is said with `ActiveItem`. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export interface IntraLink {
  readonly partition: "intra";
  readonly target: { readonly sha256: Sha256Hex; readonly name: string | null; readonly bytes: number };
  readonly source: LinkSource;
  readonly anchor: AnchorText;
}

/** A web address (`http`, `https`, or a reference with no scheme), resolved against the store when read. */
export interface DeferredLink {
  readonly partition: "deferred";
  readonly target: { readonly url: string };
  readonly source: LinkSource;
  readonly anchor: AnchorText;
}

/** An address of any other scheme, which is not carried. */
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
export interface RefusedLink {
  readonly partition: "refused";
  readonly target: { readonly url: string };
  readonly source: LinkSource;
  readonly anchor: AnchorText;
}

/** A link that could not be resolved, with the reason; never dropped and never invented. */
export interface UndeterminedLink {
  readonly partition: "undetermined";
  readonly target: {
    readonly why: LinkWhy;
    readonly dest?: string;
    readonly name?: string | null;
    readonly action?: string;
  };
  readonly source: LinkSource;
  readonly anchor: AnchorText;
}

/** One link of a document. */
export type PdfLink = AnchorLink | IntraLink | DeferredLink | RefusedLink | UndeterminedLink;

/** The number of links in each partition, every partition present. */
export type LinkCounts = { readonly [P in LinkPartition]: number };

// ---- text ----

/** Why a run, a page or a document's text was not decoded. */
export type MarkerReason =
  /** The document is encrypted; no page was read. */
  | "encrypted"
  /** Text shown before any font was selected. */
  | "no-current-font"
  /** The selected font is not in the resources in scope. */
  | "font-not-in-resources"
  /** A composite font with no usable `/ToUnicode`. */
  | "cid-font-no-tounicode"
  /** A simple font with no usable `/ToUnicode`. */
  | "no-tounicode"
  /** A code the font's map does not cover; one marker a code. */
  | "unmapped-code"
  /** Text placed along the baseline after decoded text whose end is unknown (its font states no widths), so whether
   *  a word gap lies between is undetermined; `count` is how many such joins the page has. */
  | "word-gap-undetermined"
  /** A run's last bytes are shorter than a code. */
  | "code-width-misaligned"
  /** The page's content stream could not be decoded. */
  | "content-stream-undecodable"
  /** The page's `/Contents` resolves to no stream. */
  | "content-stream-unresolvable"
  /** A Form XObject the page paints could not be decoded; whether it held text is undetermined. */
  | "form-stream-undecodable"
  /** A form nested past the limit or in a cycle, or whose resources would weigh too much beside those it stands in, was
   *  not entered, and shows text or may paint what does; `count` is the bytes it shows itself, 0 where only what it
   *  paints may show some. With a `rect`, words laid over the page instead, which no reader here gives: a stamp, a typed
   *  note, a comment, a filled field, or an annotation of which that can't be told; one mark a page, its `rect` the box
   *  around them all and its `count` 0, since how many isn't known. */
  | "form-text-unread"
  /** The page shows no text and paints an image. */
  // canon:vv43kp — A page has a text layer when something on it shows text
  | "no-text-layer"
  /** The page object does not resolve. */
  | "page-unreadable"
  /** The page could not be read for a reason the reader did not foresee. */
  | "text-extraction-error"
  /** The page's decoded content, each Form XObject counted every time it is painted, passes the page ceiling and was
   *  not read; `size` and `bound` state it. */
  | "page-over-bound"
  /** An image fills the page while its text is at most a folio. */
  | "image-content-unread"
  /** The page paints an image and shows little text, and what it holds cannot be told. */
  | "image-content-undetermined"
  /** One painted image above the size floor: its content is unread. */
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  | "image-unread"
  /** The page's images could not be listed, so whether it shows a picture whose words are unread is undetermined. */
  | "images-undetermined";

/**
 * A place tier 1 could not decode, never guessed into text: the page (null for the document), the reason, the font's
 * `/BaseFont` or resource name, the undecoded bytes in hexadecimal (64 bytes at most, `…` beyond), and the characters
 * or codes it covers. A page over its ceiling adds `size`, `bound` and `key`; an image marker its `imageShare` and
 * `glyphs`, or its `rect` and `areaShare` (null without a page box); `form-text-unread` a `rect` for what is laid over the
 * page. Each says that words of its page are missing, or may be, but `word-gap-undetermined`, for which every word is
 * there.
 */
// canon:8ghvb1 — Undetermined is a first-class answer
export interface Marker {
  readonly page: number | null;
  readonly reason: MarkerReason;
  readonly font: string | null;
  readonly codes: string;
  readonly count: number;
  readonly size?: number;
  readonly bound?: number;
  readonly key?: "limit.pdf.page_content";
  readonly imageShare?: number | null;
  readonly glyphs?: number;
  readonly rect?: Rect;
  readonly areaShare?: number | null;
}

/** One page's text: its index from zero, its text, and what it could not decode. */
export interface PageText {
  readonly page: number;
  readonly text: string;
  readonly undetermined: readonly Marker[];
}

/** Why a text layer's maker is not named. */
export type ProducerWhy =
  /** A producer or creator was stated and names no OCR product. */
  | "no-ocr-marker-in-producer-metadata"
  /** Neither field held a usable string. */
  | "no-producer-metadata"
  /** The document is encrypted; its strings are not read. */
  | "encrypted"
  /** The information dictionary, or a producer or creator in it, is there and could not be read, or is a string longer
   *  than the reader reads. */
  | "info-unreadable";

/** Who made the text layer, from the document's own `/Info`: `ocr` only with the product named from the file's own
 *  bytes (the field, and the table row that matched); otherwise undetermined with the reason, never authored. Each
 *  string is stated whole or, past the reader's ceiling, not at all. */
export interface Producer {
  readonly producer: string | null;
  readonly creator: string | null;
  readonly determination: "ocr" | "undetermined";
  readonly ocr: {
    readonly engine: string;
    readonly field: "producer" | "creator";
    readonly marker: string;
  } | null;
  readonly why: ProducerWhy | null;
}

/** Classifies a document's producer and creator strings; `unreadable` states metadata that exists and cannot be
 *  trusted, and classifies nothing. Pure. */
export const classifyProducer: (fields: {
  readonly producer?: string | null;
  readonly creator?: string | null;
  readonly unreadable?: "encrypted" | "info-unreadable" | null;
}) => Producer = classifyProducerImpl;

/** A document's tier-1 text: the non-empty pages' text joined by a line feed, each page, every marker, the counts, and
 *  who made the layer. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
export interface DocumentText {
  readonly document: string;
  readonly pages: readonly PageText[];
  readonly undetermined: readonly Marker[];
  readonly counts: { readonly chars: number; readonly undetermined: number };
  readonly producer: Producer;
}

// ---- images ----

/** One image a page paints: its page, its rectangle (the unit square under its composed matrix, axis-aligned, to a
 *  thousandth of a point), the media type where its bytes are a file of one (JPEG, JPEG 2000), its resource name (a
 *  label, not its address), whether it is inline, its declared size, its filters, and whether its placement turns or
 *  skews it. */
// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export interface PdfImage {
  readonly kind: "image";
  readonly page: number;
  readonly rect: Rect;
  readonly mime: "image/jpeg" | "image/jp2" | null;
  readonly name: string | null;
  readonly inline: boolean;
  readonly width: number | null;
  readonly height: number | null;
  readonly filters: readonly string[];
  readonly axisAligned: boolean;
}

/** Why a page's or a document's images could not be listed, whole. A page of a reading whose own images could not be is
 *  marked `images-undetermined`, and every other keeps its image markers. */
export type ImagesUnread =
  /** The document is encrypted. */
  | { readonly code: "encrypted" }
  /** The page object does not resolve. */
  | { readonly code: "page-unreadable"; readonly page: number }
  /** The page's content stream could not be decoded. */
  | { readonly code: "content-stream-undecodable"; readonly page: number }
  /** The page's content, each Form XObject counted every time it is painted, passes the page ceiling. */
  | { readonly code: "page-over-bound"; readonly page: number }
  /** The page, or the pages of a whole reading together, paint more images than one reading lists (65,536). A range ends
   *  before the page that would pass that, so no page of a range is refused for those before it. */
  | { readonly code: "images-over-bound"; readonly page: number }
  /** The page's images could not be listed for a reason the reader did not foresee. */
  | { readonly code: "images-unreadable"; readonly page: number }
  /** A `Do` names an object the page's resources do not resolve; `name` is the name it gives. */
  | { readonly code: "xobject-unresolvable"; readonly page: number; readonly name: string | null }
  /** A Form XObject nested past the limit or in a cycle. */
  | { readonly code: "form-nesting-unwalkable"; readonly page: number }
  /** A Form XObject's stream could not be decoded. */
  | { readonly code: "form-stream-undecodable"; readonly page: number };

/** Every image the page at `pageIndex` paints, in painting order, Form XObjects included; or none, with the reason:
 *  never a partial list. */
export const pageImages: (
  doc: PdfDocument,
  pageIndex: number,
) => Promise<
  { readonly images: readonly PdfImage[]; readonly why: null } | { readonly images: null; readonly why: ImagesUnread }
> = pageImagesImpl;

/** Whether the page at `pageIndex` shows text anywhere it paints, Form XObjects included: null when a part of it could
 *  not be read before text was found, and for a page that is not the document's. */
// canon:vv43kp — A page has a text layer when something on it shows text
export const pageShowsText: (doc: PdfDocument, pageIndex: number) => Promise<boolean | null> = pageShowsTextImpl;

// ---- a page for the image decoders ----

/** A painted image's colour space, resolved: a device or calibrated space by name, an ICC-based one by its component
 *  count (null when unreadable), an indexed or separation space, or another. */
export type ColourSpace =
  | { readonly kind: "name"; readonly name: string }
  | { readonly kind: "icc"; readonly n: number | null }
  | { readonly kind: "indexed" }
  | { readonly kind: "separation" }
  | { readonly kind: "other" };

/** The decode parameters of an image's last filter; each absent when the file does not state it. */
export interface DecodeParms {
  readonly k?: number;
  readonly columns?: number;
  readonly rows?: number;
  readonly blackIs1?: boolean;
  readonly encodedByteAlign?: boolean;
  readonly predictor?: number;
  readonly colorTransform?: number;
}

/** An image XObject's stream: its bytes as stored; through every filter the reader decodes; inflated once with no
 *  predictor (the Flate stages before a codec's own); and its JBIG2 globals stream decoded. Each null when unreadable. */
export interface ImageStream {
  raw(): Uint8Array | null;
  decoded(): Promise<Uint8Array | null>;
  inflated(): Promise<Uint8Array | null>;
  jbig2Globals(): Promise<Uint8Array | null>;
}

/** One painted image as plain data: its name, placement (rectangle and composed matrix), declared size (0 for an edge
 *  not declared: no image has an edge of 0, so 0 is never a size), filters, sample layout, masks, and stream (null for
 *  an inline image). */
export interface PaintedImage {
  readonly name: string | null;
  readonly inline: boolean;
  readonly rect: Rect | null;
  readonly ctm: readonly number[] | null;
  readonly width: number;
  readonly height: number;
  readonly filters: readonly string[];
  readonly bitsPerComponent: number | null;
  readonly colorSpace: ColourSpace | null;
  readonly imageMask: boolean;
  readonly decode: readonly (number | null)[] | null;
  readonly parms: DecodeParms | null;
  readonly hasJbig2Globals: boolean;
  readonly hasSMask: boolean;
  readonly hasMask: boolean;
  readonly stream: ImageStream | null;
}

/** A page as plain data: its index; its inherited `/Rotate` normalised to 0, 90, 180 or 270 (null when not a multiple
 *  of 90); its media box size; whether it shows text (null undetermined); whether it paints path or shading marks, or
 *  an inline image; and the images it paints in order, or null with `imagesUnread` naming why. */
export interface PageFacts {
  readonly page: number;
  readonly rotate: number | null;
  readonly mediaBox: { readonly w: number; readonly h: number } | null;
  readonly textShown: boolean | null;
  readonly vectorMarks: boolean;
  readonly inlineImage: boolean;
  readonly images: readonly PaintedImage[] | null;
  readonly imagesUnread?: ImagesUnread["code"];
}

/** The page at `pageIndex` as the image decoders read it, or null for a page that is not the document's. Nothing on the
 *  page is inferred from anything else: fonts are not text, and an image is not a scan. */
// canon:vv43kp — A page has a text layer when something on it shows text
export const pageFacts: (doc: PdfDocument, pageIndex: number) => Promise<PageFacts | null> = pageFactsImpl;

// ---- page boxes, active content, metadata ----

/** A page's media box, inherited, corners ordered and origin kept, never a default; its width and height; and its
 *  inherited `/Rotate` (0 when absent, null when not a multiple of 90), which does not move the box. */
export interface PageBox {
  readonly mediaBox: Rect;
  readonly w: number;
  readonly h: number;
  readonly rotate: number | null;
}

/** Every distinct page box once, and for each page the index of its box, or null where it cannot be read. */
export interface PageBoxes {
  readonly boxes: readonly PageBox[];
  readonly ofPage: readonly (number | null)[];
}

/** Where a finding is: the indirect object holding it (null for none, as for a trailer), its page when that object is a
 *  page or one of its annotations, and the key; of bytes that are in no object, the mark they stand beside. */
export interface ActiveWhere {
  readonly object: number | null;
  readonly page: number | null;
  readonly key: string;
}

/** A place the file can act when opened, found by its keys and never run; a file, or bytes, that it holds in it; or a
 *  part that could not be examined.
 *
 *  A file within is told by the dictionary that names it, and nothing is opened to find one. That a document holds none
 *  is said only where it was looked through: every name by which one is told (`/EF`, `/EmbeddedFile`, `/Filespec`,
 *  however spelled) that stands in the file's bytes, or in those of an object stream, stands in an object that was read
 *  whole. Where one stands anywhere else, an item `unread` says that the document could not be looked through, and the
 *  note `links-unread` with it: in a comment, between objects, in a value that breaks off or is stated again, or in a
 *  string or a stream's data after an object that seems to begin there. So it does where the file's index names an object, or an object
 *  stream, that wasn't found; where other bytes stand after the last object with no end of the file before them; and
 *  where looking would cost more than a few times what the document holds, what is packed in it counting up to 16 times
 *  its length. Whoever must know that a PDF holds no file
 *  takes any item `unread` for "it can't be told".
 *
 *  Not looked for, and no item says so, is a file that no such name tells: in a program's private data (`/PieceInfo`),
 *  metadata, a signature's bytes, a script's own text, a comment, bytes between two objects of one saving or after a
 *  stream's own data, and a stream that neither calls itself an embedded file nor is named as one. An XFA form may hold
 *  files as text, and is told as `xfa` alone. Pictures, fonts, colour profiles, sounds and 3D models are parts of a
 *  page, and no files. */
// canon:ggtd9f — A file is low only if every condition holds; anything else is high, with each reason named
// canon:1qw1cd — "Unknown", "suspicious", "not scanned", "encrypted" and "unscannable" are never read as clean
export type ActiveItem =
  /** The catalog's `/OpenAction`: its action's `/S`, `destination` for a bare destination, or null. */
  | { readonly kind: "open-action"; readonly where: ActiveWhere; readonly detail: string | null }
  /** An `/AA` dictionary: its trigger keys as written. */
  | { readonly kind: "additional-actions"; readonly where: ActiveWhere; readonly detail: readonly string[] }
  /** A `/JS` key, a JavaScript action, the `/Names /JavaScript` tree, or a 3D model's script. */
  | { readonly kind: "javascript"; readonly where: ActiveWhere; readonly detail: null }
  /** An XFA form. */
  | { readonly kind: "xfa"; readonly where: ActiveWhere; readonly detail: null }
  /** A RichMedia annotation or content. */
  | { readonly kind: "rich-media"; readonly where: ActiveWhere; readonly detail: null }
  /** A Launch action: its target as the file states it. */
  | { readonly kind: "launch"; readonly where: ActiveWhere; readonly detail: string | null }
  /** An embedded file, as `IntraLink` says which are: its label. */
  | { readonly kind: "embedded-file"; readonly where: ActiveWhere; readonly detail: string | null }
  /** Bytes that are no part of the PDF, filling apart (`isFilling`; before its signature, white space and one UTF-8 mark
   *  at the very start), as of another file joined to it: before its signature
   *  (`where.key` `%PDF-`), or after an end of it, the last or one before a later saving (`%%EOF`). What they are is not
   *  looked at. */
  | { readonly kind: "joined-bytes"; readonly where: ActiveWhere; readonly detail: null }
  /** The standard security handler: its revision. */
  | { readonly kind: "encryption"; readonly where: ActiveWhere; readonly detail: number }
  /** A part not examined, so the list may lack items: its detail names which. */
  | { readonly kind: "unread"; readonly where: null; readonly detail: UnreadPart };

/** A part of a file the active-content scan could not examine. */
export type UnreadPart =
  /** An object stream that could not be decoded, or doesn't say what is in it: its objects. */
  | "objstm-undecodable"
  /** The file is encrypted: its strings and streams. */
  | "encrypted"
  /** Objects past the direct-object or object ceiling, or the one on what an object weighs once parsed, never placed,
   *  values nested past the tree-depth ceiling, what looking through would cost more than it may, or what a reading held to that bound didn't reach. */
  | "over-bound"
  /** A place that was not read as an object, or not whole, and where a file may be named, as `ActiveItem` says. What it is
   *  isn't known. */
  | "unaccounted"
  /** The scan failed for a reason the reader did not foresee, or the document is not one this reader opened. */
  | "examination-failed";

/** Every place the opened file can act when opened, in object-number order and key order within an object, every
 *  object examined whether in the page tree or not; `[]` only when nothing was found and nothing went unread. */
export const readActive: (doc: PdfDocument) => readonly ActiveItem[] = readActiveImpl;

/** Whether bytes that stand after the end of a file, of any kind, are filling alone: white space and NULs, and at most one
 *  Ctrl-Z among them, by which old programs end a file. Such are no second file. */
export const isFilling: (bytes: Uint8Array) => boolean = isFillingImpl;

/** What the document says of itself in the `/Info` the producer is read from: its `/Title`, its `/Author`, and when it
 *  was made and last changed (`/CreationDate`, `/ModDate`, as the file writes them, `D:20260131120000Z`). Each is decoded
 *  exactly and present only when not blank or longer than the reader reads, a note saying so of one that is there and
 *  not given; null when no `/Info` can be read or the file is encrypted. */
export type PdfMetadata = {
  readonly title?: string;
  readonly author?: string;
  readonly created?: string;
  readonly modified?: string;
  readonly source: "/Info";
} | null;

/** The document's title read without reading a page: `/Info /Title`, else the catalog's XMP `dc:title`, uncleaned;
 *  null for none, one longer than the reader reads, an encrypted file, or bytes that are not a PDF. XMP is held to its ceiling. Never throws. */
export const pdfTitle: (bytes: unknown) => string | null = pdfTitleImpl;

// ---- readings ----

/** A whole reading: the header's version, the page count, the links and their counts, the tier-1 text, every page's
 *  images (null with the first page's reason when any page cannot be walked), the page boxes (null with no page),
 *  the active content, what the document says of itself, and the recoveries made. An encrypted document's links are
 *  not looked for. */
export interface PdfReading {
  readonly ok: true;
  readonly version: string;
  readonly pages: number;
  readonly links: readonly PdfLink[];
  readonly counts: LinkCounts;
  readonly text: DocumentText;
  readonly images: readonly PdfImage[] | null;
  readonly imagesWhy?: ImagesUnread;
  readonly pageBoxes: PageBoxes | null;
  readonly active: readonly ActiveItem[];
  readonly metadata: PdfMetadata;
  readonly notes: readonly Note[];
}

/**
 * Reads a whole PDF. A reading that would not fit a reader's memory is refused before any page's text, with its
 * figures; any other bytes that open are read, damage stated in the notes and markers. Never rejects.
 */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const readPdf: (bytes: unknown) => Promise<PdfReading | NotAPdf | TooLargeToRead | PdfUnreadable> = readPdfImpl;

/** Which pages a range reads: from `from` (from zero), `count` pages (clamped to those left; all when absent), and, when
 *  `maxBytes` is a finite number above 0, no further once the pages' decoded content would pass it; nor, ever, once they
 *  would paint more images than one reading lists (65,536) or make more links than that, the files in the document that
 *  no page's annotation attaches counting as links of its first page; nor once they would cost more to read than one
 *  range may (`limit.pdf.work_bytes`). At least one page is read, however many it holds. */
export interface PageRange {
  readonly from?: number;
  readonly count?: number;
  readonly maxBytes?: number;
}

/** Where the lines of a page's text stand: for each, as the text's line feeds part it, its rectangle in the page's own
 *  space, to a thousandth of a point, whatever the page is turned by; `null` for a line of white space. A rectangle goes
 *  from a quarter of the letters' size under the baseline to three quarters above it, and from the first letter to the
 *  last, not by their outlines; of a turned line it is the box around that. It may reach past the page's box. `null` in
 *  place of them all where that of any line isn't known, as in a font that states no widths, or there are over 2,000. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export type LinesPlaced = readonly (Rect | null)[] | null;

/** Where the one picture that a page paints stands, for whoever brings a place on it into the page's space: `matrix`, which
 *  takes the unit square to the page, the picture's upper left corner at (0, 1); and `seen`, the rectangle of the page in
 *  which it shows, inside its clip and the page's crop box. Its edges stay upright or are turned by quarters. Told of no
 *  page that paints several pictures, or one that leans or is clipped to another shape; nor where the picture may be
 *  hidden or covered: on a layer, under a mask, seen through, painted over, or under an annotation that shows something of
 *  its own. A page cut out of its file without its pictures (`pageSource`) tells it only where it had no annotation but
 *  links, and the windows of comments. */
// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
export interface PicturePlaced {
  readonly page: number;
  readonly matrix: readonly number[];
  readonly seen: Rect;
}

/** A range's reading: the document's page count, where it began and the pages built, those pages' text and markers, with
 *  where the lines of each of these pages stand (`lines`, in the order of `pages`),
 *  the open's notes then the range's own, what the document says of itself and its page boxes, the links its pages make,
 *  with the files that no page's annotation attaches in the range that reads its first page (so the links of all ranges
 *  are the whole reading's), the active content of the whole document, as a whole reading's `active`, in that same range and
 *  null in every other, the images on its pages (null with the reason when one cannot be walked, and then `imagesListed` holds
 *  those of every other page), where the one picture of a page stands, of each page of which it can be told
 *  (`picturesPlaced`, left out for none), who made the document's text layer as the whole reading's `text.producer` states it, and
 *  its pages' glyph and word counts. `final` when the document is encrypted: the reading ends here, and `links` is empty
 *  because none was looked for. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export interface PdfRangeReading {
  readonly ok: true;
  readonly pages: number;
  readonly from: number;
  readonly count: number;
  readonly text: {
    readonly pages: readonly PageText[];
    readonly lines?: readonly LinesPlaced[];
    readonly undetermined: readonly Marker[];
    readonly counts: { readonly chars: number; readonly undetermined: number };
  };
  readonly notes: readonly Note[];
  readonly metadata: PdfMetadata;
  readonly pageBoxes: PageBoxes | null;
  readonly links: readonly PdfLink[];
  readonly active: readonly ActiveItem[] | null;
  readonly images: readonly PdfImage[] | null;
  readonly imagesWhy?: ImagesUnread;
  readonly imagesListed?: readonly PdfImage[];
  readonly picturesPlaced?: readonly PicturePlaced[];
  readonly producer: Producer;
  readonly textGlyphs: number;
  readonly wordsTotal: number;
  readonly final?: true;
}

/** Opens `bytes` and reads one range of their pages, as an opened document's `range` does. Never rejects. */
export const readPdfRange: (bytes: unknown, range: PageRange) => Promise<PdfRangeReading | NotAPdf | PdfUnreadable> =
  readPdfRangeImpl;

/** A document opened once and read by ranges: its page count, the notes its open made, and each range's reading,
 *  which scans and decodes nothing the open already did. Ranges asked for at once are read one after another, so each
 *  answer is the one it would be alone. */
export interface OpenedPdf {
  readonly ok: true;
  readonly pages: number;
  readonly notes: readonly Note[];
  range(range: PageRange): Promise<PdfRangeReading | PdfUnreadable>;
}

/** What an open is given: `yieldNow`, awaited between the open's phases and bounded slices of each, and of each
 *  range's work; one that throws or rejects is ignored, and no answer depends on it. */
export interface OpenOptions {
  readonly yieldNow?: () => unknown;
}

/** Opens a PDF once for reading by ranges; the union of its ranges is the whole reading's pages, each once. */
export const openPdfRange: (bytes: unknown, options?: OpenOptions) => Promise<OpenedPdf | NotAPdf | PdfUnreadable> =
  openPdfRangeImpl;

// ---- one page from a range source ----

/** A file read by ranges: its size, and the bytes at an offset. */
export interface PdfRangeSource {
  readonly size: number;
  readRange(offset: number, length: number): Promise<Uint8Array> | Uint8Array;
}

/** Why one page could not be cut from a range source; the caller then reads the whole file. */
export type PageSourceWhy =
  /** The source is not a range source: no `readRange`, or a size that is not a whole number above 0. */
  | "no-source"
  /** The page index is not a whole number in `[0, pages)`. */
  | "page-out-of-range"
  /** The file's first bytes carry no `%PDF-` signature with its version. */
  | "not-a-pdf"
  /** The newest trailer names an `/Encrypt` dictionary. */
  | "encrypted"
  /** The trailer's `/Root` does not resolve to a dictionary. */
  | "no-catalog"
  /** The catalog's `/Pages` does not resolve to a dictionary. */
  | "no-page-tree"
  /** The page tree's root states no whole `/Count`. */
  | "no-page-count"
  /** A read the chain asks for lies outside the source. */
  | "range-outside-source"
  /** The source's `readRange` threw, rejected or answered something other than bytes. */
  | "range-unreadable"
  /** The chain names an offset where no header of that object's number opens. */
  | "object-not-at-offset"
  /** An object's value does not parse. */
  | "object-unparseable"
  /** An object's value is unfinished at the direct-object ceiling. */
  | "object-over-bound"
  /** No `startxref` with an offset inside the file is in its last 2,048 bytes. */
  | "no-startxref"
  /** The chain loops back to a section already read, or passes the most links followed. */
  | "xref-chain"
  /** A classic table's subsection runs past the file's end, or it has more subsections than objects allowed. */
  | "xref-table"
  /** A classic table is not followed by a `trailer` dictionary. */
  | "xref-trailer"
  /** A section at its offset is neither a table nor a well-formed `/Type /XRef` stream. */
  | "xref-stream"
  /** A cross-reference stream could not be decoded whole within the object-stream ceiling. */
  | "xref-stream-undecodable"
  /** The entry for an object the page needs is malformed or past its section's data. */
  | "xref-entry"
  /** The page needs more objects than the object ceiling allows. */
  | "objects-over-bound"
  /** The chain places an object in an object stream that does not resolve to a stream. */
  | "object-stream-missing"
  /** An object stream's `/N` or `/First` is not a whole number within bounds. */
  | "object-stream-header"
  /** An object stream could not be decoded whole within its ceiling. */
  | "object-stream-undecodable"
  /** An object stream holds no entry, or no value, for the object the chain places in it. */
  | "object-stream-entry"
  /** A chain of references does not end within the most hops followed. */
  | "reference-chain"
  /** A stream's `/Length` is not a whole number in the file, or `endstream` does not follow it. */
  | "stream-length"
  /** A stream's raw bytes, or the chain's decoded streams together, pass their ceiling. */
  | "stream-over-bound"
  /** A stream's filter is one the reader does not decode. */
  | "stream-filter"
  /** A stream's Flate data does not inflate. */
  | "stream-undecodable"
  /** A stream's predictor is a TIFF one, or its rows do not fit its data. */
  | "stream-predictor"
  /** The page tree has a node with no `/Kids`, a kid that is not a reference to a dictionary, a loop, or no kid
   *  that reaches the page. */
  | "page-tree-damaged"
  /** In a node whose `/Count` equals its number of kids, the kids up to the page's place count more pages than that. */
  | "page-tree-count"
  /** The page tree is deeper than the tree-depth ceiling. */
  | "tree-depth-over-bound"
  /** Neither the page nor any node above it states a `/MediaBox`. Not said of a page cut without its pictures. */
  | "no-media-box"
  /** The page has neither `/Contents` nor `/Resources`, here or inherited. Not said of a page cut without its pictures. */
  | "page-without-content"
  /** The page's streams together pass the bytes a worker reads of a PDF. */
  | "page-over-bound"
  /** The cut failed for a reason the reader did not foresee. */
  | "unreadable";

/** What a page is cut with: `withoutPictures`, true where only the page's text is wanted, leaves every picture and
 *  attached file in its place with no data, unread, so that neither counts towards what the page may hold; a page that
 *  states no box, or holds nothing, is then cut as it is, since neither says anything of its text. */
export interface PageSourceOptions {
  readonly withoutPictures?: boolean;
}

/**
 * The page at `pageIndex` as a PDF of its own (its inherited media box, crop box, rotation and resources written into
 * it, and every object it references, renumbered), read through `source` alone by the trailer, the cross-reference
 * chain and the page tree, so the bytes read are bounded by the page and not the file. Anything the chain does not
 * name, or names wrongly, is a fallback with the reason. `pages` is the document's pages as its page tree counts them,
 * told of a page that could not be cut too, an encrypted file's included; null where the count was not reached.
 * `producer` is who made the document's text layer, as a whole reading's `text.producer` states it, since the page's own
 * file has no `/Info` and says nothing of it; or `info-unreadable` where the chain names the `/Info`, or a string in it,
 * wrongly, though a whole reading, which scans the file, may find it: that costs no page. Never rejects.
 */
export const pageSource: (
  source: PdfRangeSource,
  pageIndex: number,
  options?: PageSourceOptions,
) => Promise<
  | { readonly ok: true; readonly pages: number; readonly bytes: Uint8Array; readonly producer: Producer }
  | { readonly ok: false; readonly fallback: true; readonly why: PageSourceWhy; readonly pages: number | null }
> = pageSourceImpl;

// ---- a large file for its text ----

/** What a copy is made with: the most bytes it may be, and how many more to leave free after them, none when absent. */
export interface PdfCopyOptions {
  readonly maxBytes: number;
  readonly room?: number;
}

/** A copy of a PDF: `bytes`, the copy at exactly `maxBytes` long and the room after it; and `kept`, how many of its
 *  first bytes hold the file: its own bytes in its own order, and in each stream left empty the length 0 written into
 *  its dictionary. What follows them is white space, and the copy's own cross-reference sections where the file's chain
 *  could be read. */
export interface PdfCopy {
  readonly ok: true;
  readonly bytes: Uint8Array;
  readonly kept: number;
}

/** Why no copy was made. */
export type PdfCopyWhy =
  /** The source's size or an option is not a whole number, or the source is empty. */
  | "no-source"
  /** The source's `readRange` threw, rejected or answered other than the bytes asked for. */
  | "range-unreadable"
  /** No `%PDF-` signature with its version in the first 1,024 bytes. */
  | "not-a-pdf"
  /** Without its pictures and attached files the file is still over `maxBytes`. */
  | "over-bound"
  /** The copy failed for a reason the reader did not foresee. */
  | "unreadable";

/**
 * Copies the file `source` gives without the data of its pictures and attached files, which show no text, so that a file
 * too large to hold is read for its text whole. Every other byte is kept, damage and encryption included; a stream that
 * says it is a picture (`/Subtype /Image`) or an attached file (`/Type /EmbeddedFile`) keeps its dictionary and holds
 * nothing, and its data is not read where its `/Length` is true, stated there or in another object the file's index
 * leads to; without one it ends at the first `endstream`. An index that can be read places the same objects in
 * the copy; one that cannot is left as it is, for a reader to scan. The memory used is the copy's and a few megabytes.
 * Never rejects.
 */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export const pdfWithoutPictures: (
  source: PdfRangeSource,
  options: PdfCopyOptions,
) => Promise<PdfCopy | { readonly ok: false; readonly why: PdfCopyWhy }> = pdfWithoutPicturesImpl;
