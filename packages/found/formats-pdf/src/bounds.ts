// The reader's ceilings, every one a `found/runtime-limits` row read by name here, so no module writes a ceiling as a
// figure of its own.

import { type BoundKey, type BoundName, boundOf } from "@civicsmith/found-runtime-limits";

/** The PDF reader's ceilings by name. */
export type PdfBound = BoundName<"pdf">;

/** A PDF ceiling's figure. */
export const getBound = (name: PdfBound): number => boundOf("pdf", name);

/** A PDF ceiling's code. */
export const keyOf = (name: PdfBound): BoundKey => `limit.pdf.${name}`;

/** The image ceilings an image stream's declared size is judged against before it is inflated. */
export const imagePixelsMax = (): number => boundOf("image", "pixels");
export const imageRowStrideMax = (): number => boundOf("image", "row_stride");

/** The kinds of stream held to a ceiling of their own. */
export type StreamKind = "page_content" | "picture_stream" | "object_stream" | "cmap" | "embedded_file";

// The structural ceilings, read once: several are compared at every step of a walk.

/** What the values parsed for one use may weigh together, however few bytes they are written in. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const WEIGHT_MOST = getBound("object_weight");
/** What a graphics state that a content saves and hasn't restored weighs toward the page's ceiling: its matrix, its
 *  font and how text is set. */
export const SAVED_WEIGHT = 256;
/** How many runs of numbers one part of a file's index may have, and how many object streams it may name: far past what
 *  programs write. A file is read without an index of more. */
export const INDEX_RUNS_MAX = 250_000;
/** How many links a cross-reference chain is followed through. */
export const XREF_CHAIN_MAX = getBound("xref_links");
/** How deep Form XObjects are entered. */
export const FORM_DEPTH_LIMIT = getBound("form_depth");
/** How many named-destination hops a link follows. */
export const DEST_HOPS_MAX = getBound("destination_hops");
/** How many references a chain is followed through (the contract's `resolve` states the figure). */
export const REF_HOPS_MAX = getBound("reference_hops");
/** How many arithmetic `bfrange` lines one code map keeps once its expansion budget is spent. */
export const CMAP_RANGES_MAX = getBound("cmap_ranges");
/** The most bytes of an information string (a title, a producer, a creator) that is read, and the most characters of an
 *  XMP title. Every range of a document states these again, so a longer one is not read at all, never cut. */
export const INFO_STRING_MAX = getBound("info_string");
/** How many image placements one reading lists, over all its pages: a placement is held as an answer. */
export const IMAGES_MAX = getBound("image_placements");
/** How many links a range gathers before the page that would pass it: a link is held as an answer too, and is as large. */
export const RANGE_LINKS_MAX = getBound("range_links");
/** As many annotations of a page are looked at for what may lie over its picture, or to cut it out of its file; of a page
 *  with more that isn't known. */
export const ANNOTATIONS_MAX = 200;
