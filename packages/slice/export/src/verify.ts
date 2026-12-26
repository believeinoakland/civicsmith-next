// Checking a copy whole. Everything the copy answers is judged before it is used; what it takes in memory grows with
// the number of files, texts, markers and history entries, never with their size.
import {
  canonicalJson,
  type JsonValue,
  type Outcome,
  type Sha256Hex,
  sha256,
  startSha256,
} from "@civicsmith/kernel-grammar";
import type { ExportedTombstone, HistoryEntry, OwnerReadings, Row, RowNames, Scope } from "@civicsmith/kernel-store";
import type {
  CheckCode,
  CheckGiven,
  CheckListed,
  CheckPlace,
  CopyLacks,
  CopyUnreadable,
  ExportCopy,
  ExportCounts,
  ExportedFiles,
  ExportManifest,
  ExportVerdict,
  FileEntry,
  FormUnknown,
  KindUnread,
  ManifestEntry,
  ManifestMalformed,
  MarkersEntry,
  PageEntry,
  PartFault,
  RemarkCode,
  SourcePageEntry,
  TableStated,
  TeamCopyKind,
} from "../contract.ts";
import { EXPORT_FORM, FINDINGS_MAX, PART_ENTRIES } from "./constants.ts";
import { accept, refuse } from "./outcome.ts";
import { isAsListed, readMarkers, readPage } from "./page.ts";
import { namesOf, readingOf } from "./said.ts";
import { isKind, isManifest, readEntries, SCOPES } from "./shapes.ts";
import { isSignedFor } from "./signed.ts";
import { compareValues, isObject, readRow, writeRow } from "./values.ts";

// Thrown to end the check where the copy could not be read, so that no verdict is given.
class Unreadable extends Error {}

/** Asks the copy for something, and answers it where it is of its type, or `null` where the copy lacks it. */
async function asked<T>(
  ask: () => Promise<Outcome<unknown, CopyLacks | CopyUnreadable>>,
  is: (value: unknown) => value is T,
): Promise<T | null> {
  let answer: Outcome<unknown, CopyLacks | CopyUnreadable>;
  try {
    answer = await ask();
  } catch {
    throw new Unreadable();
  }
  if (answer.ok) return is(answer.value) ? answer.value : null;
  if (answer.code === "copy_lacks") return null;
  throw new Unreadable();
}

const isText = (value: unknown): value is string => typeof value === "string";
const isBytes = (value: unknown): value is Uint8Array => value instanceof Uint8Array;
const isAnything = (_value: unknown): _value is unknown => true;

class Listing<C extends CheckCode | RemarkCode> {
  readonly #listed: { readonly code: C; readonly at: CheckPlace }[] = [];
  #total = 0;

