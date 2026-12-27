// A delimited file as a document: one sheet named `csv`, read a window at a time and never held whole. Each window
// decides its own encoding and delimiter, as `readCells` has it, so the rows are that reading's rows. A piece ends
// before a block of rows, and the next begins at that block's first byte with what the windows before it decided.
//
// Two things a table refuses are read here, since a document's text is read whole: a quote that never closes is text,
// and its row and the rows after it are read as if it opened nothing; and an unreadable field leaves its cell without
// text and the row as it is.

import { decodeText } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DelimiterCode,
  Dialect,
  DocumentRefusal,
  DocumentStructure,
  OverLimit,
  PieceBudget,
  Unread,
} from "../../contract.ts";
import { columnLetters, GRID_COLUMNS } from "../address.ts";
import { type CursorState, isCount } from "../cursor.ts";
import {
  DELIMITERS,
  type Decided,
  type Decision,
  decideDelimiter,
  decideWindow,
  declaredEncoding,
  dialectOf,
  type Encodings,
  encodingsOf,
  fieldValue,
  LOOKAHEAD_WINDOWS,
  RecordWalk,
  readBom,
  sniffUtf16,
  WINDOW_BYTES,
} from "../delimited.ts";
import { APART, Files, partsFound, picturesFound } from "../files/scan.ts";
import type { Decoder } from "../platform.ts";
import type { TextFile, TextOpened, TextPiece } from "../reader.ts";
import { sourceUnreadable } from "../source.ts";
import type { StructureStretch } from "../structure.ts";
import { PieceRoom, refused, rowsPlace, unitsOf, unread } from "../units.ts";
import { decodeWindow, wholeCharacters } from "../windows.ts";
import { type Block, RowBlocks, type RowCell, usedRange } from "./blocks.ts";

// The sheet's name is part of imported content addresses.
const SHEET = "csv";

// The most of a row held at once, in code units. A row past it is refused, unless a quote of it is open that the rest of
// the file never closes: that quote opened nothing.
const ROW = readBounds.office.piece_chars;

/** Where a record begins, in code units from the body's first, and what the records before it came to. */
type Mark = { readonly at: number; readonly row: number; readonly undecodable: number; readonly fields: number };
const START: Mark = { at: 0, row: 0, undecodable: 0, fields: 0 };

/** A window read: the place of its text's first code unit, its text and the place it ends at; for UTF-16, whether a
 * character of it could not be read. */
type WindowText = { readonly from: number; readonly text: string; readonly to: number; readonly invalid: boolean };

/** One step of a walk: a block with the place it begins at and the first row's lead, or the end of the file. */
type Step =
  | { readonly block: Block; readonly from: Mark; readonly lead: string | null }
  | { readonly end: Mark; readonly used: RowBlocks["used"] };

const overLimit = (bound: { readonly key: OverLimit["key"]; readonly standard: number }, size: number): OverLimit => ({
  ok: false,
  code: "over-limit",
  key: bound.key,
  limit: bound.standard,
  size,
});

// What the cursor keeps of each window passed, in four characters: its encoding, its delimiter or why it has none, and
// how many records it was told from.
const WHY: Readonly<Record<string, DelimiterCode>> = {
  f: "delimiter-too-few-records",
  t: "delimiter-tied",
  n: "delimiter-none-consistent",
};
const WINDOW_CODE = /^(?:[auln][0-3ftn][0-9a-z]{2})*$/;

type Told = { readonly encoding: string | null; readonly decision: Omit<Decision, "name"> };

function codeOf({ encoding, decision }: Told): string {
  const e = encoding === "us-ascii" ? "a" : encoding === null ? "n" : encoding === "utf-8" ? "u" : "l";
  const d = DELIMITERS.findIndex((x) => x.ch === decision.delimiter);
  const why = Object.keys(WHY).find((k) => WHY[k] === decision.undetermined) ?? "n";
  return `${e}${d < 0 ? why : d}${decision.records.toString(36).padStart(2, "0")}`;
}

/** The body of a delimited file, its windows read and decided one at a time. */
class Body {
  readonly units: number;
  private readonly file: TextFile;
  private readonly encodings: Encodings;
  private readonly start: number;
  private readonly width: 1 | 2;
  private readonly told: Told[] = [];
  private held: { readonly k: number; readonly window: WindowText } | null = null;

