// The contract of `found/formats-container`: the ZIP container office and OpenDocument files share, read with no
// outside dependency. It walks the central directory, reads members verified by length and CRC-32, tells a package's
// flavour from its own parts against a table the caller gives, reads the package's relationships, core properties,
// images and VBA project, decodes bytes to text, and lists and cuts the members of a plain ZIP archive. It lists and
// cuts the files of the other archives too: TAR, 7z, and a file or a TAR compressed as gzip, bzip2, XZ or Zstandard.
// Pure: no storage, no clock, no words. Every refusal is a returned code; nothing here throws on malformed input.

import type { BoundKey } from "@civicsmith/found-runtime-limits";
import * as archive from "./src/archive.ts";
import * as byRanges from "./src/by-ranges.ts";
import * as decode from "./src/decode.ts";
import * as guard from "./src/guard.ts";
import * as images from "./src/images.ts";
import * as opc from "./src/opc.ts";
import * as packed from "./src/packed/archive.ts";
import * as vba from "./src/vba.ts";
import * as zip from "./src/zip.ts";

// ---- inputs and kinds ----

/** Bytes as a caller holds them: an `ArrayBuffer`, any view of one, or an array of byte values. Anything else is read
 * as no bytes at all, so a wrong argument is refused by code downstream, never thrown on. */
export type ByteInput = ArrayBuffer | ArrayBufferView | readonly number[];

/** A file read by ranges rather than held: its size, and the bytes at an offset. An answer shorter than asked, a
 * rejection or an answer that is not bytes is a source that could not be read. */
export interface RangeSource {
  readonly size: number;
  read(offset: number, length: number): Promise<ByteInput> | ByteInput;
}

/** A ZIP given whole or as a range source. */
export type Source = ByteInput | RangeSource;

/** A range source that could not be read: an answer shorter than asked, a rejection, or an answer that is not bytes. */
export type SourceUnreadableCode = "source-unreadable";

declare const partNameBrand: unique symbol;
/** A member's name in its one normal form, with no leading `/`, so an OPC part name and a ZIP entry name meet. */
export type PartName = string & { readonly [partNameBrand]: true };

declare const sha256Brand: unique symbol;
/** A SHA-256 digest as 64 lowercase hexadecimal characters. */
export type Sha256Hex = string & { readonly [sha256Brand]: true };

// ---- limits ----

/** Over a limit of runtime-limits; the refusal carries the limit's code and figure, and is final. */
export type OverLimitCode = "over-limit";

/** A limit the bytes are over: its code, its figure, and, where one member was measured, that member and its
 * declared size. The same bytes are refused again, so the refusal is final. */
export interface OverLimit<Key extends BoundKey = BoundKey> {
  readonly ok: false;
  readonly code: OverLimitCode;
  readonly key: Key;
  readonly limit: number;
  readonly final: true;
  readonly name?: PartName;
  readonly declared?: number;
}

/** The limits a container's own structures are held to: its entry count, its directory, one name. */
export type ContainerLimitKey = "limit.office.entries" | "limit.archive.directory" | "limit.archive.name";

/** The limits a member is held to before it is inflated: its size, the file's declared total, its ratio to its
 * compressed size, and, for the parts this package decodes itself, the structural part bound. */
export type MemberLimitKey =
  | "limit.archive.member_bytes"
  | "limit.archive.unpacked_bytes"
  | "limit.archive.ratio"
  | "limit.office.structural_part_bytes";

// ---- the central directory ----

/** Why a ZIP's structure could not be read. */
export type StructureCode =
  /** Fewer bytes than an end-of-central-directory record holds. */
  | "too-short-for-zip"
  /** No end-of-central-directory record in the window where one must lie. */
  | "eocd-not-found"
  /** A ZIP64 value was called for and its record or field is missing, malformed or out of range. */
  | "zip64-record-invalid"
  /** The archive spans more than one disk. */
  | "multi-disk-unsupported"
  /** The central directory is cut short or runs past where it must end. */
  | "central-directory-truncated";

/** A ZIP whose structure could not be read. */
export interface StructureUnreadable {
  readonly ok: false;
  readonly code: StructureCode;
}

/** One central-directory record as the directory states it. */
export interface ContainerEntry {
  readonly name: string;
  readonly method: number;
  readonly crc32: number;
  readonly compressedSize: number;
  readonly uncompressedSize: number;
  readonly localHeaderOffset: number;
}

/** A read central directory: every record in directory order, the first record of each name, and the count. */
export interface Container {
  readonly ok: true;
  readonly entries: readonly ContainerEntry[];
  readonly byName: ReadonlyMap<string, ContainerEntry>;
  readonly count: number;
}

/** True when the bytes open with the ZIP local-file signature `PK\x03\x04`. */
export const hasZipMagic: (bytes: ByteInput) => boolean = zip.hasZipMagic;

/** A name in its normal form: every leading `/` removed; anything not a string reads as the empty name. */
export const normalizePartName: (name: unknown) => PartName = zip.normalizePartName;

/** The ZIP polynomial's CRC-32 of the bytes, unsigned. */
export const crc32: (bytes: ByteInput) => number = zip.crc32;

