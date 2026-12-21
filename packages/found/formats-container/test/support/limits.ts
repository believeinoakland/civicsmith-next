// The ceilings the package is held to, read from runtime-limits as the package reads them.
import { boundOf } from "@civicsmith/found-runtime-limits";

export const archiveEntriesMax = boundOf("archive", "members");
export const archiveTotalMax = boundOf("archive", "unpacked_bytes");
export const memberMax = boundOf("archive", "member_bytes");
export const officeEntriesMax = boundOf("office", "entries");
export const archiveDirectoryMax = boundOf("archive", "directory");
export const archiveNameMax = boundOf("archive", "name");
export const archiveRatioMax = boundOf("archive", "ratio");
export const structuralPartMax = boundOf("office", "structural_part_bytes");
export const textBound = boundOf("office", "text_bytes");
export const streamedTextBound = boundOf("office", "streamed_text_bytes");
