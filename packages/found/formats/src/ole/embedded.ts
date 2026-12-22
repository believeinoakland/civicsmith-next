// The files embedded in a legacy office file: each a storage of its own, known by the hash of what it holds.

import { sha256Hasher } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentLink, DocumentRefusal } from "../../contract.ts";
import { sourceUnreadable } from "../source.ts";
import { type Ole, type OleEntry, pathOf } from "./index.ts";
import { codePageDecoder } from "./text.ts";

/** The whole of an office file of the ZIP kind, and of any file a person inserted, by the streams that hold them. */
const PACKAGE = "PACKAGE";
const NATIVE = "\u0001OLE10NATIVE";
const CONTROL = "\u0003OCXNAME";

/** What an embedded storage is: a file or an object of a program, or a control. */
export type EmbeddedKind = "embedded-file" | "object" | "control";

const streamNamed = (storage: OleEntry, name: string): OleEntry | undefined =>
  storage.children.find((c) => c.kind === "stream" && c.name.toUpperCase() === name);

/** What an embedded storage is, by the streams it holds. */
export function kindOf(storage: OleEntry): EmbeddedKind {
  if (streamNamed(storage, CONTROL) !== undefined) return "control";
  return streamNamed(storage, PACKAGE) !== undefined || streamNamed(storage, NATIVE) !== undefined
    ? "embedded-file"
    : "object";
}

/** The stream that holds what is embedded: a whole file where there is one, else the largest its program wrote, those
 * whose names begin with a control character being the container's own notes. */
function contentOf(storage: OleEntry): OleEntry | null {
  const whole = streamNamed(storage, PACKAGE) ?? streamNamed(storage, NATIVE);
  if (whole !== undefined) return whole;
  let largest: OleEntry | null = null;
  for (const c of storage.children)
    if (c.kind === "stream" && c.size > (largest?.size ?? 0) && c.name.charCodeAt(0) >= 0x20) largest = c;
  return largest;
}

/** Where a file a person inserted stands in its stream, past its name and the paths it had, and its name; null where
 * the stream is not written so. */
function nativeFile(
  head: Uint8Array,
  size: number,
): { readonly from: number; readonly size: number; readonly name: string } | null {
  const v = new DataView(head.buffer, head.byteOffset, head.byteLength);
  const text = codePageDecoder(1252);
  if (head.length < 6 || v.getUint16(4, true) !== 2) return null;
  let at = 6;
  const words = (): string | null => {
    const end = head.indexOf(0, at);
    if (end < 0) return null;
    const read = text.decode(head.subarray(at, end));
    at = end + 1;
    return read;
  };
  const label = words();
  const path = words();
  if (label === null || path === null || at + 8 > head.length) return null;
  at += 8 + v.getUint32(at + 4, true);
  if (at + 4 > head.length) return null;
  const length = v.getUint32(at, true);
  const from = at + 4;
  if (from + length > size) return null;
  const name = (label || path).split(/[\\/]/).at(-1) ?? "";
  return { from, size: length, name };
}

// The bytes of a stream hashed at once, and those its file's name is looked for in.
const PIECE = 256 * 1024;
const HEAD = 16 * 1024;

/** The link to what a storage embeds: by its hash, taken as its bytes pass, or undetermined where they could not be
 * read. A file a person inserted is hashed as that file alone, so that it is known wherever else it is held. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:2c79mb — Every link is put in one of four partitions
export async function embeddedLink(
  ole: Ole,
  storage: OleEntry,
  from: Extent | null,
  breathe: () => Promise<void>,
): Promise<{ readonly ok: true; readonly link: DocumentLink } | DocumentRefusal> {
  const stream = contentOf(storage);
  const lost = {
    ok: true,
    link: { partition: "undetermined", why: "embedded-unreadable", target: pathOf(stream ?? storage), from },
  } as const;
  if (stream === null) return lost;
  let start = 0;
  let end = stream.size;
  let name = storage.name;
  if (stream.name.toUpperCase() === NATIVE) {
    const head = await ole.read(stream, 0, HEAD);
    if (!(head instanceof Uint8Array)) return head.code === "source-unreadable" ? sourceUnreadable : lost;
    const file = nativeFile(head, stream.size);
    if (file !== null) {
      start = file.from;
      end = file.from + file.size;
      name = file.name || name;
    }
  }
  const hasher = sha256Hasher();
  for (let at = start; at < end; at += PIECE) {
    const bytes = await ole.read(stream, at, Math.min(PIECE, end - at));
    if (!(bytes instanceof Uint8Array)) return bytes.code === "source-unreadable" ? sourceUnreadable : lost;
    await hasher.update(bytes);
    await breathe();
  }
  return { ok: true, link: { partition: "intra", sha256: await hasher.finish(), part: pathOf(stream), name, from } };
}
