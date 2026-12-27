// A file the engine cannot read whole as it stands, and the view of it the engine can. The engine finds a document
// through its trailer, which a cut file has lost with its tail, and it reads no page past the number the page tree's
// root states, which can be too low. Both are mended by writing a tail after what is whole in the file: a trailer, and,
// where the root's count is too low, a catalog and a root that state none, so that the engine counts the pages itself.

import { openPdf, type PdfDictMap, type PdfDocument, type PdfValue, readActive } from "@civicsmith/found-formats-pdf";

const latin1 = (text: string): Uint8Array => Uint8Array.from(text, (character) => character.charCodeAt(0));

const endOfObject = latin1("endobj");
const startOfObject = latin1("obj");
const closingIndex = latin1("startxref");
const catalogName = latin1("/Catalog");

const slash = 0x2f;
const letterO = 0x6f;
const space = 0x20;

/** The room a file is loaded with, after its own bytes, for the tail `repaired` writes. A tail holds a trailer and at
 *  most the references of one page-tree node, so the room is enough for a root of some 25,000 kids. */
export const TAIL_ROOM = 256 * 1024;

// The numbers of the two objects a tail may add: the largest a PDF allows, which no file is known to use.
const catalogNumber = 8388606;
const pagesNumber = 8388607;

const matchesAt = (bytes: Uint8Array, pattern: Uint8Array, at: number): boolean => {
  for (let i = 0; i < pattern.length; i++) if (bytes[at + i] !== pattern[i]) return false;
  return true;
};

/** The last place in `bytes` where `pattern` stands whole, or -1. */
function lastIndexOf(bytes: Uint8Array, pattern: Uint8Array): number {
  for (let at = bytes.length - pattern.length; at >= 0; at--) if (matchesAt(bytes, pattern, at)) return at;
  return -1;
}

/** The object whose header (`12 0 obj`) has its `obj` at `at`, or null when no header does. */
function objectOpenedAt(bytes: Uint8Array, at: number): PdfValue | null {
  if (!matchesAt(bytes, startOfObject, at)) return null;
  const numbers = /(?:^|\D)(\d+)\s+(\d+)\s+$/.exec(String.fromCharCode(...bytes.subarray(Math.max(0, at - 24), at)));
  return numbers === null ? null : { t: "ref", n: Number(numbers[1]), g: Number(numbers[2]) };
}

/** Whether the file ends before its closing index. A file is whole when nothing of an object follows its last
 *  `startxref`: one with an object after it belongs to an earlier revision, or to a linearized file's first page. */
export function isCutShort(bytes: Uint8Array): boolean {
  const index = lastIndexOf(bytes, closingIndex);
  if (index < 0) return true;
  for (let at = index; at < bytes.length; at++) {
    if (bytes[at] === letterO && objectOpenedAt(bytes, at) !== null) return true;
  }
  return lastIndexOf(bytes, endOfObject) > index;
}

/** What a trailer says of a document's encryption: nothing for a plain one. */
type Security = Readonly<Record<string, PdfValue>>;

/** The trailer's entries that state how the document is encrypted; null when the file has lost what its key is made
 *  from, so that no password, not even an empty one, could be tried. */
function securityOf(document: PdfDocument, trailer: PdfDictMap): Security | null {
  if (!document.isEncrypted()) return {};
  let handler: PdfValue = trailer.Encrypt ?? null;
  if (handler === null) {
    // The trailer that named it is lost, and the handler's own dictionary may still be in the file.
    const object = readActive(document).find((item) => item.kind === "encryption")?.where?.object ?? null;
    if (object !== null) handler = { t: "ref", n: object, g: 0 };
  }
  const revision = document.resolve(document.dictOf(handler)?.R);
  const id = document.resolve(trailer.ID);
  const hasId = id !== null && typeof id === "object" && id.t === "arr" && id.items.length > 0;
  // Through revision 4 the key is made from the file's identifier as well as the password.
  if (typeof revision !== "number" || (revision < 5 && !hasId)) return null;
  return { Encrypt: handler, ...(hasId ? { ID: id } : {}) };
}

/** Whether the file says that it is encrypted and has lost what its key is made from. */
export async function hasLostKey(bytes: Uint8Array): Promise<boolean> {
  const document = await openPdf(bytes);
  return document?.isEncrypted() === true && securityOf(document, document.revision()?.trailer ?? {}) === null;
}

/** The catalog's entries, when `value` leads to one that names a page tree; else null. */
function catalogAt(document: PdfDocument, value: PdfValue | undefined): PdfDictMap | null {
  const map = document.dictOf(value);
  const type = document.resolve(map?.Type);
  const isCatalog = type !== null && typeof type === "object" && type.t === "name" && type.v === "Catalog";
  return isCatalog && document.dictOf(map?.Pages) !== null ? map : null;
}