  constructor(file: TextFile, encodings: Encodings) {
    this.file = file;
    this.encodings = encodings;
    this.start = encodings.bom?.bytes ?? 0;
    this.width = encodings.utf16 === null ? 1 : 2;
    this.units = Math.ceil((file.size - this.start) / this.width);
  }

  get windows(): number {
    return Math.max(1, Math.ceil((this.file.size - this.start) / WINDOW_BYTES));
  }
  /** The window a place stands in. */
  windowAt(at: number): number {
    return Math.min(this.windows - 1, Math.floor((at * this.width) / WINDOW_BYTES));
  }
  /** The byte of the file a place is at. */
  byteAt(at: number): number {
    return Math.min(this.file.size, this.start + at * this.width);
  }

  /** What the windows before the one a place stands in decided, for a cursor; and that read back. */
  passed(at: number): string {
    return this.told.slice(0, this.windowAt(at)).map(codeOf).join("");
  }
  restore(codes: string): void {
    for (let k = 0; k * 4 < codes.length; k++) {
      const [e, d] = [codes.charAt(k * 4), codes.charAt(k * 4 + 1)];
      const { utf16, legacy } = this.encodings;
      this.told[k] ??= {
        encoding: utf16 ?? (e === "a" ? "us-ascii" : e === "u" ? "utf-8" : e === "l" ? legacy : null),
        decision: {
          delimiter: DELIMITERS[Number(d)]?.ch ?? null,
          records: Number.parseInt(codes.slice(k * 4 + 2, k * 4 + 4), 36),
          undetermined: WHY[d] ?? null,
        },
      };
    }
  }

  /** The dialect of the windows decided so far, with the fields read of them. */
  dialect({ undecodable, fields }: Pick<Mark, "undecodable" | "fields">): Dialect {
    const windows: Decided[] = this.told.map((t, k) => ({ at: this.start + k * WINDOW_BYTES, ...t }));
    const undecodableShare = fields === 0 ? 0 : undecodable / fields;
    return { ...dialectOf(windows, this.encodings), undecodable, undecodableShare };
  }

  /** The dialect as the first window gives it, no field read yet. */
  opening(): Dialect {
    const windows: Decided[] = this.told.slice(0, 1).map((t) => ({ at: this.start, ...t }));
    return { ...dialectOf(windows, this.encodings), undecodable: 0, undecodableShare: 0 };
  }

  /** The window `k`, decided, or null when the source did not give it. */
  async window(k: number): Promise<WindowText | null> {
    if (this.held?.k === k) return this.held.window;
    this.held = null;
    const lo = this.start + k * WINDOW_BYTES;
    const hi = Math.min(this.file.size, lo + WINDOW_BYTES);
    const { utf16, legacy } = this.encodings;
    let window: WindowText;
    if (utf16 === null) {
      const bytes = await this.bytes(lo, hi + 3);
      if (bytes === null) return null;
      const { text, encoding, decision } = decideWindow(
        bytes.subarray(0, hi - lo),
        bytes.subarray(hi - lo),
        k === 0,
        legacy,
      );
      this.told[k] ??= { encoding, decision };
      window = { from: k * WINDOW_BYTES, text, to: k * WINDOW_BYTES + text.length, invalid: false };
    } else {
      // A character the windows divide belongs to the later one.
      const before = k === 0 ? 0 : 2;
      const read = await this.bytes(lo - before, hi);
      if (read === null) return null;
      const skip = before === 0 ? 0 : wholeCharacters(read.subarray(0, 2), utf16);
      const last = hi === this.file.size;
      const own = read.subarray(skip, last ? read.length : wholeCharacters(read, utf16));
      const { text, replaced } = decodeWindow(own, utf16, false);
      this.told[k] ??= { encoding: utf16, decision: decideDelimiter(text, k === 0) };
      const from = (lo - before + skip - this.start) / 2;
      window = { from, text, to: from + text.length, invalid: replaced > 0 };
    }
    this.held = { k, window };
    return window;
  }

  private async bytes(from: number, to: number): Promise<Uint8Array | null> {
    const end = Math.min(this.file.size, to);
    const { first } = this.file;
    return end <= first.length ? first.subarray(from, end) : this.file.read(from, end - from);
  }

