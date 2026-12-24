// What is told of a document's text, and the text itself: where it stands, what was not read, its pictures, its pages
// and past readings, its units, its lines, what stands beside it, and what the reader of its kind found.
import type { Unread } from "@civicsmith/found-formats";
import { type Extent, extentCovers, extentRelation } from "@civicsmith/found-passages";
import type { OcrLine, PageProducer, PageRecord } from "@civicsmith/found-reading";
import { unreadStands } from "@civicsmith/found-reading";
import { derivationCap } from "@civicsmith/found-text-chain";
import type { DocumentNotInUse, DocumentUnknown, InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type {
  Acquiring,
  AcquisitionPage,
  Again,
  BesideItem,
  ChainShown,
  DocumentNaming,
  KindTold,
  KindUntold,
  Named,
  NoText,
  PageShown,
  PictureShown,
  PictureTry,
  PlaceFinding,
  PlaceRefused,
  ReadingHeld,
  ReadingPast,
  StatedReadingId,
  TextShown,
  TextState,
  UnitNumber,
  UnitShown,
  UnreadItem,
} from "../contract.ts";
import { better } from "./better.ts";
import type * as D from "./declare.ts";
import { hasOwnText, isUndecodedPage, isUnlisted } from "./landing.ts";
import { wordsIn } from "./naming.ts";
import { accept, refuse } from "./outcome.ts";
import { asText, keyOf, parsePlace, pictureKey, placeFrom, within } from "./places.ts";
import { chainOf, documentRow, type ReadingRow, readingOf, readingRow, workRow } from "./rows.ts";
import { heldOf, inUse, open, openText, sees, usedNow, type WithText } from "./sight.ts";
import { AcquisitionState } from "./state.ts";
import { statedOf } from "./stated-rows.ts";
import { BESIDE, NAMED, PAGE, PICTURE, READING, STATED, TERM, TRY, UNIT } from "./tables.ts";
import {
  ACQUISITION_PAGE_MAX,
  ANSWER_CHARS,
  ASSISTANT_READS,
  json,
  jsonOrNull,
  numberOrNull,
  pageOf,
  plain,
  position,
  readPosition,
  roomFor,
  textOrNull,
} from "./values.ts";
import { type AskedFor, progressOf, stalledOf } from "./work.ts";

type Refused = DocumentUnknown | DocumentNotInUse | NoText | "position_malformed";
type Paged<T> = Outcome<AcquisitionPage<T>, Refused, OffendingItems>;

// ---- a chain as it is told ----

// canon:e9kdw0 — A chain, never a token
export const chainShown = (chain: ReadingRow["chain"]): ChainShown | null =>
  chain === null ? null : (JSON.parse(JSON.stringify(chain)) as ChainShown);

// ---- where a document's text stands ----

/** Where a document's text stands, of one the call may see. */
export function stateOf(state: AcquisitionState, ctx: CallContext, document: Id<string>): TextState {
  const use = usedNow(state, ctx, document);
  if (use === null) return { text: "no_capture" };
  // canon:0qey3p — A document awaiting its safety check reads "held for its safety check", never "not yet extracted"
  if (use.use === "held") return { text: "held", why: use.why, since: use.since, limit: use.limit, next: use.next };
  const row = documentRow(state, document);
  if (row === null && state.isRegister(document)) return { text: "register_rows" };
  const reading = readingRow(state, row?.current ?? null);
  const first = workRow(state, document, "first");
  const asked = workRow(state, document, "asked");
  if (reading === null)
    return {
      text: "waiting",
      since: use.since,
      stalled: first === null ? stalledIdle(state) : stalledOf(state, first),
    };
  const work = reading.state === "landing" ? (first ?? asked) : null;
  if (reading.state === "landing")
    return {
      text: "reading",
      began: reading.began,
      progress: work === null ? { of: null, read: 0, total: null, about: null } : progressOf(state, work),
      stalled: work === null ? null : stalledOf(state, work),
    };
  if (reading.state === "refused") {
    if (asked !== null)
      return { text: "waiting", since: String(asked.asked_at) as Instant, stalled: stalledOf(state, asked) };
    if (reading.why === null) throw new Error("a reading refused whole does not say why");
    return { text: "not_read", why: reading.why };
  }
  const { left } = reading;
  if (left === null) throw new Error("a reading that ended does not say what it left unread");
  return {
    text: "read",
    complete: left.complete,
    picturesUnread: left.pictures > 0,
    onlyPictures: left.onlyPictures,
    overLimit: left.overLimit,
  };
}

/** Why a document no run has taken up yet waits: its turn, or that this copy reads nothing. */
const stalledIdle = (state: AcquisitionState) => {
  const nothing = state.nothingReads();
  return nothing === null ? null : ({ code: nothing, next: null } as const);
};

const WHAT = { whole: "whole", pages: "pages", pictures: "pictures", transcription: "transcription" } as const;

/** A member's request to read a document again that is not finished, or `null`. */
export function againOf(state: AcquisitionState, document: string): Again | null {
  const row = workRow(state, document, "asked");
  if (row === null) return null;
  const { what } = json<AskedFor>(row.what);
  return {
    what: WHAT[what],
    by: String(row.asked_by) as Again["by"],
    at: String(row.asked_at) as Instant,
    reason: String(row.asked_reason),
    progress: progressOf(state, row),
    stalled: stalledOf(state, row),
  };
}

/** A document's reading as a whole. */
function readingHeld(state: AcquisitionState, reading: ReadingRow): ReadingHeld {
  const { row, chain, profile } = reading;
  if (profile === null) throw new Error("a reading that is told of has no profile");
  const counts = jsonOrNull<ReadingHeld["counts"]>(row.counts) ?? { written: 0, skipped: 0, owed: 0, failed: 0 };
  const read = state.row(
    sql`SELECT COUNT(*) AS n FROM ${PICTURE} WHERE reading = ${reading.reading} AND unit IS NOT NULL`,
  );
  const pictures = Number(read?.n ?? 0);
  return {
    reading: reading.reading,
    at: reading.ended ?? reading.began,
    build: textOrNull(row.build),
    profile,
    title: textOrNull(row.title),
    pages: numberOrNull(row.pages),
    chain: chainShown(chain),
    // canon:33jd38 — A document that never reached a text surface carries no chain
    noChain: chain !== null ? null : reading.state === "refused" ? "never_read" : "no_text",
    cap: chain === null ? null : derivationCap(chain),
    tier: numberOrNull(row.tier) as ReadingHeld["tier"],
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    machineRead:
      pictures > 0 ||
      reading.producers.some(({ tier }) => tier === 3 || tier === 4) ||
      hasMachineUnit(state, reading.reading),
    counts: { ...counts, written: counts.written + pictures, owed: Math.max(0, counts.owed - pictures) },
    words: jsonOrNull<ReadingHeld["words"]>(row.words) ?? { read: 0, total: null },
    encoding: jsonOrNull(row.encoding),
    dialect: jsonOrNull(row.dialect),
    totals: jsonOrNull(row.totals),
    compared: jsonOrNull(row.compared),
    asked: reading.asked,
  };
}

const hasMachineUnit = (state: AcquisitionState, reading: string): boolean =>
  state.row(sql`SELECT 1 AS held FROM ${UNIT} WHERE reading = ${reading} AND machine = 1 LIMIT 1`) !== null;

export function textShown(state: AcquisitionState, ctx: CallContext, document: string): TextShown | null {
  const held = heldOf(state, ctx, document);
  if (held === null) return null;
  const id = held.document;
  const stands = stateOf(state, ctx, id);
  const use = usedNow(state, ctx, id);
  const isTold = stands.text !== "held" && stands.text !== "no_capture";
  const reading = isTold ? readingRow(state, documentRow(state, document)?.current ?? null) : null;
  return {
    document: id,
    capture: held.capture,
    bytes: held.bytes,
    state: stands,
    releases: use?.use === "released" ? use.releases : [],
    better: isTold ? better(state, ctx, id) : [],
    again: isTold ? againOf(state, document) : null,
    reading:
      reading === null || reading.profile === null || stands.text === "waiting" ? null : readingHeld(state, reading),
  };
}

export function textOf(state: AcquisitionState, ctx: CallContext, { document }: D.ArgsOf<typeof D.textOf>) {
  const shown = textShown(state, ctx, document);
  return shown === null ? refuse("document_unknown") : accept(plain(shown));
}

const atMost = (list: readonly unknown[]): void => {
  if (list.length > ACQUISITION_PAGE_MAX)
    throw new RangeError("acquisition: more was asked of at once than one ask holds");
};

export function textStatesOf(
  acquiring: Acquiring,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly (Pick<TextShown, "state" | "releases" | "better"> | null)[] {
  atMost(documents);
  const state = AcquisitionState.of(acquiring);
  return documents.map((document) => {
    if (!sees(state, ctx, document)) return null;
    const stands = stateOf(state, ctx, document);
    const use = usedNow(state, ctx, document);
    return {
      state: stands,
      releases: use?.use === "released" ? use.releases : [],
      better: stands.text === "held" || stands.text === "no_capture" ? [] : better(state, ctx, document),
    };
  });
}

/** Whether the entries of a list a document holds were read: told of one watched by its membership alone. */
// canon:602wa6 — A list whose entries cannot be read falls back to a substance check and says it is degraded
export function entriesOf({ profile, content, state }: ReadingRow): KindTold["entries"] {
  if (profile?.kind.watching !== "membership") return null;
  if (state === "landing" || content === null) return "not_yet";
  if (content.why !== null) return content.why;
  return content.ofPart ? "in_part" : "read";
}

export function kindsTold(
  acquiring: Acquiring,
  ctx: CallContext,
  documents: readonly Id<string>[],
): readonly (KindTold | KindUntold | null)[] {
  atMost(documents);
  const state = AcquisitionState.of(acquiring);
  return documents.map((document) => {
    if (!sees(state, ctx, document)) return null;
    const use = usedNow(state, ctx, document);
    if (use === null) return "no_capture";
    if (use.use === "held") return "held";
    const row = documentRow(state, document);
    if (row === null && state.isRegister(document)) return "register_rows";
    const reading = readingRow(state, row?.current ?? null);
    if (reading === null || reading.profile === null) return "waiting";
    const { format, kind } = reading.profile;
    return {
      format: { format: format.format, unread: format.unread },
      kind: { type: kind.type, also: kind.also, watching: kind.watching, why: kind.why },
      entries: entriesOf(reading),
    };
  });
}

// ---- what was not read ----

/** How many of a page's pictures stand unread, those read since taken off. */
function unreadOn(state: AcquisitionState, reading: string, record: PageRecord): number {
  const row = state.row(
    sql`SELECT COUNT(*) AS listed, SUM(unit IS NULL) AS unread FROM ${PICTURE} WHERE reading = ${reading} AND page = ${record.page}`,
  );
  return Number(row?.listed ?? 0) === 0 ? record.unreadPictures : Number(row?.unread ?? 0);
}

function pageUnread(state: AcquisitionState, reading: string, record: PageRecord): UnreadItem | null {
  const { page } = record;
  if (record.noPdfWorker === true && record.unread !== null)
    return { of: "page", page, why: "no-pdf-worker", refusal: null, owed: true };
  if (record.unread !== null)
    return {
      of: "page",
      page,
      why: record.unread,
      refusal: record.refusal as Extract<UnreadItem, { of: "page" }>["refusal"],
      owed: unreadStands[record.unread] === "owed",
    };
  return pageInPart(state, reading, record);
}

/** What a page whose text stands shows beside it unread, or lacks of it, or `null` for nothing. */
function pageInPart(state: AcquisitionState, reading: string, record: PageRecord): UnreadItem | null {
  const { page } = record;
  const unreadPictures = unreadOn(state, reading, record);
  const part = {
    of: "page_in_part",
    page,
    unreadPictures,
    picturesUndetermined: isUnlisted(record),
    partlyLegible: record.partlyLegible,
    undecoded: isUndecodedPage(record) || record.noPdfWorker === true,
  } as const;
  return unreadPictures > 0 || part.picturesUndetermined || part.partlyLegible || part.undecoded ? part : null;
}

/** Everything of a reading that was not read, and what else its reader states of it, with its place among the rest. */
function* unreadIn(
  state: AcquisitionState,
  { reading, left, why }: ReadingRow,
): Generator<{ readonly item: UnreadItem; readonly at: readonly [number, number, number] }> {
  for (const row of state.rows(sql`SELECT record FROM ${PAGE} WHERE reading = ${reading} ORDER BY page`)) {
    const record = json<PageRecord>(row.record);
    const item = pageUnread(state, reading, record);
    if (item !== null) yield { item, at: [0, record.page, 0] };
    // Text of its own stands on a page owed, and the pictures beside it are told as on any other.
    const beside = item?.of === "page" && hasOwnText(record) ? pageInPart(state, reading, record) : null;
    if (beside !== null) yield { item: beside, at: [0, record.page, 1] };
  }
  const members = state.row(
    sql`SELECT COUNT(*) AS listed, SUM(unit IS NULL) AS unread FROM ${PICTURE} WHERE reading = ${reading} AND page IS NULL`,
  );
  const allRead = Number(members?.listed ?? 0) > 0 && Number(members?.unread ?? 0) === 0;
  for (const row of state.rows(
    sql`SELECT n, items FROM ${BESIDE} WHERE reading = ${reading} AND what = 'unread' ORDER BY n`,
  ))
    for (const [n, one] of json<readonly Unread[]>(row.items).entries()) {
      if (allRead && one.code === "picture-unread") continue;
      const { code, part, at, detail, count, textLost } = one;
      yield { item: { of: "part", code, part, at, detail, count, textLost }, at: [1, Number(row.n), n] };
    }
  if (left?.rest === true) {
    const code = why?.why === "reader-failed" ? why.code : "reader-ended";
    yield { item: { of: "rest", code: code as Extract<UnreadItem, { of: "rest" }>["code"] }, at: [2, 0, 0] };
  }
}

const isAfter = (one: readonly number[], other: readonly number[]): boolean => {
  for (const [n, value] of one.entries()) if (value !== other[n]) return value > (other[n] ?? 0);
  return false;
};

export function unreadOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, after, limit }: D.ArgsOf<typeof D.unreadOf>,
): Paged<UnreadItem> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const from = after === null ? [-1, 0, 0] : readPosition(after, "unread", 3);
  if (from === null) return refuse("position_malformed");
  const rest = [...unreadIn(state, opened.value.reading)].filter(({ at }) => isAfter(at, from));
  return accept(
    pageOf(
      rest,
      roomFor(ctx, limit),
      ({ item }) => item,
      ({ at }) => position("unread", ...at),
    ),
  );
}

