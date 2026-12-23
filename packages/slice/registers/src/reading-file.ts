// One file of a register read into its records, over as many runs as it takes: opened where it is deflated within an
// archive, decoded, and parted into cells, with its digest taken over every byte as it passes. What a run leaves off
// with is a value a row can hold, and the next goes on from it.
import { readCells } from "@civicsmith/found-formats";
import { type Sha256Hex, type Sha256Snapshot, startSha256 } from "@civicsmith/kernel-grammar";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import type { ReadingCut, RegisterForm } from "../contract.ts";
import { BEGINNING, type Carry, type DelimitedRecord, RecordReader } from "./delimited.ts";
import { DeflateBroken, Inflater } from "./inflate.ts";
import { joined } from "./segment.ts";
import { type OpenFile, rangesOf, type ServedFacts, type Stretch, type Unread } from "./source.ts";
import { base64, decoderOf, fromBase64 } from "./text.ts";
import { ONE_GO_MAX, RECORD_CHARS } from "./values.ts";
import { bytesOf, filesIn, isArchive, type Packed, type Ranges } from "./zip.ts";

/** Where the reading of a file was left off. `at` is the offset in what is served of the next byte to ask for; `tail`,
 *  bytes opened that no record has taken in yet. */
export type LeftOff = {
  readonly facts: ServedFacts;
  readonly packed: (Packed & { readonly begins: number }) | null;
  readonly at: number;
  readonly inflate: { readonly bits: number; readonly window: string; readonly ended: boolean } | null;
  readonly hash: Sha256Snapshot;
  readonly hashed: number;
  readonly tail: string;
  readonly encoding: string | null;
  readonly carry: Carry;
};

/** How a run of the reading ended: the file's end was reached; it is to be gone on with; or it was cut, or nothing came
 *  now. */
export type RunEnd =
  | { readonly end: "whole"; readonly bytes: number; readonly sha256: Sha256Hex; readonly facts: ServedFacts }
  | { readonly end: "left_off"; readonly from: LeftOff; readonly unread: Unread | null }
  | { readonly end: "unread"; readonly unread: Unread }
  | { readonly end: "unchanged" }
  | { readonly end: "cut"; readonly cut: Extract<ReadingCut, { readonly why: "file_changed" | "source_whole" }> }
  /** What came does not read as the register's form says, or holds no rows. */
  | { readonly end: "no_rows" };

export type HowRead = {
  readonly form: RegisterForm;
  readonly inside: string | null;
};
/** When a run stops: at an instant, or once it has taken so many bytes of the source. */
export type Budget = { readonly until: number; readonly now: () => number; readonly bytes: number };

/** The most opened bytes parted into records at a time. */
const OPENED_AT_ONCE = 1_048_576;
/** The most of a record begun that a run leaves off with, so that a row holds it. */
const TAIL_MAX = 262_144;

type Taken = (records: Iterable<DelimitedRecord>) => Promise<void>;

/** Reads a file from where it was left off, `null` for its beginning, giving its records as they come. */
export async function readOn(
  open: OpenFile,
  how: HowRead,
  from: LeftOff | null,
  budget: Budget,
  take: Taken,
): Promise<RunEnd> {
  if (how.form.as !== "delimited") return await readWhole(open, how, take);
  return await new Run(open, how, budget, take).go(from);
}

class Run {
  readonly #open: OpenFile;
  readonly #how: HowRead & { readonly delimiter: Extract<RegisterForm, { readonly as: "delimited" }>["delimiter"] };
  readonly #stated: string | null;
  readonly #budget: Budget;
  readonly #take: Taken;

  constructor(open: OpenFile, how: HowRead, budget: Budget, take: Taken) {
    if (how.form.as !== "delimited") throw new TypeError("registers: only delimited text is read on");
    this.#open = open;
    this.#how = { ...how, delimiter: how.form.delimiter };
    this.#stated = how.form.encoding;
    this.#budget = budget;
    this.#take = take;
  }

