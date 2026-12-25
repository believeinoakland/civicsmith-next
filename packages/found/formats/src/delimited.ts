// The delimited reader. A delimited file has no identifying bytes, so it is read only when the caller claims it; its
// encoding and delimiter are found by signature, window by window, and recorded on the reading. The body is read in
// byte windows: each window decides its own encoding (no byte of 0x80 or more is `us-ascii`; valid UTF-8 is `utf-8`;
// other bytes the legacy charset; bytes no legacy charset names, undetermined) and its own delimiter (the candidate
// present on a majority of its first 1,000 complete records). The file's encoding is the majority of its non-ASCII
// windows and its delimiter the majority of the windows that decided one; a window that decided otherwise is read
// under its own and listed. The records are walked over a byte transport (each byte one code unit), so the grid is
// found whatever the high bytes mean, and each field is decoded on its own: a field its encoding cannot read is
// undetermined, never mojibake. UTF-16, by its byte-order mark or by the parity of its NULs, is decoded as a stream.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CellsRead,
  CellsRefusal,
  CellUndetermined,
  CellUndeterminedCode,
  DelimiterCode,
  DelimiterName,
  Dialect,
} from "../contract.ts";
import { GRID_COLUMNS } from "./address.ts";
import { overLimit } from "./package.ts";
import { type Decoder, decoder } from "./platform.ts";
import { BINARY_SIGNATURES } from "./registry.ts";

/** The window a body is decided and walked in. */
export const WINDOW_BYTES = readBounds.reading.window_bytes.standard;
// How many complete records a window's delimiter decision examines.
const DELIMITER_RECORDS = 1000;
// How many windows past one that decided nothing are asked, so the first windows are not read as one column.
export const LOOKAHEAD_WINDOWS = 4;

/** The delimiters a file is read under, in the order they are asked. */
export const DELIMITERS: readonly { readonly ch: number; readonly name: DelimiterName }[] = [
  { ch: 44, name: "comma" },
  { ch: 59, name: "semicolon" },
  { ch: 9, name: "tab" },
  { ch: 124, name: "pipe" },
];

// ---- the encoding ----

/** A byte-order mark: the encoding it names and its length. */
export type Bom = { readonly encoding: "utf-8" | "utf-16le" | "utf-16be"; readonly bytes: number };

/** The byte-order mark, "utf-32" for one this reader does not decode, or null. */
export function readBom(b: Uint8Array): Bom | "utf-32" | null {
  if (b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) return { encoding: "utf-8", bytes: 3 };
  if (b[0] === 0xff && b[1] === 0xfe && b[2] === 0 && b[3] === 0) return "utf-32";
  if (b[0] === 0 && b[1] === 0 && b[2] === 0xfe && b[3] === 0xff) return "utf-32";
  if (b[0] === 0xff && b[1] === 0xfe) return { encoding: "utf-16le", bytes: 2 };
  if (b[0] === 0xfe && b[1] === 0xff) return { encoding: "utf-16be", bytes: 2 };
  return null;
}

/** UTF-16 with no byte-order mark: the NULs of ASCII text sit at one parity. */
export function sniffUtf16(head: Uint8Array): "utf-16le" | "utf-16be" | null {
  const n = Math.min(head.length, 8192) & ~1;
  if (n < 8) return null;
  let even = 0;
  let odd = 0;
  for (let i = 0; i < n; i += 2) {
    if (head[i] === 0) even++;
    if (head[i + 1] === 0) odd++;
  }
  const half = n / 2;
  if (odd >= half * 0.3 && even <= half * 0.02) return "utf-16le";
  if (even >= half * 0.3 && odd <= half * 0.02) return "utf-16be";
  return null;
}

type Scan = { high: boolean; valid: number; bad: number; nul: number; undefinedBytes: number };

/* One window's bytes scanned once: whether any byte is 0x80 or more, how many multi-byte sequences are valid UTF-8 and
   how many bytes are not, and whether a NUL or a byte windows-1252 leaves undefined is among them. A sequence the
   window's end cuts is finished from the bytes after it; a window that starts inside a character skips its
   continuation bytes. */
