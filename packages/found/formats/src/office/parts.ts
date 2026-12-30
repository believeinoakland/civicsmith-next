// An office file's parts: their text held to the office limits before any of it is inflated, each part read in pieces
// and scanned as it comes, so a large one is never held whole, and what a reader may gather from them counted.

import {
  type ArchiveRow,
  declaredTextBytes,
  decodeText,
  listArchive,
  normalizePartName,
  type PartName,
  type Relationship,
  readPartPieces,
  streamMember,
  walkRels,
} from "@civicsmith/found-formats-container";
import { type BoundKey, readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, OverLimit, PartCode, PartDetail, PartRefused, Unread } from "../../contract.ts";
import { owned } from "../docx/kept.ts";
import type { OfficeFile } from "../reader.ts";
import { sourceUnreadable } from "../source.ts";
import { refused, unread, unreadOf } from "../units.ts";
import { marksIn, SpelledMarks } from "../windows.ts";
import { type PartReader, Scanner } from "./scan.ts";
import { stretchFrom } from "./stretch.ts";

type Bound = { readonly standard: number; readonly key: BoundKey };

const overLimit = (key: BoundKey, limit: number, size: number | null): OverLimit => ({
  ok: false,
  code: "over-limit",
  key,
  limit,
  size,
});
const over = (bound: Bound, size: number | null): OverLimit => overLimit(bound.key, bound.standard, size);

const partRefused = (code: PartCode, part: string, detail: PartDetail | null): PartRefused => ({
  ok: false,
  code,
  part,
  detail,
});

/** A part's name in the form two names of one part share: part names are the same whatever their case, and a target may
 * write a character by its number. */
export function sameName(name: string): string {
  try {
    return decodeURIComponent(name).toLowerCase();
  } catch {
    return name.toLowerCase();
  }
}

/** Whether the package holds a member of this name. */
export const hasPart = (file: OfficeFile, name: string): boolean => file.container.byName.has(normalizePartName(name));

/** The bytes a member takes in the file, by which progress is told. */
export const bytesInFile = (file: OfficeFile, name: string): number =>
  file.container.byName.get(normalizePartName(name))?.compressedSize ?? 0;

/** The bytes a member says it is once unpacked, which its characters are never more than. */
export const bytesUnpacked = (file: OfficeFile, name: string): number =>
  file.container.byName.get(normalizePartName(name))?.uncompressedSize ?? 0;

/** The members of the package, in directory order, each name once and in its normal form; a directory is none. */
export function partNames(file: OfficeFile): readonly PartName[] {
  const names = new Set<PartName>();
  for (const e of file.container.entries) {
    const name = normalizePartName(e.name);
    if (name !== "" && !name.endsWith("/")) names.add(name);
  }
  return [...names];
}

/** Each member an archive's listing finds sure, by its name in its normal form, or null when the source did not give its
 * bytes. The listing refuses a member two tools could read two ways, one over its limits, and an archive whose members
 * together declare too much; what is read of any of them would be of nothing sure, so they are not here. */
export async function memberRows(file: OfficeFile): Promise<ReadonlyMap<string, ArchiveRow> | null> {
  const known = listed.get(file);
  if (known !== undefined) return known;
  const rows = await listMembers(file);
  // A source that did not give its bytes may give them when asked again.
  if (rows !== null) listed.set(file, rows);
  return rows;
}

// Kept for as long as the file is open: a package may hold thousands of damaged parts, and each asks for the listing.
const listed = new WeakMap<OfficeFile, ReadonlyMap<string, ArchiveRow>>();