  async go(from: LeftOff | null): Promise<RunEnd> {
    if (from !== null) {
      const opened = await this.#open(from.at, from.facts.strong);
      if (opened.came !== "served")
        return opened.came === "nothing" ? { end: "left_off", from, unread: opened.unread } : { end: "unchanged" };
      const { facts, stretch } = opened;
      if (stretch.begins === from.at) return await this.#read(from, stretch);
      await stretch.stop();
      return { end: "cut", cut: { why: facts.strong === from.facts.strong ? "source_whole" : "file_changed" } };
    }
    const opened = await this.#open(0, null);
    if (opened.came === "unchanged") return { end: "unchanged" };
    if (opened.came === "nothing") return { end: "unread", unread: opened.unread };
    const { facts, stretch } = opened;
    const begun: LeftOff = {
      facts,
      packed: null,
      at: 0,
      inflate: null,
      hash: startSha256().snapshot(),
      hashed: 0,
      tail: "",
      encoding: this.#stated,
      carry: BEGINNING,
    };
    return this.#how.inside === null
      ? await this.#read(begun, stretch)
      : await this.#fromArchive(begun, stretch, this.#how.inside);
  }

  /** Finds the file within the archive and reads it from there; an archive that is served only whole is read whole,
   *  where it is small enough. */
  async #fromArchive(begun: LeftOff, stretch: Stretch, inside: string): Promise<RunEnd> {
    const { facts } = begun;
    let ranges: Ranges;
    let size = facts.bytes ?? 0;
    let open = this.#open;
    if (facts.strong !== null && facts.bytes !== null) {
      await stretch.stop();
      ranges = rangesOf(open, facts.strong);
    } else {
      const whole = await wholeOf(stretch, facts);
      if (!(whole instanceof Uint8Array)) return whole;
      size = whole.length;
      ranges = async (offset, length) => whole.slice(offset, offset + length);
      open = async (offset) => ({
        came: "served",
        facts: { ...facts, strong: "held" },
        stretch: heldWhole(whole.subarray(offset), offset),
      });
    }
    const files = await filesIn(ranges, size);
    const file = files?.find(({ name }) => name === inside) ?? null;
    if (files === null && facts.strong !== null && facts.bytes !== null) {
      // A source that gives a tag and no part of its file is told by its answering a part with the whole.
      const again = await open(1, facts.strong);
      if (again.came === "served") await again.stretch.stop();
      if (again.came === "served" && again.stretch.begins !== 1) return { end: "cut", cut: { why: "source_whole" } };
      if (again.came === "nothing") return { end: "unread", unread: again.unread };
    }
    const begins = file === null || file.packed === null ? null : await bytesOf(ranges, file);
    if (file === null || begins === null) return { end: "no_rows" };
    const at = await open(begins, facts.strong);
    if (at.came === "nothing") return { end: "unread", unread: at.unread };
    if (at.came === "unchanged") return { end: "unchanged" };
    if (at.stretch.begins !== begins) {
      await at.stretch.stop();
      return { end: "cut", cut: { why: "source_whole" } };
    }
    const inflate = file.packed === "stored" ? null : { bits: 0, window: "", ended: false };
    return await this.#read({ ...begun, packed: { ...file, begins }, at: begins, inflate }, at.stretch);
  }

  /** Reads a body from where the file was left off, to its end or to the end of what this run may take. */
  async #read(from: LeftOff, stretch: Stretch): Promise<RunEnd> {
    const { facts, packed } = from;
    if (facts.strong === null && (packed?.bytes ?? facts.bytes ?? 0) > ONE_GO_MAX) {
      await stretch.stop();
      return { end: "cut", cut: { why: "source_whole" } };
    }
    const inflater =
      from.inflate === null
        ? null
        : new Inflater({
            bits: from.inflate.bits,
            window: fromBase64(from.inflate.window),
            ended: from.inflate.ended,
          });
    const hash = startSha256(from.hash);
    const text = new Decoded(from.encoding, fromBase64(from.tail));
    const records = new RecordReader(this.#how.delimiter, RECORD_CHARS, from.carry);
    const ends = packed === null ? Number.POSITIVE_INFINITY : packed.begins + packed.bytes;
    let { at, hashed } = from;
    let taken = 0;
    let unread: Unread | null = null;
    let waiting: Uint8Array[] = [];
    let waits = 0;
    let isAtEnd = false;

    const opened = async (bytes: Uint8Array): Promise<void> => {
      hash.update(bytes);
      hashed += bytes.length;
      for (let i = 0; i < bytes.length; i += OPENED_AT_ONCE)
        await this.#take(records.read(text.take(bytes.subarray(i, i + OPENED_AT_ONCE))));
    };
    /** Opens what has come. A decoder is given a good deal at a time, since a block that is not whole is begun again. */
    const work = async (): Promise<void> => {
      if (waits === 0) return;
      const all = joined(waiting, waits);
      waiting = [];
      waits = 0;
      if (inflater === null) return await opened(all);
      for (const piece of inflater.read(all)) await opened(piece);
    };

    try {
      for (;;) {
        if (inflater?.ended === true || at >= ends) break;
        const piece = await stretch.next();
        if (piece === "broken") {
          await work();
          unread = { code: "body_interrupted" as ForeignCode, later: 0, counts: true };
          break;
        }
        if (piece === null) {
          isAtEnd = true;
          break;
        }
        const part = piece.subarray(0, Math.max(0, ends - at));
        at += part.length;
        taken += part.length;
        waiting.push(part);
        waits += part.length;
        if (waits < 1_048_576 && at < ends) continue;
        await work();
        const isSpent = taken >= this.#budget.bytes || this.#budget.now() >= this.#budget.until;
        const { carry } = records;
        if (!isSpent || facts.strong === null || !records.isWhole || carry.text.length + text.waits > TAIL_MAX) {
          if (facts.strong === null && hashed > ONE_GO_MAX) return { end: "cut", cut: { why: "source_whole" } };
          continue;
        }
        break;
      }
      await work();
    } catch (thrown) {
      if (thrown instanceof DeflateBroken) return { end: "no_rows" };
      throw thrown;
    } finally {
      await stretch.stop();
    }

    const isOver =
      inflater !== null ? inflater.ended : packed !== null ? at >= ends : isAtEnd && at >= (facts.bytes ?? 0);
    if (isOver && unread === null) {
      await this.#take(records.read(text.last(), true));
      return { end: "whole", bytes: hashed, sha256: hash.digest(), facts };
    }
    if (facts.strong === null) return { end: "unread", unread: unread ?? BROKEN };
    const left = inflater?.waiting.length ?? 0;
    const state = inflater?.opened;
    return {
      end: "left_off",
      // A body that ended before its file did broke off, whatever the source thinks.
      unread: unread ?? (isAtEnd ? BROKEN : null),
      from: {
        ...from,
        at: at - left,
        inflate: state === undefined ? null : { bits: state.bits, window: base64(state.window), ended: state.ended },
        hash: hash.snapshot(),
        hashed,
        tail: base64(text.left),
        encoding: text.encoding,
        carry: records.carry,
      },
    };
  }
}