function scanBytes(b: Uint8Array, first: boolean, after: Uint8Array): Scan {
  const n = b.length;
  const at = (j: number): number => (j < n ? (b[j] ?? 0) : (after[j - n] ?? 0));
  const s: Scan = { high: false, valid: 0, bad: 0, nul: 0, undefinedBytes: 0 };
  let i = 0;
  if (!first)
    for (let k = 0; i < n && k < 3 && ((b[i] ?? 0) & 0xc0) === 0x80; k++) {
      i++;
      s.high = true;
    }
  while (i < n) {
    const c = b[i] ?? 0;
    if (c < 0x80) {
      if (c === 0) s.nul++;
      i++;
      continue;
    }
    s.high = true;
    let need: number;
    if (c >= 0xc2 && c <= 0xdf) need = 1;
    else if (c >= 0xe0 && c <= 0xef) need = 2;
    else if (c >= 0xf0 && c <= 0xf4) need = 3;
    else {
      s.bad++;
      if (c === 0x81 || c === 0x8d || c === 0x8f || c === 0x90 || c === 0x9d) s.undefinedBytes++;
      i++;
      continue;
    }
    if (i + need >= n && n - i - 1 + after.length < need) {
      let cut = true;
      for (let j = i + 1; j < n + after.length; j++) if ((at(j) & 0xc0) !== 0x80) cut = false;
      if (cut) break;
      s.bad++;
      i++;
      continue;
    }
    const c1 = at(i + 1);
    let good =
      (c1 & 0xc0) === 0x80 && (need < 2 || (at(i + 2) & 0xc0) === 0x80) && (need < 3 || (at(i + 3) & 0xc0) === 0x80);
    if (good) {
      if (c === 0xe0 && c1 < 0xa0) good = false;
      else if (c === 0xed && c1 >= 0xa0) good = false;
      else if (c === 0xf0 && c1 < 0x90) good = false;
      else if (c === 0xf4 && c1 >= 0x90) good = false;
    }
    if (good) {
      s.valid++;
      i += need + 1;
    } else {
      s.bad++;
      i++;
    }
  }
  return s;
}

// A window's own encoding: us-ascii, utf-8, the legacy charset, or null when no legacy charset names its bytes.
function classify(scan: Scan, legacy: string): string | null {
  if (!scan.high || (scan.valid === 0 && scan.bad === 0)) return "us-ascii";
  if (scan.bad === 0 || scan.valid >= scan.bad) return "utf-8";
  if (scan.nul > 0 || scan.undefinedBytes > 0) return null;
  return legacy;
}

const LEGACY = /^(?:windows-125\d|iso-8859-\d+|latin1|koi8-[ru])$/;

/** The encoding a source declared, when it is one read here: a legacy charset under the name it was declared by where
 * that is its own, and else, as for `cp1251`, under the platform's name for it; UTF-8, UTF-16 or `us-ascii`; or null.
 * The platform reads `ascii` as windows-1252, which its source did not say. */
export function declaredEncoding(declared: string | null | undefined): string | null {
  if (typeof declared !== "string") return null;
  const label = declared.trim().toLowerCase();
  if (/^(?:us-)?ascii$/.test(label)) return "us-ascii";
  const known = decoder(label)?.encoding.toLowerCase() ?? null;
  if (known === null) return null;
  if (LEGACY.test(label)) return label;
  return LEGACY.test(known) || /^utf-(?:8|16le|16be)$/.test(known) ? known : null;
}

const legacyOf = (declared: string | null): string | null =>
  declared !== null && LEGACY.test(declared) ? declared : null;

/** The charset of text that is not UTF-8: the one its source declared, else windows-1252. */
const legacyLabel = (declared: string | null): string => legacyOf(declared) ?? "windows-1252";

/** The encodings of a body told by its byte-order mark, its layout and what its source declared. */
export const encodingsOf = (bom: Bom | null, utf16: string | null, declared: string | null): Encodings => ({
  bom,
  utf16,
  legacy: legacyLabel(declared),
  declared,
});