  /** The delimiter window `k` is read under: its own; else the last one decided before it; else the next one decided
   * within a few windows, so a file's first windows are not read as one column. `false` when the source did not give a
   * window that was asked. */
  async delimiter(k: number): Promise<number | null | false> {
    for (let j = k; j >= 0; j--) {
      const d = this.told[j]?.decision.delimiter ?? null;
      if (d !== null) return d;
    }
    for (let j = k + 1; j < Math.min(this.windows, k + 1 + LOOKAHEAD_WINDOWS); j++) {
      if (this.told[j] === undefined && (await this.window(j)) === null) return false;
      const d = this.told[j]?.decision.delimiter ?? null;
      if (d !== null) return d;
    }
    return null;
  }

  /** The encoding a record that ends in window `k` is read in: its own, or, where that holds nothing but ASCII, the
   * last before it that does not, since only there can the record's other bytes stand. Where that window's bytes name no
   * encoding it is the file's, so only a field that holds such a byte is lost. `false` when the source did not give a
   * window that was asked. */
  async encoding(k: number): Promise<string | null | false> {
    for (let j = k; j >= 0; j--) {
      const t = this.told[j];
      if (t !== undefined && t.encoding !== "us-ascii") return t.encoding ?? this.ofFile();
    }
    return "us-ascii";
  }

  // The file's encoding, by all its windows. It is asked only for a window whose own is undetermined.
  private fileEncoding: string | null | undefined;
  private async ofFile(): Promise<string | null | false> {
    if (this.fileEncoding === undefined) {
      for (let j = 0; j < this.windows; j++) {
        if (this.told[j] !== undefined) continue;
        if ((await this.window(j)) === null) return false;
        await this.file.breathe();
      }
      this.fileEncoding = this.dialect(START).encoding;
    }
    return this.fileEncoding;
  }

  /** Whether a quote open where window `k` ends is closed in the windows after it, which are passed and not held;
   * `pending` says that the text so far ends with a quote that closes it unless another follows. Null when the source
   * did not give a window. */
  private async closes(k: number, pending: boolean): Promise<boolean | null> {
    let at = (await this.window(k))?.to ?? 0;
    for (let j = k + 1; j < this.windows; j++) {
      const window = await this.window(j);
      if (window === null) return null;
      const text = window.text.slice(Math.max(0, at - window.from));
      at = Math.max(at, window.to);
      let i = 0;
      if (pending && text !== "") {
        if (text.charCodeAt(0) !== 34) return true;
        pending = false;
        i = 1;
      }
      for (let q = text.indexOf('"', i); q >= 0; q = text.indexOf('"', i)) {
        pending = q + 1 === text.length;
        if (!pending && text.charCodeAt(q + 1) !== 34) return true;
        i = q + 2;
      }
      await this.file.breathe();
    }
    return pending;
  }

  /** Whether a CR ends the text before a place, so that an LF at it is the same line's end. */
  async afterCR(at: number): Promise<boolean | null> {
    if (at === 0) return false;
    const unit = await this.bytes(this.byteAt(at - 1), this.byteAt(at));
    if (unit === null) return null;
    return unit.includes(13) && unit.every((b) => b === 13 || b === 0);
  }