// ---- pictures beside the text ----

/** What a picture's row keeps of the reading that gave its words, and of a later try that gave none. */
export interface PictureReadRow {
  readonly producer: PageProducer;
  readonly chain: JsonValue;
  readonly partlyLegible: boolean;
  readonly digestChecked: boolean;
  readonly asked: Extract<PictureShown["words"], { are: "read" }>["asked"];
}
export type PictureTried = NonNullable<Extract<PictureShown["words"], { are: "read" }>["triedSince"]>;

function pictureShown(state: AcquisitionState, row: Row): PictureShown {
  const read = jsonOrNull<PictureReadRow>(row.read);
  const tried = jsonOrNull<PictureTried>(row.tried);
  const chain = read === null ? null : chainOf(JSON.stringify(read.chain));
  const { ocr } = state.given;
  return {
    picture: json(row.place),
    at: jsonOrNull(row.at),
    words:
      read !== null && chain !== null
        ? {
            are: "read",
            unit: Number(row.unit) as UnitNumber,
            producer: read.producer,
            chain: chainShown(chain) ?? [],
            cap: derivationCap(chain),
            partlyLegible: read.partlyLegible,
            digestChecked: read.digestChecked,
            asked: read.asked,
            triedSince: tried,
          }
        : tried === null
          ? {
              are: "unread",
              why: ocr === null ? "no-ocr-worker" : "not-reached",
              refusal: null,
              owed: true,
              asked: null,
            }
          : { are: "unread", ...tried },
    askable: Number(row.not_readable) === 1 ? "picture_not_readable" : ocr === null ? "no_ocr_worker" : true,
  };
}

// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function picturesOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, after, limit }: D.ArgsOf<typeof D.picturesOf>,
) {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const { reading } = opened.value.reading;
  const from = after === null ? [-1, 0] : readPosition(after, "picture", 2);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${PICTURE} WHERE reading = ${reading} AND (ord, sub) > (${from[0] ?? 0}, ${from[1] ?? 0}) ORDER BY ord, sub`,
  );
  const page = pageOf(
    rows,
    roomFor(ctx, limit),
    (row) => pictureShown(state, row),
    (row) => position("picture", Number(row.ord), Number(row.sub)),
  );
  const undetermined = state
    .rows(sql`SELECT record FROM ${PAGE} WHERE reading = ${reading}`)
    .some(({ record }) => isUnlisted(json<PageRecord>(record)));
  return accept(plain({ ...page, undetermined }));
}

/** The row of the picture a place names in a document's current reading, or why there is none. */
export function pictureAt(
  state: AcquisitionState,
  reading: ReadingRow,
  value: JsonValue,
): Outcome<Row, "place_malformed" | "picture_absent", Partial<PlaceFinding>> {
  const place = parsePlace(value);
  if (!place.ok) return place;
  if (place.value.kind !== "image") return refuse("picture_absent");
  const row = state.row(
    sql`SELECT * FROM ${PICTURE} WHERE reading = ${reading.reading} AND picture = ${keyOf(asText(place.value))}`,
  );
  return row === null ? refuse("picture_absent") : accept(row);
}

export function pictureTriesOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, picture, after, limit }: D.ArgsOf<typeof D.pictureTriesOf>,
) {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const found = pictureAt(state, opened.value.reading, picture);
  if (!found.ok) return found;
  const from = after === null ? [Number.MAX_SAFE_INTEGER] : readPosition(after, "try", 1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${TRY} WHERE document = ${document} AND picture = ${found.value.picture ?? null} ORDER BY try_no DESC`,
  );
  // The words that stand are those of the last request that gave any.
  const current =
    found.value.unit === null ? undefined : rows.find(({ gave }) => json<PictureTry["gave"]>(gave).gave === "words");
  return accept(
    plain(
      pageOf(
        rows.filter(({ try_no }) => Number(try_no) < (from[0] ?? 0)),
        roomFor(ctx, limit),
        (row): PictureTry => {
          const gave = json<PictureTry["gave"]>(row.gave);
          return {
            asked: json(row.asked),
            ended: String(row.ended) as Instant,
            producer: jsonOrNull(row.producer),
            gave: gave.gave === "words" ? { ...gave, current: row.try_no === current?.try_no } : gave,
          };
        },
        (row) => position("try", Number(row.try_no)),
      ),
    ),
  );
}