/**
 * Reads the end record and the central directory, ZIP64 included; the directory, never a local header, states each
 * member's sizes, CRC and method. A count, a directory or a name over its limit is refused before it is walked or kept.
 */
export const readContainer: (bytes: ByteInput) => Container | StructureUnreadable | OverLimit<ContainerLimitKey> =
  zip.readContainer;

/**
 * Reads a container's directory as `readContainer` does, from the end of a file by ranges and never the whole file. The
 * reader given answers the bytes at an offset, cut at the file's end, or `null` where they could not be read, and then
 * this answers `null` too.
 */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export const readContainerByRanges: (file: {
  readonly size: number;
  read(offset: number, length: number): Promise<Uint8Array | null>;
}) => Promise<ReturnType<typeof readContainer> | null> = byRanges.containerByRanges;

// ---- members ----

/** Why a member could not be read. */
export type PartCode =
  /** The container holds no member of the name. */
  | "part-absent"
  /** The local header the directory points at is not one. */
  | "local-header-invalid"
  /** The member's data runs past the end of the file. */
  | "member-truncated"
  /** The member is encrypted (ZipCrypto or AES); it is not read. */
  | "member-encrypted"
  /** The deflate stream did not complete. */
  | "inflate-failed"
  /** The bytes read do not match the CRC-32 the directory states. */
  | "crc-mismatch"
  | SourceUnreadableCode;

/** A member refused for a reason that names only the member. */
export interface PartRefused {
  readonly ok: false;
  readonly code: PartCode;
  readonly name: PartName;
}

/** A member stored with a compression method other than stored or deflate. */
export interface MethodUnsupported {
  readonly ok: false;
  readonly code: "unsupported-compression-method";
  readonly method: number;
  readonly name: PartName;
}

/** A member whose bytes are not the size the directory states; inflation stops one byte past it. */
export interface SizeMismatch {
  readonly ok: false;
  readonly code: "size-mismatch";
  readonly name: PartName;
  readonly expected: number;
  readonly got: number;
}

/** Not read here, never refused: a member within its published limit but over what a Worker holds whole, which the
 * caller reads in the background. The same member is read there, so the answer is not final. */
export type OverInlineCode = "over-inline-bound";

/** A member not read inline: its name, its declared size, the inline figure and that figure's code. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export interface OverInline {
  readonly ok: false;
  readonly code: OverInlineCode;
  readonly key: "limit.archive.member_bytes";
  readonly bound: number;
  readonly name: PartName;
  readonly declared: number;
}

/** Every answer of a member read other than its bytes: a refusal, or a member left for the background. */
export type PartRefusal = PartRefused | MethodUnsupported | SizeMismatch | OverLimit<MemberLimitKey> | OverInline;

/** A member a service needed and could not read: its refusal's code, and the limit when it was refused on one. */
export interface MemberUnread {
  readonly ok: false;
  readonly code: PartRefusal["code"];
  readonly key?: MemberLimitKey;
}

/** A member's bytes, proven whole by length and CRC-32 against the central directory. */
export interface PartBytes {
  readonly ok: true;
  readonly bytes: Uint8Array;
}

/**
 * Reads one member of `container` from the file it was read from (whole or as a range source), capped before
 * inflation and verified after it; `name` is normalized first. A member over its published limit is refused; one
 * within it but over what a Worker holds whole is answered `over-inline-bound`, for the caller to read in the background.
 */
export const readPart: (source: Source, container: Container, name: string) => Promise<PartBytes | PartRefusal> =
  zip.readPart;

/** Why a member could not be read in pieces, beyond `readPart`'s reasons. */
export type PieceCode =
  /** The member's encoding is declared as one this package does not decode. */
  | "encoding-unsupported"
  /** The caller's piece handler threw or rejected. */
  | "reader-failed";

/** A member refused while read in pieces, for a reason of its own. */
export interface PieceRefused {
  readonly ok: false;
  readonly code: PieceCode;
  readonly name: PartName;
}

/** A member holding no place to end a piece within the most a reader carries; the answer states its size. */
export interface PieceUnbounded {
  readonly ok: false;
  readonly code: "piece-unbounded";
  readonly name: PartName;
  readonly size: number;
  readonly final: true;
}

/** Where a piece may end in the text decoded so far: a position, or 0 when there is none yet. */
export type PieceCut = (buffer: string) => number;

/**
 * Reads one member as text in pieces, never holding it whole: inflated in windows, decoded as a stream by its own
 * encoding, and handed to `onPiece` in order, each piece ending where `cut` says. Only a member's published limit bounds
 * it, so `over-inline-bound`, which is of a member held whole, is never answered here. A promise `onPiece` returns is
 * awaited before the next piece. Verification comes as the member ends, so a caller answered with a refusal has been
 * given pieces of something that is not the member and discards what it built from them. Answers the member's size.
 */
export const readPartPieces: (
  source: Source,
  container: Container,
  name: string,
  cut: PieceCut,
  onPiece: (piece: string) => unknown,
) => Promise<{ readonly ok: true; readonly size: number } | PartRefusal | PieceRefused | PieceUnbounded> =
  zip.readPartPieces;

/** A cut after the last `>`, for a reader that tokenizes its own markup and carries an unfinished tag on. */
export const cutAfterTag: PieceCut = guard.cutAfterTag;

