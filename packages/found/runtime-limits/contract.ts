import * as ledger from "./src/byte-ledger.ts";
import * as bounds from "./src/read-bounds.ts";
import * as meter from "./src/work-meter.ts";

/** One label's count on a work meter: how many blocks ran under it and the bytes they declared. */
export type WorkSegment = { readonly calls: number; readonly bytes: number };

/** A fixed reading of a work meter: totals over every label and a copy of each label's count. It holds no duration. */
export type WorkReport = {
  readonly workCalls: number;
  readonly workBytes: number;
  readonly segments: Readonly<Record<string, WorkSegment>>;
};

// canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
/** Counts the compute a piece of work does, by label, in calls and bytes. */
export interface WorkMeter {
  /**
   * Counts one call under `label`, adding `bytes` when it is a finite number, then runs `fn` and returns its result.
   * The call is counted before `fn` runs, so a block that throws is counted and its error passes through unchanged.
   */
  sync<T>(label: string, fn: () => T, bytes?: number): T;
  /** As `sync`, for an await that is compute rather than I/O (a digest is one); resolves to `fn`'s value. */
  cpuAwait<T>(label: string, fn: () => T | PromiseLike<T>, bytes?: number): Promise<T>;
  /** A reading of the meter now: a copy, unchanged by later counting and changing nothing in the meter. */
  report(): WorkReport;
}

// canon:0c8ee4 — The clock does not move during synchronous work, only at the next await, so a Worker cannot time its own compute
/** Makes a new work meter with no counts, independent of every other. */
export const makeMeter: () => WorkMeter = meter.makeMeter;

/** What a CPU probe is given. */
export type ProbeOptions = {
  /**
   * Called and awaited after each completed step with the step's number and the milliseconds elapsed since the probe
   * began; it must write durably, since a probe killed mid-step leaves only its last checkpoint. A throw or rejection
   * ends the probe with that error.
   */
  readonly checkpoint: (step: number, elapsedMs: number) => void | PromiseLike<void>;
  /** The clock, in milliseconds. */
  readonly now: () => number;
  /** The step to resume after; 0 when left out. */
  readonly startStep?: number;
  /** The last step to run; 40 when left out. */
  readonly maxStep?: number;
  /** The fixed busy-work of one step, in iterations; 2,000,000 when left out. */
  readonly iterationsPerStep?: number;
  /** The elapsed milliseconds at which the probe stops after the step that reaches them; 20,000 when left out. */
  readonly budgetMs?: number;
};

/** How a probe that returned came to stop: its budget reached after a step, or its last step run. */
export type ProbeEnd = "budget_reached" | "max_step_reached";

/** A probe's outcome: the last step completed (an absolute step number), the elapsed time it checkpointed, and why it stopped. */
export type ProbeResult = { readonly completed: number; readonly elapsedMs: number; readonly end: ProbeEnd };

// canon:hvkc0q — Past its CPU limit an invocation is ended at once, with no chance to record anything; an ended alarm is retried with a fresh budget
/**
 * Finds the CPU ceiling in reference iterations: from `startStep`, runs one step of fixed busy-work, reads the
 * clock and awaits the checkpoint, and repeats until the budget is reached or `maxStep` is run. The clock is read
 * once at the start and once per step, and no step starts while a checkpoint is pending.
 */
export const cpuProbe: (options: ProbeOptions) => Promise<ProbeResult> = meter.cpuProbe;

/** Counts the backing bytes a reader holds (buffers, ranges, decoded copies), by tag. */
export interface ByteLedger {
  /** Adds `n` bytes under `tag`. `n` is a non-negative safe integer; anything else is a defect and throws. */
  hold(n: number, tag: string): void;
  /** Takes up to `n` bytes off `tag`, never below what that tag holds. `n` as for `hold`. */
  release(n: number, tag: string): void;
  /** The most held at once since the ledger was made. */
  peak(): number;
  /** The bytes held now, over every tag; a buffer never released stays here after its work ends. */
  held(): number;
}

/** Makes a new byte ledger holding nothing, its counts kept in the ledger alone. */
export const byteLedger: () => ByteLedger = ledger.byteLedger;

/** The platform's figures the accounting rests on, in bytes or milliseconds as named. */
export type PlatformFigures = {
  // canon:pwc60v — A Worker has a 128 MB memory ceiling
  // canon:bxy03v — An isolate was measured to hold about 248 MiB of buffers before it was ended, more than the documented 128 MB
  /**
   * The memory one isolate may use: the documented 128 MB, budgeted against rather than the larger figure measured,
   * since an isolate is shared by several storage objects and one object's overrun ends its siblings' work.
   */
  readonly isolateMemoryBytes: number;
  /**
   * The memory an idle isolate already uses: Civicsmith's own measurement of the old bundle's idle, not a platform
   * figure, to be measured again on the new bundle.
   */
  readonly idleBytes: number;
  // canon:z6j3h0 — An invocation's CPU limit is about 30 seconds by default, and 300,000 ms when configured
  /** The CPU time one invocation may use: 300,000 ms is the configured limit, which the Worker's configuration must set. */
  readonly cpuMs: number;
  // canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
  /** The most bytes written to storage in one batch. */
  readonly landBatchBytes: number;
  // canon:zhq3qn — A request body of at most 100 MiB, framing included, reaches a Worker through its own address, as measured
  /** The largest request body the platform accepts, framing included. */
  readonly requestBodyMax: number;
};