const BROKEN: Unread = { code: "body_interrupted" as ForeignCode, later: 0, counts: true };

/** A body held whole, given as one that arrives. */
function heldWhole(bytes: Uint8Array, begins: number): Stretch {
  let given = false;
  return {
    begins,
    next: async () => {
      if (given || bytes.length === 0) return null;
      given = true;
      return bytes;
    },
    stop: async () => undefined,
  };
}

/** The whole of a body, where it is small enough to be read in one go; or how the reading ends. */
async function wholeOf(stretch: Stretch, facts: ServedFacts): Promise<Uint8Array | RunEnd> {
  const over: RunEnd = { end: "cut", cut: { why: "source_whole" } };
  if (facts.bytes !== null && facts.bytes > ONE_GO_MAX) {
    await stretch.stop();
    return over;
  }
  const pieces: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const piece = await stretch.next();
    if (piece === "broken") return { end: "unread", unread: BROKEN };
    if (piece === null) return joined(pieces, size);
    pieces.push(piece);
    size += piece.length;
    if (size <= ONE_GO_MAX) continue;
    await stretch.stop();
    return over;
  }
}

// ---- text ----

const LF = 10;

/** The bytes opened so far as text, up to the last line that has ended: a character may be cut between two pieces, and a
 *  line end never is. Each byte that is no part of a character in UTF-8 is read as Windows-1252, and no other is, so that
 *  no character is lost and a file reads alike however it comes. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
class Decoded {
  encoding: string | null;
  #left: Uint8Array;

  constructor(encoding: string | null, left: Uint8Array) {
    this.encoding = encoding;
    this.#left = left;
  }

  get left(): Uint8Array {
    return this.#left;
  }
  get waits(): number {
    return this.#left.length;
  }

  take(bytes: Uint8Array): string {
    const all = this.#left.length === 0 ? bytes : joined([this.#left, bytes]);
    this.#mark(all);
    const end = this.#lineEnd(all);
    this.#left = all.slice(end);
    return this.#decode(all.subarray(0, end));
  }

  last(): string {
    const all = this.#left;
    this.#mark(all);
    this.#left = new Uint8Array(0);
    return this.#decode(all);
  }

  /** Has the mark at a file's front say how it is written, whatever was stated. */
  #mark(bytes: Uint8Array): void {
    if (this.encoding !== null && this.encoding !== "utf-16") return;
    if (bytes[0] === 0xff && bytes[1] === 0xfe) this.encoding = "utf-16le";
    else if (bytes[0] === 0xfe && bytes[1] === 0xff) this.encoding = "utf-16be";
    else if (bytes.length > 0) this.encoding = this.encoding === null ? "utf-8" : "utf-16le";
  }

  #lineEnd(bytes: Uint8Array): number {
    if (this.encoding === "utf-16le" || this.encoding === "utf-16be") {
      const low = this.encoding === "utf-16le" ? 0 : 1;
      for (let at = (bytes.length & ~1) - 2; at >= 0; at -= 2)
        if (bytes[at + low] === LF && bytes[at + 1 - low] === 0) return at + 2;
      return 0;
    }
    return bytes.lastIndexOf(LF) + 1;
  }

  #decode(bytes: Uint8Array): string {
    if (bytes.length === 0) return "";
    if (this.encoding !== "utf-8") return decoderOf(this.encoding ?? "utf-8").decode(bytes);
    try {
      return decoderOf("utf-8", true).decode(bytes);
    } catch {
      return mixedText(bytes);
    }
  }
}