// ---- pages and readings ----

export function pagesOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, after, limit }: D.ArgsOf<typeof D.pagesOf>,
): Paged<PageShown> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const { reading } = opened.value.reading;
  const from = after === null ? [-1] : readPosition(after, "page", 1);
  if (from === null) return refuse("position_malformed");
  const rows = state.rows(
    sql`SELECT * FROM ${PAGE} WHERE reading = ${reading} AND page > ${from[0] ?? 0} ORDER BY page LIMIT ${ACQUISITION_PAGE_MAX + 1}`,
  );
  return accept(
    pageOf(
      rows,
      roomFor(ctx, limit),
      (row): PageShown => {
        const record = json<PageRecord>(row.record);
        return {
          ...record,
          unreadPictures: unreadOn(state, reading, record),
          digestChecked: row.digest_checked === null ? null : Number(row.digest_checked) === 1,
        };
      },
      (row) => position("page", Number(row.page)),
    ),
  );
}

// canon:7kjcr1 — Reading provenance
export function readingsOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, after, limit }: D.ArgsOf<typeof D.readingsOf>,
): Outcome<AcquisitionPage<ReadingPast>, DocumentUnknown | DocumentNotInUse | "position_malformed", OffendingItems> {
  const opened = open(state, ctx, document);
  if (!opened.ok) return opened.code === "nothing_captured" ? accept({ items: [], next: null }) : (opened as never);
  const from = after === null ? [Number.MAX_SAFE_INTEGER] : readPosition(after, "reading", 1);
  if (from === null) return refuse("position_malformed");
  const current = opened.value.row?.current ?? null;
  const rows = state.rows(
    sql`SELECT * FROM ${READING} WHERE document = ${document} AND state <> 'landing' AND reading_no < ${from[0] ?? 0} ORDER BY reading_no DESC`,
  );
  return accept(
    pageOf(
      rows.map(readingOf),
      roomFor(ctx, limit),
      (one): ReadingPast => ({
        reading: one.reading,
        at: one.ended ?? one.began,
        build: textOrNull(one.row.build),
        chain: chainShown(one.chain),
        counts: jsonOrNull<ReadingPast["counts"]>(one.row.counts) ?? { written: 0, skipped: 0, owed: 0, failed: 0 },
        compared: jsonOrNull(one.row.compared),
        asked: one.asked,
        complete: one.state === "held" ? (one.left?.complete ?? "none") : "stated",
        producers: one.producers,
        why: one.why,
        current: one.reading === current,
      }),
      (one) => position("reading", one.no),
    ),
  );
}

