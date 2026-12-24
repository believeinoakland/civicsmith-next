// Reading again, and having a page transcribed: what it would take, why it is refused, and the request kept.
import type { PageRecord } from "@civicsmith/found-reading";
import type { DocumentNotInUse, DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import { type Id, type JsonValue, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, ItemOutcome, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type {
  CostSeen,
  PageAbsent,
  PageNotAPicture,
  RereadAsked,
  RereadCost,
  RereadRefused,
  TextShown,
  TranscriptionAsk,
} from "../contract.ts";
import type * as D from "./declare.ts";
import { isOwedWhole, picturesBeside } from "./landing.ts";
import { accept, refuse } from "./outcome.ts";
import { asText, keyOf, parsePlace } from "./places.ts";
import { utf8 } from "./platform.ts";
import { againOf, stateOf, textShown } from "./reads.ts";
import { type DocumentRow, type ReadingRow, readingRow, workRow } from "./rows.ts";
import { open } from "./sight.ts";
import { type AcquisitionState, runIn } from "./state.ts";
import { PAGE, PICTURE, WORK } from "./tables.ts";
import { ACQUISITION_PAGE_MAX, json, plain, REREAD_DOCUMENTS_MAX, said, written } from "./values.ts";
import type { AskedFor } from "./work.ts";

type NotAgain = DocumentUnknown | DocumentNotInUse | NothingCaptured | RereadRefused;

/** What one document's request comes to: what is to be done, and what it takes. */
interface Planned {
  readonly document: Id<string>;
  readonly reading: ReadingRow;
  readonly asked: AskedFor;
  readonly cost: RereadCost;
}

// ---- how long a page takes ----

export type Pace = "pace:page" | "pace:whole";

/** Keeps how long a page took, as a running mean: a page an engine read, or one this program and the PDF worker did. */
// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export const meanOf = (before: number | null, took: number): number =>
  Math.round(before === null ? took : (before * 7 + took) / 8);

/** About how many seconds reading so much again takes, `null` until this copy has measured what it takes. */
function about(state: AcquisitionState, own: number, ocr: number): number | null {
  const [page, engine] = [state.mark("pace:whole"), state.mark("pace:page")];
  if ((own > 0 && page === null) || (ocr > 0 && engine === null)) return null;
  return Math.ceil((own * (page ?? 0) + ocr * (engine ?? 0)) / 1000);
}

// ---- what is asked ----

const recordsOf = (state: AcquisitionState, reading: string): readonly PageRecord[] =>
  state
    .rows(sql`SELECT record FROM ${PAGE} WHERE reading = ${reading} ORDER BY page`)
    .map(({ record }) => json(record));

const isMachine = ({ producers }: PageRecord): boolean => producers.some(({ tier }) => tier === 3 || tier === 4);

/** Whether a page is a picture an engine may be asked for: unread as one, or read as one before. */
// canon:jnzxdh — Text is produced in up to three tiers, each run on its own condition
const isPicture = (record: PageRecord): boolean =>
  isMachine(record) ||
  (record.unread !== null &&
    !["undecoded", "page-unreadable", "page-over-bound", "reader-ended", "encrypted"].includes(record.unread) &&
    record.noPdfWorker !== true &&
    !isOwedWhole(record));

const pagesPlanned = (
  state: AcquisitionState,
  reading: ReadingRow,
  pages: readonly number[],
): Outcome<{ readonly pages: readonly number[]; readonly stales: boolean }, PageAbsent | PageNotAPicture> => {
  const records = new Map(recordsOf(state, reading.reading).map((record) => [record.page, record]));
  const asked = [...new Set(pages)].sort((a, b) => a - b);
  for (const page of asked) {
    const record = records.get(page);
    if (record === undefined) return refuse("page_absent");
    if (!isPicture(record)) return refuse("page_not_a_picture");
  }
  return accept({ pages: asked, stales: reading.chain !== null });
};

/** The keys of the pictures asked for by their places, or why one can't be read. */
function picturesPlanned(
  state: AcquisitionState,
  reading: ReadingRow,
  asked: readonly JsonValue[] | "unread",
): Outcome<{ readonly keys: readonly string[]; readonly stales: boolean }, RereadRefused> {
  if (asked === "unread") {
    const rows = state.rows(
      sql`SELECT picture FROM ${PICTURE} WHERE reading = ${reading.reading} AND unit IS NULL AND not_readable = 0 AND (tried IS NULL OR json_extract(tried, '$.owed') = 1) ORDER BY ord, sub`,
    );
    return rows.length === 0
      ? refuse("nothing_unread")
      : accept({ keys: rows.map(({ picture }) => String(picture)), stales: false });
  }
  if (asked.length === 0 || asked.length > ACQUISITION_PAGE_MAX) return refuse("pictures_malformed");
  const keys = new Set<string>();
  let stales = false;
  for (const value of asked) {
    const place = parsePlace(value);
    if (!place.ok) return refuse("place_malformed");
    if (place.value.kind !== "image") return refuse("picture_absent");
    const key = keyOf(asText(place.value));
    if (keys.has(key)) return refuse("pictures_malformed");
    keys.add(key);
    const row = state.row(sql`SELECT * FROM ${PICTURE} WHERE reading = ${reading.reading} AND picture = ${key}`);
    if (row === null) {
      const { page } = place.value;
      const record =
        page === undefined
          ? null
          : state.row(sql`SELECT record FROM ${PAGE} WHERE reading = ${reading.reading} AND page = ${page}`);
      const shows = record === null ? null : json<PageRecord>(record.record);
      return refuse(
        shows !== null && isPicture(shows) && picturesBeside(shows).length === 0 ? "picture_is_page" : "picture_absent",
      );
    }
    if (Number(row.not_readable) === 1) return refuse("picture_not_readable");
    // Words read there before give way to those read now, and what was cited from that picture is then marked.
    if (row.unit !== null) stales = true;
  }
  return accept({ keys: [...keys], stales });
}

const NO_COST: RereadCost = { pages: 0, ocrPages: 0, pictures: 0, about: 0, stales: false };

function plan(
  state: AcquisitionState,
  ctx: CallContext,
  { document, what }: RereadAsked,
): Outcome<Planned, NotAgain, OffendingItems> {
  const opened = open(state, ctx, document);
  if (!opened.ok) return opened;
  const { row } = opened.value;
  const reading = readingRow(state, row?.current ?? null);
  // One still in its first reading, or not begun, is asked for once that ends.
  if (row === null || reading === null || reading.state === "landing" || isUnderWay(state, document))
    return refuse("reading_under_way");
  const { ocr, pdf } = state.given;
  const planned = (asked: AskedFor, cost: Omit<RereadCost, "about">, own: number): Outcome<Planned, never> =>
    accept({
      document: opened.value.document,
      reading,
      asked,
      cost: { ...cost, about: about(state, own, cost.ocrPages + cost.pictures) },
    });
  const whole = (): Outcome<Planned, never> => {
    const records = recordsOf(state, reading.reading);
    const pages = records.length;
    // What an engine or a model read is kept, so a whole reading asks for the pictures nothing read alone.
    const ocrPages = ocr === null ? 0 : records.filter((record) => isPicture(record) && !isMachine(record)).length;
    return planned(
      { what: "whole" },
      { pages, ocrPages, pictures: 0, stales: reading.chain !== null },
      Math.max(1, pages),
    );
  };
  switch (what.again) {
    case "whole":
      return whole();
    case "unread": {
      const { left } = reading;
      const records = recordsOf(state, reading.reading);
      const forOcr = records.filter((record) => record.unread !== null && isPicture(record) && !isMachine(record));
      // canon:cacyfj — With no PDF worker, the text read without it stands, and pages that needed it are listed for a later read
      if (left !== null && left.owedPdf > 0 && pdf !== null) return whole();
      // What the store did not give of a page's own text, no reading of its picture gives.
      if (records.some(isOwedWhole)) return whole();
      if (left === null || left.owed === 0 || forOcr.length === 0) return refuse("nothing_unread");
      if (ocr === null) return refuse("no_ocr_worker");
      const pages = forOcr.filter(
        ({ unread }) => unread !== "not-legible" && unread !== "nothing-read" && unread !== "below-floor",
      );
      if (pages.length === 0) return refuse("nothing_unread");
      return planned(
        { what: "pages", pages: pages.map(({ page }) => page) },
        { pages: pages.length, ocrPages: pages.length, pictures: 0, stales: reading.chain !== null },
        0,
      );
    }
    case "pages": {
      const found = pagesPlanned(state, reading, what.pages);
      if (!found.ok) return found;
      if (found.value.pages.length === 0) return refuse("page_absent");
      if (ocr === null) return refuse("no_ocr_worker");
      const { pages, stales } = found.value;
      return planned({ what: "pages", pages }, { pages: pages.length, ocrPages: pages.length, pictures: 0, stales }, 0);
    }
    case "pictures": {
      const found = picturesPlanned(state, reading, what.pictures);
      if (!found.ok) return found;
      if (ocr === null) return refuse("no_ocr_worker");
      const { keys, stales } = found.value;
      return planned(
        { what: "pictures", pictures: keys, done: 0, engine: null },
        { ...NO_COST, pictures: keys.length, stales },
        0,
      );
    }
  }
}

const isUnderWay = (state: AcquisitionState, document: string): boolean =>
  workRow(state, document, "first") !== null || workRow(state, document, "asked") !== null;

type Each = ItemOutcome<RereadCost, NotAgain>;

/** What a request comes to, each document and all together, and the value that says so. */
interface Costed {
  readonly planned: readonly Outcome<Planned, NotAgain, OffendingItems>[];
  readonly each: readonly Each[];
  readonly all: RereadCost;
  readonly seen: CostSeen;
}

const isMalformed = (documents: readonly RereadAsked[]): boolean =>
  documents.length === 0 ||
  documents.length > REREAD_DOCUMENTS_MAX ||
  new Set(documents.map(({ document }) => document)).size < documents.length;

/** A value that is of exactly what was shown: a digest of it, which another request, or the same of a document since
 *  read again, does not have. */
async function seenOf(value: unknown): Promise<CostSeen> {
  return (await sha256(utf8(JSON.stringify(value)))) as string as CostSeen;
}

async function costed(state: AcquisitionState, ctx: CallContext, documents: readonly RereadAsked[]): Promise<Costed> {
  const planned = documents.map((one) => plan(state, ctx, one));
  const costs = planned.flatMap((one) => (one.ok ? [one.value.cost] : []));
  const sum = (of: "pages" | "ocrPages" | "pictures"): number => costs.reduce((n, cost) => n + cost[of], 0);
  const each = planned.map(
    (one, n): Each => ({
      item: (documents[n]?.document ?? "") as Id<string>,
      outcome: one.ok ? accept(one.value.cost) : one,
    }),
  );
  const seen = await seenOf([
    "again",
    ctx.caller,
    planned.map((one, n) => [
      documents[n],
      one.ok ? [one.value.reading.reading, one.value.asked, { ...one.value.cost, about: null }] : one.code,
    ]),
  ]);
  return {
    planned,
    each,
    all: {
      pages: sum("pages"),
      ocrPages: sum("ocrPages"),
      pictures: sum("pictures"),
      about: costs.some((cost) => cost.about === null) ? null : costs.reduce((n, cost) => n + (cost.about ?? 0), 0),
      stales: costs.some((cost) => cost.stales),
    },
    seen,
  };
}

export async function rereadCost(
  state: AcquisitionState,
  ctx: CallContext,
  { documents }: D.ArgsOf<typeof D.rereadCost>,
) {
  if (isMalformed(documents)) return refuse("documents_malformed");
  const { each, all, seen } = await costed(state, ctx, documents);
  return accept({ each, all, seen });
}

/** Keeps a member's request over a document. */
export const keepRequest = (
  state: AcquisitionState,
  ctx: CallContext,
  asks: readonly { readonly document: Id<string>; readonly asked: AskedFor }[],
  reason: string,
): void =>
  state.write(ctx.caller, (tx) => {
    const now = state.now();
    for (const { document, asked } of asks)
      runIn(
        tx,
        sql`INSERT INTO ${WORK} (document, kind, since, due, what, asked_by, asked_at, asked_reason) VALUES (${document}, 'asked', ${now}, ${now}, ${written(asked)}, ${ctx.caller}, ${state.instant()}, ${reason})`,
      );
  });

// canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
export async function readAgain(
  state: AcquisitionState,
  ctx: CallContext,
  { documents, seen, reason }: D.ArgsOf<typeof D.readAgain>,
): Promise<
  Outcome<
    readonly ItemOutcome<Pick<TextShown, "state" | "again">, NotAgain>[],
    "documents_malformed" | "words_malformed" | "cost_changed"
  >
> {
  if (isMalformed(documents)) return refuse("documents_malformed");
  if (!said(reason)) return refuse("words_malformed");
  const now = await costed(state, ctx, documents);
  // It begins all that the member was shown, or none.
  if (now.seen !== seen) return refuse("cost_changed");
  const asks = now.planned.flatMap((one) => (one.ok ? [one.value] : []));
  // Another act may have begun one of them while the value was made.
  if (asks.some(({ document }) => isUnderWay(state, document))) return refuse("cost_changed");
  if (asks.length > 0) keepRequest(state, ctx, asks, reason);
  return accept(
    now.planned.map((one, n) => {
      const item = (documents[n]?.document ?? "") as Id<string>;
      if (!one.ok) return { item, outcome: one };
      return {
        item,
        outcome: accept(plain({ state: stateOf(state, ctx, item), again: againOf(state, item) })),
      };
    }),
  );
}

// ---- a page transcribed by a model ----

type TranscriptionRefused =
  NotAgain | "text_not_read" | "text_waiting" | "no_transcriber" | "page_has_text" | "project_not_joined" | ForeignCode;

/** What a transcription comes to: the pages, what it would cost as the assistant's package states it, and the value
 *  that says so; or why it is refused. */
async function transcriptionOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, pages, project, account }: D.ArgsOf<typeof D.transcriptionCost>,
): Promise<
  Outcome<
    { readonly ask: TranscriptionAsk; readonly row: DocumentRow; readonly quote: JsonValue; readonly seen: CostSeen },
    TranscriptionRefused,
    OffendingItems
  >
