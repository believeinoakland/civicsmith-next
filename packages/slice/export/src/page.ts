// A page's body: written by the sender, and read by whoever checks it. The body names its place, so it verifies nowhere
// but there. A page of a complete copy's parts is bytes, sealed, and nothing here reads what is in it.
import { canonicalJson, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import type { AdministratorsOnly, Exported, ExportedTombstone, Row } from "@civicsmith/kernel-store";
import type {
  ExportId,
  MarkersEntry,
  PageAltered,
  PageEntry,
  PageMalformed,
  PageMisplaced,
  SourcePageAltered,
  SourcePageEntry,
} from "../contract.ts";
import { fromBase64 } from "./base64.ts";
import { accept, refuse } from "./outcome.ts";
import { isMarker, readCanonical } from "./shapes.ts";
import { isObject, readRow, utf8Size, writeRow } from "./values.ts";

type PageRefusal = PageMalformed | PageAltered | PageMisplaced;
type RowsPlace = Pick<PageEntry, "class" | "index" | "owner" | "scope" | "table">;

/** The body of a page of rows. */
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export const rowsBody = (of: ExportId, place: RowsPlace, rows: readonly Row[]): string =>
  canonicalJson({
    class: place.class,
    export: of,
    index: place.index,
    owner: place.owner,
    rows: rows.map(writeRow),
    scope: place.scope,
    table: place.table,
  });

/** A marker as a page's body holds it: the fields the contract tells of, whatever else the store's reader gave. */
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
const writeMarker = ({ owner, table, key, ground, by, at, exportClass, project }: ExportedTombstone) => ({
  owner,
  table,
  key: writeRow(key),
  ground,
  by,
  at,
  exportClass,
  project,
});

/** The size of one marker in a page. */
export const markerSize = (marker: ExportedTombstone): number => utf8Size(canonicalJson(writeMarker(marker)));

/** The body of a page of markers. */
export const markersBody = (
  of: ExportId,
  place: Pick<MarkersEntry, "index" | "scope">,
  markers: readonly ExportedTombstone[],
): string => canonicalJson({ export: of, index: place.index, markers: markers.map(writeMarker), scope: place.scope });

// Reads a body against its entry: its bytes, then its form, then its place, the list being read by `read`.
function readBody<T>(
  entry: PageEntry | MarkersEntry,
  body: string,
  place: { readonly [field: string]: unknown },
  list: "rows" | "markers",
  listed: number,
  read: (written: unknown) => T | null,
): Outcome<readonly T[], PageRefusal> {
  if (typeof body !== "string" || sha256(body) !== entry.fingerprint || utf8Size(body) !== entry.size)
    return refuse("page_altered");
  const page = readCanonical(body);
  const fields = Object.keys(place);
  if (!isObject(page) || Object.keys(page).length !== fields.length + 1) return refuse("page_malformed");
  const held = page[list];
  if (!Array.isArray(held) || !fields.every((field) => Object.hasOwn(page, field))) return refuse("page_malformed");
  const items = held.map(read);
  if (!items.every((item) => item !== null)) return refuse("page_malformed");
  if (items.length !== listed || !fields.every((field) => page[field] === place[field]))
    return refuse("page_misplaced");
  return accept(items as readonly T[]);
}

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export function readPage(
  of: ExportId,
  entry: PageEntry,
  body: string,
): Outcome<{ readonly class: Exported | AdministratorsOnly; readonly rows: readonly Row[] }, PageRefusal> {
  const { index, owner, scope, table } = entry;
  const place = { class: entry.class, export: of, index, owner, scope, table };
  const read = readBody(entry, body, place, "rows", entry.rows, readRow);
  return read.ok ? accept({ class: entry.class, rows: read.value }) : read;
}

function readMarker(written: unknown): ExportedTombstone | null {
  if (!isMarker(written) || !isObject(written)) return null;
  const key = readRow(written.key);
  return key === null ? null : ({ ...written, key } as unknown as ExportedTombstone);
}

// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
export function readMarkers(
  of: ExportId,
  entry: MarkersEntry,
  body: string,
): Outcome<readonly ExportedTombstone[], PageRefusal> {
  const place = { export: of, index: entry.index, scope: entry.scope };
  return readBody(entry, body, place, "markers", entry.markers, readMarker);
}

// ---- a page of the parts ----

/** Whether a page's bytes are those its entry lists. */
export const isAsListed = ({ size, fingerprint }: SourcePageEntry, bytes: Uint8Array): boolean =>
  bytes.length === size && sha256(bytes) === fingerprint;

// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
export function readSourcePage(entry: SourcePageEntry, body: string): Outcome<Uint8Array, SourcePageAltered> {
  const bytes = typeof body === "string" ? fromBase64(body) : null;
  return bytes !== null && isAsListed(entry, bytes) ? accept(bytes) : refuse("source_page_altered");
}
