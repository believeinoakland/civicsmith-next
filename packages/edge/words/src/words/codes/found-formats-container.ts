// The words of `found/formats-container`'s codes.

import type * as FormatsContainer from "@civicsmith/found-formats-container";
import { type At, type Codes, type UnmetWhy, type Unworded, vocabulary } from "../../bind.ts";

/** The codes a person meets in this package's answers, and may choose among in what they ask. */
type Met = Codes<
  | FormatsContainer.PartCode
  | FormatsContainer.SourceUnreadableCode
  | At<FormatsContainer.MethodUnsupported, "code">
  | At<FormatsContainer.SizeMismatch, "code">
  | FormatsContainer.OverLimitCode
  | FormatsContainer.MemberLimitKey
  | At<FormatsContainer.OverInline, "key">
  | FormatsContainer.OverInlineCode
  | FormatsContainer.UndeterminedCode
  | FormatsContainer.NotAZipCode
  | FormatsContainer.StructureCode
  | FormatsContainer.RowVerdict
  | FormatsContainer.PackedVerdict
  | At<FormatsContainer.MemberCorrupt, "code">
  | FormatsContainer.CorruptDetail
  | At<FormatsContainer.ArchiveRefusal, "key">
  | At<FormatsContainer.ArchiveAmbiguous, "code">
  | FormatsContainer.AmbiguityDetail
  | At<FormatsContainer.ArchiveRow, "kind">
  | At<FormatsContainer.ArchiveRow, "key">
  | FormatsContainer.NameEncoding
  | At<FormatsContainer.PackedRefusal, "code">
  | At<FormatsContainer.PackedRefusal, "key">
  | FormatsContainer.PackedRefusalCode
  | FormatsContainer.PackedAmbiguity
  | At<FormatsContainer.PackedOverInline, "key">
>;

/** What nobody meets, each with why (`UnmetWhy`). */
const UNMET = {
  "utf-8": "between_programs",
  "utf-8-invalid": "between_programs",
  cp437: "between_programs",
} as const satisfies Unworded<Met>;

export const formatsContainer = vocabulary<Met, typeof UNMET>()({
  "limit.archive.member_bytes": "The file inside is too large.",
  "limit.archive.unpacked_bytes": "The archive would be too large once opened.",
  "limit.archive.ratio": "The archive is packed so tightly that opening it could do harm.",
  "limit.office.structural_part_bytes": "A part that holds the document together is too large.",
  "limit.archive.members": "The archive holds too many files.",
  "limit.archive.directory": "The archive's list of files is too large.",
  "limit.archive.name": "A file in the archive has too long a name.",
  "content-types-unreadable": "because its list of parts can't be read",
  "content-types-unparseable": "because its list of parts is damaged",
  "declared-main-part-absent": "because its main part is missing",
  "opc-main-part-unrecognized": "because its main part is of an unknown kind",
  "odf-mimetype-not-first": "because it does not say its kind where it should",
  "odf-mimetype-not-stored": "because it does not say its kind in a form that can be trusted",
  "odf-mimetype-oversized": "because what it says of its kind is too long",
  "odf-mimetype-unreadable": "because what it says of its kind can't be read",
  "odf-mimetype-unrecognized": "because it says it is of an unknown kind",
  "odf-manifest-absent": "because its list of parts is missing",
  "odf-mimetype-absent": "because it does not say its kind",
  "not-a-zip": "This is not a ZIP file.",
  "source-unreadable": "The file could not be read.",
  "too-short-for-zip": "The file is too short to be a ZIP file.",
  "eocd-not-found": "The end of the ZIP file is missing.",
  "zip64-record-invalid": "The ZIP file's list of files is damaged.",
  "multi-disk-unsupported": "This is one piece of a ZIP file split into several.",
  "central-directory-truncated": "The ZIP file's list of files is cut off.",
  "over-limit": "The file is larger than can be opened here.",
  ok: "Can be opened",
  directory: "A folder",
  symlink: "A link to another file",
  "member-encrypted": "Locked with a password",
  "member-method-unsupported": "Packed in a way that can't be opened here",
  "member-ambiguous": "Two programs could read this in two ways, so it is not opened.",
  "hard-link": "A second name for another file",
  special: "Not a file",
  "archive-ambiguous": "Two programs could read this archive in two ways, so it is not opened.",
  "not-the-format": "The file is not the kind of archive it says it is.",
  "archive-truncated": "The archive is cut off.",
  "archive-corrupt": "The archive is damaged.",
  "archive-method-unsupported": "The archive is packed in a way that can't be opened here.",
  "archive-encrypted": "The archive is locked with a password.",
  "data-after-end": "Something follows the end of the archive.",
  "sizes-disagree": "The archive gives two sizes for one file.",
  "entry-carries-data": "Something in it that is not a file says that a file follows.",
  "over-declared-size": "The file inside is larger than the archive says.",
  "size-mismatch": "The file inside is not the size the archive says.",
  "crc-mismatch": "The file inside is damaged.",
  "inflate-failed": "The file inside could not be unpacked.",
  "stream-end-mismatch": "The file inside does not end where the archive says.",
  "part-absent": "A part the document needs is missing.",
  "local-header-invalid": "A part of the file is damaged where it begins.",
  "member-truncated": "A part of the file is cut off.",
  "unsupported-compression-method": "A part of the file is packed in a way that can't be opened here.",
  "over-inline-bound": "A part of the file is larger than can be read at once.",
  "member-corrupt": "A part of the file is damaged.",
  "several-eocd-candidates": "The file has more than one end.",
  "directory-disagrees-with-eocd": "The file's list of files does not fit its end.",
  "entry-out-of-range": "The list of files points outside the file.",
  "entries-overlap": "Two files take up the same place.",
  file: "A file",
  dir: "A folder",
  "limit.archive.window_bytes": "A piece of the archive is larger than can be read at once.",
});

export const formatsContainerUnmet: Readonly<Record<string, UnmetWhy>> = UNMET;
