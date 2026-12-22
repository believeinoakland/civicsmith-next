// The ceilings the package is held to, read from runtime-limits as the package reads them.
import { boundOf, readBounds } from "@civicsmith/found-runtime-limits";

export const archiveEntriesMax = boundOf("archive", "members");
export const archiveTotalMax = readBounds.archive.unpacked_bytes.standard;
export const memberMax = readBounds.archive.member_bytes.standard;
export const memberInline = boundOf("archive", "member_bytes");
export const officeEntriesMax = boundOf("office", "entries");
export const archiveDirectoryMax = boundOf("archive", "directory");
export const archiveNameMax = boundOf("archive", "name");
export const archiveRatioMax = boundOf("archive", "ratio");
export const windowInline = boundOf("archive", "window_bytes");
export const structuralPartMax = boundOf("office", "structural_part_bytes");
export const textBound = boundOf("office", "text_bytes");
export const streamedTextBound = boundOf("office", "streamed_text_bytes");