/** A cut before the last match of `pattern`, a global expression for the start of an element a reader takes whole. */
export const cutBefore: (pattern: RegExp) => PieceCut = guard.cutBefore;

// ---- the text bound ----

/** What the size bound measures: the declared uncompressed bytes of the text parts, before any inflation. */
export type TextMetric = "declared-uncompressed-text-part-bytes";

/** A text not read for its size: the declared size, the bound, the bound's code and the metric; `final` when it is the
 * streamed ceiling, which no later try can pass. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export interface OverSizeBound {
  readonly ok: false;
  readonly text: "undetermined";
  readonly code: "over-size-bound";
  readonly size: unknown;
  readonly bound: number;
  readonly key: "limit.office.text_bytes" | "limit.office.streamed_text_bytes";
  readonly metric: TextMetric;
  readonly final?: true;
}

/** The text parts' declared uncompressed sizes, summed from the central directory before any inflation. */
export interface DeclaredText {
  readonly total: number;
  readonly parts: readonly { readonly name: PartName; readonly declared: number }[];
}

/** Sums the declared uncompressed sizes of the members `isTextPart` accepts, by normalized name. */
export const declaredTextBytes: (container: Container, isTextPart: (name: PartName) => boolean) => DeclaredText =
  guard.declaredTextBytes;

/** `{ ok: true }` when `declaredBytes` is at or under the text bound a reader holds whole; otherwise the stated
 * refusal. A size that is not a number is never under the bound. */
// canon:rvqh7x — A document over its kind's published limit is refused before it is added, with its size and the limit, never silently truncated
export const sizeGuard: (declaredBytes: unknown) => { readonly ok: true } | OverSizeBound = guard.sizeGuard;

/** How a text of a declared size is read: whole, in pieces between the whole-read bound and the streamed ceiling, or
 * not at all over the ceiling. */
export type TextPlan =
  | { readonly read: "whole" }
  | {
      readonly read: "pieces";
      readonly piecewise: {
        readonly declared: number;
        readonly bound: number;
        readonly key: "limit.office.text_bytes";
        readonly metric: TextMetric;
      };
    }
  | { readonly read: "none"; readonly guard: OverSizeBound };

/** The plan for reading `declaredBytes` of declared text. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export const textPlan: (declaredBytes: unknown) => TextPlan = guard.textPlan;

/** A piece read's refusal as a reader states it: a member with no place to end a piece is `over-size-bound` with its
 * size, final, and `piece-unbounded` as the detail; any other code as it is. */
export const pieceWhy: (read: PartRefusal | PieceRefused | PieceUnbounded) =>
  | {
      readonly code: "over-size-bound";
      readonly detail: "piece-unbounded";
      readonly size: number;
      readonly final: true;
    }
  | { readonly code: PartRefusal["code"] | PieceCode } = guard.pieceWhy;

// ---- bytes to text ----

/** What a text declares of itself, when its own declaration is read: an XML prolog, an HTML `meta`, or neither. */
export type TextKind = "xml" | "html" | "text";

/** What a decode is told: a declared encoding (a header's charset, which wins over the text's own), the kind of text,
 * and a name its refusal carries. */
export interface DecodeOptions {
  readonly declared?: string | null;
  readonly kind?: TextKind;
  readonly name?: string | null;
}

/** Decoded text with how its encoding was found: `assumed` when nothing declared it, the count and share of
 * replacement characters, and the offsets of windows whose own detection disagrees with the file's. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export interface DecodedText {
  readonly ok: true;
  readonly text: string;
  readonly encoding: string;
  readonly assumed: boolean;
  readonly replaced: number;
  readonly replacedRatio: number;
  readonly disagree: readonly number[];
}

/** A text declaring an encoding outside UTF-8, UTF-16, windows-125x and ISO-8859-x; it is never decoded as another. */
export interface EncodingUnsupported {
  readonly ok: false;
  readonly code: "encoding-unsupported";
  readonly name: string | null;
}

/**
 * The one decode of bytes to text. The encoding is decided by the strongest evidence: a byte-order mark, a UTF-16
 * layout, the declared encoding, the text's own declaration, and only then the bytes themselves (valid UTF-8, or
 * UTF-8 with few stray bytes, is UTF-8; anything else windows-1252).
 */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export const decodeText: (bytes: ByteInput, options?: DecodeOptions) => DecodedText | EncodingUnsupported =
  decode.decodeText;

// ---- flavours ----

/** The OPC content-type map's part. */
export const contentTypesPart: PartName = opc.contentTypesPart;
/** OpenDocument's media-type member, first in the archive and stored. */
export const odfMimetypePart: PartName = opc.odfMimetypePart;
/** OpenDocument's list of parts. */
export const odfManifestPart: PartName = opc.odfManifestPart;
/** The most bytes a `mimetype` member may declare before it is refused unread. */
export const odfMimetypeMaxBytes: number = opc.odfMimetypeMaxBytes;

/** An OPC row: the main part's content type `[Content_Types].xml` declares, and where the main part lives. A row with
 * no `partMap` is OPC. */
// canon:y8r3mz — A format is known in one place, its registry entry
export interface OpcFlavour {
  readonly partMap?: "opc";
  readonly flavour: string;
  readonly variant?: string;
  readonly mainContentType: string;
  readonly conventionalMainPart: string;
}

