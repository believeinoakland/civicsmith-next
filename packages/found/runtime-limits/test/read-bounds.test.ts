import assert from "node:assert/strict";
import { test } from "node:test";
import { type BoundRef, type BoundRow, boundOf, readBounds, statement, wholeReadRow } from "../contract.ts";

const mib = 1_048_576;
const gib = 1_073_741_824;
const mb50 = 52_428_800;
const mb100 = 104_857_600;
const lightKinds = ["text", "csv", "tsv", "json", "xml"];

// The table seen loosely, so the tests can walk it and look rows up by plain strings.
const loose = readBounds as unknown as Readonly<Record<string, Readonly<Record<string, BoundRow<string>>>>>;
const rows = (): [string, string, BoundRow<string>][] =>
  Object.entries(loose).flatMap(([kind, names]) =>
    Object.entries(names).map(([name, r]): [string, string, BoundRow<string>] => [kind, name, r]),
  );
const at = (kind: string, name: string): BoundRow<string> => {
  const r = loose[kind]?.[name];
  assert.ok(r, `${kind}/${name}`);
  return r;
};
const ref = (kind: string, name: string): BoundRef => [kind, name] as BoundRef;
const deepFrozen = (o: object): boolean =>
  Object.isFrozen(o) && Object.values(o).every((v) => v === null || typeof v !== "object" || deepFrozen(v));

