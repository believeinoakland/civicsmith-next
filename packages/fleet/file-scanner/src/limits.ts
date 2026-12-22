// What the scanner takes and how long it works. A reading ceiling is quoted from `found/runtime-limits`. The published
// standard is used where that table has a lower inline figure: a scan is a background reading in a container that
// streams the file, so a file within the published limit is never refused for the memory of a Worker.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { ClamavLimits, CountKind, ScannerLimits } from "../contract.ts";

const { archive, render, scan } = readBounds;

const clamav: ClamavLimits = Object.freeze({
  fileBytes: scan.max_bytes.standard,
  totalBytes: archive.unpacked_bytes.standard,
  files: archive.members.standard,
  depth: archive.depth.standard,
  scanMs: scan.time_ms.standard,
  embeddedPeBytes: scan.embedded_pe.standard,
  htmlBytes: scan.html_normalize.standard,
  scriptBytes: scan.script_normalize.standard,
  zipTypeBytes: scan.zip_type_rcg.standard,
  partitions: scan.partitions.standard,
  icons: scan.icons_pe.standard,
  directoryBytes: archive.directory.standard,
});

const HOUR = 3_600_000;

export const scannerLimits: ScannerLimits = Object.freeze({
  scanBatch: 200,
  scanBytes: scan.max_bytes.standard,
  // canon:bfzanq — The scanner uses only signatures mirrored into the team's own storage, and stale ones mean not scanned
  signaturesMaxAgeMs: 72 * HOUR,
  clamav,
  safeViewDpi: 150,
  // canon:cvskqv — The safe view shows up to 500 pages, and says so when a document has more
  safeViewPages: render.safe_view_pages.standard,
  safeViewBytes: render.safe_view_bytes.standard,
  renderMs: 600_000,
  toolCallMs: 120_000,
  sandboxMs: HOUR,
  listMaxAgeMs: 24 * HOUR,
});

const kinds: Readonly<Record<CountKind, true>> = {
  files_scanned: true,
  files_found: true,
  holds_placed: true,
  holds_released: true,
  deeper_checks: true,
  sandbox_submissions: true,
  safe_views: true,
  safe_copies: true,
  reputation_listed: true,
  signin: true,
  credential: true,
  rate: true,
  handover: true,
  through: true,
};

export const countKinds: readonly CountKind[] = Object.freeze(Object.keys(kinds) as CountKind[]);
