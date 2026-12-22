// An office file's parts: their text held to the office limits before any of it is inflated, each part read in pieces
// and scanned as it comes, so a large one is never held whole, and what a reader may gather from them counted.

import {
  declaredTextBytes,
  normalizePartName,
  type PartName,
  type Relationship,
  readPartPieces,
  walkRels,
} from "@civicsmith/found-formats-container";
import { type BoundKey, readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, OverLimit, PartCode, PartDetail, PartRefused, Unread } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";
import { sourceUnreadable } from "../source.ts";
import { refused, unread, unreadOf } from "../units.ts";
import { type PartReader, Scanner } from "./scan.ts";

type Bound = { readonly standard: number; readonly key: BoundKey };

const over = (bound: Bound, size: number | null): OverLimit => ({
  ok: false,
  code: "over-limit",
  key: bound.key,
  limit: bound.standard,
  size,
});

const partRefused = (code: PartCode, part: string, detail: PartDetail | null): PartRefused => ({
  ok: false,
  code,
  part,
  detail,
});

/** Whether the package holds a member of this name. */
export const hasPart = (file: OfficeFile, name: string): boolean => file.container.byName.has(normalizePartName(name));

/** The bytes a member takes in the file, by which progress is told. */
export const bytesInFile = (file: OfficeFile, name: string): number =>
  file.container.byName.get(normalizePartName(name))?.compressedSize ?? 0;

/** The members of the package, in directory order, each name once and in its normal form; a directory is none. */
export function partNames(file: OfficeFile): readonly PartName[] {
  const names = new Set<PartName>();
  for (const e of file.container.entries) {
    const name = normalizePartName(e.name);
    if (name !== "" && !name.endsWith("/")) names.add(name);
  }
  return [...names];
}

/** The refusal of a file whose text parts together declare more than an office document's text may, or null. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export function textOver(file: OfficeFile, isText: (name: PartName) => boolean): OverLimit | null {
  const bound = readBounds.office.streamed_text_bytes;
  const declared = declaredTextBytes(file.container, isText).total;
  return declared > bound.standard ? over(bound, declared) : null;
}

/** Counts what a reading of a document gathers, its objects and the characters it keeps, against the office limits. */
export class Gathered {
  /** The limit gone over, or null. */
  refusal: OverLimit | null = null;
  private objects = 0;
  private chars = 0;
  /** Counts a paragraph, a cell, a link or another thing kept. */
  object(): void {
    const bound = readBounds.office.retained_objects;
    if (++this.objects > bound.standard) this.refusal ??= over(bound, this.objects);
  }
  /** Counts characters kept. */
  text(chars: number): void {
    const bound = readBounds.office.decoded_chars;
    this.chars += chars;
    if (this.chars > bound.standard) this.refusal ??= over(bound, this.chars);
  }
}

/** A part scanned to its end, with what of it was not read; or why it was not, and then what its reader was told is
 * not the part and is let go. */
export type PartScan = { readonly ok: true; readonly unread: readonly Unread[] } | DocumentRefusal;

// The share of a part's characters put for bytes its encoding cannot read, above which the part is said to be read in
// part: 1 in 200.
const PARTLY = 0.005;

// Only a reader's stop ends a part before its end; the container answers it as a handler that failed.
class Stopped extends Error {}

