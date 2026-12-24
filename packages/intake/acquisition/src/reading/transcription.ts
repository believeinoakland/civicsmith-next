// Pages transcribed by a model: judging what is asked, and the one step of the ladder that asks the model.
import { openPdf, type PdfRangeSource, pageFacts, pageSource } from "@civicsmith/found-formats-pdf";
import { pagePixels, picturePixels } from "@civicsmith/found-images";
import { beginReading, type TranscriberAnswer, type TranscriberStep } from "@civicsmith/found-reading";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { heldDocuments, type InformationId } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { pageHas, pageRow } from "../body.ts";
import { isUnderWay } from "../landing.ts";
import { factsHeld } from "../places.ts";
import type { RequestRow } from "../requests.ts";
import { type HeldText, inUse, textHeld } from "../standing.ts";
import type { State } from "../state.ts";
import { accept, refuse } from "../values.ts";
import { heldReading } from "./held.ts";

/** Judges pages asked of a model, and answers them in order, each once, and what of the document as it stands would make
 *  another cost of them. It writes and awaits nothing. No page asked for is one the document doesn't have. */
export const judgeTranscription = (
  state: State,
  held: HeldText,
  pages: readonly number[],
): Outcome<
  { readonly pages: readonly number[]; readonly standsOn: readonly string[] },
  C.PageAbsent | C.PageNotAPicture | C.PageHasText | C.ReadingUnderWay
> => {
  if (isUnderWay(state, held.document)) return refuse("reading_under_way");
  const asked = [...new Set(pages)].sort((a, b) => a - b);
  if (asked.length === 0) return refuse("page_absent");
  for (const page of asked) {
    const row = pageRow(state, held, page);
    if (row === null) return refuse("page_absent");
    if (pageHas(row) !== "none") return refuse("page_has_text");
  }
  const reading = heldReading(state, held);
  const head = reading.chain?.[0];
  const begun = beginReading({
    capture: held.row.capture as string as Parameters<typeof beginReading>[0]["capture"],
    // Whether pages may be asked for doesn't go by the file's size or what it was declared to be.
    size: 0,
    declaredType: null,
    charset: null,
    conversion: head?.step === "convert" ? head : null,
    build: state.given.build,
    workers: { pdf: state.given.pdf !== null, ocr: state.given.ocr !== null },
    confidenceFloor: null,
    purpose: { read: "transcribe-pages", pages: asked, held: reading },
  });
  if (begun.ok) return accept({ pages: asked, standsOn: [held.reading] });
  if (begun.code === "no-such-page") return refuse("page_absent");
  if (begun.code === "page-not-a-picture") return refuse("page_not_a_picture");
  throw new TypeError(`acquisition: a transcription could not be judged (${begun.code})`);
};

/** What asking the model gave: its answer, for the ladder; that it failed, with its code and whether trying again may
 *  succeed; or that nothing was asked, the document being out of use by then. After `out_of_use` alone may the step's
 *  try be taken back: after an answer the call may have been paid for, whether or not the answer can land. */
export type Transcribed =
  TranscriberAnswer | { readonly ok: false; readonly code: ForeignCode; readonly again: boolean } | "out_of_use";

const failed = (code: string, again: boolean): Extract<Transcribed, { readonly ok: false }> => ({
  ok: false,
  code: code as ForeignCode,
  again,
});
/** How many bytes of pictures one call of the transcriber is given, but for the last picture: they are all held at once,
 *  and once more as they are sent, in a program of 128 MB. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const CALL_BYTES = 16 * 1024 * 1024;

/** Does the ladder's step that asks a model: cuts the pictures of its pages out of the file, for which it asks use page by
 *  page, and gives them to the transcriber with what the request keeps, in as many calls as their size asks for. A page
 *  whose picture can't be made is left out, and so stays unread. Once a call has answered, what a later one fails of is
 *  left out too, and so are the pages that another model or version answers for than answered first, since a step has one
 *  that read it: what was answered first is kept, and nothing is asked for twice. `ladder.ts` has written the step's try before,
 *  answers the step with what this gives, and lands it. It writes nothing. */
