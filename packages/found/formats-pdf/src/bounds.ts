// The reader's ceilings. Each one a `found/runtime-limits` row keeps is read by name here; the few that no row keeps yet
// are named here once, beside the rows, so no module writes a ceiling as a figure of its own.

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
export type StreamKind = "page_content" | "object_stream" | "cmap" | "embedded_file";

// The structural figures no `runtime-limits` row keeps yet, each at or beyond what ordinary programs write. They are
// the reader's own until rows are added for them.

/** How many links a cross-reference chain is followed through. */
export const XREF_CHAIN_MAX = 64;
/** How deep Form XObjects are entered. */
export const FORM_DEPTH_LIMIT = 8;
/** How many named-destination hops a link follows. */
export const DEST_HOPS_MAX = 8;
/** How many references a chain is followed through (the contract's `resolve` states the figure). */
export const REF_HOPS_MAX = 64;
/** How many arithmetic `bfrange` lines one code map keeps once its expansion budget is spent. */
export const CMAP_RANGES_MAX = 64;
/** The most bytes of an information string (a title, a producer, a creator) that is read, and the most characters of an
 *  XMP title. Every range of a document states these again, so a longer one is not read at all, never cut. */
export const INFO_STRING_MAX = 8192;
/** How many image placements one reading lists, over all its pages: a placement is held as an answer. */
export const IMAGES_MAX = 65_536;