/** How many bytes a character of UTF-8 that begins at a place has, or 0 where none does. */
function characterAt(bytes: Uint8Array, at: number): number {
  const first = bytes[at] ?? 0;
  if (first < 0x80) return 1;
  const size = first < 0xc2 ? 0 : first < 0xe0 ? 2 : first < 0xf0 ? 3 : first < 0xf5 ? 4 : 0;
  for (let i = 1; i < size; i++) if (((bytes[at + i] ?? 0) & 0xc0) !== 0x80) return 0;
  // Longer than need be, half of a pair, or past the last character there is.
  const second = bytes[at + 1] ?? 0;
  if ((first === 0xe0 && second < 0xa0) || (first === 0xed && second > 0x9f)) return 0;
  if ((first === 0xf0 && second < 0x90) || (first === 0xf4 && second > 0x8f)) return 0;
  return size;
}

function mixedText(bytes: Uint8Array): string {
  const [whole, single] = [decoderOf("utf-8"), decoderOf("windows-1252")];
  let text = "";
  let from = 0;
  for (let at = 0; at < bytes.length; ) {
    const size = characterAt(bytes, at);
    if (size > 0) {
      at += size;
      continue;
    }
    text += whole.decode(bytes.subarray(from, at)) + single.decode(bytes.subarray(at, at + 1));
    at += 1;
    from = at;
  }
  return text + whole.decode(bytes.subarray(from));
}

// ---- a form that is only read whole ----

/** Reads a spreadsheet's sheet or a list of rows in JSON, which only their whole file tells. */
async function readWhole(open: OpenFile, how: HowRead, take: Taken): Promise<RunEnd> {
  const opened = await open(0, null);
  if (opened.came === "unchanged") return { end: "unchanged" };
  if (opened.came === "nothing") return { end: "unread", unread: opened.unread };
  const { facts } = opened;
  const served = await wholeOf(opened.stretch, facts);
  if (!(served instanceof Uint8Array)) return served;
  const bytes = how.inside === null ? served : await fileWithin(served, how.inside);
  if (bytes === null) return { end: "no_rows" };
  const records = how.form.as === "spreadsheet" ? await sheetRows(bytes, how.form) : jsonRows(bytes);
  if (records === null) return { end: "no_rows" };
  await take(records);
  return { end: "whole", bytes: bytes.length, sha256: startSha256().update(bytes).digest(), facts };
}

