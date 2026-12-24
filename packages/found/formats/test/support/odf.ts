// OpenDocument texts and decks written in memory for the tests, as LibreOffice writes them unless a test says otherwise.
import assert from "node:assert/strict";
import * as C from "../../contract.ts";
import { type Member, zip } from "./zip.ts";

const TYPES = {
  odt: "application/vnd.oasis.opendocument.text",
  odp: "application/vnd.oasis.opendocument.presentation",
} as const;
const BODY = { odt: "text", odp: "presentation" } as const;
export type Flavour = keyof typeof TYPES;
export const FLAVOURS: readonly Flavour[] = ["odt", "odp"];

const OASIS = "urn:oasis:names:tc:opendocument:xmlns:";
export const NS = [
  ...["office", "text", "table", "presentation", "style", "script", "meta"].map((p) => `xmlns:${p}="${OASIS}${p}:1.0"`),
  `xmlns:draw="${OASIS}drawing:1.0"`,
  `xmlns:svg="${OASIS}svg-compatible:1.0"`,
  'xmlns:xlink="http://www.w3.org/1999/xlink"',
  'xmlns:dc="http://purl.org/dc/elements/1.1/"',
  'xmlns:loext="urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0"',
  'xmlns:officeooo="http://openoffice.org/2009/office"',
].join(" ");

/** `content.xml` with `body` in the format's own body element, and `styles` among its automatic styles. */
export const contentXml = (f: Flavour, body: string, styles = "", ns = NS): string =>
  `<?xml version="1.0" encoding="UTF-8"?><office:document-content ${ns}><office:automatic-styles>${styles}</office:automatic-styles>` +
  `<office:body><office:${BODY[f]}>${body}</office:${BODY[f]}></office:body></office:document-content>`;

export const stylesXml = (master: string): string =>
  `<?xml version="1.0"?><office:document-styles ${NS}><office:master-styles>${master}</office:master-styles></office:document-styles>`;

export const metaXml = (fields: Readonly<Record<string, string>>): string =>
  `<?xml version="1.0"?><office:document-meta ${NS}><office:meta>${Object.entries(fields)
    .map(([k, v]) => `<${k}>${v}</${k}>`)
    .join("")}</office:meta></office:document-meta>`;

/** A manifest's entries: a path, or a path whose member is encrypted. */
export type Listed = string | { readonly encrypted: string };
const manifestXml = (f: Flavour, listed: readonly Listed[]): string =>
  `<?xml version="1.0"?><manifest:manifest xmlns:manifest="${OASIS}manifest:1.0"><manifest:file-entry manifest:full-path="/" manifest:media-type="${TYPES[f]}"/>${listed
    .map((e) =>
      typeof e === "string"
        ? `<manifest:file-entry manifest:full-path="${e}" manifest:media-type=""/>`
        : `<manifest:file-entry manifest:full-path="${e.encrypted}" manifest:media-type=""><manifest:encryption-data/></manifest:file-entry>`,
    )
    .join("")}</manifest:manifest>`;

export type Spec = {
  readonly styles?: string;
  readonly master?: string;
  readonly meta?: string | null;
  readonly listed?: readonly Listed[];
  readonly manifest?: string;
  readonly content?: string | Uint8Array;
  readonly extra?: readonly Member[];
  /** Members given a wrong declared size, so that they cannot be read. */
  readonly broken?: readonly string[];
};

/** A package of the format holding `body`, with a `meta.xml` that states nothing unless told otherwise. */
export function odf(f: Flavour, body: string, o: Spec = {}): Uint8Array {
  const members: Member[] = [
    { name: "mimetype", data: TYPES[f], stored: true },
    { name: "META-INF/manifest.xml", data: o.manifest ?? manifestXml(f, o.listed ?? []) },
    { name: "content.xml", data: o.content ?? contentXml(f, body, o.styles) },
    ...(o.master === undefined ? [] : [{ name: "styles.xml", data: stylesXml(o.master) }]),
    ...(o.meta === null ? [] : [{ name: "meta.xml", data: o.meta ?? metaXml({}) }]),
    ...(o.extra ?? []),
  ];
  return zip(members.map((m) => (o.broken?.includes(m.name) ? { ...m, declaredSize: m.data.length + 1 } : m)));
}

/** A document's whole reading and its structure; both must be given. */
export async function readOdf(
  f: Flavour,
  bytes: Uint8Array,
): Promise<{ readonly head: C.DocumentHead; readonly piece: C.UnitsPiece; readonly structure: C.DocumentStructure }> {
  const doc = await C.openDocument(bytes, f);
  assert.ok(doc.ok, JSON.stringify(doc));
  const piece = await doc.units(null);
  const structure = await doc.structure();
  assert.ok(piece.ok && structure.ok, JSON.stringify(piece));
  assert.equal(piece.next, null);
  return { head: doc.head, piece, structure };
}

/** The units of one kind, or of every kind but the body's. */
export const units = (piece: C.UnitsPiece, ...kinds: readonly C.UnitKind[]): C.Unit[] =>
  piece.units.filter((u) => kinds.includes(u.kind));

/** How a place is named in its part. */
export const named = (place: C.Unit["place"]): string => (place.kind === "doc-part" ? place.element : place.ref);

export const unread = (code: C.UnreadCode, more: Partial<C.Unread> = {}): C.Unread => ({
  code,
  textLost: true,
  part: "content.xml",
  at: null,
  detail: null,
  count: null,
  ...more,
});
