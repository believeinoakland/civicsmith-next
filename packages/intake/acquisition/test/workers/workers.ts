// Stand-ins for the PDF worker and the OCR worker, by their contracts: each answers for its version, keeps what it was
// asked, and reads every page unless a case says otherwise.
import type { OcrClient, PageReading, PageRequest } from "@civicsmith/fleet-ocr-worker";
import type { PdfWorker, ReadRequest } from "@civicsmith/fleet-pdf-worker";

type Answer<F extends (request: never) => Promise<unknown>> = Awaited<ReturnType<F>>;
type PdfAnswer = Answer<PdfWorker["readText"]>;
type OcrAnswer = Answer<OcrClient["readPage"]>;

const BUILD = "worker-7";
/** The refusals a worker makes, each by its code alone where that is all of it. */
export const refusal = <A>(code: string, more: object = {}): A => ({ ok: false, build: BUILD, code, ...more }) as A;
/** The platform answered in the place of a worker. */
export const ENDED = { ok: false, code: "worker-unreachable", status: 503 } as const;

export type Pages = { readonly from: number; readonly count: number };
export function pdfStandIn(says: (pages: Pages, n: number) => PdfAnswer | Promise<PdfAnswer> | null = () => null) {
  const asked: Pages[] = [];
  const stand = { asked, isThere: true };
  const read = ({ from, count }: Pages): PdfAnswer => ({
    ok: true,
    build: BUILD,
    pageCount: from + count,
    from,
    pages: Array.from({ length: count }, (_, n) => ({
      page: from + n,
      text: `Page ${from + n} by the PDF worker.`,
      unread: null,
      undetermined: 0,
    })),
    cutShort: false,
  });
  const pdf: PdfWorker = {
    async readText({ from = 0, count = 0 }: ReadRequest) {
      asked.push({ from, count });
      return (await says({ from, count }, asked.length)) ?? read({ from, count });
    },
    version: async () =>
      stand.isThere ? { ok: true, worker: "pdf-worker", build: BUILD } : { ...ENDED, status: null },
  };
  return Object.assign(stand, { pdf });
}

const DIGEST = "a".repeat(64) as PageReading["engine"]["modelSha256"];
const engineOf = (version: string): PageReading["engine"] => ({
  name: "tesseract",
  version,
  model: "eng",
  coreSha256: DIGEST,
  modelSha256: DIGEST,
});
/** What the OCR worker reads in a page, or in the picture named: one line. */
export function ocrRead({ page, picture }: PageRequest, words: string, version = "5.5"): PageReading {
  const isPicture = picture !== undefined;
  const rect = [10, 10, 200, 30];
  return {
    ok: true,
    build: BUILD,
    engine: engineOf(version),
    page,
    kind: isPicture ? "picture" : "page",
    digestChecked: !isPicture,
    lines: [
      {
        text: words,
        confidence: { basis: "engine", value: 0.9 },
        source: { kind: "pdf-page", page, rect, space: "image-px" },
      },
    ],
    dropped: { blank: 0, unanchored: 0 },
    image: {
      width: 1700,
      height: 2200,
      route: "decoded",
      rotateDeg: 0,
      turnedDeg: 0,
      dpi: { x: 200, y: 200 },
      maxEdge: null,
      pixelsSha256: DIGEST,
    },
    legibility: { words: 4, read: 4 },
    notes: [],
    cap: isPicture ? null : "C",
    measuredBy: isPicture ? null : "a measurement of pages",
  } as unknown as PageReading;
}
export function ocrStandIn(says: (request: PageRequest, n: number) => OcrAnswer | null = () => null) {
  const asked: PageRequest[] = [];
  const stand = { asked, isThere: true };
  const ocr: OcrClient = {
    async readPage(request) {
      asked.push(request);
      return says(request, asked.length) ?? ocrRead(request, `Page ${request.page} by the OCR worker.`);
    },
    version: async () =>
      stand.isThere
        ? { ok: true, worker: "ocr-worker", build: BUILD, engine: engineOf("5.5"), fault: null }
        : { ...ENDED, status: null },
  };
  return Object.assign(stand, { ocr });
}