/** An OpenDocument row: the media type the `mimetype` member holds exactly, and the main part. */
// canon:y8r3mz — A format is known in one place, its registry entry
export interface OdfFlavour {
  readonly partMap: "odf";
  readonly flavour: string;
  readonly variant?: string;
  readonly mimetype: string;
  readonly conventionalMainPart: string;
}

/** One row of the caller's flavour table. */
export type Flavour = OpcFlavour | OdfFlavour;

/** A flavour determined: the row's flavour and variant (null for none), the main part, and the evidence. */
export interface Determined {
  readonly ok: true;
  readonly format: string;
  readonly variant: string | null;
  readonly mainPart: PartName;
  readonly confidence: "high";
  readonly signals: readonly string[];
}

/** A readable ZIP claiming no type: no content-type map, no `mimetype` member and no manifest naming one of the
 * table's OpenDocument media types for the package root. */
// canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
export interface PlainZip {
  readonly ok: true;
  readonly format: "zip";
  readonly signals: readonly string[];
}

/** Why a readable ZIP's flavour is stated undetermined. */
export type UndeterminedCode =
  /** `[Content_Types].xml` is present but could not be read; `cause` is the member's refusal. */
  | "content-types-unreadable"
  /** `[Content_Types].xml` was read but is not a content-type map. */
  | "content-types-unparseable"
  /** A row's main part is declared but absent from the directory; `flavourDeclared` names the row. */
  | "declared-main-part-absent"
  /** An OPC package declaring none of the table's main content types. */
  | "opc-main-part-unrecognized"
  /** A `mimetype` member that is not the first member of the archive. */
  | "odf-mimetype-not-first"
  /** A `mimetype` member that is compressed. */
  | "odf-mimetype-not-stored"
  /** A `mimetype` member declared over `odfMimetypeMaxBytes`. */
  | "odf-mimetype-oversized"
  /** A `mimetype` member that could not be read; `cause` is the member's refusal. */
  | "odf-mimetype-unreadable"
  /** A `mimetype` member holding none of the table's media types exactly. */
  | "odf-mimetype-unrecognized"
  /** A known OpenDocument media type without `META-INF/manifest.xml`. */
  | "odf-manifest-absent"
  /** No `mimetype` member, while `META-INF/manifest.xml` names one of the table's media types for the package root;
   * `flavourDeclared` names the row. */
  | "odf-mimetype-absent";

/** A ZIP whose flavour cannot be honestly told, with the reason; never rounded to a flavour or to a plain ZIP. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:9j827m — Civicsmith recognizes an OpenDocument package strictly, and states any other undetermined with the reason
// canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
export interface Undetermined {
  readonly ok: true;
  readonly format: "undetermined";
  readonly code: UndeterminedCode;
  readonly cause?: PartRefusal["code"];
  /** The limit the cause was refused on, when it was one. */
  readonly key?: MemberLimitKey;
  readonly flavourDeclared?: string;
  readonly final?: true;
  readonly signals: readonly string[];
}

/** Why bytes are not a readable ZIP. */
export type NotAZipCode =
  /** No ZIP signature. */
  "not-a-zip" | SourceUnreadableCode | StructureCode | OverLimitCode;

/** Bytes that are not a readable ZIP. */
export interface NotAZip {
  readonly ok: false;
  readonly code: NotAZipCode;
  readonly key?: ContainerLimitKey;
  readonly limit?: number;
  readonly final?: true;
  readonly signals: readonly string[];
}

/**
 * Which row of `flavours` the container is, from its signature and its own parts: a declaration (OPC's content type
 * or OpenDocument's `mimetype`) and the declared main part present, both. OPC is tried first; OPC rows are walked in
 * the caller's order. A ZIP claiming a type it does not prove is undetermined, never a plain ZIP. `declaredType` is
 * recorded in the signals and never used. `source` may be a range source; the answer is the same.
 */
// canon:4paph4 — A format is detected by its leading bytes first and its declared type second
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
// canon:9j827m — Civicsmith recognizes an OpenDocument package strictly, and states any other undetermined with the reason
// canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
export const discriminate: (
  source: Source,
  flavours: readonly Flavour[],
  declaredType?: string | null,
) => Promise<Determined | PlainZip | Undetermined | NotAZip> = opc.discriminate;

// ---- relationships ----

/** The relationships part for a part (`word/document.xml` → `word/_rels/document.xml.rels`), or the package root's
 * when `part` is null or empty. */
export const relsPartFor: (part?: string | null) => PartName = opc.relsPartFor;

/** One relationship as the part states it; `external` when its target mode is `External`, an outbound link that is
 * recorded and never followed. */
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export interface Relationship {
  readonly id: string | null;
  readonly type: string | null;
  readonly target: string;
  readonly targetMode: string | null;
  readonly external: boolean;
}

/** A relationships part that is not one, or holds a character reference naming no character (then `final`). */
export interface RelsUnparseable {
  readonly ok: false;
  readonly code: "rels-unparseable";
  readonly final?: true;
}

