// The contract's items as the tests call them. Each is the contract's own item, called with the parameters the contract
// declares, so the compiler checks every call against the contract and no handle is cast or widened. What an item
// answers is a union the tests read field by field after asserting which member it is (`ok`, `images`, `why`), so the
// answer is handed back as `Answer`: the narrowing is the test's own assertion, not a type the compiler re-derives.
import * as C from "../../contract.ts";

type Answer = any;

export const readPdf = async (bytes: unknown): Promise<Answer> => C.readPdf(bytes);
export const readPdfRange = async (bytes: unknown, range: C.PageRange): Promise<Answer> => C.readPdfRange(bytes, range);
export const openPdfRange = async (bytes: unknown, options?: C.OpenOptions): Promise<Answer> =>
  C.openPdfRange(bytes, options);
export const openPdf = async (bytes: unknown): Promise<Answer> => C.openPdf(bytes);
export const pdfRevision = (doc: C.PdfDocument): Answer => C.pdfRevision(doc);
export const pdfTitle = (bytes: unknown): string | null => C.pdfTitle(bytes);
export const pageImages = async (doc: C.PdfDocument, pageIndex: number): Promise<Answer> =>
  C.pageImages(doc, pageIndex);
export const pageShowsText = (doc: C.PdfDocument, pageIndex: number): Promise<boolean | null> =>
  C.pageShowsText(doc, pageIndex);
export const pageFacts = async (doc: C.PdfDocument, pageIndex: number): Promise<Answer> => C.pageFacts(doc, pageIndex);
export const readActive = (doc: C.PdfDocument): Answer => C.readActive(doc);
export const classifyProducer = C.classifyProducer;
export const pageSource = async (
  source: C.PdfRangeSource,
  pageIndex: number,
  options?: C.PageSourceOptions,
): Promise<Answer> => C.pageSource(source, pageIndex, options);
export const pdfWithoutPictures = async (source: C.PdfRangeSource, options: C.PdfCopyOptions): Promise<Answer> =>
  C.pdfWithoutPictures(source, options);

/** A value of the wrong shape, handed to an item that takes it from outside, to show it is refused or read leniently:
 *  the contract's types say what a caller should pass, and these tests pass what a caller might. */
export const hostile = <T>(v: unknown): T => v as T;
