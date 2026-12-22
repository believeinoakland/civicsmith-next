// A file cut before its closing index: how it is told, and the view of it the engine can open. The engine finds a
// document's root through the trailer, which a cut file has lost with its tail, so a trailer naming the last catalog
// still in the file is written after its last complete object.

const latin1 = (text: string): Uint8Array => Uint8Array.from(text, (character) => character.charCodeAt(0));

const endOfObject = latin1("endobj");
const startOfObject = latin1("obj");
const closingIndex = latin1("startxref");
const catalogName = latin1("/Catalog");

// How far before the catalog's `/Type` value its object's header is looked for.
const catalogWindow = 256;

const matchesAt = (bytes: Uint8Array, pattern: Uint8Array, at: number): boolean => {
  for (let i = 0; i < pattern.length; i++) if (bytes[at + i] !== pattern[i]) return false;
  return true;
};

/** The last place in `[from, to)` where `pattern` stands whole, or -1. */
function lastIndexOf(bytes: Uint8Array, pattern: Uint8Array, from: number, to: number): number {
  for (let at = to - pattern.length; at >= from; at--) if (matchesAt(bytes, pattern, at)) return at;
  return -1;
}

/** Whether the file ends before its closing index. A file is whole when `startxref` follows its last object: one
 *  earlier in the file belongs to an earlier revision, or to a linearized file's first page. */
export function isCutShort(bytes: Uint8Array): boolean {
  const lastObject = lastIndexOf(bytes, endOfObject, 0, bytes.length);
  return lastIndexOf(bytes, closingIndex, Math.max(0, lastObject), bytes.length) < 0;
}

/** The number and generation (`12 0`) of the object whose dictionary holds the `/Catalog` at `at`, or null. */
function objectHolding(bytes: Uint8Array, at: number): string | null {
  const from = Math.max(0, at - catalogWindow);
  const header = lastIndexOf(bytes, startOfObject, from, at);
  if (header < 0) return null;
  const before = String.fromCharCode(...bytes.subarray(Math.max(from, header - 24), header));
  const after = String.fromCharCode(...bytes.subarray(header + startOfObject.length, at));
  const numbers = /(?:^|\D)(\d+)\s+(\d+)\s+$/.exec(before);
  return numbers !== null && /^\s*<</.test(after) ? `${numbers[1]} ${numbers[2]}` : null;
}

/** The cut file up to its last complete object, with a trailer naming its last catalog; null when it holds no complete
 *  object, or no catalog outside a compressed stream. */
export function closedView(bytes: Uint8Array): Uint8Array | null {
  const lastObject = lastIndexOf(bytes, endOfObject, 0, bytes.length);
  if (lastObject < 0) return null;
  const end = lastObject + endOfObject.length;
  let root: string | null = null;
  for (let at = end; root === null; ) {
    at = lastIndexOf(bytes, catalogName, 0, at);
    if (at < 0) return null;
    root = objectHolding(bytes, at);
  }
  const trailer = latin1(`\ntrailer\n<< /Root ${root} R >>\n%%EOF\n`);
  const view = new Uint8Array(end + trailer.length);
  view.set(bytes.subarray(0, end));
  view.set(trailer, end);
  return view;
}