// ---- the text ----

/** A unit as it is read, with who produced it: its page's producers, or this program where it read text as text. */
export function unitShown(state: AcquisitionState, reading: ReadingRow, row: Row): UnitShown {
  const producers = jsonOrNull<readonly PageProducer[]>(row.producers) ?? reading.producers;
  return {
    unit: Number(row.unit) as UnitNumber,
    kind: row.kind as UnitShown["kind"],
    says: row.says as UnitShown["says"],
    place: json(row.place),
    text: String(row.text),
    lead: String(row.lead),
    ...(row.numbers === null ? {} : { numbers: json<NonNullable<UnitShown["numbers"]>>(row.numbers) }),
    hidden: Number(row.hidden) === 1,
    level: numberOrNull(row.level),
    cell: jsonOrNull(row.cell),
    anchor: jsonOrNull(row.anchor),
    lineRows: jsonOrNull(row.line_rows),
    producers,
    machineRead: Number(row.machine) === 1,
  };
}

/** The first of a document's units a place covers, or that covers it, as its place in the order; `null` for none. */
function startAt(state: AcquisitionState, reading: string, place: Extent): readonly [number, number] | null {
  const picture = pictureKey(place);
  if (picture !== null) {
    const row = state.row(sql`SELECT ord, sub FROM ${UNIT} WHERE reading = ${reading} AND picture = ${picture}`);
    return row === null ? null : [Number(row.ord), Number(row.sub)];
  }
  if (place.kind === "document") return [-1, 0];
  const narrowed = place.kind === "pdf-page" ? place.page : null;
  // A paragraph of a table is placed by itself, and the cell it stands in is told beside its place.
  const table = place.kind === "doc-table" ? place.table : null;
  const isIn = (row: Row): boolean => {
    if (place.kind === "doc-table") return place.cell === undefined || extentRelation(json(row.cell), place) === "same";
    const at = placeFrom(row.place);
    return extentCovers(place, at) || extentCovers(at, place) || (at.kind === "pdf-page" && narrowed !== null);
  };
  for (let after: readonly [number, number] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT ord, sub, place, cell FROM ${UNIT} WHERE reading = ${reading} AND (ord, sub) > (${after[0]}, ${after[1]}) AND (${narrowed} IS NULL OR page >= ${narrowed}) AND (${table} IS NULL OR json_extract(cell, '$.table') = ${table}) AND picture IS NULL ORDER BY ord, sub LIMIT 1000`,
    );
    for (const row of rows) if (isIn(row)) return [Number(row.ord), Number(row.sub)];
    const last = rows.at(-1);
    if (last === undefined) return null;
    after = [Number(last.ord), Number(last.sub)];
  }
}

/** The page a unit is read with: its own, or the page that shows the picture its words are of; `null` for neither. */
function pageWith(row: Row): number | null {
  if (row.page !== null) return Number(row.page);
  const anchor = jsonOrNull<Extent>(row.anchor);
  return anchor?.kind === "pdf-page" ? anchor.page : null;
}

export function readText(
  state: AcquisitionState,
  ctx: CallContext,
  { document, from, limit }: D.ArgsOf<typeof D.readText>,
): Outcome<
  AcquisitionPage<UnitShown> & { readonly stillReading: boolean; readonly releases: TextShown["releases"] },
  Refused | PlaceRefused,
  OffendingItems & Partial<PlaceFinding>
> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const { reading, releases } = opened.value;
  let after: readonly [number, number] | null = [-1, 0];
  let inclusive = false;
  if (from !== null && "after" in from) {
    const read = readPosition(from.after, "text", 3);
    // A position in a reading that gave way still says where in the document it stood.
    if (read === null) return refuse("position_malformed");
    after = [read[1] ?? 0, read[2] ?? 0];
  } else if (from !== null) {
    const place = parsePlace(from.place);
    if (!place.ok) return place;
    const held = reading.facts === null ? place : within(place.value, reading.facts);
    if (!held.ok) return held;
    after = startAt(state, reading.reading, held.value);
    inclusive = true;
  }
  const room =
    ctx.class === "assistant"
      ? {
          items: Math.min(roomFor({ ...ctx, class: "interface" } as CallContext, limit).items, ASSISTANT_READS.units),
          characters: ASSISTANT_READS.characters,
        }
      : { ...roomFor(ctx, limit), characters: ANSWER_CHARS };
  const rows = after === null ? [] : unitRows(state, reading.reading, after, inclusive, room.items + 1);
  // canon:g4r999 — The assistant reads inside a held document only as extracted text, a few pages at a time
  const pages = new Set<number>();
  const past = rows.findIndex((row) => {
    const shown = ctx.class === "assistant" ? pageWith(row) : null;
    return shown !== null && pages.add(shown).size > ASSISTANT_READS.pages;
  });
  const own = past === -1 ? rows : rows.slice(0, past);
  const placeOf = (row: Row): string => position("text", reading.no, Number(row.ord), Number(row.sub));
  const page = pageOf(own, room, (row) => unitShown(state, reading, row), placeOf);
  const last = own.at(-1);
  return accept({
    ...page,
    next: page.next ?? (own.length < rows.length && last !== undefined ? placeOf(last) : null),
    stillReading: reading.state === "landing",
    releases,
  });
}

export const unitRows = (
  state: AcquisitionState,
  reading: string,
  [ord, sub]: readonly [number, number],
  inclusive: boolean,
  most: number,
): readonly Row[] =>
  inclusive
    ? state.rows(
        sql`SELECT * FROM ${UNIT} WHERE reading = ${reading} AND (ord, sub) >= (${ord}, ${sub}) ORDER BY ord, sub LIMIT ${most}`,
      )
    : state.rows(
        sql`SELECT * FROM ${UNIT} WHERE reading = ${reading} AND (ord, sub) > (${ord}, ${sub}) ORDER BY ord, sub LIMIT ${most}`,
      );

// canon:dszjns — A search hit is an address, never content, and a candidate list withholds the whole row across the fence
export function unitsNamed(
  acquiring: Acquiring,
  ctx: CallContext,
  units: readonly { readonly document: Id<string>; readonly unit: UnitNumber }[],
): readonly (UnitShown | null)[] {
  atMost(units);
  const state = AcquisitionState.of(acquiring);
  const known = new Map<string, WithText | null>();
  return units.map(({ document, unit }) => {
    let opened = known.get(document);
    if (opened === undefined) {
      const found = openText(state, ctx, document);
      opened = found.ok ? found.value : null;
      known.set(document, opened);
    }
    if (opened === null) return null;
    const row = state.row(
      sql`SELECT * FROM ${UNIT} WHERE document = ${document} AND unit = ${unit} AND reading = ${opened.reading.reading}`,
    );
    return row === null ? null : unitShown(state, opened.reading, row);
  });
}

export function linesOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, of, after, limit }: D.ArgsOf<typeof D.linesOf>,
): Outcome<
  AcquisitionPage<OcrLine>,
  Refused | PlaceRefused | "picture_absent",
  OffendingItems & Partial<PlaceFinding>
> {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const { reading } = opened.value;
  let lines: readonly OcrLine[];
  if ("page" in of) {
    if (reading.facts !== null) {
      const held = within({ kind: "pdf-page", ref: `page ${of.page + 1}`, page: of.page }, reading.facts);
      if (!held.ok) return held;
    }
    const row = state.row(sql`SELECT lines FROM ${PAGE} WHERE reading = ${reading.reading} AND page = ${of.page}`);
    lines = jsonOrNull<readonly OcrLine[]>(row?.lines) ?? [];
  } else {
    const found = pictureAt(state, reading, of.picture);
    if (!found.ok) return found;
    lines = jsonOrNull<readonly OcrLine[]>(found.value.lines) ?? [];
  }
  const from = after === null ? [-1] : readPosition(after, "line", 1);
  if (from === null) return refuse("position_malformed");
  const rest = lines.map((line, n) => ({ line, n })).filter(({ n }) => n > (from[0] ?? 0));
  return accept(
    pageOf(
      rest,
      roomFor(ctx, limit),
      ({ line }) => line,
      ({ n }) => position("line", n),
    ),
  );
}

// ---- beside the text ----

// canon:2j973e — A container's extents have three states, and are never zero
export function besideText(
  state: AcquisitionState,
  ctx: CallContext,
  { document, what, after, limit }: D.ArgsOf<typeof D.besideText>,
) {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const { reading } = opened.value;
  const from = after === null ? [-1, 0] : readPosition(after, "beside", 2);
  if (from === null) return refuse("position_malformed");
  const rows = state
    .rows(
      sql`SELECT n, items FROM ${BESIDE} WHERE reading = ${reading.reading} AND what = ${what} AND n >= ${from[0] ?? 0} ORDER BY n LIMIT 8`,
    )
    .flatMap((row) =>
      json<readonly BesideItem[]>(row.items).map((item, n) => ({ item, at: [Number(row.n), n] as const })),
    )
    .filter(({ at }) => isAfter(at, from));
  const page = pageOf(
    rows,
    roomFor(ctx, limit),
    ({ item }) => item,
    ({ at }) => position("beside", ...at),
  );
  const last = rows.at(-1);
  const more =
    last !== undefined &&
    state.row(
      sql`SELECT 1 AS held FROM ${BESIDE} WHERE reading = ${reading.reading} AND what = ${what} AND n > ${last.at[0]} LIMIT 1`,
    ) !== null;
  const beside = jsonOrNull<BesideKept>(reading.row.beside);
  return accept(
    plain({
      ...page,
      next: page.next ?? (more && last !== undefined ? position("beside", ...last.at) : null),
      properties: beside?.properties ?? null,
      lookedFor: beside?.looked.includes(what) ?? false,
    }),
  );
}

/** What a reading keeps of a document's own statement of itself, and which kinds of thing beside its text it looked
 *  for. */
export interface BesideKept {
  readonly properties: Parameters<typeof plain>[0] | null;
  readonly looked: readonly BesideItem["of"][];
}

// ---- what a document says ----

const namedOf = (row: Row): Named => ({
  kind: String(row.kind),
  key: textOrNull(row.key),
  label: textOrNull(row.label),
  facts: json(row.facts),
  places: json(row.places),
  machineRead: Number(row.machine) === 1,
});

export function contentOf(
  state: AcquisitionState,
  ctx: CallContext,
  { document, after, limit }: D.ArgsOf<typeof D.contentOf>,
) {
  const opened = openText(state, ctx, document);
  if (!opened.ok) return opened;
  const { reading } = opened.value;
  const from = after === null ? [-1] : readPosition(after, "content", 1);
  if (from === null) return refuse("position_malformed");
  // Until its first reading ends, no reader of its kind has run: it is asked for once one has.
  if (reading.content === null) return refuse("text_waiting");
  const rows = state.rows(
    sql`SELECT * FROM ${NAMED} WHERE source = ${reading.reading} AND n > ${from[0] ?? 0} ORDER BY n LIMIT ${ACQUISITION_PAGE_MAX + 1}`,
  );
  const page = pageOf(rows, roomFor(ctx, limit), namedOf, (row) => position("content", Number(row.n)));
  const { type, facts, factsMachineRead, why, ofPart } = reading.content;
  return accept(plain({ ...page, type, facts, factsMachineRead, why, ofPart }));
}

export const contentRead = (acquiring: Acquiring, ctx: CallContext, asked: D.ArgsOf<typeof D.contentOf>) =>
  contentOf(AcquisitionState.of(acquiring), ctx, asked);

/** How many rows of names are looked at before a page of them is given up as sparse and read on from. */
const NAMES_SCANNED = 500;

// canon:9h9mg8 — From readings to entities
// canon:m3nb22 — A count is a disclosure
export function documentsNaming(
  state: AcquisitionState,
  ctx: CallContext,
  { names, after, limit }: D.ArgsOf<typeof D.documentsNaming>,
): Outcome<AcquisitionPage<DocumentNaming>, "position_malformed"> {
  const from = after === null ? [Number.MAX_SAFE_INTEGER] : readPosition(after, "naming", 1);
  if (from === null) return refuse("position_malformed");
  const words = "label" in names ? wordsIn(names.label) : [];
  // The longest word is held by the fewest names, as far as one can tell without counting them.
  const rarest = [...words].sort((a, b) => b.length - a.length)[0];
  if ("label" in names && rarest === undefined) return accept({ items: [], next: null });
  const rowsBefore = (before: number): readonly Row[] =>
    "key" in names
      ? state.rows(
          sql`SELECT * FROM ${NAMED} WHERE key = ${names.key} AND named_no < ${before} ORDER BY named_no DESC LIMIT ${NAMES_SCANNED}`,
        )
      : state.rows(
          sql`SELECT n.* FROM ${TERM} t JOIN ${NAMED} n ON n.named_no = t.named_no WHERE t.term = ${rarest ?? ""} AND t.named_no < ${before} ORDER BY t.named_no DESC LIMIT ${NAMES_SCANNED}`,
        );
  function* found(): Generator<Row> {
    for (let before = from?.[0] ?? 0; ; ) {
      const rows = rowsBefore(before);
      yield* rows;
      const last = rows.at(-1);
      if (last === undefined || rows.length < NAMES_SCANNED) return;
      before = Number(last.named_no);
    }
  }
  return accept(
    pageOf(
      found(),
      roomFor(ctx, limit),
      (row) => {
        const held = String(row.words ?? "");
        return words.every((word) => held.includes(` ${word} `)) ? namingOf(state, ctx, row) : null;
      },
      (row) => position("naming", Number(row.named_no)),
    ),
  );
}

function namingOf(state: AcquisitionState, ctx: CallContext, row: Row): DocumentNaming | null {
  const document = String(row.document) as Id<string>;
  if (!sees(state, ctx, document) || !inUse(state, ctx, document)) return null;
  const reading = readingRow(state, documentRow(state, document)?.current ?? null);
  const isStated = Number(row.stated) === 1;
  if (!isStated && reading?.reading !== row.source) return null;
  const { kind, key, label, machineRead } = namedOf(row);
  const stated = isStated ? state.row(sql`SELECT * FROM ${STATED} WHERE stated = ${row.source ?? null}`) : null;
  const held = stated === null ? null : statedOf(state, ctx, stated);
  const one = held?.holds.of === "names" ? held.holds.names[Number(row.n)] : undefined;
  return {
    document: document as InformationId,
    complete: reading?.state === "landing" ? null : (reading?.left?.complete ?? null),
    named: { kind, key, label, machineRead },
    place: json<DocumentNaming["place"][]>(row.places)[0] ?? null,
    resolved: Number(row.resolved) === 1,
    stated:
      held === null
        ? null
        : {
            reading: String(row.source) as StatedReadingId,
            by: held.by,
            at: held.at,
            fromMachine: held.from !== null && held.from.machine !== null,
            still: one?.still ?? null,
          },
  };
}