// The byte transport: each byte one code unit U+0000-U+00FF, so the grid is found whatever the high bytes mean.
function transport(b: Uint8Array): string {
  let out = "";
  for (let i = 0; i < b.length; i += 8192) out += String.fromCharCode(...b.subarray(i, i + 8192));
  return out;
}

function untransport(s: string): Uint8Array {
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

// ---- the delimiter ----

/** What one window says of the delimiter, from its complete records. */
export type Decision = {
  readonly delimiter: number | null;
  readonly name: DelimiterName | null;
  readonly records: number;
  readonly undetermined: DelimiterCode | null;
};

/* The per-candidate counts of the complete records of `text`, up to `DELIMITER_RECORDS`: a quote opens only at the
   start of a field, a quoted line break stays in its record, CR, LF and CRLF end one, a blank line is no record, and
   the last fragment is not complete. A window that does not begin a record skips to the first break. */
function recordCounts(text: string, first: boolean): number[][] {
  const n = text.length;
  const recs: number[][] = [];
  let i = 0;
  if (!first) {
    while (i < n && text.charCodeAt(i) !== 10 && text.charCodeAt(i) !== 13) i++;
    if (i < n) {
      if (text.charCodeAt(i) === 13 && text.charCodeAt(i + 1) === 10) i++;
      i++;
    }
  }
  let rec = [0, 0, 0, 0];
  let inQuotes = false;
  let atStart = true;
  let any = false;
  for (; i < n && recs.length < DELIMITER_RECORDS; i++) {
    const c = text.charCodeAt(i);
    if (inQuotes) {
      if (c === 34) {
        if (text.charCodeAt(i + 1) === 34) i++;
        else inQuotes = false;
      }
      continue;
    }
    if (c === 34 && atStart) {
      inQuotes = true;
      atStart = false;
      any = true;
      continue;
    }
    const k = DELIMITERS.findIndex((d) => d.ch === c);
    if (k >= 0) {
      rec[k] = (rec[k] ?? 0) + 1;
      atStart = true;
      any = true;
    } else if (c === 10 || c === 13) {
      if (c === 13 && text.charCodeAt(i + 1) === 10) i++;
      if (any) recs.push(rec);
      rec = [0, 0, 0, 0];
      atStart = true;
      any = false;
    } else {
      atStart = false;
      any = true;
    }
  }
  return recs;
}

/** One window's delimiter: the one candidate present on a majority of its records, the modal count breaking a tie.
 * `first` says that the window begins a record. */
export function decideDelimiter(text: string, first: boolean): Decision {
  const recs = recordCounts(text, first);
  const records = recs.length;
  if (records < 2) return { delimiter: null, name: null, records, undetermined: "delimiter-too-few-records" };
  const consistent: { ch: number; name: DelimiterName; modalRecords: number }[] = [];
  for (const [j, d] of DELIMITERS.entries()) {
    const seen = new Map<number, number>();
    for (const r of recs) seen.set(r[j] ?? 0, (seen.get(r[j] ?? 0) ?? 0) + 1);
    let best = 0;
    let bestN = 0;
    let present = 0;
    for (const [count, times] of seen) {
      if (count < 1) continue;
      present += times;
      if (times > bestN || (times === bestN && count > best)) {
        best = count;
        bestN = times;
      }
    }
    if (present * 2 > records) consistent.push({ ch: d.ch, name: d.name, modalRecords: bestN });
  }
  let pick = consistent;
  if (pick.length > 1) {
    const top = Math.max(...pick.map((d) => d.modalRecords));
    const lead = pick.filter((d) => d.modalRecords === top);
    if (lead.length === 1) pick = lead;
  }
  const one = pick.length === 1 ? pick[0] : undefined;
  if (one !== undefined) return { delimiter: one.ch, name: one.name, records, undetermined: null };
  return {
    delimiter: null,
    name: null,
    records,
    undetermined: pick.length > 1 ? "delimiter-tied" : "delimiter-none-consistent",
  };
}

/** One 8-bit window decided on its own bytes: its encoding (null when no legacy charset names them), its delimiter, and
 * its text in the byte transport. `after` is the bytes that follow it, enough to finish a character it cuts. */
export function decideWindow(
  bytes: Uint8Array,
  after: Uint8Array,
  first: boolean,
  legacy: string,
): { readonly text: string; readonly encoding: string | null; readonly decision: Decision } {
  const text = transport(bytes);
  return { text, encoding: classify(scanBytes(bytes, first, after), legacy), decision: decideDelimiter(text, first) };
}

// ---- the file's dialect ----

/** A window as it was decided: its byte offset, its encoding and its delimiter. */
export type Decided = {
  readonly at: number;
  readonly encoding: string | null;
  readonly decision: Omit<Decision, "name">;
};

/** The encodings of a body: the one its byte-order mark states, UTF-16 told by its layout or its declared charset, and
 * the charset of what is not UTF-8; and the encoding its source declared, null for none. */
export type Encodings = {
  readonly bom: Bom | null;
  readonly utf16: string | null;
  readonly legacy: string;
  readonly declared: string | null;
};

/** The file's dialect: the encoding by the majority of its non-ASCII windows, the delimiter by the majority of the
 * windows that decided one. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export function dialectOf(
  windows: readonly Decided[],
  { bom, utf16, legacy, declared }: Encodings,
): Omit<Dialect, "undecodable" | "undecodableShare"> {
  let encoding: string | null;
  let assumed = true;
  if (bom !== null) {
    encoding = bom.encoding;
    assumed = false;
  } else if (utf16 !== null) encoding = utf16;
  else {
    const tally = new Map<string | null, number>();
    for (const w of windows) if (w.encoding !== "us-ascii") tally.set(w.encoding, (tally.get(w.encoding) ?? 0) + 1);
    if (tally.size === 0) encoding = "us-ascii";
    else {
      let best: string | null = null;
      let bestN = -1;
      for (const e of ["utf-8", legacy, null]) {
        const n = tally.get(e) ?? 0;
        if (n > bestN) {
          best = e;
          bestN = n;
        }
      }
      encoding = best;
    }
  }
  // Text that is ASCII throughout is what every declaration read here says of it.
  if (declared !== null && (declared === encoding || encoding === "us-ascii")) assumed = false;
  const delimTally = new Map<number, number>();
  for (const w of windows)
    if (w.decision.delimiter !== null)
      delimTally.set(w.decision.delimiter, (delimTally.get(w.decision.delimiter) ?? 0) + 1);
  let pick = windows[0];
  if (delimTally.size > 0) {
    let bestN = 0;
    for (const w of windows) {
      const d = w.decision.delimiter;
      if (d !== null && (delimTally.get(d) ?? 0) > bestN) {
        pick = w;
        bestN = delimTally.get(d) ?? 0;
      }
    }
  } else for (const w of windows) if (pick !== undefined && w.decision.records > pick.decision.records) pick = w;
  const decided = pick?.decision ?? { delimiter: null, records: 0, undetermined: null };
  const disagree: number[] = [];
  for (const w of windows) {
    const encDiffers = utf16 === null && w.encoding !== "us-ascii" && w.encoding !== encoding;
    const delimDiffers =
      decided.delimiter !== null && w.decision.delimiter !== null && w.decision.delimiter !== decided.delimiter;
    if (encDiffers || delimDiffers) disagree.push(w.at);
  }
  return {
    encoding,
    assumed,
    disagree,
    delimiter: DELIMITERS.find((d) => d.ch === decided.delimiter)?.name ?? null,
    delimiterUndetermined: decided.delimiter === null ? decided.undetermined : null,
  };
}

// ---- the record walk ----

type Record = { readonly fields: string[]; readonly window: number; readonly wide: number };

/** RFC 4180 as producers write it, fed in pieces that may end anywhere: a quote opens only at the start of a field (so
 * `12" pipe` is an ordinary field); inside quotes `""` is one quote and CR, LF and the delimiter are literal; CR, LF
 * or CRLF outside quotes ends a record. While no delimiter is decided, a record is one field, and `wide` counts the
 * most fields any candidate would give it, so the column limit still judges it. Places are counted in the code units
 * fed, from `start`; a quote at a place among `literal` opens nothing and is text. */
export class RecordWalk {
  private delim = -1;
  private fields: string[] = [];
  private field = "";
  private inQuotes = false;
  private atStart = true;
  private started = false;
  private quotePending = false;
  private skipLF = false;
  private candidates = [0, 0, 0, 0];
  /** The record number the open quote began in, when the text ended inside quotes. */
  openAt: number | null = null;
  /** The place of the quote last opened. */
  quoteAt = 0;
  // The place of the text being fed.
  private base: number;
  private readonly onRecord: (fields: string[], wide: number, end: number) => void;
  private readonly literal: ReadonlySet<number>;
  /** `onRecord` is told each record's fields and the place after its terminator, less the LF of a CRLF that a piece's
   * end divides. `afterCR` says that a CR ended the record before `start`. */
  constructor(
    onRecord: (fields: string[], wide: number, end: number) => void,
    start = 0,
    afterCR = false,
    literal: ReadonlySet<number> = new Set(),
  ) {
    this.onRecord = onRecord;
    this.base = start;
    this.skipLF = afterCR;
    this.literal = literal;
  }
  /** Whether a quote is open. */
  get open(): boolean {
    return this.inQuotes && !this.quotePending;
  }
  /** Whether the text fed ends with a quote that closes the open one, unless another follows it. */
  get pending(): boolean {
    return this.quotePending;
  }
  setDelimiter(d: number | null): void {
    this.delim = d ?? -1;
  }
  private endField(): void {
    this.fields.push(this.field);
    this.field = "";
  }
  private endRecord(end: number): void {
    this.endField();
    const wide = this.delim < 0 ? Math.max(...this.candidates) + 1 : 0;
    const fields = this.fields;
    this.fields = [];
    this.candidates = [0, 0, 0, 0];
    this.started = false;
    this.atStart = true;
    this.onRecord(fields, wide, end);
  }
  feed(text: string, recordNumber: () => number): void {
    const base = this.base;
    this.base += text.length;
    const n = text.length;
    let i = 0;
    let run = 0;
    if (this.quotePending) {
      if (n === 0) return;
      this.quotePending = false;
      if (text.charCodeAt(0) === 34) {
        this.field += '"';
        i = run = 1;
      } else this.inQuotes = false;
    } else if (this.skipLF) {
      if (n === 0) return;
      this.skipLF = false;
      if (text.charCodeAt(0) === 10) i = run = 1;
    }
    for (; i < n; i++) {
      const c = text.charCodeAt(i);
      if (this.inQuotes) {
        if (c !== 34) continue;
        this.field += text.slice(run, i);
        if (i + 1 >= n) {
          this.quotePending = true;
          run = n;
          break;
        }
        if (text.charCodeAt(i + 1) === 34) {
          this.field += '"';
          i++;
        } else this.inQuotes = false;
        run = i + 1;
        continue;
      }
      if (c === 34 && this.atStart && !this.literal.has(base + i)) {
        this.inQuotes = true;
        this.quoteAt = base + i;
        this.openAt = recordNumber();
        this.atStart = false;
        this.started = true;
        run = i + 1;
        continue;
      }
      if (this.delim < 0) {
        const k = DELIMITERS.findIndex((d) => d.ch === c);
        if (k >= 0) this.candidates[k] = (this.candidates[k] ?? 0) + 1;
      }
      if (c === this.delim) {
        this.field += text.slice(run, i);
        this.endField();
        run = i + 1;
        this.atStart = true;
        this.started = true;
        continue;
      }
      if (c === 13 || c === 10) {
        this.field += text.slice(run, i);
        if (c === 13) {
          if (i + 1 >= n) this.skipLF = true;
          else if (text.charCodeAt(i + 1) === 10) i++;
        }
        run = i + 1;
        this.endRecord(base + run);
        continue;
      }
      this.atStart = false;
      this.started = true;
    }
    if (run < n && !this.quotePending) this.field += text.slice(run, n);
  }
  /** Ends the walk: a trailing fragment with no terminator is a record; an empty one is the terminator before it.
   * A quote that is the text's last character closes its field. Answers false when a quote is still open. */
  end(): boolean {
    if (this.open) return false;
    if (this.started || this.field !== "" || this.fields.length > 0) this.endRecord(this.base);
    return true;
  }
}

// ---- reading a body ----

type Window = Decided & { used: number | null };

/** Reads a delimited body whole, or refuses. */
// canon:k7fhyb — A format with no identifying bytes is claimed from its declared type alone, and a CSV with none is undetermined
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
// canon:mnhdeq — Where an encoding is undetermined, the grid is kept and only the cells holding an undecodable byte are undetermined
// canon:9rdt90 — A source that cannot be read to its end is refused, and a short table is never made
export function readDelimited(b: Uint8Array, charset: string | null | undefined): CellsRead | CellsRefusal {
  if (b.length === 0) return { ok: false, code: "empty", at: null, extent: null, sheets: null };
  for (const sig of BINARY_SIGNATURES)
    if (sig.every((x, i) => b[i] === x))
      return { ok: false, code: "not-delimited", at: null, extent: null, sheets: null };
  const bom = readBom(b);
  if (bom === "utf-32") return { ok: false, code: "encoding-unsupported", at: null, extent: null, sheets: null };
  const bomBytes = bom?.bytes ?? 0;
  const bytesBound = readBounds.csv.bytes;
  if (b.length - bomBytes > bytesBound.standard)
    return overLimit(bytesBound.key, bytesBound.standard, b.length - bomBytes);
  const sniffed = bom === null ? sniffUtf16(b.subarray(0, 8192)) : null;
  const utf16 = bom !== null && bom.encoding !== "utf-8" ? bom.encoding : sniffed;
  const encodings = encodingsOf(bom, utf16, declaredEncoding(charset));
  const { legacy } = encodings;
  const W = WINDOW_BYTES;
  const nWin = Math.max(1, Math.ceil((b.length - bomBytes) / W));
  const span = (k: number): [number, number] => [bomBytes + k * W, Math.min(b.length, bomBytes + (k + 1) * W)];

  // Each window's encoding and delimiter, decided from its own bytes.
  const windows: Window[] = [];
  const texts: string[] = [];
  const stream: Decoder | null = utf16 === null ? null : decoder(utf16);
  if (utf16 !== null && stream === null)
    return { ok: false, code: "encoding-unsupported", at: null, extent: null, sheets: null };
  for (let k = 0; k < nWin; k++) {
    const [lo, hi] = span(k);
    const sub = b.subarray(lo, hi);
    if (stream !== null && utf16 !== null) {
      const text = stream.decode(sub, { stream: hi < b.length });
      windows.push({ at: lo, encoding: utf16, decision: decideDelimiter(text, k === 0), used: null });
      texts.push(text);
    } else {
      const { text, encoding, decision } = decideWindow(sub, b.subarray(hi, hi + 3), k === 0, legacy);
      windows.push({ at: lo, encoding, decision, used: null });
      texts.push(text);
    }
  }
  let last: number | null = null;
  for (const [k, w] of windows.entries()) {
    w.used = w.decision.delimiter ?? last;
    for (let j = k + 1; w.used === null && j < Math.min(nWin, k + 1 + LOOKAHEAD_WINDOWS); j++)
      w.used = windows[j]?.decision.delimiter ?? null;
    if (w.decision.delimiter !== null) last = w.decision.delimiter;
  }

  // The records, each with the window it ended in, within the row and column limits.
  const rowsBound = readBounds.csv.rows;
  const records: Record[] = [];
  let refused: CellsRefusal | null = null;
  let current = 0;
  const walk = new RecordWalk((fields, wide) => {
    if (refused !== null) return;
    const columns = Math.max(fields.length, wide);
    if (columns > GRID_COLUMNS) refused = overLimit(readBounds.sheet.columns.key, GRID_COLUMNS, columns);
    else if (records.length + 1 > rowsBound.standard)
      refused = overLimit(rowsBound.key, rowsBound.standard, records.length + 1);
    else records.push({ fields, window: current, wide });
  });
  for (const [k, w] of windows.entries()) {
    current = k;
    walk.setDelimiter(w.used);
    walk.feed(texts[k] ?? "", () => records.length + 1);
    texts[k] = "";
    if (refused !== null) return refused;
  }
  if (!walk.end()) return { ok: false, code: "quote-unclosed", at: walk.openAt, extent: null, sheets: null };
  if (refused !== null) return refused;

  const found = dialectOf(windows, encodings);
  const readEncoding = (w: Window | undefined): string | null =>
    utf16 ?? (w?.encoding !== null && w?.encoding !== "us-ascii" ? (w?.encoding ?? null) : found.encoding);

  // A UTF-16 body that is not valid UTF-16 spoils the fields holding a replacement character.
  let invalidUtf16 = false;
  if (utf16 !== null) {
    const strict = decoder(utf16, true);
    try {
      strict?.decode(b.subarray(bomBytes));
    } catch {
      invalidUtf16 = true;
    }
  }

  // The cells, each field decoded on its own under its record's window; a legacy decoder is made once per reading.
  const legacyDecoders = new Map<string, Decoder | null>();
  const cellsBound = readBounds.table.cells;
  const rows: (string | null)[][] = [];
  const rowNumbers: number[] = [];
  const undetermined: CellUndetermined[] = [];
  let width = 0;
  let slots = 0;
  let fieldsSeen = 0;
  for (const [i, r] of records.entries()) {
    const enc = readEncoding(windows[r.window]);
    const row: (string | null)[] = [];
    let holds = false;
    for (const [j, f] of r.fields.entries()) {
      if (f === "") {
        row.push(null);
        continue;
      }
      holds = true;
      fieldsSeen++;
      const v = fieldValue(f, utf16 !== null, invalidUtf16, enc, legacyDecoders);
      if (typeof v === "string") row.push(v);
      else {
        row.push(null);
        undetermined.push({ row: i + 1, column: j + 1, code: v.code });
      }
    }
    if (!holds) continue;
    slots += row.length;
    if (slots > cellsBound.standard) return overLimit(cellsBound.key, cellsBound.standard, slots);
    rows.push(row);
    rowNumbers.push(i + 1);
    if (row.length > width) width = row.length;
  }
  const dialect: Dialect = {
    ...found,
    undecodable: undetermined.length,
    undecodableShare: fieldsSeen === 0 ? 0 : undetermined.length / fieldsSeen,
  };
  return {
    ok: true,
    format: "delimited",
    rows,
    rowNumbers,
    firstColumn: 1,
    width,
    undetermined,
    typed: [],
    numbers: rows.map(() => []),
    dialect,
  };
}

const UTF8_FATAL = decoder("utf-8", true);

/** One field's text, or why it has none: transport code units for an 8-bit body, decoded text for UTF-16. */
export function fieldValue(
  field: string,
  isUtf16: boolean,
  invalidUtf16: boolean,
  enc: string | null,
  legacyDecoders: Map<string, Decoder | null>,
): string | { readonly code: CellUndeterminedCode } {
  if (isUtf16) return invalidUtf16 && field.includes("\uFFFD") ? { code: "invalid-utf16" } : field;
  let ascii = true;
  for (let i = 0; i < field.length && ascii; i++) if (field.charCodeAt(i) >= 0x80) ascii = false;
  if (ascii) return field;
  if (enc === null) return { code: "encoding-undetermined" };
  if (enc === "us-ascii") return { code: "not-us-ascii" };
  const bytes = untransport(field);
  if (enc === "utf-8") {
    try {
      return UTF8_FATAL?.decode(bytes) ?? { code: "invalid-utf8" };
    } catch {
      return { code: "invalid-utf8" };
    }
  }
  let legacy = legacyDecoders.get(enc);
  if (legacy === undefined) {
    legacy = decoder(enc);
    legacyDecoders.set(enc, legacy);
  }
  return legacy === null ? { code: "encoding-undetermined" } : legacy.decode(bytes);
}