test("every row holds a standard, an alpha never above it, a protective figure and its code, and the table is deeply frozen", () => {
  assert.ok(deepFrozen(readBounds));
  assert.ok(rows().length > 0);
  for (const [kind, name, r] of rows()) {
    const where = `${kind}/${name}`;
    assert.deepEqual(Object.keys(r).sort(), ["alpha", "key", "protective", "standard"], where);
    for (const f of [r.standard, r.alpha, r.protective]) assert.ok(Number.isSafeInteger(f) && f > 0, where);
    assert.ok(r.alpha <= r.standard, `${where}: alpha is never above standard`);
    assert.equal(r.key, `limit.${kind}.${name}`, where);
  }
  assert.throws(() => {
    (readBounds.pdf.page_content as { alpha: number }).alpha = 1;
  }, TypeError);
  assert.throws(() => {
    (readBounds.pdf as unknown as Record<string, unknown>).extra = {};
  }, TypeError);
  assert.throws(() => {
    (readBounds as unknown as Record<string, unknown>).newkind = {};
  }, TypeError);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("text, JSON and XML and documents are read whole up to 100 MB or 5,000 pages, and CSV and TSV up to 50 MB and about a million rows", () => {
  for (const kind of ["text", "json", "xml"]) assert.equal(at(kind, "bytes").standard, mb100, kind);
  assert.equal(readBounds.document.pages.standard, 5000);
  for (const kind of ["csv", "tsv"]) assert.equal(at(kind, "bytes").standard, mb50, kind);
  for (const kind of lightKinds) assert.equal(at(kind, "rows").standard, 1_048_576, kind);
});

// canon:s3h044 — A published size limit counts a megabyte as 1,048,576 bytes, and a file's size is stated in the same unit as its limit
test("published byte limits count a megabyte as 1,048,576 bytes and a gigabyte as 1,073,741,824", () => {
  assert.equal(readBounds.text.bytes.standard, 100 * 1_048_576);
  assert.equal(readBounds.csv.bytes.standard, 50 * 1_048_576);
  assert.equal(readBounds.archive.uploaded_bytes.standard, 500 * 1_048_576);
  assert.equal(readBounds.archive.unpacked_bytes.standard, 2 * 1_073_741_824);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("documents' whole-file rows stand at 100 MB, and spreadsheets' and images' at 50 MB, or the alpha where it is above", () => {
  for (const [k, n] of [
    ["pdf", "bytes"],
    ["pdf", "worker_bytes"],
    ["document", "clean_bytes"],
    ["file_safety", "grade_read"],
  ] as const) {
    assert.equal(at(k, n).standard, mb100, `${k}/${n}`);
  }
  for (const [k, n] of [
    ["xlsx", "declared_text"],
    ["ods", "content_xml"],
    ["image", "cover_bytes"],
    ["workbook", "bytes"],
  ] as const) {
    assert.equal(at(k, n).standard, mb50, `${k}/${n}`);
  }
  assert.equal(readBounds.ocr.frame_bytes.standard, 61_300_000);
  assert.equal(boundOf("pdf", "bytes"), 24 * mib);
});

// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
test("archives stand at 500 MB uploaded and 2 GB unpacked, 256 MiB each at the alpha, depth 3, ratio 1,100 and 10,000 members", () => {
  const a = readBounds.archive;
  assert.equal(a.uploaded_bytes.standard, 524_288_000);
  assert.equal(a.unpacked_bytes.standard, 2 * gib);
  assert.equal(a.uploaded_bytes.alpha, 256 * mib);
  assert.equal(a.unpacked_bytes.alpha, 256 * mib);
  assert.equal(a.depth.alpha, 3);
  assert.equal(a.ratio.alpha, 1100);
  assert.equal(a.members.alpha, 10_000);
  assert.equal(boundOf("archive", "uploaded_bytes"), 256 * mib);
});

test("the heavy kinds' alpha figures are the ones read now", () => {
  assert.equal(boundOf("pdf", "bytes"), 24 * mib);
  assert.equal(boundOf("xlsx", "declared_text"), 32 * mib);
  assert.equal(boundOf("ods", "content_xml"), 20 * mib);
  assert.equal(boundOf("ods", "repeat_units"), 262_144);
  assert.equal(boundOf("workbook", "cells"), 250_000);
  assert.equal(boundOf("sheet_worker", "cells"), 250_000);
  assert.equal(boundOf("sheet_worker", "bytes"), 9_000_000);
  assert.equal(readBounds.sheet_worker.bytes.standard, 9_000_000);
  assert.equal(boundOf("sheet_worker", "memory_bytes"), 96 * mib);
  assert.equal(boundOf("sheet_worker", "ms"), 120_000);
  assert.equal(boundOf("office", "retained_objects"), 500_000);
  assert.equal(readBounds.workbook.cells.standard, 250_000);
});

test("the protective figures hold their stated values", () => {
  const want: Record<string, Record<string, number>> = {
    sheet: { columns: 16_384, cell_chars: 32_767, cell_kept_chars: mib, sheets: 1000 },
    archive: { members: 10_000, depth: 3, ratio: 1100, directory: 16 * mib, name: 4096 },
    pdf: {
      page_content: 24 * mib,
      picture_stream: 64 * mib,
      object_stream: 32 * mib,
      cmap: mib,
      embedded_file: 64 * mib,
      objects: 2_000_000,
      direct_object: 4 * mib,
      operands: 65_536,
      tree_depth: 256,
      bfrange_codes: 65_536,
    },
    image: { edge: 65_535, chunks: 65_536, row_stride: 8 * mib, pixels: 120_000_000 },
    xml: { tag: 64 * 1024 },
    office: { entries: 100_000, retained_objects: 500_000 },
  };
  for (const [kind, names] of Object.entries(want)) {
    for (const [name, f] of Object.entries(names)) assert.equal(at(kind, name).protective, f, `${kind}/${name}`);
  }
});

test("the rows the readers quote hold exactly their three figures, and boundOf and statement answer the alpha", () => {
  const quoted: [string, string, number, number, number][] = [
    ["office", "text_bytes", mb100, 20 * mib, mb100],
    ["office", "streamed_text_bytes", gib, 32 * mib, gib],
    ["archive", "member_bytes", 2 * gib, 256 * mib, 2 * gib],
    ["archive", "window_bytes", 2 * gib, 32 * mib, 2 * gib],
    ["office", "decoded_chars", 64 * mib, 64 * mib, 64 * mib],
    ["image", "working_set", 61_300_000, 61_300_000, 61_300_000],
    ["image", "bitmaps", 84 * mib, 84 * mib, 84 * mib],
    ["image", "retained_objects", 250_000, 250_000, 250_000],
    ["scan", "max_bytes", 524_288_000, 256 * mib, 524_288_000],
    ["scan", "time_ms", 900_000, 900_000, 900_000],
    ["scan", "embedded_pe", 40 * mib, 40 * mib, 40 * mib],
    ["scan", "html_normalize", 40 * mib, 40 * mib, 40 * mib],
    ["scan", "script_normalize", 20 * mib, 20 * mib, 20 * mib],
    ["scan", "zip_type_rcg", mib, mib, mib],
    ["scan", "partitions", 50, 50, 50],
    ["scan", "icons_pe", 100, 100, 100],
    ["office", "structural_part_bytes", 8 * mib, 8 * mib, 8 * mib],
    ["office", "piece_chars", 8 * mib, 8 * mib, 8 * mib],
    ["image", "picture_source", 603_979_776, 603_979_776, 603_979_776],
    ["ocr", "picture_edge", 4096, 4096, 4096],
    ["document", "part_bytes", mb100, 32 * mib, 32 * mib],
    ["image", "rows_pixels", 201_326_592, 201_326_592, 201_326_592],
    ["image", "areas", 1024, 1024, 1024],
    ["pdf", "object_stream", 32 * mib, 32 * mib, 32 * mib],
    ["pdf", "xmp", 2 * mib, 2 * mib, 2 * mib],
    ["capture", "keep_bytes", 32 * mib, 32 * mib, 32 * mib],
    ["capture", "profile_text_bytes", 8 * mib, 8 * mib, 8 * mib],
    ["capture", "part_count", 400, 400, 400],
    ["capture", "part_budget_bytes", 64 * mib, 64 * mib, 64 * mib],
    ["capture", "stylesheet_depth", 2, 2, 2],
    ["capture", "reuse_age_ms", 24 * 3600 * 1000, 24 * 3600 * 1000, 24 * 3600 * 1000],
    ["render", "dom_bytes", 25 * mib, 25 * mib, 25 * mib],
    ["file_safety", "ods_declared", 8 * mib, 8 * mib, 8 * mib],
    ["pdf", "request_bytes", 2 * mib, 2 * mib, 2 * mib],
    ["pdf", "xref_links", 64, 64, 64],
    ["pdf", "form_depth", 8, 8, 8],
    ["pdf", "destination_hops", 8, 8, 8],
    ["pdf", "reference_hops", 64, 64, 64],
    ["pdf", "cmap_ranges", 64, 64, 64],
    ["pdf", "image_placements", 65_536, 65_536, 65_536],
    ["pdf", "range_links", 65_536, 65_536, 65_536],
    ["pdf", "info_string", 8192, 8192, 8192],
    ["pdf", "object_weight", 16 * mib, 16 * mib, 16 * mib],
    ["pdf", "work_bytes", 32 * mib, 32 * mib, 32 * mib],
    ["reading", "page_tokens", 2_000_000, 2_000_000, 2_000_000],
    ["reading", "page_names", 4096, 4096, 4096],
    ["reading", "page_tag", 65_536, 65_536, 65_536],
    ["text", "request_bytes", 3 * mib, 3 * mib, 3 * mib],
    ["content", "held_text_chars", 32 * mib, 32 * mib, 32 * mib],
    ["content", "kind_scan_pages", 16, 16, 16],
    ["table", "bytes", 20 * mib, 20 * mib, 20 * mib],
    ["table", "cells", 1_000_000, 1_000_000, 1_000_000],
    ["workbook", "cells", 250_000, 250_000, 250_000],
    ["workbook", "bytes", mb50, 20 * mib, mb50],
    ["workbook", "cells_json_bytes", 64 * mib, 64 * mib, 64 * mib],
    ["provenance", "part_verify_bytes", 8 * mib, 8 * mib, 8 * mib],
    ["acquisition", "odf_digest_bytes", 8 * mib, 8 * mib, 8 * mib],
    ["acquisition", "large_fetch_bytes", 8 * mib, 8 * mib, 8 * mib],
    ["case", "copy_now_bytes", 2 * mib, 2 * mib, 2 * mib],
    ["monitoring", "docket_read_bytes", 8 * mib, 8 * mib, 8 * mib],
    ["following", "portal_parse_bytes", 4 * mib, 4 * mib, 4 * mib],
    ["following", "sitemap_entries", 50_000, 50_000, 50_000],
  ];
  for (const [kind, name, standard, alpha, protective] of quoted) {
    const r = at(kind, name);
    assert.deepEqual(
      { standard: r.standard, alpha: r.alpha, protective: r.protective },
      { standard, alpha, protective },
      `${kind}/${name}`,
    );
    const [k, n] = ref(kind, name);
    // `text` is a light kind; its request_bytes row holds one figure, so the standard and the alpha agree.
    assert.equal(boundOf(...ref(kind, name)), alpha, `${kind}/${name} answers the alpha`);
    assert.deepEqual(statement(...([k, n, alpha + 1] as Parameters<typeof statement>)), {
      size: alpha + 1,
      bound: alpha,
      key: `limit.${kind}.${name}`,
    });
  }
  assert.deepEqual(Object.keys(readBounds.table), ["bytes", "cells"]);
  assert.deepEqual(Object.keys(readBounds.workbook), ["cells", "bytes", "cells_json_bytes"]);
});

// canon:pwc60v — A Worker has a 128 MB memory ceiling
test("boundOf answers the alpha, except for the light kinds, which answer the standard up to 50 MB", () => {
  for (const [kind, name, r] of rows()) {
    const expected = lightKinds.includes(kind) ? Math.min(r.standard, mb50) : r.alpha;
    assert.equal(boundOf(...ref(kind, name)), expected, `${kind}/${name}`);
  }
  assert.equal(boundOf("csv", "bytes"), mb50);
  assert.equal(boundOf("csv", "rows"), 1_048_576);
  assert.equal(boundOf("text", "bytes"), mb50);
  assert.equal(boundOf("json", "bytes"), mb50);
  assert.equal(boundOf("xml", "bytes"), mb50);
  assert.equal(statement("text", "bytes", mb100).bound, mb50);
  assert.equal(readBounds.text.bytes.alpha, 24 * mib);
  assert.equal(boundOf("image", "pixels"), 120_000_000);
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
test("every row's inline figure is never above its published standard, so a file between them is within its limit", () => {
  for (const [kind, name, r] of rows()) {
    assert.ok(boundOf(...ref(kind, name)) <= r.standard, `${kind}/${name}`);
  }
  assert.ok(boundOf("text", "bytes") < readBounds.text.bytes.standard);
  assert.ok(boundOf("pdf", "bytes") < readBounds.pdf.bytes.standard);
});

test("statement answers the size the caller measured, the active figure and the ceiling's code", () => {
  const s = statement("pdf", "bytes", 24 * mib + 1);
  assert.deepEqual(s, { size: 24 * mib + 1, bound: 24 * mib, key: "limit.pdf.bytes" });
  assert.deepEqual(Object.keys(s), ["size", "bound", "key"]);
  assert.equal(statement("csv", "rows", 1_048_577).bound, 1_048_576);
  assert.equal(statement("image", "pixels", 0).size, 0);
});

test("wholeReadRow gives PDF, CSV and text their own bytes row and every other kind, or none, the PDF row", () => {
  const want: [string | undefined, [string, string]][] = [
    ["pdf", ["pdf", "bytes"]],
    ["csv", ["csv", "bytes"]],
    ["text", ["text", "bytes"]],
    ["docx", ["pdf", "bytes"]],
    ["json", ["pdf", "bytes"]],
    ["PDF", ["pdf", "bytes"]],
    ["", ["pdf", "bytes"]],
    ["constructor", ["pdf", "bytes"]],
    [undefined, ["pdf", "bytes"]],
  ];
  for (const [kind, row] of want) {
    assert.deepEqual(wholeReadRow(kind), row, `kind ${String(kind)}`);
    assert.equal(boundOf(...wholeReadRow(kind)), boundOf(...ref(row[0], row[1])), `kind ${String(kind)} bound`);
  }
  assert.equal(boundOf(...wholeReadRow("pdf")), readBounds.pdf.bytes.alpha);
  assert.equal(boundOf(...wholeReadRow("csv")), readBounds.csv.bytes.standard);
  assert.equal(boundOf(...wholeReadRow("text")), mb50);
});