export const transcribed = async (
  state: State,
  ctx: CallContext,
  request: RequestRow,
  step: TranscriberStep,
): Promise<Transcribed> => {
  const { transcriber } = state;
  if (transcriber === null) return failed("no_transcriber", false);
  const text = textHeld(state, request.document);
  if (!text.ok) return failed(text.code, false);
  const { document } = text.value;
  const file = fileOf(state, ctx, document);
  if (file === null) return "out_of_use";
  const pictureOf = factsHeld(state, text.value, -1).container === "pdf" ? pdfPages(file) : photograph(file);

  const kept: { readonly page: number; readonly text: string }[] = [];
  let answer: TranscriberAnswer | null = null;
  let without: string | null = null;
  const left = [...step.pages];
  while (left.length > 0) {
    const pictures: C.PagePicture[] = [];
    for (let bytes = 0; bytes < CALL_BYTES; ) {
      const page = left.shift();
      if (page === undefined) break;
      const made = await pictureOf(page);
      const refused = file.refused();
      if (refused !== null) return answer ?? (isGone(refused) ? "out_of_use" : failed(refused, true));
      if (typeof made === "string") {
        without ??= made;
        continue;
      }
      pictures.push({ page, bytes: made.bytes, mediaType: made.mediaType });
      bytes += made.bytes.length;
    }
    if (pictures.length === 0) continue;
    if (!inUse(state, ctx, document)) return answer ?? "out_of_use";
    const { project = null, account = "" } = request.detail;
    const pages = pictures.map(({ page }) => page);
    const ask = { document, pages, project, account, member: request.asked.by };
    const gave = await transcriber.transcribe(ctx, ask, pictures);
    if (!gave.ok) return answer ?? failed(gave.code, gave.again);
    const { model, version } = gave.value;
    if (answer !== null && (answer.model !== model || answer.version !== version)) return answer;
    const read = pages.flatMap((page) => gave.value.pages.find((one) => one.page === page) ?? []);
    kept.push(...read);
    answer = { ok: true, model, version, pages: kept };
  }
  return answer ?? failed(without ?? "no-image-on-page", false);
};
const isGone = (code: string): boolean => code === "file_not_in_use" || code === "document_unknown";

// ---- the pictures of pages ----

/** The document's file, read only while it is in use. `refused` is why a range was not given, which a reader of the file
 *  can't say, or `null`. */
type FileRead = PdfRangeSource & { readonly refused: () => string | null; readonly whole: () => Promise<Uint8Array> };
function fileOf(state: State, ctx: CallContext, document: InformationId): FileRead | null {
  const size = heldDocuments(state.given.capturing, ctx, [document])[0]?.bytes ?? null;
  if (size === null) return null;
  let refused: string | null = null;
  const readRange = async (offset: number, length: number): Promise<Uint8Array> => {
    const range = await readForUse(state.given.safety, ctx, document, null, { offset, length });
    if (range.ok) return range.value.bytes;
    if (range.code === "range_malformed" || range.code === "file_unknown")
      throw new TypeError(`acquisition: a range of a file was refused (${range.code})`);
    refused = range.code;
    throw new Error(range.code);
  };
  return { size, readRange, refused: () => refused, whole: () => readRange(0, size) };
}
/** Makes a page's picture, or answers the code of why there is none. */
type PictureOf = (page: number) => Promise<Pick<C.PagePicture, "bytes" | "mediaType"> | string>;

function pdfPages(file: FileRead): PictureOf {
  let whole: ReturnType<typeof openPdf> | null = null;
  return async (page) => {
    const cut = await pageSource(file, page);
    if (file.refused() !== null) return "file_not_read";
    if (!cut.ok && file.size > boundOf("pdf", "bytes")) return cut.why;
    whole = cut.ok ? whole : (whole ?? file.whole().then(openPdf));
    const opened = cut.ok ? await openPdf(cut.bytes) : await whole?.catch(() => null);
    const facts = opened ? await pageFacts(opened, cut.ok ? 0 : page) : null;
    if (facts === null) return cut.ok ? "page-unreadable" : cut.why;
    // A page that shows its number beside its picture is one to be read all the same.
    const made = await pagePixels(facts, { allowTextPage: true });
    const upright = made.ok && !made.upright ? await pagePixels(facts, { allowTextPage: true, decodeDct: true }) : made;
    return upright.ok ? upright : upright.code;
  };
}
/** A picture file is one page; the most of it that is read at once is as of a PDF. Its own bytes are never given, which may lie on their side and say so only beside. */
const photograph =
  (file: FileRead): PictureOf =>
  async () => {
    if (file.size > boundOf("pdf", "bytes")) return "image-too-large";
    const bytes = await file.whole().catch(() => null);
    if (bytes === null) return "file_not_read";
    const made = await picturePixels(bytes, 0, { maxEdge: boundOf("ocr", "picture_edge") });
    return made.ok ? made : made.code;
  };
