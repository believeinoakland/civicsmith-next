import type { BoundRow, BoundStatement, ReadBoundsTable } from "../contract.ts";

// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
const kib = 1024;
const mib = 1_048_576;
const gib = 1_073_741_824;
const mb50 = 52_428_800;
const mb100 = 104_857_600;

// The light kinds are read inline at their standard, never above 50 MB; every other kind answers its alpha figure.
// Either is only the inline bound: a file above it and within its standard is read in the background, never refused.
const lightKinds: readonly string[] = Object.freeze(["text", "csv", "tsv", "json", "xml"]);
// canon:pwc60v — A Worker has a 128 MB memory ceiling
// To be set from the byte ledger once measured on the new bundle.
const lightInline = mb50;

type Key<K extends string, N extends string> = `limit.${K}.${N}`;

function row<K extends string, N extends string>(
  standard: number,
  alpha: number,
  protective: number,
  key: Key<K, N>,
): BoundRow<Key<K, N>> {
  return { standard, alpha, protective, key };
}

// One figure in all three columns.
function same<K extends string, N extends string>(n: number, kind: K, name: N): BoundRow<Key<K, N>> {
  return row(n, n, n, `limit.${kind}.${name}`);
}

// A heavy kind's whole-file row: the standard is the kind's published limit, or the alpha where that is above it.
function heavy<K extends string, N extends string>(
  alpha: number,
  publishedLimit: number,
  kind: K,
  name: N,
): BoundRow<Key<K, N>> {
  const standard = Math.max(alpha, publishedLimit);
  return row(standard, alpha, standard, `limit.${kind}.${name}`);
}