/** Reads one relationships document: every relationship carrying a target, and the outbound ones. */
export const parseRels: (
  xml: unknown,
) =>
  | { readonly ok: true; readonly relationships: readonly Relationship[]; readonly outbound: readonly Relationship[] }
  | RelsUnparseable = opc.parseRels;

/** Every relationships part of a package, each attributed to its part; a part that could not be read or parsed is
 * listed in `undetermined` with its code, never dropped. */
export interface RelsWalk {
  readonly ok: true;
  readonly byPart: readonly {
    readonly part: PartName;
    readonly relationships: readonly Relationship[];
    readonly outbound: readonly Relationship[];
  }[];
  readonly outbound: readonly (Relationship & { readonly part: PartName })[];
  readonly undetermined: readonly {
    readonly part: PartName;
    readonly code: PartRefusal["code"] | "rels-unparseable";
    readonly key?: MemberLimitKey;
    readonly final?: true;
  }[];
}

/** Reads every `_rels/*.rels` part of the container, at any depth, in directory order. */
export const walkRels: (source: Source, container: Container) => Promise<RelsWalk> = opc.walkRels;

// ---- core properties ----

/** The package's core-properties part. */
export const corePropertiesPart: PartName = opc.corePropertiesPart;

/** The core properties as the file carries them, each null when absent; `revisionNumber` only when the revision is a
 * plain integer. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
export interface CoreProperties {
  readonly ok: true;
  readonly creator: string | null;
  readonly lastModifiedBy: string | null;
  readonly revision: string | null;
  readonly revisionNumber: number | null;
  readonly created: string | null;
  readonly modified: string | null;
  readonly title: string | null;
}

/** Core properties that are not a core-properties document, or hold a reference naming no character (then `final`). */
export interface CorePropertiesUnparseable {
  readonly ok: false;
  readonly code: "core-properties-unparseable";
  readonly final?: true;
}

/** Reads a core-properties document's text. */
export const parseCoreProperties: (xml: unknown) => CoreProperties | CorePropertiesUnparseable =
  opc.parseCoreProperties;

/** Reads and parses `docProps/core.xml`: its properties; the member's own refusal when it is absent or unreadable; or
 * the part found unparseable. */
export const readCoreProperties: (
  source: Source,
  container: Container,
) => Promise<CoreProperties | CorePropertiesUnparseable | MemberUnread> = opc.readCoreProperties;

// ---- images ----

/** An image member addressed by its content: `part` is its SHA-256, `ref` is `image ` and the digest's first twelve
 * characters, and `name` is the member's file name, for a person to recognize. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export interface ImageRef {
  readonly kind: "image";
  readonly ref: string;
  readonly part: Sha256Hex;
  readonly mime: string;
  readonly name: string;
}

/** Why an image list is null rather than whole. */
export type ImagesUnread =
  /** The media's declared size is over the text bound, so none is hashed. */
  | { readonly code: "media-over-size-bound"; readonly size: number; readonly bound: number }
  /** One media member could not be read; `cause` is its refusal. */
  | {
      readonly code: "media-part-unreadable";
      readonly name: PartName;
      readonly cause: PartRefusal["code"];
      readonly key?: MemberLimitKey;
    };

/** Image file extensions (lower case, no dot) and the media type each names; the caller's, since a format is known in
 * one place. */
export type ImageTypes = Readonly<Record<string, string>>;

/** Every image member under `dir` whose extension `imageTypes` names, content-addressed, in directory order; the list
 * is whole or null with the reason, never partial, and an empty list means the directory held none. */
export const containerImages: (
  source: Source,
  container: Container,
  dir: string,
  imageTypes: ImageTypes,
) => Promise<
  { readonly images: readonly ImageRef[]; readonly why: null } | { readonly images: null; readonly why: ImagesUnread }
> = images.containerImages;

/** The parts a format entry read: the file and its container. */
export interface ReadParts {
  readonly ok: boolean;
  readonly bytes: Source;
  readonly container: Container | null;
}

/** An entry's successful answer with `images` added (or `images: null` and `imagesWhy`); an answer that is not
 * successful, or parts with no container, are returned unchanged. */
export const withContainerImages: <T extends { readonly ok: boolean }>(
  out: T | PromiseLike<T>,
  parts: ReadParts | null,
  dir: string,
  imageTypes: ImageTypes,
) => Promise<
  T | (T & { readonly images: readonly ImageRef[] }) | (T & { readonly images: null; readonly imagesWhy: ImagesUnread })
> = images.withContainerImages;

// ---- ZIP archives ----

/** A row's verdict: whether its member can be cut, and if not, the first reason that applies. */
export type RowVerdict =
  /** The member can be cut. */
  | "ok"
  /** A directory entry. */
  | "directory"
  /** A symbolic link, never followed. */
  | "symlink"
  /** An encrypted member. */
  | "member-encrypted"
  /** A compression method other than stored or deflate. */
  | "member-method-unsupported"
  /** The local header, or its data descriptor, disagrees with the central directory. */
  | "member-ambiguous"
  /** Over the member size or ratio limit; the row carries the limit. */
  | OverLimitCode;

/** How a row's name was decoded: UTF-8 as flagged, flagged UTF-8 that is not, or code page 437. */
export type NameEncoding = "utf-8" | "utf-8-invalid" | "cp437";

