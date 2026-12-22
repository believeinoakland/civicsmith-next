// Every ceiling the reader keeps is a row of `found/runtime-limits`, read by name here; none is a figure of its own.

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