function light<K extends string>(kind: K, alphaBytes: number, standardBytes: number) {
  return {
    bytes: row(standardBytes, alphaBytes, standardBytes, `limit.${kind}.bytes`),
    rows: same(1_048_576, kind, "rows"),
  };
}

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
const table: ReadBoundsTable = {
  text: {
    ...light("text", 24 * mib, mb100),
    // The most of a stored document other than a PDF that a member's request reads inline; above it the reading
    // is deferred, never refused.
    request_bytes: same(3 * mib, "text", "request_bytes"),
  },
  csv: light("csv", 17 * mib, mb50),
  tsv: light("tsv", 24 * mib, mb50),
  json: light("json", 24 * mib, mb100),
  xml: { ...light("xml", 24 * mib, mb100), tag: same(64 * kib, "xml", "tag") },
  archive: {
    uploaded_bytes: row(524_288_000, 256 * mib, 524_288_000, "limit.archive.uploaded_bytes"),
    unpacked_bytes: row(2 * gib, 256 * mib, 2 * gib, "limit.archive.unpacked_bytes"),
    depth: same(3, "archive", "depth"),
    ratio: same(1100, "archive", "ratio"),
    members: same(10_000, "archive", "members"),
    directory: same(16 * mib, "archive", "directory"),
    name: same(4096, "archive", "name"),
    member_bytes: row(2 * gib, 256 * mib, 2 * gib, "limit.archive.member_bytes"),
    // A window is never larger than what it unpacks, so the standard is the unpacked limit's. Inline, it holds the
    // largest dictionary the usual tools choose unasked, and leaves an isolate room for one more while it grows.
    window_bytes: row(2 * gib, 32 * mib, 2 * gib, "limit.archive.window_bytes"),
  },
  pdf: {
    bytes: heavy(24 * mib, mb100, "pdf", "bytes"),
    worker_bytes: heavy(64 * mib, mb100, "pdf", "worker_bytes"),
    need_mb: same(100, "pdf", "need_mb"),
    // A page's content stands beside a string of it, or a form that it draws, and what is kept of the file: a fifth of a
    // Worker's memory, and seven times the largest of 1,327 real files.
    page_content: same(24 * mib, "pdf", "page_content"),
    picture_stream: same(64 * mib, "pdf", "picture_stream"),
    // 16 MiB refused a real government file's 18.55 MiB object stream.
    object_stream: same(32 * mib, "pdf", "object_stream"),
    cmap: same(mib, "pdf", "cmap"),
    embedded_file: same(64 * mib, "pdf", "embedded_file"),
    objects: same(2_000_000, "pdf", "objects"),
    direct_object: same(4 * mib, "pdf", "direct_object"),
    // What one object of a PDF may weigh in memory once it is parsed, however few bytes it is written in: an eighth of
    // a Worker's, since a page may lead to several at once, and seven times the heaviest of 1,388 real files.
    object_weight: same(16 * mib, "pdf", "object_weight"),
    operands: same(65_536, "pdf", "operands"),
    tree_depth: same(256, "pdf", "tree_depth"),
    bfrange_codes: same(65_536, "pdf", "bfrange_codes"),
    xmp: same(2 * mib, "pdf", "xmp"),
    // The most of a PDF one member request reads; above it the work is deferred, never refused.
    request_bytes: same(2 * mib, "pdf", "request_bytes"),
    // The structure of a file, each figure at or beyond what ordinary programs write: the links a cross-reference
    // chain is followed through, how deep Form XObjects are entered, the hops a named destination and a reference are
    // followed through, the arithmetic ranges one code map keeps once `bfrange_codes` is spent, and the image
    // placements one reading lists and the links one range gathers, each held as an answer.
    xref_links: same(64, "pdf", "xref_links"),
    form_depth: same(8, "pdf", "form_depth"),
    destination_hops: same(8, "pdf", "destination_hops"),
    reference_hops: same(64, "pdf", "reference_hops"),
    cmap_ranges: same(64, "pdf", "cmap_ranges"),
    image_placements: same(65_536, "pdf", "image_placements"),
    range_links: same(65_536, "pdf", "range_links"),
    // The most bytes of an information string (a title, a producer, a creator), and characters of an XMP title: a
    // reading by ranges states them again with every range.
    info_string: same(8192, "pdf", "info_string"),
    // What one part of a reading may read of a file however small, each part counted as often as it is read again: far
    // more than ordinary files need, whose length allows them more.
    work_bytes: same(32 * mib, "pdf", "work_bytes"),
  },
  image: {
    pixels: same(120_000_000, "image", "pixels"),
    edge: same(65_535, "image", "edge"),
    chunks: same(65_536, "image", "chunks"),
    row_stride: same(8 * mib, "image", "row_stride"),
    cover_bytes: heavy(32 * mib, mb50, "image", "cover_bytes"),
    picture_frame: same(4096 * 3072 * 3, "image", "picture_frame"),
    working_set: same(61_300_000, "image", "working_set"),
    // Two of a letter page's at 600 points an inch, its content and what is drawn on it, with a third of it to spare.
    bitmaps: same(84 * mib, "image", "bitmaps"),
    retained_objects: same(250_000, "image", "retained_objects"),
    picture_source: same(603_979_776, "image", "picture_source"),
    // 16384 x 12288 pixels, the largest photograph read by rows.
    rows_pixels: same(201_326_592, "image", "rows_pixels"),
    // The most areas one photo's cover takes: far more than a member marks, and few enough that the cover's work,
    // the bands of rows times the areas, stays small for any photo within the pixels ceiling.
    areas: same(1024, "image", "areas"),
  },
  ocr: {
    frame_bytes: heavy(61_300_000, mb50, "ocr", "frame_bytes"),
    picture_edge: same(4096, "ocr", "picture_edge"),
  },
  // How much of a document one step takes. Each figure sizes a step, so none refuses a document.
  reading: {
    window_bytes: same(mib, "reading", "window_bytes"),
    // A count of characters, not bytes.
    unit_chars: same(128 * kib, "reading", "unit_chars"),
    piece_bytes: same(2 * mib, "reading", "piece_bytes"),
    piece_units: same(4096, "reading", "piece_units"),
    // Measured on a 1,354-page volume in an object's memory: 100 pages take about 7 s, and weigh about 1.2 MB.
    pdf_range_pages: same(100, "reading", "pdf_range_pages"),
    pdf_range_bytes: same(1_300_000, "reading", "pdf_range_bytes"),
    // The platform states 32 Worker calls a request; 8 are left for the request's other calls.
    ocr_pages: same(24, "reading", "ocr_pages"),
    // A landed row was measured at about 0.28 ms, so 256 hold the object's other requests about 70 ms.
    batch_units: same(256, "reading", "batch_units"),
    answer_bytes: same(mib, "reading", "answer_bytes"),
    answer_cells: same(20_000, "reading", "answer_cells"),
    // Each token takes 12 bytes while a page is judged.
    page_tokens: same(2_000_000, "reading", "page_tokens"),
    page_names: same(4096, "reading", "page_names"),
    page_tag: same(64 * kib, "reading", "page_tag"),
  },
  render: {
    safe_view_bytes: same(32 * mib, "render", "safe_view_bytes"),
    safe_view_pages: same(500, "render", "safe_view_pages"),
    // The serialized page a capture renders.
    dom_bytes: same(25 * mib, "render", "dom_bytes"),
  },
  capture: {
    keep_bytes: same(32 * mib, "capture", "keep_bytes"),
    profile_text_bytes: same(8 * mib, "capture", "profile_text_bytes"),
    // What one page's capture spends on its parts: the fetches, their bytes together, and the depth its stylesheets
    // are followed to. Appetite, not the platform's limit: a page naming thousands of addresses is not fetched whole.
    part_count: same(400, "capture", "part_count"),
    part_budget_bytes: same(64 * mib, "capture", "part_budget_bytes"),
    stylesheet_depth: same(2, "capture", "stylesheet_depth"),
    // The oldest an earlier fetch may be and stand in for a fetch now: 24 hours.
    reuse_age_ms: same(86_400_000, "capture", "reuse_age_ms"),
  },
  document: {
    clean_bytes: heavy(16 * mib, mb100, "document", "clean_bytes"),
    part_bytes: row(mb100, 32 * mib, 32 * mib, "limit.document.part_bytes"),
    pages: same(5000, "document", "pages"),
  },
  file_safety: {
    grade_read: heavy(20 * mib, mb100, "file_safety", "grade_read"),
    // The declared size of an OpenDocument sheet's content above which no preview is drawn.
    ods_declared: same(8 * mib, "file_safety", "ods_declared"),
  },
  content: {
    // A count of characters, not bytes.
    held_text_chars: same(32 * mib, "content", "held_text_chars"),
    // A count of pages of units.
    kind_scan_pages: same(16, "content", "kind_scan_pages"),
  },
  table: {
    bytes: same(20 * mib, "table", "bytes"),
    cells: same(1_000_000, "table", "cells"),
  },
  provenance: { part_verify_bytes: same(8 * mib, "provenance", "part_verify_bytes") },
  acquisition: {
    odf_digest_bytes: same(8 * mib, "acquisition", "odf_digest_bytes"),
    large_fetch_bytes: same(8 * mib, "acquisition", "large_fetch_bytes"),
  },
  case: { copy_now_bytes: same(2 * mib, "case", "copy_now_bytes") },
  monitoring: { docket_read_bytes: same(8 * mib, "monitoring", "docket_read_bytes") },
  following: {
    portal_parse_bytes: same(4 * mib, "following", "portal_parse_bytes"),
    // What sitemaps.org's own schema (`sitemap.xsd`, 26 March 2008) allows one file.
    sitemap_entries: same(50_000, "following", "sitemap_entries"),
  },
  office: {
    // The old reader's whole-read ceiling inline; the published limit of a document.
    bytes: heavy(24 * mib, mb100, "office", "bytes"),
    entries: same(100_000, "office", "entries"),
    // What a reading holds at once, which a longer body is divided by and what stands beside it is refused by. A
    // paragraph and a cell count for one; a link, a change or another thing kept with places and names of its own for
    // two. As many paragraphs as this beside as many characters as `decoded_chars` allows take some 104 MB of a heap,
    // near which a heap of 128 MB gives out; so what is held beside more, as a window of a body's text, takes a share.
    // canon:pwc60v — A Worker has a 128 MB memory ceiling
    retained_objects: same(500_000, "office", "retained_objects"),
    text_bytes: row(mb100, 20 * mib, mb100, "limit.office.text_bytes"),
    // Markup read in pieces, a window of its text held at a time. A file within its 100 MB may hold ten times as much
    // markup, so the limit is that: it stays under what an archive may unpack to, by which the file would be told as
    // damaged and not as large.
    // canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
    streamed_text_bytes: row(gib, 32 * mib, gib, "limit.office.streamed_text_bytes"),
    // A count of characters, not bytes.
    decoded_chars: same(64 * mib, "office", "decoded_chars"),
    structural_part_bytes: same(8 * mib, "office", "structural_part_bytes"),
    piece_chars: same(8 * mib, "office", "piece_chars"),
  },
  // `time_ms` is milliseconds; `partitions` and `icons_pe` are counts.
  scan: {
    max_bytes: row(524_288_000, 256 * mib, 524_288_000, "limit.scan.max_bytes"),
    time_ms: same(900_000, "scan", "time_ms"),
    embedded_pe: same(40 * mib, "scan", "embedded_pe"),
    html_normalize: same(40 * mib, "scan", "html_normalize"),
    script_normalize: same(20 * mib, "scan", "script_normalize"),
    zip_type_rcg: same(mib, "scan", "zip_type_rcg"),
    partitions: same(50, "scan", "partitions"),
    icons_pe: same(100, "scan", "icons_pe"),
  },
  sheet: {
    columns: same(16_384, "sheet", "columns"),
    cell_chars: same(32_767, "sheet", "cell_chars"),
    cell_kept_chars: same(mib, "sheet", "cell_kept_chars"),
    sheets: same(1000, "sheet", "sheets"),
  },
  xlsx: { declared_text: heavy(32 * mib, mb50, "xlsx", "declared_text") },
  ods: {
    content_xml: heavy(20 * mib, mb50, "ods", "content_xml"),
    repeat_units: same(262_144, "ods", "repeat_units"),
  },
  workbook: {
    cells: same(250_000, "workbook", "cells"),
    bytes: heavy(20 * mib, mb50, "workbook", "bytes"),
    cells_json_bytes: same(64 * mib, "workbook", "cells_json_bytes"),
  },
  sheet_worker: {
    cells: same(250_000, "sheet_worker", "cells"),
    // Over it a workbook is refused, not read in the background: its engine has one isolate and no other place to run.
    bytes: same(9_000_000, "sheet_worker", "bytes"),
    // canon:pwc60v — A Worker has a 128 MB memory ceiling
    // What the engine is estimated to need for a workbook; the isolate's other 32 MB are for the worker itself.
    memory_bytes: same(96 * mib, "sheet_worker", "memory_bytes"),
    ms: same(120_000, "sheet_worker", "ms"),
  },
};