// canon:pwc60v — A Worker has a 128 MB memory ceiling
// canon:bxy03v — An isolate was measured to hold about 248 MiB of buffers before it was ended, more than the documented 128 MB
// canon:z6j3h0 — An invocation's CPU limit is about 30 seconds by default, and 300,000 ms when configured
// canon:9pdsr5 — A storage object lands about 1 MB of rows in tens of milliseconds, and every write holds its other requests until it ends
// canon:zhq3qn — A request body of at most 100 MiB, framing included, reaches a Worker through its own address, as measured
/** The platform's figures, frozen. */
export const platformFigures: PlatformFigures = ledger.platformFigures;

// canon:pwc60v — A Worker has a 128 MB memory ceiling
/**
 * The old-space cap, in whole megabytes and never below 0, for a capped child holding `heldMb` megabytes of backing
 * bytes: the isolate's memory less the idle figure less `heldMb`, so 100 held answers 0 and such a range is read in
 * the background. A negative or non-finite `heldMb` is a defect and throws.
 */
export const capFor: (heldMb: number) => number = ledger.capFor;

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
/**
 * One reading ceiling: the published `standard`, the `alpha` inline figure, and the `protective` limit against files
 * no ordinary program produces; `key` is the limit's code.
 */
export type BoundRow<Key extends string = BoundKey> = {
  /** The published limit: only a file over it is refused, with its size and this limit. */
  readonly standard: number;
  /**
   * The most read inline in a Worker now, never a refusal: a file above it and within the standard is read in the
   * background.
   */
  readonly alpha: number;
  readonly protective: number;
  readonly key: Key;
};

/**
 * Every ceiling the table keeps: each kind of reading, with the names of its ceilings. Byte figures are bytes,
 * `_chars` figures characters, `_ms` and `ms` milliseconds, `pages` and `_pages` pages; the rest are counts.
 */
