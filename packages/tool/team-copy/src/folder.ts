// The copy in a folder: what each part of it is named, and reading it back.
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  type CopyLacks,
  type CopyUnreadable,
  type ExportCopy,
  type ExportedFiles,
  type MarkersEntry,
  type PageEntry,
  type SourcePageEntry,
} from "@civicsmith/slice-export";
import type { CopyFolder } from "../contract.ts";

// The platform's UTF-8, typed here since the package compiles without the platform's types.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };
declare const TextDecoder: new (
  label: "utf-8",
  options: { readonly ignoreBOM: true },
) => { decode(bytes?: Uint8Array, options?: { readonly stream: true }): string };

export const MANIFEST = "manifest.json";
export const PARTS = "manifest";
export const ROWS = "rows";
export const RENDERINGS = "renderings";
/** What the program keeps for itself, to go on from: which export the folder holds, from where, and which making of its
 *  parts. */
export const TAKING = "taking.json";

/** A table, or, with neither owner nor table, a scope's markers. */
export type Place = { readonly scope: string; readonly owner: string | null; readonly table: string | null };

export const partName = (part: number): string => `${PARTS}/${part}.json`;

/** The folder a table's pages, or a scope's markers, are in. */
export const placeName = ({ scope, owner, table }: Place): string =>
  owner === null || table === null
    ? `removed/${scope}`
    : `${ROWS}/${scope}/${owner.slice(owner.indexOf("/") + 1)}/${table}`;
export const pageName = (place: Place, index: number): string => `${placeName(place)}/${index}.json`;
export const fileName = (files: ExportedFiles, sha256: Sha256Hex): string =>
  `files/${files}/${sha256.slice(0, 2)}/${sha256}`;

/** The folder one making of a complete copy's parts is in, apart from every other's. */
export const makingName = (making: number): string => `sources/${making}`;
export const sourceName = (making: number, { part, page }: Pick<SourcePageEntry, "part" | "page">): string =>
  `${makingName(making)}/${part}/${page}.bin`;

export const placeOf = (entry: PageEntry | MarkersEntry): Place =>
  entry.entry === "page" ? entry : { scope: entry.scope, owner: null, table: null };

// How much of a file is read at a time.
const AT_ONCE = 4 * 1024 * 1024;

const encoder = new TextEncoder();
export const encode = (text: string): Uint8Array => encoder.encode(text);

type Read<T> = Promise<Outcome<T, CopyLacks | CopyUnreadable>>;

/** Reads a file as text. */
export async function readText(folder: CopyFolder, name: string): Read<string> {
  const size = await folder.size(name);
  if (size === null) return { ok: false, code: "copy_lacks" };
  const decoder = new TextDecoder("utf-8", { ignoreBOM: true });
  let text = "";
  for (let at = 0; at < size; ) {
    const read = await folder.read(name, at, AT_ONCE);
    if (!read.ok) return read;
    if (read.value.length === 0) break;
    text += decoder.decode(read.value, { stream: true });
    at += read.value.length;
  }
  return { ok: true, value: text + decoder.decode() };
}

/** Reads a file whole. */
export async function readBytes(folder: CopyFolder, name: string): Read<Uint8Array> {
  const size = await folder.size(name);
  if (size === null) return { ok: false, code: "copy_lacks" };
  const bytes = new Uint8Array(size);
  for (let at = 0; at < size; ) {
    const read = await folder.read(name, at, Math.min(AT_ONCE, size - at));
    if (!read.ok) return read;
    if (read.value.length === 0) return { ok: true, value: bytes.subarray(0, at) };
    bytes.set(read.value, at);
    at += read.value.length;
  }
  return { ok: true, value: bytes };
}

// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const copyIn = (folder: CopyFolder): ExportCopy => ({
  manifest: async () => {
    const read = await readText(folder, MANIFEST);
    if (!read.ok) return read;
    try {
      return { ok: true, value: JSON.parse(read.value) as unknown };
    } catch {
      // Text that is no JSON is no manifest, which the check says of it.
      return { ok: true, value: read.value };
    }
  },
  part: (index) => readText(folder, partName(index)),
  page: (entry) => readText(folder, pageName(placeOf(entry), entry.index)),
  sourcePage: (making, entry) => readBytes(folder, sourceName(making, entry)),
  file: (files, sha256, offset) => folder.read(fileName(files, sha256), offset, AT_ONCE),
});
