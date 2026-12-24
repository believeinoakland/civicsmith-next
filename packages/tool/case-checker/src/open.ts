// Opening a case file: which archives are parts of it, its manifest, its case document, and the one way any of its files
// is read. Every byte is another's: a name in an archive is compared and never used as a path, and nothing is held
// whole but the manifest and the case document, each within the format's bound.

import { type ArchiveRow, listArchive, type Source, streamMember } from "@civicsmith/found-formats-container";
import { canonicalJson, type JsonValue, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { CASE_LIMITS, readCaseDocument } from "@civicsmith/slice-case-document";
import {
  caseFilePath,
  MANIFEST_PATH,
  type Manifest,
  type ManifestFile,
  readManifest,
} from "@civicsmith/slice-case-judging";
import type { EntryUnreadable, OpenCaseFile, OpenRefused, PartGiven, UnusedFile } from "../contract.ts";
import { refuse } from "./outcome.ts";
import { fromUtf8 } from "./platform.ts";
import { begunAnyway, collect, type Stream, streamOf } from "./sources.ts";

/** One archive that was read, by its place among those given, with its rows by name. */
type Part = { readonly given: number; readonly source: Source; readonly rows: ReadonlyMap<string, ArchiveRow> };
type Unreadable = { readonly path: string; readonly why: EntryUnreadable };
/** What is found of a part while the case is opened. */
type Found = { -readonly [K in keyof Extract<PartGiven, { state: "read" }>]: Extract<PartGiven, { state: "read" }>[K] };
type Supplied = { readonly source: Source; readonly sha256: Sha256Hex; readonly bytes: number };

/** One file cut out of an archive. */
function cut(source: Source, row: ArchiveRow): Stream<EntryUnreadable> {
  const { chunks, done } = streamMember(source, row);
  return {
    chunks,
    done: done.then((end) => {
      if (end.ok) return { ok: true, sha256: end.sha256 as string as Sha256Hex, bytes: end.size };
      const why = end.code === "member-corrupt" ? end.detail : end.code;
      // Every row given back is one a listing gave.
      return { ok: false, why: why === "row-invalid" ? "source-unreadable" : why };
    }),
  };
}

type Listed = { readonly part: Part | null; readonly state: PartGiven; readonly print: JsonValue };

async function list(source: Source, given: number): Promise<Listed> {
  const listing = await listArchive(source);
  const unread = (why: Extract<PartGiven, { state: "unreadable" }>["why"]): Listed => ({
    part: null,
    state: { given, state: "unreadable", why },
    print: { unreadable: why },
  });
  if (!listing.ok) return unread(listing.code);
  if (listing.verdict !== "ok") return unread(listing.verdict);
  if (listing.entries.some(({ nameShared }) => nameShared > 1)) return unread("path_repeated");
  const rows = new Map<string, ArchiveRow>();
  for (const row of listing.entries) if (row.name !== null) rows.set(row.name, row);
  return {
    part: { given, source, rows },
    state: {
      given,
      state: "read",
      extra: listing.entries.map(({ name, nameRaw }) => ({ name, raw: nameRaw })),
      unreadable: [],
    },
    print: listing.entries.map(({ nameRaw, method, crc32, compressed, uncompressed, localOffset, verdict }) => [
      nameRaw,
      method,
      crc32,
      compressed,
      uncompressed,
      localOffset,
      verdict,
    ]),
  };
}

/** A copy of a listed file: in an archive given, by that archive's place, or supplied, `null`. */
type Copy = { readonly given: number | null; readonly stream: () => Stream<EntryUnreadable> };
type FileRead = ReturnType<OpenCaseFile["file"]>;
type FileDone = Awaited<FileRead["done"]>;

const isListed = (file: ManifestFile, read: { readonly sha256: Sha256Hex; readonly bytes: number }): boolean =>
  read.sha256 === file.sha256 && read.bytes === file.bytes;

async function* nothing(): AsyncGenerator<Uint8Array, void, void> {}

/** The one reader of a case file's files. */
// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
function readerOf(manifest: Manifest, parts: readonly Part[], supplied: readonly Supplied[]): OpenCaseFile["file"] {
  const listed = new Map(manifest.files.map((file) => [file.path, file]));
  const copiesOf = (file: ManifestFile): readonly Copy[] => [
    ...parts.flatMap(({ given, source, rows }) => {
      const row = rows.get(file.path);
      return row === undefined ? [] : [{ given, stream: () => cut(source, row) }];
    }),
    ...supplied
      .filter((one) => isListed(file, one))
      .slice(0, 1)
      .map(({ source }) => ({ given: null, stream: () => streamOf(source) })),
  ];

  type Picked = { readonly copy: Copy; readonly others: readonly number[] };
  // Where there are several copies, each is read to know which is the file: once, whoever asks for it and how often.
  const picked = new Map<string, Promise<Picked | null>>();
  async function pick(file: ManifestFile): Promise<Picked | null> {
    const copies = copiesOf(file);
    const [only] = copies;
    if (only === undefined) return null;
    if (copies.length === 1) return { copy: only, others: [] };
    let good: Copy | null = null;
    let altered: Copy | null = null;
    const others: number[] = [];
    for (const copy of copies) {
      const { done } = copy.given === null ? { done: null } : await collect(copy.stream(), 0);
      if (done === null || (done.ok && isListed(file, done))) good ??= copy;
      else {
        if (done.ok) altered ??= copy;
        if (copy.given !== null) others.push(copy.given);
      }
    }
    return { copy: good ?? altered ?? only, others };
  }

  return (path) => {
    const file = listed.get(path);
    if (file === undefined) return { chunks: nothing(), done: Promise.resolve(refuse("file_not_listed")) };
    let settle: (done: FileDone) => void = () => {};
    const done = new Promise<FileDone>((resolve) => {
      settle = resolve;
    });
    const inArchives = parts.some(({ rows }) => rows.has(path));
    if (!inArchives && !supplied.some((one) => isListed(file, one))) {
      settle(refuse("file_missing"));
      return { chunks: nothing(), done };
    }
    async function* read(listedAs: ManifestFile): AsyncGenerator<Uint8Array, void, void> {
      const found = picked.get(path) ?? pick(listedAs);
      picked.set(path, found);
      const pickedCopy = await found;
      if (pickedCopy === null) return settle(refuse("file_missing"));
      const { chunks, done: ended } = pickedCopy.copy.stream();
      try {
        yield* chunks;
      } finally {
        const end = await ended;
        settle(
          !end.ok
            ? refuse("file_unreadable", { why: end.why, given: pickedCopy.copy.given })
            : isListed(listedAs, end)
              ? { ok: true, value: { sha256: end.sha256, bytes: end.bytes, otherCopies: pickedCopy.others } }
              : refuse("file_altered", { sha256: end.sha256 }),
        );
      }
    }
    return { chunks: begunAnyway(read(file)), done };
  };
}

// canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export async function openCaseFile(
  given: readonly Source[],
  suppliedSources: readonly Source[],
): Promise<{ readonly ok: true; readonly value: OpenCaseFile } | OpenRefused> {
  const archives: Listed[] = [];
  for (const [place, source] of given.entries()) archives.push(await list(source, place));
  const parts = archives.flatMap(({ part }) => (part === null ? [] : [part]));
  const unreadable = new Map<number, Unreadable[]>(parts.map((part) => [part.given, []]));
  /** What is told of the archives, once it is known which files the manifest lists. */
  const told = (manifest: Manifest | null): readonly PartGiven[] => {
    const known = new Set([MANIFEST_PATH, ...(manifest?.files ?? []).map(({ path }) => path)]);
    return archives.map(({ state }) => {
      if (state.state !== "read") return state;
      const found: Found = { ...state };
      // With no manifest there is no list, so nothing is beside it.
      found.extra = manifest === null ? [] : state.extra.filter(({ name }) => name === null || !known.has(name));
      found.unreadable = unreadable.get(state.given) ?? [];
      return found;
    });
  };

  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  const manifests = new Map<Sha256Hex, Uint8Array | null>();
  for (const part of parts) {
    const row = part.rows.get(MANIFEST_PATH);
    if (row === undefined) continue;
    const { bytes, done } = await collect(cut(part.source, row), CASE_LIMITS.documentBytes);
    if (done.ok) manifests.set(done.sha256, bytes);
    else unreadable.get(part.given)?.push({ path: MANIFEST_PATH, why: done.why });
  }
  const [first] = manifests;
  if (first === undefined) return { ok: false, code: "not_a_case_file", parts: told(null) };
  if (manifests.size > 1) return { ok: false, code: "several_case_files", parts: told(null) };
  const [manifestSha256, manifestBytes] = first;
  if (manifestBytes === null) return { ok: false, code: "case_too_large", of: "manifest", parts: told(null) };
  const manifestText = fromUtf8(manifestBytes);
  if (manifestText === null) return { ok: false, code: "manifest_malformed", at: null, parts: told(null) };
  const read = readManifest(manifestText);
  if (!read.ok) {
    const { code, at } = read;
    if (code === "case_format_unknown") return { ok: false, code, of: "manifest", names: at, parts: told(null) };
    if (code === "case_too_large") return { ok: false, code, of: "manifest", parts: told(null) };
    return { ok: false, code, at, parts: told(null) };
  }
  const manifest = read.value;
  for (const part of parts)
    for (const { path } of manifest.files) {
      const verdict = part.rows.get(path)?.verdict ?? "ok";
      if (verdict !== "ok") unreadable.get(part.given)?.push({ path, why: verdict });
    }

  const supplied: (Supplied | null)[] = [];
  for (const source of suppliedSources) {
    const { done } = await collect(streamOf(source), 0);
    supplied.push(done.ok ? { source, sha256: done.sha256, bytes: done.bytes } : null);
  }
  const usable = supplied.filter((one) => one !== null);
  const file = readerOf(manifest, parts, usable);

  const documentPath = caseFilePath({ is: "case_document" });
  const listed = manifest.files.find(({ path }) => path === documentPath);
  // Without its own entry nothing says which part holds the text the rest is about.
  if (listed === undefined) return { ok: false, code: "manifest_malformed", at: "files", parts: told(manifest) };
  const { bytes: documentBytes, done } = await collect(file(documentPath), CASE_LIMITS.documentBytes);
  if (!done.ok && done.code !== "file_altered") {
    if (done.code === "file_unreadable")
      for (const part of parts) {
        const { why } = done;
        const held = unreadable.get(part.given);
        if (part.rows.has(documentPath) && held?.every(({ path }) => path !== documentPath))
          held.push({ path: documentPath, why });
      }
    const { sha256: wanted, part } = listed;
    return { ok: false, code: "document_missing", wanted, part, parts: told(manifest) };
  }
  const altered = !done.ok;
  const documentSha256 = done.ok ? done.value.sha256 : done.sha256;
  if (documentBytes === null)
    return { ok: false, code: "case_too_large", of: "document", altered, parts: told(manifest) };
  const text = fromUtf8(documentBytes);
  if (text === null)
    return { ok: false, code: "case_malformed", of: "document", at: null, altered, parts: told(manifest) };
  const document = readCaseDocument(text);
  if (!document.ok) {
    const { code, at } = document;
    const of = "document";
    switch (code) {
      case "case_format_unknown":
        return { ok: false, code, of, names: at, altered, parts: told(manifest) };
      case "case_method_unknown":
        return {
          ok: false,
          code: "version_not_held",
          of,
          names: document.version ?? null,
          altered,
          parts: told(manifest),
        };
      case "case_too_large":
        return { ok: false, code, of, altered, parts: told(manifest) };
      default:
        return { ok: false, code, of, at, altered, parts: told(manifest) };
    }
  }

  const { materials, calculations } = document.value;
  const named = new Set<Sha256Hex>([
    ...manifest.files.map(({ sha256: digest }) => digest),
    ...materials.map(({ sha256: digest }) => digest),
    ...calculations.flatMap(({ workbook }) => (workbook === null ? [] : [workbook.original])),
  ]);
  const unused = supplied.flatMap((one, place): UnusedFile[] => {
    if (one === null) return [{ given: place, why: "source-unreadable" }];
    return named.has(one.sha256) ? [] : [{ given: place, why: "matches_nothing" }];
  });
  return {
    ok: true,
    value: {
      manifest,
      manifestSha256,
      document: document.value,
      documentSha256,
      parts: told(manifest),
      supplied: usable.map(({ sha256: digest }) => digest),
      unused,
      given: sha256(
        canonicalJson({
          archives: archives.map(({ print }) => print),
          supplied: supplied.map((one) => one?.sha256 ?? null),
        }),
      ),
      file,
    },
  };
}