  /** The blocks of the rows from `from`, a place where a block begins, then the end. `lead` is the sheet's first row,
   * null at its first block. */
  // canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
  // canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
  async *walk(from: Mark, lead: string | null): AsyncGenerator<Step | DocumentRefusal, void> {
    const { utf16 } = this.encodings;
    const blocks = new RowBlocks(SHEET, false, null, lead);
    const legacyDecoders = new Map<string, Decoder | null>();
    const literal = new Set<number>();
    const closed: Step[] = [];
    let refusal: DocumentRefusal | null = null;
    let began = from;
    let next = from;
    let enc: string | null = null;
    // Whether a character could not be read in the window in hand, and in any the record in hand stands in.
    let here = false;
    let invalid = false;

    const record = (fields: string[], wide: number, end: number): void => {
      if (refusal !== null) return;
      const columns = Math.max(fields.length, wide);
      const row = next.row + 1;
      if (columns > GRID_COLUMNS) refusal = overLimit(readBounds.sheet.columns, columns);
      else if (row > readBounds.csv.rows.standard) refusal = overLimit(readBounds.csv.rows, row);
      if (refusal !== null) return;
      const cells: RowCell[] = [];
      let undecodable = 0;
      for (const [i, field] of fields.entries()) {
        if (field === "") continue;
        const v = fieldValue(field, utf16 !== null, invalid, enc, legacyDecoders);
        const text = typeof v === "string" ? v : null;
        if (text === null) undecodable++;
        cells.push({ column: i + 1, text, undetermined: typeof v === "string" ? null : v.code });
      }
      const notes: Unread[] = [];
      for (const at of literal)
        if (at >= next.at && at < end) {
          const place = rowsPlace(SHEET, `A${row}:${columnLetters(fields.length)}${row}`);
          // The quote is read as text, and so is what follows it.
          notes.push(unread("markup-unterminated", false, { at: place, misses: [] }));
        }
      const block = blocks.add(row, cells, notes);
      if (block !== null) {
        closed.push({ block, from: began, lead: blocks.lead });
        began = next;
      }
      next = {
        at: end,
        row,
        undecodable: next.undecodable + undecodable,
        fields: next.fields + cells.length,
      };
      invalid = here;
    };

    // The row at `next` is walked from its start, again when a quote of it proves to open nothing.
    for (let whole = false; !whole; ) {
      const cr = await this.afterCR(next.at);
      if (cr === null) return yield sourceUnreadable;
      const rows = new RecordWalk(record, next.at, cr, literal);
      let unclosed = false;
      for (let k = this.windowAt(next.at), at = next.at; k < this.windows; k++) {
        const window = await this.window(k);
        const delimiter = window === null ? false : await this.delimiter(k);
        const encoding = window === null ? false : await this.encoding(k);
        if (window === null || delimiter === false || encoding === false) return yield sourceUnreadable;
        enc = encoding;
        here = window.invalid;
        invalid ||= here;
        rows.setDelimiter(delimiter);
        rows.feed(window.text.slice(Math.max(0, at - window.from)), () => next.row + 1);
        at = Math.max(at, window.to);
        yield* closed.splice(0);
        if (refusal !== null) return yield refusal;
        if (at - next.at > ROW.standard) {
          const closes = rows.open || rows.pending ? await this.closes(k, rows.pending) : true;
          if (closes === null) return yield sourceUnreadable;
          unclosed = !closes;
          if (closes) return yield overLimit(ROW, at - next.at);
          break;
        }
        await this.file.breathe();
      }
      whole = !unclosed && rows.end();
      if (!whole) {
        literal.add(rows.quoteAt);
        invalid = false;
      }
    }
    yield* closed.splice(0);
    if (refusal !== null) return yield refusal;
    const last = blocks.end();
    if (last !== null) yield { block: last, from: began, lead: blocks.lead };
    yield { end: next, used: blocks.used };
  }
}