async function listMembers(file: OfficeFile): Promise<ReadonlyMap<string, ArchiveRow> | null> {
  const listing = await listArchive(file.source);
  const rows = new Map<string, ArchiveRow>();
  if (!listing.ok) return listing.code === "source-unreadable" ? null : rows;
  if (listing.verdict !== "ok") return rows;
  for (const row of listing.entries) {
    const name = normalizePartName(row.name);
    if (name !== "" && !rows.has(name)) rows.set(name, row);
  }
  return rows;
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
  /** Lets go of something kept that can be read again, or answers false where nothing is: asked before a refusal. */
  spare: (() => boolean) | null = null;
  /** Whether what is held only while its element is open was too much by itself, so that no shorter stretch has room. */
  deep = false;
  private objects = 0;
  private chars = 0;
  private readonly standing = { objects: 0, chars: 0 };
  protected readonly share: number;
  private readonly textShare: number;
  /** One that holds a `share`th of what may be held at once, for what is read a stretch at a time beside more; and of
   * its characters a `textShare`th. */
  constructor(share = 1, textShare = share) {
    this.share = share;
    this.textShare = textShare;
  }
  private limitOf(bound: Bound, share = this.share): Bound {
    return share === 1 ? bound : { key: bound.key, standard: Math.floor(bound.standard / share) };
  }
  /** How much of what may be held is: 1 is all of it, and more is over. */
  get filled(): number {
    const { retained_objects, decoded_chars } = readBounds.office;
    return Math.max(
      this.objects / this.limitOf(retained_objects).standard,
      this.chars / this.limitOf(decoded_chars, this.textShare).standard,
    );
  }
  /** Counts a thing kept with places and names of its own, which takes the memory of two paragraphs or more. */
  object(): void {
    this.count(2);
  }
  /** Counts a paragraph, or a cell one stands in: kept by its number, or as a line of a longer text. */
  paragraph(): void {
    this.count(1);
  }
  private count(as: number): void {
    this.objects += as;
    const bound = this.limitOf(readBounds.office.retained_objects);
    while (this.held.objects > bound.standard && this.spare?.() === true);
    if (this.held.objects > bound.standard) this.refusal ??= over(bound, this.held.objects);
  }
  /** Counts characters kept. */
  text(chars: number): void {
    const bound = this.limitOf(readBounds.office.decoded_chars, this.textShare);
    this.chars += chars;
    while (this.held.chars > bound.standard && this.spare?.() === true);
    if (this.held.chars > bound.standard) this.refusal ??= over(bound, this.held.chars);
  }
  /** Counts what may be let go of again, by the paragraphs it is worth and its characters. */
  spend(paragraphs: number, chars: number): void {
    this.count(paragraphs);
    this.text(chars);
  }
  // What counts against the limits: in a stretch, only what is kept of it.
  private get held(): { readonly objects: number; readonly chars: number } {
    const { objects, chars, standing } = this;
    return this.share === 1
      ? { objects: objects + standing.objects, chars: chars + standing.chars }
      : { objects, chars };
  }
  /** Counts what is held whatever stretch is asked for, until the element it stands in ends: by the paragraphs it is
   * worth and its characters. It has the room beside a stretch. In the stretch's own, it would leave each stretch as
   * little as it liked, and a part would be read once for each few things in it. */
  stands(paragraphs: number, chars: number): void {
    const { standing } = this;
    standing.objects += paragraphs;
    standing.chars += chars;
    if (this.share === 1) {
      this.count(0);
      this.text(0);
      return;
    }
    const { retained_objects, decoded_chars } = readBounds.office;
    const beside = 1 - 1 / this.share;
    for (const [bound, held] of [
      [retained_objects, standing.objects],
      [decoded_chars, standing.chars],
    ] as const) {
      const most = Math.floor(bound.standard * beside);
      if (held <= most) continue;
      this.deep = true;
      this.refusal ??= over({ key: bound.key, standard: most }, held);
    }
  }
  /** Takes off what stood. */
  falls(paragraphs: number, chars: number): void {
    this.standing.objects -= paragraphs;
    this.standing.chars -= chars;
  }
  /** Takes off what was counted and is let go. */
  release(paragraphs: number, chars: number): void {
    this.objects -= paragraphs;
    this.chars -= chars;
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

// The bytes of a part its encoding is told from.
const ENCODING_BYTES = 4096;

/** How many U+FFFD a part's own bytes spell, or null when the source did not give them. The pieces a part is read in
 * are text already, where one it spells and one put for a byte that could not be read look alike; so the bytes are
 * passed again, held no more than a window at a time. In a member the listing is not sure of none is told, and each
 * mark then stands for doubt. */
async function spelledIn(file: OfficeFile, part: string): Promise<number | null> {
  const rows = await memberRows(file);
  if (rows === null) return null;
  const row = rows.get(part);
  if (row === undefined) return 0;
  const member = streamMember(file.source, row);
  let marks: SpelledMarks | null = null;
  for await (const chunk of member.chunks) {
    if (marks === null) {
      const read = decodeText(chunk.subarray(0, ENCODING_BYTES), { kind: "xml" });
      // XML that declares nothing is UTF-8, whatever its bytes look like, and was read so.
      marks = new SpelledMarks(
        read.ok && !(read.assumed && !read.encoding.startsWith("utf-16")) ? read.encoding : "utf-8",
      );
    }
    marks.push(chunk);
    await file.breathe();
  }
  const cut = await member.done;
  if (!cut.ok && cut.code === "source-unreadable") return null;
  return marks?.count ?? 0;
}

/** Tells whether a part ended with its root element open. */
class Rooted implements PartReader {
  private readonly reader: PartReader;
  private root: string | null = null;
  private depth = 0;
  constructor(reader: PartReader) {
    this.reader = reader;
  }
  get standing(): boolean {
    return this.depth > 0;
  }
  open(...told: Parameters<PartReader["open"]>): void {
    const [name, , empty] = told;
    this.root ??= name;
    if (name === this.root && !empty) this.depth++;
    this.reader.open(...told);
  }
  close(name: string): void {
    if (name === this.root && this.depth > 0) this.depth--;
    this.reader.close(name);
  }
  text(text: string): void {
    this.reader.text(text);
  }
}

/** Scans a part, awaiting the file's `breathe` between pieces. `gathered`, when given, ends the scan with its refusal
 * as soon as it is over. A part that ends with its root element open is stated as cut short, wherever the cut falls: one
 * between two tags leaves the scanner no unfinished markup. */
// canon:8ghvb1 — Undetermined is a first-class answer
export async function scanPart(
  file: OfficeFile,
  name: string,
  reader: PartReader,
  gathered: Gathered = new Gathered(),
): Promise<PartScan> {
  const part = normalizePartName(name);
  const rooted = new Rooted(reader);
  const scanner = new Scanner(rooted, () => gathered.refusal !== null);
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
      replaced += marksIn(piece);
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
      // What reads the part threw, which nothing in the part may make it do.
      // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
      case "reader-failed":
        return refused("reader-failed");
      case "piece-unbounded":
        return partRefused("part-malformed", part, null);
      case "over-limit":
        return overLimit(read.key, read.limit, read.declared ?? null);
      default:
        return partRefused("part-unreadable", part, read.code);
    }
  scanner.push("", true);
  if (gathered.refusal !== null) return gathered.refusal;
  if (scanner.badReference) return partRefused("part-malformed", part, null);
  const notes: Unread[] = [];
  if (replaced > characters * PARTLY) {
    const spelled = await spelledIn(file, part);
    if (spelled === null) return sourceUnreadable;
    replaced -= spelled;
  }
  if (replaced > characters * PARTLY) notes.push(unread("part-partly-decoded", true, { part, count: replaced }));
  // Such a tag may have opened words, which are then in no element that shows any.
  if (scanner.tagsOver > 0) notes.push(unread("tag-over-limit", true, { part, count: scanner.tagsOver }));
  if (scanner.unterminated || rooted.standing) notes.push(unread("markup-unterminated", true, { part }));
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
 * the relationships parts that could not be read. A program writes one for each link to a web address, so one part may
 * have more than are held at once: its links are then not among them, and `many` names the part that states them, to be
 * read again for those asked for (`linksOf`, `linksFrom`). */
export type Relationships = {
  readonly of: ReadonlyMap<string, readonly Relationship[]>;
  readonly many: ReadonlyMap<string, string>;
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
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export async function readRelationships(file: OfficeFile): Promise<Relationships | DocumentRefusal> {
  const walk = await walkRels(file.source, file.container);
  if (walk.undetermined.some((u) => u.code === "source-unreadable")) return refused("source-unreadable");
  const of = new Map<string, readonly Relationship[]>(walk.byPart.map((p) => [sourceOfRels(p.part), p.relationships]));
  const many = new Map<string, string>();
  const unread: { part: string; code: PartDetail }[] = [];
  for (const { part, code } of walk.undetermined) {
    // One larger than is read at once is read as it comes, and what of it is no link is kept.
    const gathered = new Gathered(RELATED_SHARE);
    const own: Relationship[] = [];
    const scan =
      code === "over-limit"
        ? await eachRelationship(file, part, gathered, (r) => {
            if (!isLink(r)) own.push(keptOf(r, gathered));
          })
        : null;
    if (scan !== null && !scan.ok && scan.code === "source-unreadable") return scan;
    if (scan?.ok !== true) {
      unread.push({ part, code: scan?.code === "part-malformed" ? "rels-unparseable" : code });
      continue;
    }
    of.set(sourceOfRels(part), own);
    many.set(sourceOfRels(part), part);
    if (scan.unread.length > 0) unread.push({ part, code: "rels-unparseable" });
  }
  return { of, many, unread };
}

// What is kept of such a part is held for as long as the document is open, beside all that is read of it.
const RELATED_SHARE = 8;

/** Whether a relationship is a link's and names no part of the package. */
const isLink = ({ type, target, external }: Relationship): boolean =>
  /\/hyperlink$/.test(type ?? "") && (external || target.startsWith("#"));

/** A relationship to keep, counted: each of its texts by itself, and not as a cut of the piece of its part it is in. */
const keptOf = (r: Relationship, gathered: Gathered): Relationship => {
  const { id, type, target } = r;
  gathered.object();
  gathered.text((id?.length ?? 0) + target.length);
  return { ...r, id: id === null ? null : owned(id), type, target: owned(target) };
};

/** Gives `take` each relationship a part states, as `walkRels` reads one, in order. */
async function eachRelationship(
  file: OfficeFile,
  part: string,
  gathered: Gathered,
  take: (r: Relationship) => void,
): Promise<PartScan> {
  let root: string | null = null;
  // Most have the type of the one before, which is then one text for them all.
  let type: string | null = null;
  const reader: PartReader = {
    open(name, attrs) {
      root ??= owned(name);
      const target = name === "Relationship" ? attrs.get("Target") : null;
      if (target === null) return;
      const targetMode = attrs.get("TargetMode");
      const said = attrs.get("Type");
      if (said !== type) type = said === null ? null : owned(said);
      const external = targetMode === "External";
      take({ id: attrs.get("Id"), type, target, targetMode: external ? "External" : targetMode, external });
    },
    close() {},
    text() {},
  };
  const scan = await scanPart(file, part, reader, gathered);
  return scan.ok && root !== "Relationships" ? partRefused("part-malformed", part, null) : scan;
}

/** The links that a part of very many states (`Relationships.many`), those of these ids or all, counted in `gathered`.
 * */
export async function linksOf(
  file: OfficeFile,
  statedIn: string,
  gathered: Gathered,
  ids: ReadonlySet<string> | null = null,
): Promise<{ readonly ok: true; readonly links: readonly Relationship[] } | DocumentRefusal> {
  const links: Relationship[] = [];
  if (ids?.size === 0) return { ok: true, links };
  const scan = await eachRelationship(file, statedIn, gathered, (r) => {
    if (!isLink(r) || (ids !== null && (r.id === null || !ids.has(r.id)))) return;
    links.push(keptOf(r, gathered));
  });
  return scan.ok ? { ok: true, links } : scan;
}

/** The same of those from the `from`th on, as many as are held at once, and where the rest begin. */
export function linksFrom(file: OfficeFile, statedIn: string, from: number) {
  return stretchFrom<readonly Relationship[]>(from, async (to, gathered) => {
    const links: Relationship[] = [];
    let count = 0;
    const scan = await eachRelationship(file, statedIn, gathered, (r) => {
      if (!isLink(r)) return;
      const n = count++;
      if (n < from || n >= to) return;
      links.push(keptOf(r, gathered));
    });
    return { read: scan.ok ? links : scan, reached: Math.max(0, count - 1), total: scan.ok ? count : 0 };
  });
}

/** The relationships parts that could not be read, as links that may be missing. What one names besides links can't be
 * told, notes and charts among it, so text may be missing with them; but the package's own names no text beyond the main
 * part, which was found, and what it names outside the file is listed as what a document reaches too. */
export const linksUnread = (relationships: Relationships): Unread[] =>
  relationships.unread.map(({ part, code: detail }) =>
    sourceOfRels(part) === ""
      ? unread("links-unread", false, { part, detail, misses: ["links", "active"] })
      : unread("links-unread", true, { part, detail }),
  );