/** The last catalog in the file outside a compressed stream, or null. An object that only mentions one is passed over. */
function lastCatalog(document: PdfDocument, bytes: Uint8Array): PdfValue | null {
  let isMentioned = false;
  for (let at = bytes.length - 1; at >= 0; at--) {
    if (bytes[at] === slash) isMentioned ||= matchesAt(bytes, catalogName, at);
    if (!isMentioned || bytes[at] !== letterO) continue;
    const object = objectOpenedAt(bytes, at);
    if (object === null) continue;
    if (catalogAt(document, object) !== null) return object;
    isMentioned = false;
  }
  return null;
}

/** A value as a file writes it. */
function written(value: PdfValue): string {
  if (value === null || typeof value !== "object") return String(value);
  switch (value.t) {
    case "name":
      return `/${value.v.replace(/[^\w.+-]/g, (character) => `#${character.charCodeAt(0).toString(16).padStart(2, "0")}`)}`;
    case "str":
      return `<${Array.from(value.raw, (byte) => byte.toString(16).padStart(2, "0")).join("")}>`;
    case "ref":
      return `${value.n} ${value.g} R`;
    case "arr":
      return `[${value.items.map(written).join(" ")}]`;
    case "dict":
      return dictionary(value.map);
  }
}

const dictionary = (map: PdfDictMap): string =>
  `<< ${Object.entries(map)
    .map(([key, value]) => `${written({ t: "name", v: key })} ${written(value)}`)
    .join(" ")} >>`;

/** Mends the file whose bytes are the first `size` of `bytes`, in the room after them, and returns `bytes`; null when
 *  it cannot be mended: it names no catalog that can be read, has lost the key to its encryption, or needs a longer
 *  tail than there is room for. The whole of `bytes` is written over, so no second copy of the file is made. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export async function repaired(bytes: Uint8Array, size: number): Promise<Uint8Array | null> {
  const file = bytes.subarray(0, size);
  const document = await openPdf(file);
  if (document === null) return null;
  const cutShort = isCutShort(file);
  const trailer = document.revision()?.trailer ?? {};
  const security = securityOf(document, trailer);
  let root = catalogAt(document, trailer.Root) === null ? lastCatalog(document, file) : (trailer.Root as PdfValue);
  if (security === null || root === null) return null;

  const objects: string[] = [];
  const top = document.dictOf(catalogAt(document, root)?.Pages);
  const count = document.resolve(top?.Count);
  if (typeof count === "number" && count < document.pageCount && top?.Kids !== undefined) {
    root = { t: "ref", n: catalogNumber, g: 0 };
    // Its pages keep the root they name as their parent, so what they inherit from it still holds.
    objects.push(
      `${catalogNumber} 0 obj\n<< /Type /Catalog /Pages ${pagesNumber} 0 R >>\nendobj\n`,
      `${pagesNumber} 0 obj\n<< /Type /Pages /Kids ${written(top.Kids)} >>\nendobj\n`,
    );
  }
  const entries = { Root: root, ...security };
  // A cut file's own indexes are out of date, so it is given none and the engine looks for its objects; a whole file's
  // stand, and the tail is one revision more.
  let end: (at: number) => string = () => `trailer\n${dictionary(entries)}\n%%EOF\n`;
  const previous = /^startxref\s+(\d+)/.exec(
    String.fromCharCode(...file.subarray(lastIndexOf(file, closingIndex)).subarray(0, 40)),
  );
  if (!cutShort && previous !== null) {
    const offset = (value: number): string => String(value).padStart(10, "0");
    end = (at) => {
      const table = objects.map((_, i) => {
        const before = objects.slice(0, i).join("").length;
        return `${offset(at + 1 + before)} 00000 n \n`;
      });
      const section = `xref\n${catalogNumber} ${objects.length}\n${table.join("")}`;
      const sized = { Size: pagesNumber + 1, Prev: Number(previous[1]), ...entries };
      const index = at + 1 + objects.join("").length;
      return `${section}trailer\n${dictionary(sized)}\nstartxref\n${offset(index)}\n%%EOF\n`;
    };
  }
  const tailAt = (at: number): Uint8Array => latin1(`\n${objects.join("")}${end(at)}`);

  // The tail stands at the very end, where the engine looks for it first, and is as long wherever it stands.
  const at = bytes.length - tailAt(0).length;
  const kept = cutShort ? lastIndexOf(file, endOfObject) + endOfObject.length : size;
  if (at < kept) return null;
  bytes.fill(space, kept, at);
  bytes.set(tailAt(at), at);
  return bytes;
}
