// Opening an edition held: its files laid out as archives of their own, so that the checker reads only what it asks for;
// and its manifest and case document as they are read again.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import { MANIFEST_PATH, type Manifest, readManifest } from "@civicsmith/slice-case-judging";
import { CASE_PART_BYTES } from "@civicsmith/slice-publication";
import type { openCaseFile } from "@civicsmith/tool-case-checker";
import type { Edition } from "./editions.ts";
import { storedFile, type Trouble, wholeFile } from "./files.ts";
import { textOf } from "./platform.ts";
import type { HeldState } from "./state.ts";
import { FILE, HELD } from "./tables.ts";
import { archiveOf, crc32, type ReadRange, type Zipped } from "./zip.ts";

type Source = Parameters<typeof openCaseFile>[0][number];
const source = (read: ReadRange, size: number): Source => ({ size, read });

/** How many files one archive laid out here holds, which its reader's own bounds allow. */
const FILES_MOST = 5000;
/** The files of an edition as archives: each holds the manifest, and as many files as one may. */
export async function archivesOf(
  state: HeldState,
  edition: Edition,
  trouble: Trouble,
): Promise<readonly Source[] | null> {
  const manifest = await wholeOf(state, edition.manifest);
  if (manifest === null) return null;
  const first: Zipped = {
    path: MANIFEST_PATH,
    bytes: manifest.length,
    crc: crc32(0, manifest),
    read: async (offset, length) => manifest.subarray(offset, offset + length),
  };
  const all: Zipped[][] = [[first]];
  let bytes = 0;
  for (const row of state.rows(sql`SELECT * FROM ${HELD} WHERE edition = ${edition.id} AND listed = 1 ORDER BY path`)) {
    const file: Zipped = {
      path: String(row.path),
      bytes: Number(row.bytes),
      crc: Number(row.crc),
      read: storedFile(state, String(row.sha) as Sha256Hex, trouble),
    };
    const last = all.at(-1) as Zipped[];
    if (last.length > 1 && (bytes + file.bytes > CASE_PART_BYTES || last.length >= FILES_MOST)) {
      all.push([first, file]);
      bytes = file.bytes;
    } else {
      last.push(file);
      bytes += file.bytes;
    }
  }
  return all.map((files) => archiveOf(files));
}
/** The originals given beside an edition of what it names and does not carry. */
export const originalsOf = (state: HeldState, edition: string, trouble: Trouble): readonly Source[] =>
  state
    .rows(sql`SELECT sha, bytes FROM ${HELD} WHERE edition = ${edition} AND listed = 0 ORDER BY path`)
    .map((row) => source(storedFile(state, String(row.sha) as Sha256Hex, trouble), Number(row.bytes)));

/** More than any manifest is large, whose size is bounded where it is read. */
const MANIFEST_MOST = 16 * 1024 * 1024;
/** A stored manifest, `null` where it is gone. */
async function wholeOf(state: HeldState, sha: Sha256Hex): Promise<Uint8Array | null> {
  const bytes = await storedFile(state, sha)(0, MANIFEST_MOST);
  return bytes.length === 0 ? null : bytes;
}
export async function manifestOf(state: HeldState, sha: Sha256Hex): Promise<Manifest | null> {
  const bytes = await wholeOf(state, sha);
  const text = bytes === null ? null : textOf(bytes);
  const read = text === null ? null : readManifest(text);
  return read?.ok === true ? read.value : null;
}
/** The case document of an edition held, `null` where its text is gone from the store. */
export async function documentOf(state: HeldState, edition: Edition): Promise<CaseDocument | null> {
  const row = state.row(
    sql`SELECT h.sha, h.bytes FROM ${HELD} h JOIN ${FILE} f ON f.edition = h.edition AND f.path = h.path WHERE h.edition = ${edition.id} AND h.sha = ${edition.document} LIMIT 1`,
  );
  const bytes = row === null ? null : await wholeFile(state, String(row.sha) as Sha256Hex, Number(row.bytes));
  const text = bytes === null ? null : textOf(bytes);
  const read = text === null ? null : readCaseDocument(text);
  return read?.ok === true ? read.value : null;
}
