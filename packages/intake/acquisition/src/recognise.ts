// What a document is, judged on each axis, and what the reader of its kind finds in its text.
import { type FormatKey, formatRows } from "@civicsmith/found-formats";
import { decodeText, type Sha256Hex, sha256Hasher } from "@civicsmith/found-formats-container";
import type { Extent, SheetRangeExtent } from "@civicsmith/found-passages";
import type { Classifiable, FirstFacts, PageRecord } from "@civicsmith/found-reading";
import {
  type Classification,
  contentRegistry,
  type Entity,
  type Identification,
  profileRecord,
  type Reading,
  type Recognisers,
  readText,
  registerContentTypes,
  type SourceRef,
  type SuppliedText,
  stackRegistry,
} from "@civicsmith/found-recognisers";
import { arrivalsOf } from "@civicsmith/intake-capture";
import type { AsData } from "@civicsmith/intake-file-safety";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { DocumentProfile } from "../contract.ts";
import { columnName, cornersOf } from "./cells.ts";
import { civicTypes, isSourceKey, WHOLE } from "./civic-types.ts";
import { accept, refuse } from "./outcome.ts";
import { utf8 } from "./platform.ts";
import { type ContentHeld, type DocumentRow, named, type ReadingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";
import { PAGE, UNIT } from "./tables.ts";
import { CONTENT_CHARS, json } from "./values.ts";

/** The recognizers of this program, made for one call: they hold nothing between calls. */
export function recognisersOf(): Recognisers {
  const types = contentRegistry();
  registerContentTypes(types);
  for (const type of civicTypes) types.register(type);
  return { stacks: stackRegistry(), types };
}

type FormatTold = DocumentProfile["format"];

const formatTold = (detection: FirstFacts["detection"]): FormatTold =>
  detection.format === null
    ? { ...told(detection), format: null, unread: detection.unread }
    : { ...told(detection), format: detection.format, unread: null };

const told = (detection: FirstFacts["detection"]) => ({
  by: detection.by,
  declared: detection.declared,
});

const mediaTypeOf = (format: FormatKey | null, declared: string | null): string | null =>
  formatRows.find((row) => row.format === format)?.mediaType ?? declared;

const isPage = (format: FormatKey | null): boolean => format === "html";

/** What is asked of the recognizers beside the text. */
const asked = (state: AcquisitionState, row: DocumentRow, format: FormatKey | null) => ({
  locator: named(state, row.document).address,
  contentType: mediaTypeOf(format, row.mediaType),
  view: state.given.view(),
  // canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
  memberCapture: isMembersOwn(state, row.document),
});

/** Whether a document came by a member's own act, in their own browser or fetched for them signed in, which no work does
 *  unattended: without it a register that a fee or an account stands before is not read. */
// canon:x05tda — A fee-bearing or account-gated legal source is read only by a member's own act, with their own or the team's credential, the price shown first
export const isMembersOwn = (state: AcquisitionState, document: DocumentRow["document"]): boolean =>
  arrivalsOf(state.given.capturing, document).some(({ came, signedIn }) => came === "own_browser" || signedIn === true);

/** A document's kind as its classification has it. */
// canon:0bp6a8 — Every classification records its recognizer, version, confidence, signals and time, on the capture
// canon:edrfst — A content type declares its monitoring contract, and the stack does not decide it
// canon:drc8qt — A document may be more than one kind at once, and a reader must be able to say so
const kindOf = (found: Classification, stack: Identification): DocumentProfile["kind"] => ({
  type: found.why === undefined ? found.type.key : null,
  version: found.why === undefined ? found.type.version : null,
  confidence: found.confidence,
  signals: found.signals,
  also: found.also.map((one) => one.key),
  // canon:cjsybp — The contracts are substance, membership and unmonitorable
  watching: stack.shell ? "unmonitorable" : found.type.watching,
  why: found.why ?? null,
});

const kindUntold = (why: "no_text" | "text_undetermined"): DocumentProfile["kind"] => ({
  type: null,
  version: null,
  confidence: "none",
  signals: [],
  also: [],
  watching: "substance",
  why,
});

/** What a document is, as its first piece tells it, or as its bytes alone do where its reading was refused. */
// canon:mt8rc1 — A classification is reversible: a judgment with a basis and a date, never a deletion
export function profileOf(
  state: AcquisitionState,
  row: DocumentRow,
  first: Pick<FirstFacts, "detection"> & { readonly head?: FirstFacts["head"] },
  classify: Classifiable | null,
): DocumentProfile {
  const at = state.instant();
  const format = formatTold(first.detection);
  const recognisers = recognisersOf();
  const context = asked(state, row, format.format);
  const head = first.head?.head ?? null;
  const stack = recognisers.stacks.identify({ ...context, text: isPage(format.format) ? (head ?? "") : "" });
  const page = isPage(format.format) && head !== null;
  const read =
    classify === null && !page ? null : readText(page ? head : classify?.text, { ...context, at }, recognisers);
  return {
    at,
    stack: page ? (profileRecord(stack, at) as DocumentProfile["stack"]) : null,
    format,
    kind:
      read === null || (!read.determined && read.why === "no_text")
        ? kindUntold("no_text")
        : read.determined
          ? kindOf(read.classification, page ? stack : read.stack)
          : kindUntold("text_undetermined"),
  };
}

// ---- the text a kind's reader is given ----

/** A document's own text as the recognizers take it, and whether it is part of it alone. */
export interface TextGiven {
  readonly supplied: SuppliedText | string;
  readonly ofPart: boolean;
  /** How many characters were given, where the text was cut off at the most that is given at once; else `null`. */
  readonly cut: number | null;
  /** The place a reader's own account of where it read something is of. */
  readonly placeOf: (source: SourceRef | SheetCell) => Extent | null;
  /** The pages an engine or a model read. */
  readonly machinePages: ReadonlySet<number>;
  readonly machine: boolean;
}

/** Reasons that say characters are there and undecoded, and not that a picture is. */
const OF_NO_TEXT = new Set(["image-unread", "images-undetermined", "word-gap-undetermined", "image-content-unread"]);

const UNITS_AT_ONCE = 500;

/** The units of a reading's own text, in order: never the words of a picture beside it, nor of the envelope. */
export function* ownUnits(state: AcquisitionState, reading: string): Generator<Row> {
  for (let after: readonly [number, number] = [-1, 0]; ; ) {
    const rows = state.rows(
      sql`SELECT * FROM ${UNIT} WHERE reading = ${reading} AND (ord, sub) > (${after[0]}, ${after[1]}) ORDER BY ord, sub LIMIT ${UNITS_AT_ONCE}`,
    );
    for (const row of rows) if (row.picture === null && row.says === "document") yield row;
    const last = rows.at(-1);
    if (last === undefined || rows.length < UNITS_AT_ONCE) return;
    after = [Number(last.ord), Number(last.sub)];
  }
}

/** The most cells a reader is handed as cells beside the text, which stops where they do. */
export const CELLS_GIVEN = 200_000;

/** The place a reader names of a document of pages or paragraphs; a cell of a sheet names itself. */
// canon:0pfc1w — Office tables and images, and images on PDF pages, are addressable as content; a table on a PDF page is not
function placeOf(source: SourceRef | SheetCell): Extent | null {
  switch (source.kind) {
    case "pdf-page":
      return { kind: "pdf-page", ref: source.ref ?? `page ${source.page + 1}`, page: source.page };
    case "doc-para":
      return Number.isInteger(source.para)
        ? { kind: "doc-para", ref: source.ref ?? `¶${source.para + 1}`, para: source.para }
        : null;
    case "sheet-cell":
      return { ...source, ref: `${source.sheet}!${source.cell}` };
    default:
      return null;
  }
}

/** Where the readers that go by a sheet's cells say they read: a cell as it was handed to them. */
interface SheetCell {
  readonly kind: "sheet-cell";
  readonly sheet: string;
  readonly cell: string;
}

/** The rows of the sheets of a document as its kind's reader is given them: their text, a paragraph a row, so that what
 *  is read in one has its place; and their cells. */
class Sheets {
  readonly rows: { readonly para: number; readonly text: string }[] = [];
  readonly #places: Extent[] = [];
  readonly #cells = new Map<string, { text: string; cells: object[] }>();
  cells = 0;

  add({ sheet, range }: SheetRangeExtent, text: string, numbers: readonly number[]): void {
    const held = this.#cells.get(sheet) ?? { text: "", cells: [] };
    this.#cells.set(sheet, held);
    held.text += held.text === "" ? text : `\n${text}`;
    const { top, left } = cornersOf(range) ?? { top: 1, left: 1 };
    for (const [n, line] of text.split("\n").entries()) {
      const row = numbers[n] ?? top + n;
      const values = line.split("\t");
      for (const [column, value] of values.entries())
        if (value !== "") {
          this.cells++;
          held.cells.push({ source: { kind: "sheet-cell", sheet, cell: `${columnName(left + column)}${row}` }, value });
        }
      const own = `${columnName(left)}${row}:${columnName(left + values.length - 1)}${row}`;
      this.rows.push({ para: this.#places.length, text: line });
      this.#places.push({ kind: "sheet-range", ref: `${sheet}!${own}`, sheet, range: own });
    }
  }

  get given(): readonly { readonly name: string; readonly text: string; readonly cells: readonly object[] }[] {
    return [...this.#cells].map(([name, sheet]) => ({ name, ...sheet }));
  }

  /** The row a paragraph stands for, or the cell a reader names. */
  placeOf(source: SourceRef | SheetCell): Extent | null {
    return source.kind === "doc-para" ? (this.#places[source.para] ?? null) : placeOf(source);
  }
}

const cellsIn = (text: string): number => text.split(/[\t\n]/).filter((value) => value !== "").length;

/** A document's own text as a reading holds it, for the reader of its kind: pages, paragraphs or sheets, as its places
 *  are. A web page and a data file are given as they were served, where they are small enough to hold, since their
 *  readers read markup. */
// canon:pzyr5w — Text from the envelope is never presented as the document's own text
export async function textGiven(
  state: AcquisitionState,
  ctx: CallContext,
  row: DocumentRow,
  reading: ReadingRow,
): Promise<Outcome<TextGiven, string>> {
  const short = isShort(reading);
  const format = reading.profile?.format.format ?? null;
  if ((format === "html" || format === "json" || format === "xml") && row.bytes <= CONTENT_CHARS) {
    const whole = await readForUse(state.given.safety, ctx, row.document, null, { offset: 0, length: row.bytes });
    // Its reader goes by the markup, so the text alone would be read as something it is not.
    if (!whole.ok) return refuse(whole.code);
    const text = decodeText(whole.value.bytes);
    if ("text" in text)
      return accept({
        supplied: text.text,
        ofPart: short,
        cut: null,
        placeOf,
        machinePages: new Set(),
        machine: false,
      });
  }
  const pages: { page: number; text: string }[] = [];
  const paragraphs: { para: number; text: string }[] = [];
  const sheets = new Sheets();
  const others: string[] = [];
  const machinePages = new Set<number>();
  let machine = false;
  let characters = 0;
  let cut: number | null = null;
  for (const unit of ownUnits(state, reading.reading)) {
    const text = String(unit.text);
    const place = json<Extent>(unit.place);
    if (characters + text.length > CONTENT_CHARS) {
      cut = CONTENT_CHARS;
      break;
    }
    if (place.kind === "sheet-range" && sheets.cells + cellsIn(text) > CELLS_GIVEN) {
      cut = characters;
      break;
    }
    characters += text.length;
    if (Number(unit.machine) === 1) {
      machine = true;
      if (place.kind === "pdf-page") machinePages.add(place.page);
    }
    if (place.kind === "pdf-page") {
      const last = pages.at(-1);
      if (last?.page === place.page) last.text += text;
      else pages.push({ page: place.page, text });
    } else if (place.kind === "doc-para") {
      const last = paragraphs.at(-1);
      if (last?.para === place.para) last.text += text;
      else paragraphs.push({ para: place.para, text });
    } else if (place.kind === "sheet-range")
      sheets.add(place, text, json<readonly number[] | null>(unit.line_rows ?? "null") ?? []);
    else others.push(text);
  }
  const isSheets = sheets.rows.length > 0;
  const undetermined =
    pages.length === 0
      ? []
      : state
          .rows(sql`SELECT record FROM ${PAGE} WHERE reading = ${reading.reading}`)
          .flatMap((page) => json<PageRecord>(page.record).marks.filter(({ reason }) => !OF_NO_TEXT.has(reason)));
  const given: SuppliedText =
    pages.length > 0
      ? { pages, undetermined }
      : isSheets
        ? { paragraphs: sheets.rows, sheets: sheets.given }
        : // A header, a note or a text box follows the paragraphs with no place of its own, and takes none from them.
          { paragraphs: [...paragraphs, ...others.map((text) => ({ text }))] };
  return accept({
    supplied: given,
    ofPart: short || cut !== null,
    cut,
    placeOf: isSheets ? (source) => sheets.placeOf(source) : placeOf,
    machinePages,
    machine,
  });
}

/** Whether some of a reading's own text was not read, a picture beside it aside. */
export const isShort = ({ left }: ReadingRow): boolean =>
  left !== null && (left.owed > 0 || left.rest || (left.complete === "partial" && !left.onlyPictures));

// ---- what the reader found ----

/** One thing found, with its places. */
export interface Found {
  readonly kind: string;
  readonly key: string | null;
  readonly label: string | null;
  readonly facts: Readonly<Record<string, JsonValue>>;
  readonly places: readonly AsData<Extent>[];
  readonly machineRead: boolean;
}

export interface ContentRead {
  readonly kind: DocumentProfile["kind"] | null;
  readonly held: ContentHeld;
  readonly names: readonly Found[];
}

/** What is told where the reader of a document's kind could not be run at all. */
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export const unreadContent = (reading: ReadingRow): ContentRead => ({
  kind: null,
  held: {
    type: reading.profile?.kind.type ?? null,
    facts: {},
    factsMachineRead: false,
    why: "reader_failed",
    ofPart: isShort(reading),
  },
  names: [],
});

/** A value as plain data; what JSON cannot hold is left out. */
const asData = (value: unknown): JsonValue => JSON.parse(JSON.stringify(value ?? null)) as JsonValue;

// canon:mjz0md — An entity in a reading carries a key stable across fetches, a kind, a label and named facts
// canon:jcjkvd — References in a reading are carried as they appear, not resolved to entities here
const foundOf = (entity: Entity, given: TextGiven): Found => {
  const sources = entity.occurrences ?? (entity.source === undefined ? [] : [entity.source]);
  const places = sources.flatMap((source) => (source === null ? [] : (given.placeOf(source) ?? [])));
  return {
    kind: entity.kind,
    key: isSourceKey(entity.key) ? entity.key : null,
    label: entity.label,
    facts: asData(entity.facts) as Readonly<Record<string, JsonValue>>,
    places: places as readonly AsData<Extent>[],
    // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
    machineRead:
      places.length === 0
        ? given.machine
        : places.some((place) => place.kind === "pdf-page" && given.machinePages.has(place.page)),
  };
};

const factsOf = (parsed: Reading): Readonly<Record<string, JsonValue>> => {
  const { entities: _, why: __, [WHOLE]: ___, ...facts } = parsed;
  return asData(facts) as Readonly<Record<string, JsonValue>>;
};

/** Runs the reader of a document's kind over its text. */
// canon:teq1en — A content type is a recognizer plus three functions: read, assess change, name connections
// canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
export function readContent(
  state: AcquisitionState,
  row: DocumentRow,
  reading: ReadingRow,
  given: TextGiven,
): ContentRead {
  const none = (why: NonNullable<ContentHeld["why"]>, type: string | null = null): ContentHeld => ({
    type,
    facts: {},
    factsMachineRead: false,
    why,
    ofPart: given.ofPart,
  });
  const context = { ...asked(state, row, reading.profile?.format.format ?? null), at: state.instant() as Instant };
  const read = readText(given.supplied, context, recognisersOf());
  if (!read.determined) {
    const why = read.why === "no_text" ? "no_text" : "text_undetermined";
    return { kind: kindUntold(why), held: none(why), names: [] };
  }
  const { stack, classification, parsed, parseError } = read;
  const kind = kindOf(classification, stack);
  const { type } = kind;
  if (type === null || parseError === "no_reader") return { kind, held: none("no_reader", type), names: [] };
  if (parsed === null) return { kind, held: none("reader_failed", type), names: [] };
  if (parsed.why !== undefined) {
    const lacks = /^(no_[a-z_]*words|no_language|no_policy_vocabulary)$/.test(String(parsed.why));
    return { kind, held: none(lacks ? "words_lacking" : "reader_failed", type), names: [] };
  }
  return {
    kind,
    held: { type, facts: factsOf(parsed), factsMachineRead: given.machine, why: null, ofPart: given.ofPart },
    names: parsed.entities.map((entity) => foundOf(entity, given)),
  };
}

// ---- the digest of what was read ----

/** The digest of the table a delimited file or a workbook holds, row by row, each cell apart; or of the text a document
 *  holds. */
// canon:djfzcv — Structured content travels as a normalized dataset with that dataset's content hash
export async function contentDigest(
  state: AcquisitionState,
  reading: string,
): Promise<{ readonly of: "dataset" | "text"; readonly digest: Sha256Hex } | null> {
  const hasher = sha256Hasher();
  let of: "dataset" | "text" | null = null;
  for (const unit of ownUnits(state, reading)) {
    const place = json<Extent>(unit.place);
    const text = String(unit.text);
    if (place.kind === "sheet-range") {
      of ??= "dataset";
      const numbers = json<readonly number[] | null>(unit.line_rows ?? "null") ?? [];
      for (const [n, line] of text.split("\n").entries())
        await hasher.update(utf8(`${JSON.stringify([place.sheet, numbers[n] ?? null, ...line.split("\t")])}\n`));
    } else {
      of ??= "text";
      await hasher.update(utf8(`${text}\n`));
    }
  }
  return of === null ? null : { of, digest: await hasher.finish() };
}

/** The most characters of a document's title that are kept. */
const TITLE_MOST = 500;
export const formatTitle = (title: string): string => title.slice(0, TITLE_MOST);
