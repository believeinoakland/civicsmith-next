// A register's file as it arrives: its headings held to the register's, its columns and cells cut down to what is kept,
// each row asked whether it is wanted, and the wanted ones set aside until they are set against those held. Nothing is
// stored before the contacts are out of it.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ColumnLeftOut, ImportReading, RowFilter } from "../contract.ts";
import { headingReads } from "./cells.ts";
import { type DelimitedRecord, recordWritten } from "./delimited.ts";
import { type Described, type KeptColumn, keptColumns } from "./describing.ts";
import { isEverything, RowReader, Wanted } from "./filter.ts";
import type { AreaBases, Cleaner } from "./keeping.ts";
import { type Came, cameWritten, digestsOf } from "./matching.ts";
import { joined, utf8 } from "./segment.ts";
import { PIECE_BYTES, REGISTER_LIMITS } from "./values.ts";

/** How a file's columns are read: the place each kept one stands at, and which of them are the key; how many columns a
 *  row has; and what is left out. */
export type Columns = {
  readonly at: readonly number[];
  readonly keyed: readonly number[];
  readonly width: number;
  readonly leftOut: ImportReading["leftOut"];
};

/** Holds a file's headings to the register's; `null` where one kept is not among them, so that no row could be told. */
export function columnsOf(described: Described, headings: readonly string[]): Columns | null {
  const kept = keptColumns(described);
  const given = headings.map((heading) => heading.trim());
  const at = kept.map(({ heading }) => given.indexOf(heading.trim()));
  if (kept.length === 0 || at.includes(-1)) return null;
  const why = (heading: string): ColumnLeftOut => {
    const said = described.columns.find((column) => column.heading.trim() === heading);
    if (said !== undefined && !said.keeps) return said.why;
    return headingReads(heading) === "phone" ? "phone" : "not_said";
  };
  return {
    at,
    keyed: described.keyed.map((heading) => kept.findIndex((one) => one.heading === heading)).filter((n) => n !== -1),
    width: headings.length,
    leftOut: given.flatMap((heading, n) => (at.includes(n) ? [] : [{ heading, why: why(heading) }])),
  };
}

/** What a run counted of the rows it took. */
export type Tally = {
  rowsRead: number;
  undetermined: number;
  wanted: number;
  /** How many rows met all but a bound on what cannot be read. */
  unread: number;
  /** Bytes of the kept form of the rows wanted. */
  bytes: number;
  emptied: { [heading: string]: number };
  /** Whether something was left out of a cell of a kept column, in any row it read. */
  isLessened: boolean;
};
export const noTally = (): Tally => ({
  rowsRead: 0,
  undetermined: 0,
  wanted: 0,
  unread: 0,
  bytes: 0,
  emptied: {},
  isLessened: false,
});

/** One piece set aside: its text's digest, `null` where only a count was asked; its list of rows, and where in that each
 *  first byte begins. */
export type SetAside = {
  readonly text: Sha256Hex | null;
  readonly list: Sha256Hex;
  readonly fence: readonly number[];
  readonly rows: number;
};

/** Whether a row held has a key, asked of the rows a filter does not want. */
export type HasKey = (key: Uint8Array) => boolean;

export class Taker {
  readonly tally: Tally = noTally();
  readonly pieces: SetAside[] = [];
  readonly #columns: Columns;
  readonly #kept: readonly KeptColumn[];
  readonly #cleaner: Cleaner;
  readonly #reader: RowReader;
  readonly #wanted: Wanted | null;
  readonly #isHeld: HasKey;
  readonly #hold: (bytes: Uint8Array) => Promise<Sha256Hex>;
  readonly #keepsText: boolean;
  #texts: Uint8Array[] = [];
  #rows: Came[] = [];
  #size = 0;

  constructor(given: {
    readonly described: Described;
    readonly columns: Columns;
    readonly filter: RowFilter;
    readonly cleaner: Cleaner;
    readonly isHeld: HasKey;
    readonly hold: (bytes: Uint8Array) => Promise<Sha256Hex>;
    readonly keepsText: boolean;
  }) {
    this.#columns = given.columns;
    this.#kept = keptColumns(given.described);
    this.#cleaner = given.cleaner;
    this.#reader = new RowReader(
      this.#kept.map(({ role }) => role),
      given.cleaner.bases,
    );
    this.#wanted = isEverything(given.filter) ? null : new Wanted(given.filter);
    this.#isHeld = given.isHeld;
    this.#hold = given.hold;
    this.#keepsText = given.keepsText;
  }

  get bases(): AreaBases {
    return this.#cleaner.bases;
  }

  /** The kept cells of a record, or `null` for one that does not fit the headings, lacks its key or is too long. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  #cellsOf({ cells, over }: DelimitedRecord): ReturnType<Cleaner["clean"]> | null {
    const { width, at, keyed } = this.#columns;
    const fits = cells.length === width || (cells.length === width + 1 && cells[width]?.trim() === "");
    if (over || !fits) return null;
    const cleaned = this.#cleaner.clean(at.map((n) => cells[n] ?? ""));
    if (at.some((n, i) => cleaned.cells[i] !== (cells[n] ?? ""))) this.tally.isLessened = true;
    if (utf8(cleaned.cells.join("")).length > REGISTER_LIMITS.rowBytes) return null;
    return keyed.every((n) => cleaned.cells[n]?.trim() !== "") ? cleaned : null;
  }

  async take(records: Iterable<DelimitedRecord>): Promise<void> {
    for (const record of records) {
      this.tally.rowsRead += 1;
      const cleaned = this.#cellsOf(record);
      if (cleaned === null) {
        this.tally.undetermined += 1;
        continue;
      }
      const { cells, emptied } = cleaned;
      const met = this.#wanted?.meets(this.#reader.read(cells)) ?? "yes";
      if (met === "unread") this.tally.unread += 1;
      const digests = digestsOf(cells, this.#columns.keyed);
      const isWanted = met === "yes";
      if (!isWanted && (digests.key === null || !this.#isHeld(digests.key))) continue;
      const text = utf8(recordWritten(cells));
      if (isWanted) {
        this.tally.wanted += 1;
        this.tally.bytes += text.length;
        for (const n of emptied) {
          const heading = this.#kept[n]?.heading ?? "";
          this.tally.emptied[heading] = (this.tally.emptied[heading] ?? 0) + 1;
        }
      }
      this.#rows.push({ ...digests, offset: this.#size, length: text.length, line: record.line, wanted: isWanted });
      if (this.#keepsText) this.#texts.push(text);
      this.#size += text.length;
      if (this.#size >= PIECE_BYTES || this.#rows.length >= 100_000) await this.flush();
    }
  }

  /** Sets aside what is held in memory. */
  async flush(): Promise<void> {
    if (this.#rows.length === 0) return;
    const { bytes, fence } = cameWritten(this.#rows);
    const text = this.#keepsText ? await this.#hold(joined(this.#texts, this.#size)) : null;
    this.pieces.push({ text, list: await this.#hold(bytes), fence, rows: this.#rows.length });
    this.#texts = [];
    this.#rows = [];
    this.#size = 0;
  }
}