async function fileWithin(archive: Uint8Array, inside: string): Promise<Uint8Array | null> {
  const ranges: Ranges = async (offset, length) => archive.subarray(offset, offset + length);
  if (!isArchive(archive)) return null;
  const file = (await filesIn(ranges, archive.length))?.find(({ name }) => name === inside);
  const begins = file === undefined || file.packed === null ? null : await bytesOf(ranges, file);
  if (file === undefined || begins === null || file.opens > ONE_GO_MAX) return null;
  const packed = archive.subarray(begins, begins + file.bytes);
  if (file.packed === "stored") return packed;
  try {
    const opened = joined([...new Inflater().read(packed)]);
    return opened.length > ONE_GO_MAX ? null : opened;
  } catch (thrown) {
    if (thrown instanceof DeflateBroken) return null;
    throw thrown;
  }
}

async function sheetRows(
  bytes: Uint8Array,
  { sheet, headingsRow }: Extract<RegisterForm, { readonly as: "spreadsheet" }>,
): Promise<readonly DelimitedRecord[] | null> {
  const read = await readCells(bytes, { sheet, range: null });
  if (!read.ok) return null;
  const records: DelimitedRecord[] = [];
  for (const [i, row] of read.rows.entries()) {
    const line = read.rowNumbers[i] ?? 0;
    if (line < headingsRow) continue;
    // A sheet's rows are as wide as what they hold: each keeps its columns, and lacks none.
    const cells = [...Array<string>(read.firstColumn - 1).fill(""), ...row.map((cell) => cell ?? "")];
    const width = read.firstColumn - 1 + read.width;
    while (cells.length < width) cells.push("");
    records.push({ cells, line, over: false });
  }
  return records;
}

type Loose = { readonly [key: string]: unknown };
/** A number of a JSON text, as it is written there. */
class AsWritten {
  readonly text: string;
  constructor(text: string) {
    this.text = text;
  }
}
const isRow = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value) && !(value instanceof AsWritten);
/** A value within a cell as JSON, its numbers as they were written. */
function jsonWritten(value: unknown): string {
  if (value instanceof AsWritten) return value.text;
  if (Array.isArray(value)) return `[${value.map(jsonWritten).join(",")}]`;
  if (!isRow(value)) return JSON.stringify(value);
  return `{${Object.entries(value)
    .map(([key, held]) => `${JSON.stringify(key)}:${jsonWritten(held)}`)
    .join(",")}}`;
}

/** The list of rows a JSON text holds: itself a list, or the longest among its fields; its first record the headings,
 *  every field any row has, in the order met. A number is read as it is written. */
function jsonRows(bytes: Uint8Array): readonly DelimitedRecord[] | null {
  let value: unknown;
  try {
    const asWritten = (_: string, held: unknown, context?: { readonly source?: string }) =>
      typeof held === "number" ? new AsWritten(context?.source ?? String(held)) : held;
    value = JSON.parse(decoderOf().decode(bytes), asWritten as (key: string, value: unknown) => unknown);
  } catch {
    return null;
  }
  const lists = Array.isArray(value) ? [value] : isRow(value) ? Object.values(value).filter(Array.isArray) : [];
  const rows = lists
    .map((list) => list.filter(isRow))
    .reduce<readonly Loose[]>((longest, list) => (list.length > longest.length ? list : longest), []);
  if (rows.length === 0) return null;
  const headings = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const written = (cell: unknown): string =>
    cell === null || cell === undefined ? "" : typeof cell === "string" ? cell : jsonWritten(cell);
  return [
    { cells: headings, line: 1, over: false },
    ...rows.map((row, n) => ({ cells: headings.map((heading) => written(row[heading])), line: n + 2, over: false })),
  ];
}
