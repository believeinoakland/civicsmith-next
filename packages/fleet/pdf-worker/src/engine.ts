// The PDF engine (pdf.js, as `unpdf` builds it for Workers), and the only file that names it. It opens a document and
// gives one page's text at a time; what it holds for the document is let go when the caller is done.

import { getResolvedPDFJS } from "unpdf";

/** A document the engine has open. */
export interface OpenDocument {
  readonly pageCount: number;
  /** The text of the page at `page` from zero, a line feed at each line's end. Rejects when it cannot be read. */
  pageText(page: number): Promise<string>;
}

/** Why the engine did not open a document. */
export type OpenRefusal = "password-required" | "document-unreadable";

/** Opens `bytes`, gives the document to `use`, and releases it once `use` settles. The engine takes the bytes over:
 *  they cannot be read afterwards. */
export async function withDocument<T>(
  bytes: Uint8Array,
  use: (document: OpenDocument) => Promise<T>,
): Promise<T | OpenRefusal> {
  const { getDocument } = await getResolvedPDFJS();
  // The engine's warnings can quote the document, and a log holds no captured content, so only its errors are logged.
  // canon:p762cz — Logs carry codes, keys, ids and measured numbers only
  const task = getDocument({ data: bytes, useSystemFonts: true, verbosity: 0 });
  try {
    let engine: Awaited<typeof task.promise>;
    try {
      engine = await task.promise;
    } catch (error) {
      return error instanceof Error && error.name === "PasswordException" ? "password-required" : "document-unreadable";
    }
    return await use({
      pageCount: engine.numPages,
      async pageText(page) {
        const content = await (await engine.getPage(page + 1)).getTextContent();
        let text = "";
        for (const item of content.items) if ("str" in item) text += item.hasEOL ? `${item.str}\n` : item.str;
        return text;
      },
    });
  } finally {
    await task.destroy();
  }
}