/** One central-directory entry as the archive states it, with its verdict. `name` is null when flagged UTF-8 is
 * invalid; `nameRaw` is the name's bytes in hexadecimal; `nameShared` counts the rows with the same bytes;
 * `pathUnsafe` when the name could reach outside a directory if used as a path, which it never is. */
export interface ArchiveRow {
  readonly index: number;
  readonly nameRaw: string;
  readonly name: string | null;
  readonly nameEncoding: NameEncoding;
  readonly nameShared: number;
  readonly pathUnsafe: boolean;
  readonly method: number;
  readonly flags: number;
  readonly crc32: number;
  readonly compressed: number;
  readonly uncompressed: number;
  readonly localOffset: number;
  readonly dataOffset: number | null;
  readonly dosTime: string | null;
  readonly kind: "file" | "dir" | "symlink";
  readonly encrypted: boolean;
  readonly verdict: RowVerdict;
  readonly key?: "limit.archive.member_bytes" | "limit.archive.ratio";
  readonly limit?: number;
  readonly final?: true;
}

/** A listed archive: every row, the declared total of its files, whether it is ZIP64, and the archive's verdict,
 * `over-limit` with the unpacked limit when its files' declared total is over it. */
export interface ArchiveListing {
  readonly ok: true;
  readonly entries: readonly ArchiveRow[];
  readonly count: number;
  readonly declaredTotal: number;
  readonly zip64: boolean;
  readonly verdict: "ok" | OverLimitCode;
  readonly key?: "limit.archive.unpacked_bytes";
  readonly limit?: number;
  readonly final?: true;
}

/** How an archive is ambiguous: two tools could read it two ways. */
export type AmbiguityDetail =
  /** More than one end record reaches the archive's end. */
  | "several-eocd-candidates"
  /** The directory does not fill its declared extent or disagrees with the end records. */
  | "directory-disagrees-with-eocd"
  /** An entry runs past the archive's end or into the central directory. */
  | "entry-out-of-range"
  /** Two entries' bytes overlap. */
  | "entries-overlap";

/** An archive two tools could read two ways; the rows as read, where the directory was read. */
export interface ArchiveAmbiguous {
  readonly ok: false;
  readonly code: "archive-ambiguous";
  readonly detail: AmbiguityDetail;
  readonly entries: readonly ArchiveRow[] | null;
}

/** An archive that could not be listed. */
export type ArchiveRefusal =
  | { readonly ok: false; readonly code: StructureCode | SourceUnreadableCode; readonly entries: null }
  | (OverLimit<"limit.archive.members" | "limit.archive.directory" | "limit.archive.name"> & { readonly entries: null })
  | ArchiveAmbiguous;

/** Lists an archive, whole or as a range source, reading only its structures: every local header is checked against
 * the directory, and anything two careful tools could read two ways is refused as ambiguous. */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
export const listArchive: (source: Source) => Promise<ArchiveListing | ArchiveRefusal> = archive.listArchive;

/** How a cut member was found not to be the member. */
export type CorruptDetail =
  /** More bytes came out than declared; reading stopped there. */
  | "over-declared-size"
  /** Fewer bytes came out than declared. */
  | "size-mismatch"
  /** The CRC-32 of the bytes is not the declared one. */
  | "crc-mismatch"
  /** The deflate stream did not complete. */
  | "inflate-failed"
  /** The whole member came out, but the deflate stream did not end exactly at the data's end. */
  | "stream-end-mismatch";

/** A member cut whole: its SHA-256, CRC-32 and size. */
export interface MemberCut {
  readonly ok: true;
  readonly sha256: Sha256Hex;
  readonly crc32: number;
  readonly size: number;
}

/** Why a cut was refused: the row's own verdict, before anything is read, or one of these. */
export type CutCode =
  | Exclude<RowVerdict, "ok">
  /** The row is not one a listing gave. */
  | "row-invalid"
  | SourceUnreadableCode;

/** A cut refused, with the row's index, and the limit when the row's verdict was one. */
export interface CutRefused {
  readonly ok: false;
  readonly code: CutCode;
  readonly index: number | null;
  readonly key?: "limit.archive.member_bytes" | "limit.archive.ratio";
  readonly limit?: number;
  readonly final?: true;
}

/** A cut whose bytes are not the member. */
export interface MemberCorrupt {
  readonly ok: false;
  readonly code: "member-corrupt";
  readonly detail: CorruptDetail;
  readonly index: number;
}

/**
 * Cuts one member a listing found `ok`: `chunks` yields its bytes in order, once, and `done` settles with the cut's
 * proof or refusal when `chunks` has been read to its end, or at once when the row is refused unread. A consumer that
 * stops early leaves the rest read and verified unyielded, so `done` still states whether the member was whole; `done`
 * never rejects.
 */
export const streamMember: (
  source: Source,
  row: ArchiveRow,
) => { readonly chunks: AsyncIterable<Uint8Array>; readonly done: Promise<MemberCut | CutRefused | MemberCorrupt> } =
  archive.streamMember;

/** A SHA-256 taken over bytes as they pass, so that what is hashed is never held whole. */
export interface Sha256Hasher {
  /** Adds bytes; awaited before the next are given. */
  update(bytes: Uint8Array): void | Promise<void>;
  /** The digest of every byte given; nothing is added after it. */
  finish(): Promise<Sha256Hex>;
}