> {
  const opened = open(state, ctx, document);
  if (!opened.ok) return opened;
  const { row } = opened.value;
  const reading = readingRow(state, row?.current ?? null);
  if (row === null || reading === null) return refuse("text_waiting");
  if (reading.state === "refused") return refuse("text_not_read");
  if (reading.state === "landing" || isUnderWay(state, document)) return refuse("reading_under_way");
  const found = pagesPlanned(state, reading, pages);
  if (!found.ok) return found;
  const records = new Map(recordsOf(state, reading.reading).map((record) => [record.page, record]));
  const asked = found.value.pages;
  if (asked.length === 0) return refuse("page_absent");
  // canon:t9nges — Text the AI read from a picture of a page is graded undetermined until its accuracy is measured
  if (asked.some((page) => records.get(page)?.unread === null)) return refuse("page_has_text");
  if (project !== null) {
    const position = state.given.position(ctx, project as Id<string>);
    if (position !== "joined" && position !== "owner") return refuse("project_not_joined");
  }
  const { transcriber } = state.slots;
  if (transcriber === null) return refuse("no_transcriber");
  const ask: TranscriptionAsk = {
    document: opened.value.document,
    pages: asked,
    project: project as Id<string> | null,
    account,
  };
  const quote = await transcriber.quote(ctx, ask);
  if (!quote.ok) return refuse(quote.code);
  const seen = await seenOf(["transcription", ctx.caller, reading.reading, ask, quote.value]);
  return accept({ ask, row, quote: quote.value, seen });
}

export async function transcriptionCost(
  state: AcquisitionState,
  ctx: CallContext,
  asked: D.ArgsOf<typeof D.transcriptionCost>,
) {
  const found = await transcriptionOf(state, ctx, asked);
  if (!found.ok) return found;
  const { ask, quote, seen } = found.value;
  return accept({ pages: ask.pages.length, quote, seen });
}

export async function transcribePages(
  state: AcquisitionState,
  ctx: CallContext,
  { seen, reason, ...asked }: D.ArgsOf<typeof D.transcribePages>,
): Promise<Outcome<TextShown, TranscriptionRefused | "words_malformed" | "cost_changed", OffendingItems>> {
  const found = await transcriptionOf(state, ctx, asked);
  if (!found.ok) return found;
  if (!said(reason)) return refuse("words_malformed");
  if (found.value.seen !== seen) return refuse("cost_changed");
  const { document, pages, project, account } = found.value.ask;
  if (isUnderWay(state, document)) return refuse("reading_under_way");
  keepRequest(state, ctx, [{ document, asked: { what: "transcription", pages, project, account } }], reason);
  const shown = textShown(state, ctx, document);
  return shown === null ? refuse("document_unknown") : accept(shown);
}
