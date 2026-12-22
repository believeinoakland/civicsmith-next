// What an archive's own structures say of an entry, turned into the row a caller is given.

import { boundOf } from "@civicsmith/found-runtime-limits";
import type { PackedRow, PackedVerdict } from "../../contract.ts";
import { pathUnsafe } from "../archive.ts";
import { hex } from "../images.ts";
import { decoder } from "../platform.ts";

export const membersMax = boundOf("archive", "members");

/** An entry as read. `wide` when its name is UTF-16; `modified` in seconds, NaN or null where no time is stated;
 * `unread` when its bytes are stored in a way this package does not undo. */
export type Found = {
  readonly name: Uint8Array | null;
  readonly wide: boolean;
  readonly kind: PackedRow["kind"];
  readonly size: number;
  readonly crc32: number | null;
  readonly modified: number | null;
  readonly encrypted: boolean;
  readonly unread: boolean;
  readonly offset: number;
};

const utf8 = decoder("utf-8", true);
const utf16 = decoder("utf-16le");
const windows1252 = decoder("windows-1252");

// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
function named(f: Found): Pick<PackedRow, "name" | "nameEncoding"> {
  if (f.name === null) return { name: null, nameEncoding: null };
  if (f.wide) return { name: utf16.decode(f.name), nameEncoding: "utf-16le" };
  try {
    return { name: utf8.decode(f.name), nameEncoding: "utf-8" };
  } catch {
    return { name: windows1252.decode(f.name), nameEncoding: "windows-1252" };
  }
}

// The first verdict that applies; a link is named, never followed.
// canon:jvswnb — An archive is low only if it opened fully, holds no symbolic link, and every file in it is low
function verdictOf(f: Found): PackedVerdict {
  if (f.kind === "dir") return "directory";
  if (f.kind !== "file") return f.kind;
  if (f.encrypted) return "member-encrypted";
  return f.unread ? "member-method-unsupported" : "ok";
}

function instant(seconds: number | null): string | null {
  const at = new Date(Math.floor((seconds ?? Number.NaN) * 1000));
  return Number.isNaN(at.getTime()) ? null : at.toISOString();
}

export function rowsOf(found: readonly Found[]): PackedRow[] {
  const raw = found.map((f) => hex(f.name ?? new Uint8Array(0)));
  const shared = new Map<string, number>();
  found.forEach((f, i) => {
    if (f.name !== null) shared.set(raw[i]!, (shared.get(raw[i]!) ?? 0) + 1);
  });
  return found.map((f, index) => {
    const { name, nameEncoding } = named(f);
    return {
      index,
      nameRaw: raw[index]!,
      name,
      nameEncoding,
      nameShared: shared.get(raw[index]!) ?? 1,
      pathUnsafe: name !== null && pathUnsafe(name),
      kind: f.kind,
      size: f.size,
      crc32: f.crc32,
      modified: instant(f.modified),
      offset: f.offset,
      verdict: verdictOf(f),
    };
  });
}
