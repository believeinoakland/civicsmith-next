import { readBounds } from "@civicsmith/found-runtime-limits";

/** The longest record taken, in characters as its text writes it. */
// canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
export const RECORD_CHARS_MAX = 8_000_000;

/** The longest text that a place in a file is written as, in characters. */
export const READ_FROM_MAX = 131_072;

export const REGISTER_LIMITS = {
  nameChars: 200,
  headingChars: 200,
  columns: 500,
  files: 200,
  rowBytes: 1_048_576,
} as const;

/** The published limit of a spreadsheet, which is a delimited file's too. */
// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
export const KEPT_FILE_MAX: number = readBounds.csv.bytes.standard;

export const FILTER_LIMITS = { entries: 200, entryChars: 200 } as const;