/** Opens a delimited file. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export async function openDelimited(file: TextFile): Promise<TextOpened | DocumentRefusal> {
  const { first, charset } = file;
  const bom = readBom(first);
  if (bom === "utf-32") return refused("encoding-unsupported", bom);
  let utf16: string | null =
    bom !== null && bom.encoding !== "utf-8" ? bom.encoding : bom === null ? sniffUtf16(first) : null;
  const declared = declaredEncoding(charset);
  if (bom === null && utf16 === null) {
    const readable = declared !== null || decodeText(new Uint8Array(0), { declared: charset, kind: "text" }).ok;
    if (!readable) return refused("encoding-unsupported", charset);
    if (declared?.startsWith("utf-16")) utf16 = declared;
  }
  const body = new Body(file, encodingsOf(bom, utf16, declared));
  if ((await body.window(0)) === null || (await body.delimiter(0)) === false) return sourceUnreadable;
  const dialect = body.opening();

  // The sheet's first row, for a piece that begins at a later block.
  let firstRow: string | null = null;
  const leadOf = async (): Promise<string | DocumentRefusal> => {
    if (firstRow === null) {
      const { value } = await body.walk(START, null).next();
      if (value !== undefined && "ok" in value) return value;
      firstRow = value !== undefined && "block" in value ? (value.lead ?? "") : "";
    }
    return firstRow;
  };

  const units = async (
    state: CursorState | null,
    budget: PieceBudget | undefined,
  ): Promise<TextPiece | DocumentRefusal> => {
    const from = state === null ? { mark: START, unit: 0, seq: 0, words: 0 } : placeOf(state, body);
    if (from === null) return refused("cursor-differs");
    let { unit, seq, words } = from;
    const lead = from.mark.at === 0 ? null : await leadOf();
    if (lead !== null && typeof lead !== "string") return lead;
    const room = new PieceRoom(budget);
    const notes: Unread[] = [];
    const total = file.size;
    for await (const step of body.walk(from.mark, lead)) {
      if ("ok" in step) return step;
      if ("end" in step)
        return {
          ok: true,
          units: room.units,
          next: null,
          through: total,
          total,
          unread: notes,
          totals: {
            paragraphs: null,
            rows: step.end.row,
            words,
            setAside: 0,
            dialect: body.dialect(step.end),
          },
        };
      const { block, from: mark } = step;
      const made = unitsOf(block.element, seq);
      if (unit > 0 && unit >= made.length) return refused("cursor-differs");
      for (let u = made[unit]; ; u = made[++unit]) {
        const taken = u === undefined || room.take(u);
        // What a block could not read is told with its first unit.
        if (unit === 0 && taken) notes.push(...block.unread);
        if (u === undefined) break;
        if (!taken)
          return {
            ok: true,
            units: room.units,
            next: [mark.at, mark.row, mark.undecodable, mark.fields, unit, seq, words, body.passed(mark.at)],
            through: body.byteAt(mark.at),
            total,
            unread: notes,
            totals: null,
          };
        words += u.words;
      }
      unit = 0;
      if (made.length > 0) seq++;
    }
    return sourceUnreadable;
  };

  let used: string | null = null;
  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
  const structure = async (stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    const given = stretch ?? 0;
    if (!isCount(given)) return refused("cursor-differs");
    // The files that stand in its cells, each at its row.
    const files = new Files<number>("delimited", given);
    let last = 0;
    for await (const step of body.walk(START, null)) {
      if ("ok" in step) return step;
      if ("end" in step) {
        used = usedRange(step.used);
        files.end();
      } else {
        const { text, lineRows } = step.block.element;
        text.split("\n").forEach((line, k) => {
          const row = lineRows?.[k] ?? 0;
          files.take(`${row === last ? "\n" : APART}${line}`, row);
          last = row;
        });
      }
      if (files.full) break;
    }
    const active = partsFound(files, (row) => `${SHEET}!${row}:${row}`);
    const pictures = picturesFound(files, (row) => rowsPlace(SHEET, `${row}:${row}`));
    if (files.full) return { ok: true, lists: { active, unread: pictures }, next: given + files.found.length };
    return {
      ok: true,
      facts: {
        container: "spreadsheet",
        pages: null,
        pageBoxes: null,
        paragraphs: null,
        slides: null,
        shapes: null,
        tables: null,
        sheets: new Map([[SHEET, { formatRows: null, formatColumns: null, usedRange: used }]]),
        parts: [],
        pageImages: null,
      },
      tables: [],
      named: [],
      images: [],
      imagesWhy: null,
      links: [],
      properties: null,
      envelope: [],
      active,
      unread: pictures,
    };
  };

  const { encoding, assumed } = dialect;
  return {
    ok: true,
    head: {
      title: null,
      dialect,
      encoding: encoding === null ? null : { encoding, assumed, replaced: 0, disagree: null },
      head: null,
    },
    units,
    structure,
  };
}

/** The place a cursor's state names in the file, or null for one it does not hold. */
function placeOf(
  state: CursorState,
  body: Body,
): { readonly mark: Mark; readonly unit: number; readonly seq: number; readonly words: number } | null {
  if (!Array.isArray(state) || state.length !== 8) return null;
  const [at, row, undecodable, fields, unit, seq, words, codes] = state as readonly CursorState[];
  if (!isCount(at) || !isCount(row) || !isCount(undecodable) || !isCount(fields)) return null;
  if (!isCount(unit) || !isCount(seq) || !isCount(words) || at > body.units) return null;
  if (typeof codes !== "string" || !WINDOW_CODE.test(codes) || codes.length !== 4 * body.windowAt(at)) return null;
  body.restore(codes);
  return { mark: { at, row, undecodable, fields }, unit, seq, words };
}