/** A new hasher, for the content of a container this package does not open. */
export const sha256Hasher: () => Sha256Hasher = archive.sha256Hasher;

// ---- TAR, 7z and compressed files ----

/** An archive's format other than ZIP, which the caller found by the file's leading bytes. The last four compress one
 * content: a file, or a TAR, whose files are then the archive's. */
// canon:w55c14 — Archives are opened automatically on capture, within published limits: 500 MB uploaded, 2 GB unpacked; ZIP, TAR, GZ and 7z, not RAR
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
export type PackedFormat = "tar" | "seven-zip" | "gzip" | "bzip2" | "xz" | "zstd";

/** How much memory an archive's decoders may take together for their windows and blocks, in bytes:
 * `limit.archive.window_bytes`' inline figure where it is left out, more where the caller has more. */
export interface PackedOptions {
  readonly windowBytes?: number;
}

/** An entry's verdict: whether its file can be cut, and if not, the first reason that applies. */
export type PackedVerdict =
  | Extract<RowVerdict, "ok" | "directory" | "symlink" | "member-encrypted" | "member-method-unsupported">
  /** A second name for a file listed under another, never followed. */
  | "hard-link"
  /** A device, a pipe, a mark that a file is deleted, or a kind of entry this package does not know. */
  | "special";

/** One entry as the archive states it, with its verdict. `name` is null where the archive states none, as a compressed
 * file may not; `nameRaw` is its bytes in hexadecimal; `nameEncoding` is UTF-16 where the format says so, and else read
 * from the bytes; `nameShared` counts the rows of the same bytes; `pathUnsafe` is `ArchiveRow`'s. `size` is the file's
 * bytes unpacked, 0 for an entry that is no file. `crc32` is what the cut is held to, null where the archive states
 * none, as a TAR never does. `modified` is the time stated, in UTC. `offset` is where the file begins in the unpacked
 * stream that holds it. A row is plain data, so a caller may keep it and give it back later. */
// canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
export interface PackedRow {
  readonly index: number;
  readonly nameRaw: string;
  readonly name: string | null;
  readonly nameEncoding: "utf-8" | "windows-1252" | "utf-16le" | null;
  readonly nameShared: number;
  readonly pathUnsafe: boolean;
  readonly kind: "file" | "dir" | "symlink" | "hard-link" | "special";
  readonly size: number;
  readonly crc32: number | null;
  readonly modified: string | null;
  readonly offset: number;
  readonly verdict: PackedVerdict;
}

/** How an archive is to be read again: its format, and whether its rows are those of a TAR. */
export interface PackedArchive {
  readonly format: PackedFormat;
  readonly tar: boolean;
}

/** A listed archive: every entry in the archive's order and the total of its files' sizes. */
export interface PackedListing extends PackedArchive {
  readonly ok: true;
  readonly entries: readonly PackedRow[];
  readonly count: number;
  readonly declaredTotal: number;
}

/** How an archive other than a ZIP is ambiguous: two tools could read it two ways. */
export type PackedAmbiguity =
  /** Something other than zeros follows the archive's end, which some tools read and some do not. */
  | "data-after-end"
  /** A TAR's header and its extended header state two sizes for one file. */
  | "sizes-disagree"
  /** A link, a folder, a device or a volume's label in a TAR says bytes follow it, which some tools pass over and some
   * do not. */
  | "entry-carries-data";

/** Not read here, never refused: decoding needs a window of `declared` bytes and the caller allowed `bound`. The same
 * archive is read where there is that much memory, so the answer is not final. */
export interface PackedOverInline {
  readonly ok: false;
  readonly code: OverInlineCode;
  readonly key: "limit.archive.window_bytes";
  readonly bound: number;
  readonly declared: number;
}

/** Why an archive could not be listed. */
export type PackedRefusalCode =
  /** The file does not begin as its format does. */
  | "not-the-format"
  /** The file ends before the archive does. */
  | "archive-truncated"
  /** A structure is not what the format allows, or data does not decode or match its checksum. */
  | "archive-corrupt"
  /** The archive's directory, or the whole of a compressed file, is stored by a method this package does not decode. */
  | "archive-method-unsupported"
  /** The archive's directory is encrypted, so not even its files' names can be read. */
  | "archive-encrypted"
  | Extract<StructureCode, "multi-disk-unsupported">
  | SourceUnreadableCode;

/** An archive that could not be listed. None of its files is cut. */
export type PackedRefusal =
  | { readonly ok: false; readonly code: PackedRefusalCode }
  | { readonly ok: false; readonly code: "archive-ambiguous"; readonly detail: PackedAmbiguity }
  | OverLimit<
      "limit.archive.members" | "limit.archive.directory" | "limit.archive.name" | "limit.archive.unpacked_bytes"
    >
  | PackedOverInline;

/**
 * Lists an archive of `format`, whole or as a range source. A TAR and a 7z are listed from their structures alone. A
 * compressed file is unpacked once to its end, held in windows and never whole, so its size is the file's own, every
 * checksum over it has been met, and a TAR inside it is found by its first header: content of zeros alone is a file,
 * though a TAR of no entries may be such. What a 7z's coders unpack on the way to its files is held to the same limits
 * as the files. Anything two careful tools could read two ways is refused as ambiguous, and an archive over a limit is
 * refused as soon as the limit is passed.
 */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