/** Scans a part, awaiting the file's `breathe` between pieces. `gathered`, when given, ends the scan with its refusal
 * as soon as it is over. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function scanPart(
  file: OfficeFile,
  name: string,
  reader: PartReader,
  gathered: Gathered = new Gathered(),
): Promise<PartScan> {
  const part = normalizePartName(name);
  const scanner = new Scanner(reader, () => gathered.refusal !== null);
  let characters = 0;
  let replaced = 0;
  const read = await readPartPieces(
    file.source,
    file.container,
    part,
    // The scanner carries what a piece leaves unfinished, so a piece may end anywhere.
    (buffer) => buffer.length,
    async (piece) => {
      characters += piece.length;
      for (let at = piece.indexOf("\uFFFD"); at >= 0; at = piece.indexOf("\uFFFD", at + 1)) replaced++;
      scanner.push(piece, false);
      if (gathered.refusal !== null) throw new Stopped();
      await file.breathe();
    },
  );
  if (gathered.refusal !== null) return gathered.refusal;
  if (!read.ok)
    switch (read.code) {
      case "source-unreadable":
        return sourceUnreadable;
      case "encoding-unsupported":
        return partRefused("part-undecodable", part, null);
      case "reader-failed":
      case "piece-unbounded":
        return partRefused("part-malformed", part, null);
      default:
        return partRefused("part-unreadable", part, read.code);
    }
  scanner.push("", true);
  if (gathered.refusal !== null) return gathered.refusal;
  if (scanner.badReference) return partRefused("part-malformed", part, null);
  const notes: Unread[] = [];
  if (replaced > characters * PARTLY) notes.push(unread("part-partly-decoded", { part, count: replaced }));
  if (scanner.tagsOver > 0) notes.push(unread("tag-over-limit", { part, count: scanner.tagsOver }));
  if (scanner.unterminated) notes.push(unread("markup-unterminated", { part }));
  return { ok: true, unread: notes };
}

/** As `scanPart`, for a part the document stands without: one that could not be read is stated among `into`, with
 * `false` for an answer. Only what refuses the whole document is given back: a source that did not give its bytes, or
 * a limit on what the reading gathers. */
export async function scanSidePart(
  file: OfficeFile,
  name: string,
  reader: PartReader,
  into: Unread[],
  gathered: Gathered = new Gathered(),
): Promise<boolean | DocumentRefusal> {
  const scan = await scanPart(file, name, reader, gathered);
  if (scan.ok) {
    into.push(...scan.unread);
    return true;
  }
  if (gathered.refusal !== null) return gathered.refusal;
  if (scan.code === "over-limit" || "part" in scan) {
    into.push(unreadOf(scan, normalizePartName(name)));
    return false;
  }
  return scan;
}

// ---- relationships ----

/** A package's relationships: those of each part, by the part they are of (the empty name for the package itself), and
 * the relationships parts that could not be read. */
export type Relationships = {
  readonly of: ReadonlyMap<string, readonly Relationship[]>;
  readonly unread: readonly { readonly part: string; readonly code: PartDetail }[];
};

/** The part a relationships part speaks for: `word/_rels/document.xml.rels` is `word/document.xml`'s. */
export function sourceOfRels(relsPart: string): string {
  const m = /^(.*?)_rels\/([^/]*)\.rels$/.exec(relsPart);
  return m === null ? relsPart : `${m[1] ?? ""}${m[2] ?? ""}`;
}

/** The member a relationship's target names, from the folder of the part it is of. */
export function resolveTarget(from: string, target: string): PartName {
  const path = target.startsWith("/") ? target : from.slice(0, from.lastIndexOf("/") + 1) + target;
  const out: string[] = [];
  for (const segment of path.split("/")) {
    if (segment === "" || segment === ".") continue;
    if (segment === "..") out.pop();
    else out.push(segment);
  }
  return normalizePartName(out.join("/"));
}

/** Reads every relationships part of a package. */
export async function readRelationships(file: OfficeFile): Promise<Relationships | DocumentRefusal> {
  const walk = await walkRels(file.source, file.container);
  if (walk.undetermined.some((u) => u.code === "source-unreadable")) return refused("source-unreadable");
  return {
    of: new Map(walk.byPart.map((p) => [sourceOfRels(p.part), p.relationships])),
    unread: walk.undetermined.map((u) => ({ part: u.part, code: u.code })),
  };
}

/** The relationships parts that could not be read, as links that may be missing. */
export const linksUnread = (relationships: Relationships): Unread[] =>
  relationships.unread.map((u) => unread("links-unread", { part: u.part, detail: u.code }));