export type BoundNames = {
  readonly text: "bytes" | "rows" | "request_bytes";
  readonly csv: "bytes" | "rows";
  readonly tsv: "bytes" | "rows";
  readonly json: "bytes" | "rows";
  readonly xml: "bytes" | "rows" | "tag";
  readonly archive:
    | "uploaded_bytes"
    | "unpacked_bytes"
    | "depth"
    | "ratio"
    | "members"
    | "directory"
    | "name"
    | "member_bytes"
    /** The memory the windows of one archive's decoder take together. */
    | "window_bytes";
  readonly pdf:
    | "bytes"
    | "worker_bytes"
    | "need_mb"
    | "page_content"
    /** What one picture of a PDF comes to once its stream is inflated. */
    | "picture_stream"
    | "object_stream"
    | "cmap"
    | "embedded_file"
    | "objects"
    | "direct_object"
    | "operands"
    | "tree_depth"
    | "bfrange_codes"
    | "xmp"
    | "request_bytes"
    | "xref_links"
    | "form_depth"
    | "destination_hops"
    | "reference_hops"
    | "cmap_ranges"
    | "image_placements"
    /** The links one range of a PDF gathers before it ends. */
    | "range_links"
    | "info_string"
    /** What one object of a PDF may weigh in memory once it is parsed, and what a walk holds of several together. */
    | "object_weight"
    /** What one part of a reading of a PDF may read, over and over, beside what its length allows it. */
    | "work_bytes";
  readonly image:
    | "pixels"
    | "edge"
    | "chunks"
    | "row_stride"
    | "cover_bytes"
    | "picture_frame"
    | "working_set"
    /** What the bitmaps of a JBIG2 picture that live at once come to, a byte a point. */
    | "bitmaps"
    | "retained_objects"
    | "picture_source"
    | "rows_pixels"
    | "areas";
  readonly ocr: "frame_bytes" | "picture_edge";
  /**
   * How a document is read a piece at a time; none refuses a document. `window_bytes`: the bytes of a plain text, JSON,
   * XML, web page or delimited file read at once. `unit_chars`: the most characters one unit of text holds before it is
   * carried as consecutive runs. `piece_bytes` and `piece_units`: the most unit text and units one piece answers.
   * `pdf_range_pages` and `pdf_range_bytes`: the most pages of a PDF, and of their decoded content, one piece reads.
   * `ocr_pages`: the most pages one invocation asks the OCR worker for. `batch_units`: the most units landed in one
   * transaction, beside `platformFigures.landBatchBytes`. `answer_bytes`: the unit text one answer to a member carries.
   * `answer_cells`: the typed cells one answer carries. `page_tokens`: the most tags and texts of a web page kept to tell
   * its content from its furniture, over which it is read whole with its furniture. `page_names`: the most names of
   * elements told apart there. `page_tag`: the most characters of a web page's tag that are read.
   */
  readonly reading:
    | "window_bytes"
    | "unit_chars"
    | "piece_bytes"
    | "piece_units"
    | "pdf_range_pages"
    | "pdf_range_bytes"
    | "ocr_pages"
    | "batch_units"
    | "answer_bytes"
    | "answer_cells"
    | "page_tokens"
    | "page_names"
    | "page_tag";
  readonly render: "safe_view_bytes" | "safe_view_pages" | "dom_bytes";
  readonly capture:
    | "keep_bytes"
    | "profile_text_bytes"
    | "part_count"
    | "part_budget_bytes"
    | "stylesheet_depth"
    | "reuse_age_ms";
  readonly document: "clean_bytes" | "part_bytes" | "pages";
  readonly file_safety: "grade_read" | "ods_declared";
  readonly content: "held_text_chars" | "kind_scan_pages";
  readonly table: "bytes" | "cells";
  readonly provenance: "part_verify_bytes";
  readonly acquisition: "odf_digest_bytes" | "large_fetch_bytes";
  readonly case: "copy_now_bytes";
  readonly monitoring: "docket_read_bytes";
  /** `sitemap_entries`: the most entries one sitemap, or one index of sitemaps, is read with. */
  readonly following: "portal_parse_bytes" | "sitemap_entries";
  readonly office: /** A DOCX, PPTX, ODT or ODP file's own size. */
    | "bytes"
    | "entries"
    | "retained_objects"
    | "text_bytes"
    | "streamed_text_bytes"
    | "decoded_chars"
    | "structural_part_bytes"
    | "piece_chars";
  readonly scan:
    | "max_bytes"
    | "time_ms"
    | "embedded_pe"
    | "html_normalize"
    | "script_normalize"
    | "zip_type_rcg"
    | "partitions"
    | "icons_pe";
  readonly sheet: "columns" | "cell_chars" | "cell_kept_chars" | "sheets";
  readonly xlsx: "declared_text";
  readonly ods: "content_xml" | "repeat_units";
  readonly workbook: "cells" | "bytes" | "cells_json_bytes";
  readonly sheet_worker: "cells" | "bytes" | "memory_bytes" | "ms";
};

/** A kind of reading that keeps ceilings. */
export type BoundKind = keyof BoundNames;

/** The names of the ceilings a kind keeps. */
export type BoundName<K extends BoundKind> = BoundNames[K];

/** A ceiling, named by its kind and name; only rows that exist type-check. */
export type BoundRef = { [K in BoundKind]: { [N in BoundName<K>]: [kind: K, name: N] }[BoundName<K>] }[BoundKind];

/** A ceiling's code: `limit.<kind>.<name>`. */
export type BoundKey = { [K in BoundKind]: { [N in BoundName<K>]: `limit.${K}.${N}` }[BoundName<K>] }[BoundKind];

/** What a reader says of a size it measured against a ceiling: the size, the inline figure and the ceiling's code. */
export type BoundStatement = { readonly size: number; readonly bound: number; readonly key: BoundKey };

/** The whole table of reading ceilings: every kind, each ceiling's row under its name. */
export type ReadBoundsTable = {
  readonly [K in BoundKind]: { readonly [N in BoundName<K>]: BoundRow<`limit.${K}.${N}`> };
};

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
/**
 * Every reading ceiling, by kind and name, deeply frozen. Byte figures count a megabyte as 1,048,576 bytes. JSON and
 * XML are text, at its 100 MB.
 */
export const readBounds: ReadBoundsTable = bounds.readBounds;

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:pwc60v — A Worker has a 128 MB memory ceiling
/**
 * A ceiling's inline figure, the most a Worker reads inline and never a refusal: a size above it and within the
 * standard is read in the background. For the light kinds (text, csv, tsv, json, xml) it is the standard up to 50 MB
 * (52,428,800 bytes), a figure to be set from the byte ledger once measured on the new bundle; for every other kind
 * the alpha.
 */
export const boundOf: (...ref: BoundRef) => number = bounds.boundOf;

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
/**
 * The statement of `size` against the named ceiling's inline figure, which decides reading in the background; never
 * a refusal, which states the size against the row's standard.
 */
export const statement: (...args: [...BoundRef, size: number]) => BoundStatement = bounds.statement;

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
/**
 * The ceiling on reading a document of `kind` whole: PDF, CSV and text each their own `bytes` row, any other kind or
 * none the PDF row.
 */
export const wholeReadRow: (kind: string | undefined) => BoundRef = bounds.wholeReadRow;