export const listPacked: (
  source: Source,
  format: PackedFormat,
  options?: PackedOptions,
) => Promise<PackedListing | PackedRefusal> = packed.listPacked;

/** Why a cut was refused: the row's own verdict, before anything is read, or one of these. A method may also show only
 * as its bytes are read that it is used in a way not decoded, which is `member-method-unsupported` too. */
export type PackedCutCode =
  | Exclude<PackedVerdict, "ok">
  /** The row is not one a listing of this archive gave, or was asked for twice. */
  | "row-invalid"
  | SourceUnreadableCode;

/** How a cut ended: the file whole; its bytes not the file (`decode-failed`: they do not decode, or end too soon); a
 * window larger than allowed; or a refusal. */
export type PackedCut =
  | MemberCut
  | {
      readonly ok: false;
      readonly code: MemberCorrupt["code"];
      readonly detail: Extract<CorruptDetail, "crc-mismatch"> | "decode-failed";
      readonly index: number;
    }
  | (PackedOverInline & { readonly index: number })
  | { readonly ok: false; readonly code: PackedCutCode; readonly index: number | null };

/** One file being cut. `chunks` yields its bytes in order, once; `done` settles with the cut's proof or refusal when
 * they have been read to their end, when the caller asks for the next file or stops, or at once when the row is
 * refused unread. It never rejects. */
export interface PackedMember {
  readonly row: PackedRow;
  readonly chunks: AsyncIterable<Uint8Array>;
  readonly done: Promise<PackedCut>;
}

/**
 * Cuts the files of `rows`, from a listing of the same file, in the archive's order and in one pass, since most of these
 * archives can only be read from the front. A file not asked for is passed over; what a caller leaves unread of one is
 * read and verified unyielded when it asks for the next or stops. Each file is proved by its size, by the CRC-32 its row states,
 * and by every checksum met on the way to it. A caller that stopped begins again with the rows it still wants.
 */
// canon:5amcbs — A file cut out unambiguously is its own capture, carrying the archive's grade unchanged
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
export const cutPacked: (
  source: Source,
  archive: PackedArchive,
  rows: readonly PackedRow[],
  options?: PackedOptions,
) => AsyncIterable<PackedMember> = packed.cutPacked;

// ---- VBA projects ----

/** The procedure names that run a macro on their own, matched as whole words without regard to case. */
export const vbaAutorunNames: readonly string[] = vba.vbaAutorunNames;
/** The names that mark a macro as worth a look, matched as whole words without regard to case. */
export const vbaSuspiciousKeywords: readonly string[] = vba.vbaSuspiciousKeywords;

/** Why a module's source was not read. */
export type VbaModuleCode =
  /** The compound file holds no stream of the module's name. */
  | "module-stream-absent"
  /** The module's source is not compressed as VBA's is. */
  | "module-source-undecompressable";

/** One module of a project: its names, whether its source was read, and the table names found in it, in table order. */
export interface VbaModule {
  readonly name: string | null;
  readonly stream: string | null;
  readonly read: boolean;
  /** Null when read; otherwise why not. */
  readonly code: null | VbaModuleCode;
  readonly autoRun: readonly string[];
  readonly suspicious: readonly string[];
}

/** A read project: its name, every module in the order its records list them, the names found in any module, and the
 * modules not read. */
export interface VbaProject {
  readonly ok: true;
  readonly part: PartName;
  readonly project: string | null;
  readonly modules: readonly VbaModule[];
  readonly autoRun: readonly string[];
  readonly suspicious: readonly string[];
  readonly undetermined: readonly { readonly module: string | null; readonly code: VbaModuleCode }[];
}

/** Why a project could not be read, beyond the member's own refusals. */
export type VbaCode =
  /** The member is not a compound file, or its structures loop or leave it. */
  | "cfb-invalid"
  /** The compound file has no `VBA/dir` stream. */
  | "vba-dir-absent"
  /** The `dir` stream cannot be decompressed or read. */
  | "vba-dir-unreadable";

/** Reads an office file's VBA project member for its module names, auto-run procedures and suspicious names. Nothing
 * is run, evaluated or compiled, and the compiled code beside the source is not read. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
// canon:qxcxec — The beta reads the file standard's types and their close relatives, and holds rarer types whole and named
export const readVbaProject: (
  source: Source,
  container: Container,
  part: string,
) => Promise<
  | VbaProject
  | (MemberUnread & { readonly part: PartName })
  | { readonly ok: false; readonly code: VbaCode; readonly part: PartName }
> = vba.readVbaProject;

/** Reads a VBA project from the streams of its `VBA` storage, for an office file that is itself a compound file and
 * holds the storage in it. `stream` gives a stream's bytes by its name, without regard to case, or null for none.
 * `part` names the project in the answer. What is read, and what never is, is as in `readVbaProject`. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export const readVbaStreams: (
  part: string,
  stream: (name: string) => Promise<Uint8Array | null>,
) => Promise<VbaProject | { readonly ok: false; readonly code: VbaCode; readonly part: PartName }> = vba.readVbaStreams;
