// What kind of file would go, as its own bytes say it: of the document's file where that goes as it is, and of the copy
// where a copy goes in its place. It is read from the bytes alone. Neither a name nor the type that whoever sent it gave
// is asked, and that they say something else is told to nobody.
import { type Detection, detectFormat, type FormatKey, type UnreadFormat } from "@civicsmith/found-formats";
import type { InformationId } from "@civicsmith/intake-capture";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { FileKind } from "@civicsmith/slice-public-docket";
import { readCopy } from "@civicsmith/slice-renditions";
import type { State } from "./state.ts";

/** What each format is told as, `null` for one that files of several kinds have: an Office file of before 2007 that is
 *  none of its three programs' is a mail message as often as a locked document. */
// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
const TOLD: Readonly<Record<FormatKey | UnreadFormat, FileKind | null>> = {
  ...{ pdf: "pdf", docx: "docx", doc: "doc", odt: "odt", rtf: "rtf", html: "html", xml: "xml", email: "eml" },
  ...{ xlsx: "xlsx", xls: "xls", xlsb: "xlsb", ods: "ods", pptx: "pptx", "legacy-powerpoint": "ppt", odp: "odp" },
  // Of these three the bytes say no more than that it is a text.
  ...{ text: "txt", json: "txt", delimited: "txt" },
  ...{ jpeg: "jpg", png: "png", gif: "gif", tiff: "tif", webp: "webp", heic: "heic", avif: "avif", bmp: "bmp" },
  ...{ jp2: "jp2", ico: "ico", zip: "zip", gzip: "gz", rar: "rar", "seven-zip": "7z", tar: "tar", bzip2: "bz2" },
  ...{ xz: "xz", zstd: "zst", sqlite: "sqlite" },
  ...{ "legacy-word": null, "legacy-excel": null, "legacy-office": null },
};
/** The office files that hold macros, are templates or open as a show: a program opens one only under its own ending. */
const VARIANTS: Readonly<Record<string, FileKind>> = {
  ...{ docm: "docm", dotx: "dotx", dotm: "dotm" },
  ...{ xlsm: "xlsm", xltx: "xltx", xltm: "xltm", xlam: "xlam" },
  ...{ pptm: "pptm", potx: "potx", potm: "potm", ppsx: "ppsx", ppsm: "ppsm", ppam: "ppam" },
};
export function toldAs(found: Detection): FileKind | null {
  if (!found.ok) return null;
  if (found.format === null) return TOLD[found.unread];
  const { format, variant } = found;
  return variant !== null && Object.hasOwn(VARIANTS, variant) ? (VARIANTS[variant] ?? null) : TOLD[format];
}

/** The file that would go: its size, and its digest where it is a copy, `null` for the document's own. */
export type Going = { readonly copy: Sha256Hex | null; readonly bytes: number };
/** What is known of its kind: `null` where the bytes don't tell, and `"not_now"` where they couldn't be had just then. */
export type KindKnown = FileKind | "not_now" | null;

/** Reads what kind of file would go, from the few bytes that say it; of none that can go now it isn't known now. */
// canon:3tzrdt — A file's name is not evidence of a document's kind
// canon:8ghvb1 — Undetermined is a first-class answer
export async function kindOf(
  { given: { safety, renditions } }: State,
  ctx: CallContext,
  document: InformationId,
  going: Going | null,
): Promise<KindKnown> {
  if (going === null) return "not_now";
  const { copy, bytes: size } = going;
  const read = async (offset: number, length: number): Promise<Uint8Array> => {
    if (length <= 0) return new Uint8Array();
    const range = { offset, length };
    const got =
      copy === null
        ? await readForUse(safety, ctx, document, null, range)
        : await readCopy(renditions, ctx, document, copy, range);
    if (!got.ok) throw new Error(`docket-documents: a file could not be read (${got.code})`);
    return got.value.bytes;
  };
  const found = await detectFormat({ size, read }, null);
  return !found.ok && found.code === "source-unreadable" ? "not_now" : toldAs(found);
}