function deepFreeze<T extends object>(o: T): T {
  for (const v of Object.values(o)) if (v !== null && typeof v === "object") deepFreeze(v);
  return Object.freeze(o);
}

export const readBounds: ReadBoundsTable = deepFreeze(table);

// Indexed by plain strings, since the contract's types already confine callers to rows that exist.
const byName: Readonly<Record<string, Readonly<Record<string, BoundRow>>>> = readBounds as Readonly<
  Record<string, Readonly<Record<string, BoundRow>>>
>;

function rowOf(kind: string, name: string): BoundRow {
  const names = Object.hasOwn(byName, kind) ? byName[kind] : undefined;
  const found = names !== undefined && Object.hasOwn(names, name) ? names[name] : undefined;
  // The contract's types admit only rows that exist, so reaching here is a defect.
  if (found === undefined) throw new Error(`readBounds has no row for kind ${kind}, name ${name}`);
  return found;
}

export function boundOf(kind: string, name: string): number {
  const r = rowOf(kind, name);
  return lightKinds.includes(kind) ? Math.min(r.standard, lightInline) : r.alpha;
}

export function statement(kind: string, name: string, size: number): BoundStatement {
  return { size, bound: boundOf(kind, name), key: rowOf(kind, name).key };
}

export function wholeReadRow(kind: string | undefined): ["pdf" | "csv" | "text", "bytes"] {
  return kind === "csv" || kind === "text" ? [kind, "bytes"] : ["pdf", "bytes"];
}