  add(code: C, at: CheckPlace = {}): void {
    this.#total += 1;
    if (this.#listed.length < FINDINGS_MAX) this.#listed.push({ code, at });
  }

  /** Adds so many alike, asking where one lies only of those that are listed. */
  addMany(code: C, count: number, places: Iterator<CheckPlace, undefined>): void {
    const room = Math.min(count, FINDINGS_MAX - this.#listed.length);
    for (let i = 0; i < room; i++) this.#listed.push({ code, at: places.next().value ?? {} });
    this.#total += count;
  }

  get(): CheckListed<C> {
    return { listed: this.#listed, total: this.#total };
  }

  get isEmpty(): boolean {
    return this.#total === 0;
  }
}

const tableKey = (at: { readonly scope: Scope; readonly owner: string; readonly table: string }): string =>
  `${at.scope}:${at.owner}:${at.table}`;
const tablePlace = ({ scope, owner, table }: Pick<PageEntry, "scope" | "owner" | "table">): CheckPlace => ({
  scope,
  owner,
  table,
});
const fileKey = (files: ExportedFiles, digest: string): string => `${files}:${digest}`;

/** A place a file is named from, and the size its rows state where one does. */
type Named = {
  readonly files: ExportedFiles;
  readonly sha256: Sha256Hex;
  readonly from: CheckPlace;
  readonly sizes: Set<number>;
};
/** A whole's parts by its latest listing. */
type Listed = { readonly listing: number; readonly parts: readonly Sha256Hex[] };
/** One item's history as the rows tell it. */
type Told = {
  readonly from: CheckPlace;
  readonly item: string;
  readonly entries: Pick<HistoryEntry, "entry" | "place" | "base">[];
  readonly standsAt: string[];
};

/** What a row is told by from a later one: the values of its key, and the digest of the whole of it. */
type Mark = { readonly key: Row; readonly row: Sha256Hex };

const markOf = (key: readonly string[], row: Row): Mark => ({
  key: Object.fromEntries(key.map((column) => [column, row[column] ?? null])),
  row: sha256(canonicalJson(writeRow(row))),
});

// The mark a page before this one answered; any other text is the caller's defect.
function readMark(text: string): Mark {
  const { key, row } = JSON.parse(text) as { readonly key: unknown; readonly row: Sha256Hex };
  const read = readRow(key);
  if (read === null) throw new TypeError("export: a text given as a row's mark is none");
  return { key: read, row };
}

/** Whether a row stands where the order of its table's key puts it: it holds every column of the key, comes no earlier
 *  than the row before it, and is not that row again. Two rows alike are one row given twice only where their key tells
 *  rows apart: neither null, nor an integer past the safe ones, which is read as the nearest number. */
function isInPlace(row: Row, before: { readonly key: Row; readonly digest: () => Sha256Hex }, key: readonly string[]) {
  for (const column of key) {
    const order = compareValues(before.key[column] ?? null, row[column] ?? null);
    if (order !== 0) return order < 0;
  }
  const isTold = key.every((column) => {
    const value = row[column] ?? null;
    return value !== null && !(typeof value === "number" && Math.abs(value) > Number.MAX_SAFE_INTEGER);
  });
  return !isTold || markOf(key, row).row !== before.digest();
}

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export function rowsInOrder(
  key: readonly string[],
  rows: readonly Row[],
  after: string | null,
): { readonly misplaced: number; readonly last: string | null } {
  let misplaced = 0;
  const mark = after === null ? null : readMark(after);
  let before = mark === null ? null : { key: mark.key, digest: () => mark.row };
  for (const row of rows) {
    const isKeyed = key.every((column) => Object.hasOwn(row, column));
    if (!isKeyed || (before !== null && key.length > 0 && !isInPlace(row, before, key))) misplaced += 1;
    before = { key: row, digest: () => markOf(key, row).row };
  }
  const last = rows.at(-1);
  if (last === undefined) return { misplaced, last: after };
  const { key: held, row } = markOf(key, last);
  return { misplaced, last: canonicalJson({ key: writeRow(held), row }) };
}

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const kindOf = ({ kind = "reduced" }: Pick<ExportManifest, "kind">): TeamCopyKind => kind;

// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export function readManifest(
  given: unknown,
): Outcome<
  { readonly manifest: ExportManifest; readonly fingerprint: Sha256Hex },
  ManifestMalformed | FormUnknown | KindUnread,
  { readonly fingerprint?: Sha256Hex }
> {
  let read: unknown;
  let text: string;
  try {
    // Taken as text once, so that what is judged is what is fingerprinted.
    text = canonicalJson(given as JsonValue);
    read = JSON.parse(text);
  } catch {
    return refuse("manifest_malformed");
  }
  if (isObject(read) && Number.isSafeInteger(read.form) && read.form !== EXPORT_FORM)
    return { ok: false, code: "form_unknown", fingerprint: sha256(text) };
  if (isObject(read) && typeof read.kind === "string" && !isKind(read.kind))
    return { ok: false, code: "kind_unread", fingerprint: sha256(text) };
  return isManifest(read) ? accept({ manifest: read, fingerprint: sha256(text) }) : refuse("manifest_malformed");
}

export function readManifestPart(
  manifest: ExportManifest,
  part: number,
  body: unknown,
): Outcome<readonly ManifestEntry[], PartFault> {
  const listed = manifest.parts[part];
  if (listed === undefined || typeof body !== "string" || sha256(body) !== listed.fingerprint)
    return refuse("part_fault");
  const entries = readEntries(body);
  return entries === null || entries.length !== listed.entries || entries.length > PART_ENTRIES
    ? refuse("part_fault")
    : accept(entries);
}

class Check {
  readonly findings = new Listing<CheckCode>();
  readonly remarks = new Listing<RemarkCode>();
  readonly #copy: ExportCopy;
  readonly #readings: ReadonlyMap<string, OwnerReadings>;
  readonly #named = new Map<string, Named>();
  readonly #wholes = new Map<string, Listed>();
  readonly #texts = new Map<string, CheckPlace>();
  readonly #textsHeld = new Set<string>();
  readonly #textsGone = new Set<string>();
  readonly #histories = new Map<string, Told>();
  readonly #historiesGone = new Set<string>();
  readonly #lastRows = new Map<string, string | null>();
  /** Whether some row the copy should hold was not read, so that what it names is not known. */
  #isBlind = false;

  constructor(copy: ExportCopy, readings: readonly OwnerReadings[]) {
    this.#copy = copy;
    this.#readings = new Map(readings.map((one) => [String(one.owner), one]));
  }

  // ---- the manifest ----

  /** The manifest and its fingerprint; the manifest is `null` where none of this form was read. */
  async manifest(): Promise<{ readonly manifest: ExportManifest | null; readonly fingerprint: Sha256Hex | null }> {
    const given = await asked(() => this.#copy.manifest(), isAnything);
    const read = readManifest(given);
    if (read.ok) return read.value;
    this.findings.add(read.code);
    return { manifest: null, fingerprint: read.fingerprint ?? null };
  }

  /** Every table stated, by its place, held against those expected. One whose rows the checker expects to stay out of
   *  the copy is answered so, whatever the manifest says of it, and a page or a marker of it is then found. */
  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  tables(manifest: ExportManifest, expects: CheckGiven["expects"]): ReadonlyMap<string, TableStated> {
    const stated = new Map<string, TableStated>();
    for (const table of manifest.tables) {
      if (stated.has(tableKey(table))) this.findings.add("table_misstated", tablePlace(table));
      stated.set(tableKey(table), table);
    }
    for (const table of manifest.unsettled ?? []) this.remarks.add("table_unsettled", tablePlace(table));
    for (const table of manifest.apart ?? []) this.remarks.add("table_apart", tablePlace(table));
    if (expects === null) return stated;
    const expected = new Set<string>();
    for (const table of expects) {
      const key = tableKey(table);
      expected.add(key);
      const found = stated.get(key);
      const at: CheckPlace = { scope: table.scope, owner: table.owner, table: table.table };
      if (found === undefined) this.findings.add("table_unstated", at);
      else if (found.carried !== table.carried || found.class !== table.class) {
        this.findings.add("table_misstated", at);
        const { scope, owner, table: name } = found;
        if (table.carried === "none")
          stated.set(key, { scope, owner, table: name, carried: "none", class: table.class } as TableStated);
      }
    }
    for (const [key, table] of stated) if (!expected.has(key)) this.remarks.add("table_unexpected", tablePlace(table));
    return stated;
  }

  /** The entries of every part whose text is the one the manifest fingerprints. A file listed twice is a fault of the
   *  part that lists it again. */
  async entries(manifest: ExportManifest): Promise<readonly ManifestEntry[]> {
    const all: ManifestEntry[] = [];
    const files = new Set<string>();
    for (const index of manifest.parts.keys()) {
      const entries = readManifestPart(manifest, index, await asked(() => this.#copy.part(index), isText));
      if (!entries.ok) {
        this.#isBlind = true;
        this.findings.add("part_fault", { index });
        continue;
      }
      for (const entry of entries.value) {
        all.push(entry);
        if (entry.entry !== "file") continue;
        const key = fileKey(entry.files, entry.sha256);
        if (files.has(key)) this.findings.add("part_fault", { index, files: entry.files, sha256: entry.sha256 });
        files.add(key);
      }
    }
    return all;
  }

  // ---- pages ----

  /** Holds the pages listed against the tables stated: each of a table that carries rows, under its class, and every
   *  such table and every scope's markers in a sequence with no page missing. Answers those to read, each sequence in
   *  its order. */
  // canon:4e3p4d — In corpus export each scope exports its part, and the verifier checks hashes across the whole
  pages(
    entries: readonly ManifestEntry[],
    stated: ReadonlyMap<string, TableStated>,
  ): readonly (PageEntry | MarkersEntry)[] {
    const sequences = new Map<string, { readonly at: CheckPlace; readonly read: (PageEntry | MarkersEntry)[] }>();
    for (const table of stated.values())
      if (table.carried === "rows") sequences.set(tableKey(table), { at: tablePlace(table), read: [] });
    for (const scope of SCOPES) sequences.set(scope, { at: { scope }, read: [] });
    for (const entry of entries) {
      if (entry.entry === "file" || entry.entry === "source_page") continue;
      const key = entry.entry === "markers" ? entry.scope : tableKey(entry);
      if (entry.entry === "page") {
        const at = { ...tablePlace(entry), index: entry.index };
        const table = stated.get(key);
        if (table?.carried !== "rows") {
          this.findings.add("withheld_carried", at);
          continue;
        }
        if (table.class !== entry.class) this.findings.add("table_misstated", at);
      }
      sequences.get(key)?.read.push(entry);
    }
    const missing = (at: CheckPlace, index: number): void => {
      this.#isBlind = true;
      this.findings.add("page_missing", { ...at, index });
    };
    for (const { at, read } of sequences.values()) {
      let next = 0;
      for (const { index } of read.sort((a, b) => a.index - b.index)) {
        // A page listed twice stands in another's place.
        if (index < next) this.findings.add("page_misplaced", { ...at, index });
        else if (index > next) missing(at, next);
        next = Math.max(next, index + 1);
      }
      if (read.length === 0) missing(at, 0);
    }
    return [...sequences.values()].flatMap(({ read }) => read);
  }

  async page(
    of: ExportManifest["export"],
    entry: PageEntry | MarkersEntry,
    stated: ReadonlyMap<string, TableStated>,
    unread: Set<string>,
  ): Promise<void> {
    const at: CheckPlace =
      entry.entry === "page"
        ? { ...tablePlace(entry), index: entry.index }
        : { scope: entry.scope, index: entry.index };
    const body = await asked(() => this.#copy.page(entry), isText);
    if (body === null) {
      this.#isBlind = true;
      return this.findings.add("page_missing", at);
    }
    if (entry.entry === "markers") {
      const markers = readMarkers(of, entry, body);
      if (!markers.ok) return this.findings.add(markers.code, at);
      for (const marker of markers.value) this.#account(entry.scope, marker);
      return;
    }
    const page = readPage(of, entry, body);
    if (!page.ok) {
      this.#isBlind = true;
      return this.findings.add(page.code, at);
    }
    this.#order(stated.get(tableKey(entry)), page.value.rows, at);
    const reading = readingOf(this.#readings.get(entry.owner), entry.table);
    if (reading === null) {
      this.#isBlind = true;
      if (!unread.has(tableKey(entry))) this.findings.add("table_unread", tablePlace(entry));
      unread.add(tableKey(entry));
      return;
    }
    let unreadable = 0;
    for (const row of page.value.rows) {
      const said = namesOf(reading, row, entry.scope);
      if (said === null) {
        unreadable += 1;
        this.#isBlind = true;
        this.findings.add("row_unreadable", at);
      } else this.#follow(said, entry.scope, at);
    }
    // canon:hv0erp — An export carries its own manifest and is checked on both sides
    if (unreadable !== entry.unread) this.findings.add("counts_differ", { ...at, item: "unread" });
  }

  /** Holds a page's rows to the order of the key their table states, from the last row of the page before. */
  #order(table: TableStated | undefined, rows: readonly Row[], at: CheckPlace): void {
    if (table?.carried !== "rows") return;
    const place = tableKey(table);
    const { misplaced, last } = rowsInOrder(table.key, rows, this.#lastRows.get(place) ?? null);
    for (let i = 0; i < misplaced; i++) this.findings.add("row_misplaced", at);
    this.#lastRows.set(place, last);
  }

  /** A marker stands only in a table whose rows are not withheld, and under its class. */
  // canon:xvmk0h — A source's records are exempt from purge and never leak
  marked(stated: ReadonlyMap<string, TableStated>, scope: Scope, marker: ExportedTombstone): void {
    const table = stated.get(tableKey({ scope, owner: marker.owner, table: marker.table }));
    const at: CheckPlace = { scope, owner: marker.owner, table: marker.table };
    if (table === undefined || table.carried === "none") this.findings.add("withheld_carried", at);
    else if (table.class !== marker.exportClass) this.findings.add("table_misstated", at);
  }

  readonly markers: { readonly scope: Scope; readonly marker: ExportedTombstone }[] = [];

  // canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
  #account(scope: Scope, marker: ExportedTombstone): void {
    this.markers.push({ scope, marker });
    try {
      const accounts = this.#readings.get(marker.owner)?.accounts(marker);
      for (const item of accounts?.items ?? []) this.#historiesGone.add(`${scope}:${item}`);
      for (const text of accounts?.texts ?? []) this.#textsGone.add(text);
    } catch {
      // A marker its owner cannot read accounts for nothing: what it would have excused is then found.
    }
  }

  // ---- what rows say ----

  #follow(said: RowNames, scope: Scope, at: CheckPlace): void {
    for (const named of said.names) {
      if (named.held === "text") {
        if (!this.#texts.has(named.sha256)) this.#texts.set(named.sha256, at);
      } else this.#name(named.files, named.sha256, named.size, at);
    }
    for (const { sha256: digest, text } of said.texts) {
      this.#textsHeld.add(digest);
      if (sha256(text) !== digest) this.findings.add("text_altered", { ...at, sha256: digest });
    }
    for (const whole of said.wholes) {
      for (const part of whole.parts) this.#name("captured", part, null, at);
      const held = this.#wholes.get(whole.sha256);
      if (held === undefined || held.listing < whole.listing)
        this.#wholes.set(whole.sha256, { listing: whole.listing, parts: whole.parts });
    }
    for (const { item, entry, place, base } of said.history)
      this.#history(scope, item, at).entries.push({ entry, place, base });
    for (const { item, entry } of said.standsAt) this.#history(scope, item, at).standsAt.push(entry);
  }

  #name(files: ExportedFiles, digest: Sha256Hex, size: number | null, from: CheckPlace): void {
    const key = fileKey(files, digest);
    const named = this.#named.get(key) ?? { files, sha256: digest, from, sizes: new Set<number>() };
    this.#named.set(key, named);
    if (size !== null) named.sizes.add(size);
  }

  #history(scope: Scope, item: string, from: CheckPlace): Told {
    const key = `${scope}:${item}`;
    const told = this.#histories.get(key) ?? { from, item, entries: [], standsAt: [] };
    this.#histories.set(key, told);
    return told;
  }

  /** Every text named is held, or a marker accounts for it. */
  texts(): void {
    for (const [digest, at] of this.#texts)
      if (!this.#textsHeld.has(digest) && !this.#textsGone.has(digest))
        this.findings.add("text_missing", { ...at, sha256: digest });
  }

  /** Every item's history is whole, or a marker accounts for what it lacks. */
  histories(): void {
    for (const [key, told] of this.#histories) {
      if (this.#historiesGone.has(key) || isWholeHistory(told.entries, told.standsAt)) continue;
      const { index: _, ...table } = told.from;
      this.findings.add("history_broken", { ...table, item: told.item });
    }
  }

  // ---- the parts of a complete copy ----

  /** Holds the pages of the parts that are listed to what the manifest states of them, and each to its bytes. Nothing
   *  here can tell what is in them. */
  // canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
  async sources({ sources }: ExportManifest, entries: readonly ManifestEntry[]): Promise<void> {
    const parts = sources?.locks.length ?? 0;
    const pages = sources?.pages ?? 0;
    // Each page by its place among all of them.
    const held = new Map<number, SourcePageEntry>();
    let last = -1;
    // They are listed after everything else, so that none is told apart by where it stands.
    const others = entries.findLastIndex((entry) => entry.entry !== "source_page");
    for (const [index, entry] of entries.entries()) {
      if (entry.entry !== "source_page") continue;
      const { part, page } = entry;
      const place = part * pages + page;
      const isPlaced = part < parts && page < pages && !held.has(place);
      if (!isPlaced || place < last || index < others) this.findings.add("sources_misstated", { part, page });
      if (!isPlaced) continue;
      held.set(place, entry);
      last = Math.max(last, place);
    }
    const lacking = parts * pages - held.size;
    if (lacking > 0) this.findings.addMany("source_page_missing", lacking, placesLacking(held, pages));
    this.#lengths(held, parts, pages);
    if (sources === undefined) return;
    for (const entry of held.values()) {
      const at: CheckPlace = { part: entry.part, page: entry.page };
      const bytes = await asked(() => this.#copy.sourcePage(sources.making, entry), isBytes);
      if (bytes === null) this.findings.add("source_page_missing", at);
      else if (!isAsListed(entry, bytes)) this.findings.add("source_page_altered", at);
    }
  }

  /** Every part that is listed whole is as long as the first that is. */
  #lengths(held: ReadonlyMap<number, SourcePageEntry>, parts: number, pages: number): void {
    const listed = new Map<number, { pages: number; size: number }>();
    for (const { part, size } of held.values()) {
      const one = listed.get(part) ?? { pages: 0, size: 0 };
      listed.set(part, { pages: one.pages + 1, size: one.size + size });
    }
    let length: number | null = null;
    for (let part = 0; part < parts; part++) {
      const one = listed.get(part);
      if (one?.pages !== pages) continue;
      length ??= one.size;
      if (one.size !== length) this.findings.add("sources_misstated", { part });
    }
  }

  // ---- files ----

  async files(entries: readonly FileEntry[]): Promise<void> {
    const listed = new Map(entries.map((entry) => [fileKey(entry.files, entry.sha256), entry]));
    for (const [key, named] of this.#named)
      if (!listed.has(key))
        this.findings.add("file_unlisted", { ...named.from, files: named.files, sha256: named.sha256 });
    for (const [key, entry] of listed) {
      const at: CheckPlace = { files: entry.files, sha256: entry.sha256 };
      // canon:xvmk0h — A source's records are exempt from purge and never leak
      if (!this.#isBlind && !this.#named.has(key)) this.findings.add("file_stray", at);
      if (entry.holding === "absent") {
        this.remarks.add("absent_at_source", at);
        continue;
      }
      const parts = entry.files === "captured" ? (this.#wholes.get(entry.sha256)?.parts ?? []) : [];
      // Where some row was not read, it may be the one that lists the parts.
      if (entry.holding === "in_parts" && parts.length === 0 && this.#isBlind) continue;
      const from: readonly { readonly sha256: Sha256Hex; readonly most: number }[] =
        entry.holding === "whole"
          ? [{ sha256: entry.sha256, most: entry.size ?? 0 }]
          : parts.map((part) => ({ sha256: part, most: listed.get(fileKey("captured", part))?.size ?? -1 }));
      const read = from.length === 0 || from.some(({ most }) => most < 0) ? null : await this.#bytes(entry.files, from);
      if (read === null) this.findings.add("file_missing", at);
      else if (read.digest !== entry.sha256 || (entry.size !== null && entry.size !== read.size))
        this.findings.add("file_altered", at);
      else if ([...(this.#named.get(key)?.sizes ?? [])].some((size) => size !== read.size))
        this.remarks.add("size_misstated", at);
    }
  }

  // The digest and size of files read one after another, each to its end or just past the size the manifest gives it,
  // since a copy may answer without end; or `null` where the copy lacks one.
  async #bytes(
    files: ExportedFiles,
    from: readonly { readonly sha256: Sha256Hex; readonly most: number }[],
  ): Promise<{ readonly digest: Sha256Hex; readonly size: number } | null> {
    const hash = startSha256();
    let size = 0;
    for (const one of from) {
      let offset = 0;
      while (offset <= one.most) {
        const at = offset;
        const bytes = await asked(() => this.#copy.file(files, one.sha256, at), isBytes);
        if (bytes === null) return null;
        if (bytes.length === 0) break;
        hash.update(bytes);
        offset += bytes.length;
      }
      size += offset;
    }
    return { digest: hash.digest(), size };
  }
}

// ---- the parts of a complete copy ----

/** Every place of a page in parts of so many pages that `held` lacks. */
function* placesLacking(held: ReadonlyMap<number, SourcePageEntry>, pages: number): Generator<CheckPlace, undefined> {
  for (let place = 0; ; place += 1)
    if (!held.has(place)) yield { part: Math.floor(place / pages), page: place % pages };
}

/** Whether an item's entries run from 1 without a gap or two in one place, each but the first written over an earlier
 *  one held, and the item stands at one held. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export function isWholeHistory(
  entries: readonly Pick<HistoryEntry, "entry" | "place" | "base">[],
  standsAt: readonly string[],
): boolean {
  const places = new Map(entries.map((one) => [one.entry, one.place]));
  if (places.size !== entries.length || !standsAt.every((entry) => places.has(entry))) return false;
  const inOrder = [...entries].sort((a, b) => a.place - b.place);
  return inOrder.every(({ place, base }, i) => {
    if (place !== i + 1) return false;
    if (i === 0) return base === null;
    const over = base === null ? undefined : places.get(base);
    return over !== undefined && over < place;
  });
}

export function countEntries(entries: Iterable<ManifestEntry>): Omit<ExportCounts, "tables"> {
  const counts = { pages: 0, rows: 0, rowsUnread: 0, markers: 0, files: 0, filesAbsent: 0 };
  for (const entry of entries) {
    if (entry.entry === "source_page") continue;
    if (entry.entry === "file") {
      counts.files += 1;
      if (entry.holding === "absent") counts.filesAbsent += 1;
      continue;
    }
    counts.pages += 1;
    if (entry.entry === "markers") counts.markers += entry.markers;
    else {
      counts.rows += entry.rows;
      counts.rowsUnread += entry.unread;
    }
  }
  return counts;
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export async function verifyExport(given: CheckGiven): Promise<Outcome<ExportVerdict, CopyUnreadable>> {
  try {
    return accept(await verdictOf(given));
  } catch (error) {
    if (error instanceof Unreadable) return refuse("copy_unreadable");
    throw error;
  }
}

async function verdictOf(given: CheckGiven): Promise<ExportVerdict> {
  const check = new Check(given.copy, given.readings);
  const { manifest, fingerprint } = await check.manifest();
  const isComplete = manifest !== null && kindOf(manifest) === "complete";
  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  const isSigned = isComplete ? await isSignedFor(manifest) : null;
  const told = {
    fingerprint,
    unchecked: [
      ...(given.fingerprint === null ? (["fingerprint_unknown"] as const) : []),
      ...(given.expects === null ? (["tables_unknown"] as const) : []),
      ...(isComplete && given.fingerprint === null ? (["signer_unknown"] as const) : []),
      ...(isComplete && isSigned === null ? (["signature_unjudged"] as const) : []),
      ...(isComplete ? (["parts_sealed"] as const) : []),
      ...(manifest !== null && manifest.apart === undefined ? (["moment_unstated"] as const) : []),
    ],
  };
  if (given.fingerprint !== null && fingerprint !== null && fingerprint !== given.fingerprint)
    check.findings.add("manifest_altered");
  if (manifest !== null) {
    const stated = check.tables(manifest, given.expects);
    const entries = await check.entries(manifest);
    const unread = new Set<string>();
    for (const entry of check.pages(entries, stated)) await check.page(manifest.export, entry, stated, unread);
    for (const { scope, marker } of check.markers) check.marked(stated, scope, marker);
    const counts: ExportCounts = { tables: manifest.tables.length, ...countEntries(entries) };
    for (const [item, count] of Object.entries(counts))
      if (manifest.counts[item as keyof ExportCounts] !== count) check.findings.add("counts_differ", { item });
    check.texts();
    check.histories();
    await check.files(entries.filter((entry) => entry.entry === "file"));
    if (isSigned === false) check.findings.add("signature_fault");
    await check.sources(manifest, entries);
    if (check.findings.isEmpty) {
      const verdict = check.remarks.isEmpty ? "verified" : "verified_with_remarks";
      return { ...told, verdict, remarks: check.remarks.get(), counts };
    }
  }
  return { ...told, verdict: "not_verified", findings: check.findings.get(), remarks: check.remarks.get() };
}
