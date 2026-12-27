// The words of `found/runtime-limits`'s codes.

import type * as RuntimeLimits from "@civicsmith/found-runtime-limits";
import { type At, type Codes, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | At<RuntimeLimits.BoundNames, "text">
  | At<RuntimeLimits.BoundNames, "csv">
  | At<RuntimeLimits.BoundNames, "tsv">
  | At<RuntimeLimits.BoundNames, "json">
  | At<RuntimeLimits.BoundNames, "xml">
  | At<RuntimeLimits.BoundNames, "archive">
  | At<RuntimeLimits.BoundNames, "pdf">
  | At<RuntimeLimits.BoundNames, "image">
  | At<RuntimeLimits.BoundNames, "ocr">
  | At<RuntimeLimits.BoundNames, "reading">
  | At<RuntimeLimits.BoundNames, "render">
  | At<RuntimeLimits.BoundNames, "capture">
  | At<RuntimeLimits.BoundNames, "document">
  | At<RuntimeLimits.BoundNames, "file_safety">
  | At<RuntimeLimits.BoundNames, "content">
  | At<RuntimeLimits.BoundNames, "table">
  | At<RuntimeLimits.BoundNames, "provenance">
  | At<RuntimeLimits.BoundNames, "acquisition">
  | At<RuntimeLimits.BoundNames, "case">
  | At<RuntimeLimits.BoundNames, "monitoring">
  | At<RuntimeLimits.BoundNames, "following">
  | At<RuntimeLimits.BoundNames, "office">
  | At<RuntimeLimits.BoundNames, "scan">
  | At<RuntimeLimits.BoundNames, "sheet">
  | At<RuntimeLimits.BoundNames, "xlsx">
  | At<RuntimeLimits.BoundNames, "ods">
  | At<RuntimeLimits.BoundNames, "workbook">
  | At<RuntimeLimits.BoundNames, "sheet_worker">
>;

export const runtimeLimits = vocabulary<Met>()({
  bytes: "the size of the file",
  rows: "the number of rows",
  request_bytes: "how much could be read at once",
  tag: "the size of one piece of code in it",
  uploaded_bytes: "the size of the archive",
  unpacked_bytes: "the size of the archive once opened",
  depth: "how many archives lie inside each other",
  ratio: "how tightly the archive is packed",
  members: "the number of files in the archive",
  directory: "the size of the archive's list of files",
  name: "the length of a file's name",
  member_bytes: "the size of one file in the archive",
  window_bytes: "how much could be read at once",
  worker_bytes: "the size of the PDF",
  need_mb: "the memory the PDF needs",
  page_content: "the size of one page",
  picture_stream: "the size of one picture in the PDF",
  object_stream: "the size of one part of the PDF",
  cmap: "the size of a table of letters",
  embedded_file: "the size of a file inside the PDF",
  objects: "the number of parts in the PDF",
  direct_object: "the size of one part of the PDF",
  operands: "the number of values in one drawing step",
  tree_depth: "how deeply the PDF's parts are nested",
  bfrange_codes: "the size of a table of letters",
  xmp: "the size of what the PDF says about itself",
  xref_links: "the number of earlier versions in the PDF",
  form_depth: "how deeply forms are nested",
  destination_hops: "the number of steps to where a link leads",
  reference_hops: "the number of steps between parts",
  cmap_ranges: "the size of a table of letters",
  image_placements: "the number of pictures on a page",
  range_links: "the number of steps between parts",
  info_string: "the length of what the PDF says about itself",
  object_weight: "the memory that one part of the PDF takes",
  work_bytes: "the work of reading the PDF",
  pixels: "the number of points in the picture",
  edge: "the width or height of the picture",
  chunks: "the number of parts in the picture",
  row_stride: "the width of the picture",
  cover_bytes: "the size of a photo to be covered",
  picture_frame: "the size of the picture",
  working_set: "the memory the picture needs",
  bitmaps: "the memory the parts of a picture need together",
  retained_objects: "the number of parts kept at once",
  picture_source: "the size of the picture's file",
  rows_pixels: "the number of points read at once",
  areas: "the number of areas to cover",
  frame_bytes: "the size of a page's picture",
  picture_edge: "the width or height of a page's picture",
  unit_chars: "the length of one piece of text",
  piece_bytes: "the size of one step of the reading",
  piece_units: "the number of texts in one step of the reading",
  pdf_range_pages: "the number of pages read at once",
  pdf_range_bytes: "the size of the pages read at once",
  ocr_pages: "the number of pictures of pages read at once",
  batch_units: "the number of texts kept at once",
  answer_bytes: "the size of what the reader answered",
  answer_cells: "the number of cells the reader answered",
  page_tokens: "the number of words on a page",
  page_names: "the number of names on a page",
  page_tag: "the size of one piece of the page's code",
  safe_view_bytes: "the size of a safe view",
  safe_view_pages: "the number of pages in a safe view",
  dom_bytes: "the size of the page as shown",
  keep_bytes: "the size of what is kept",
  profile_text_bytes: "the length of the text looked at to tell the kind of document",
  part_count: "the number of parts of the page",
  part_budget_bytes: "the size of all the page's parts together",
  stylesheet_depth: "how many style sheets call one another",
  reuse_age_ms: "how old a part may be to be used again",
  clean_bytes: "the size of a document to be cleaned",
  part_bytes: "the size of one part of the document",
  pages: "the number of pages",
  grade_read: "how much of the file was looked at",
  ods_declared: "the size the spreadsheet says it has",
  held_text_chars: "the length of the text kept",
  kind_scan_pages: "the number of pages looked at to tell the kind of document",
  cells: "the number of cells",
  part_verify_bytes: "the size of one part of the file",
  odf_digest_bytes: "the size of the document",
  large_fetch_bytes: "the size of a file fetched at once",
  copy_now_bytes: "the size of a file copied at once",
  docket_read_bytes: "the size of a docket",
  portal_parse_bytes: "the size of a page that lists policies",
  sitemap_entries: "the number of addresses in a site's list",
  entries: "the number of parts in the document",
  text_bytes: "the size of the text",
  streamed_text_bytes: "the size of the text",
  decoded_chars: "the length of the text",
  structural_part_bytes: "the size of the part that holds the document together",
  piece_chars: "the length of one piece of text",
  max_bytes: "the size of the file",
  time_ms: "the time the check may take",
  embedded_pe: "the size of a program inside the file",
  html_normalize: "the size of the page's code",
  script_normalize: "the size of a script",
  zip_type_rcg: "the size of an archive inside the file",
  partitions: "the number of partitions",
  icons_pe: "the number of icons",
  columns: "the number of columns",
  cell_chars: "the length of one cell",
  cell_kept_chars: "the length kept of one cell",
  sheets: "the number of sheets",
  declared_text: "the length of the text the workbook says it has",
  content_xml: "the size of the spreadsheet's contents",
  repeat_units: "the number of repeated cells",
  cells_json_bytes: "the size of all cells together",
  memory_bytes: "the memory the calculation needs",
  ms: "the time the calculation takes",
});
