// The contract's `cleanDocument`: a member's document judged from its bytes alone and cleaned by its format's own
// walk. Pure and deterministic: no clock, no randomness, no I/O, nothing kept between calls.

import { discriminate, hasZipMagic } from "@civicsmith/found-formats-container";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { AlreadyClean, Cleaned, CleanFormat, CleanOptions, CleanRefusal } from "../../contract.ts";
import { concat, latin1 } from "../bytes.ts";
import { decoder } from "../platform.ts";
import { catchingAsync, refused, refusedAt } from "../refusal.ts";
import { untoldIn } from "./html.ts";
import { CLEAN_MAX_PART_BYTES, cleanPackage, tooManyEntries } from "./package.ts";
import { cleanPdf } from "./pdf.ts";
import { newScan, type Scan } from "./xml.ts";

/** The largest document cleaned; a larger one is refused before a byte of it is read. */
const CLEAN_MAX_BYTES = boundOf("document", "clean_bytes");

type PackageFormat = "docx" | "xlsx" | "pptx" | "odt" | "ods" | "odp";
const PACKAGE_FORMATS = new Set<string>(["docx", "xlsx", "pptx", "odt", "ods", "odp"]);

// The package flavour of a ZIP, its macro-enabled and template twins read as their plain format, or a refusal.
async function packageFormat(
  d: Uint8Array,
  options: CleanOptions,
): Promise<{ format: PackageFormat; family: "ooxml" | "odf" }> {
  const r = await discriminate(d, options.flavours);
  if (!r.ok && r.code === "over-limit" && r.key === "limit.office.entries") throw tooManyEntries(d);
  if (!r.ok) throw refusedAt("document-unreadable", "zip-directory", { cause: r.code });
  if (r.format === "zip") throw refusedAt("archive", "plain-zip");
  if ("code" in r) {
    const unreadable = /unreadable|unparseable/.test(r.code);
    throw refusedAt(unreadable ? "document-unreadable" : "not-a-cleanable-format", r.code);
  }
  if (!PACKAGE_FORMATS.has(r.format)) throw refusedAt("not-a-cleanable-format", "package-format", { format: r.format });
  const row = options.flavours.find((f) => f.flavour === r.format);
  return { format: r.format as PackageFormat, family: row?.partMap === "odf" ? "odf" : "ooxml" };
}

// The text of `d`: UTF-16 by its byte-order mark, else UTF-8, else one character a byte; null when a marked UTF-16
// does not decode.
function decodeText(d: Uint8Array): string | null {
  const tryDecode = (enc: string, from: number): string | null => {
    try {
      return decoder(enc, true).decode(d.subarray(from));
    } catch {
      return null;
    }
  };
  if (d[0] === 0xff && d[1] === 0xfe) return tryDecode("utf-16le", 2);
  if (d[0] === 0xfe && d[1] === 0xff) return tryDecode("utf-16be", 2);
  return tryDecode("utf-8", d[0] === 0xef && d[1] === 0xbb && d[2] === 0xbf ? 3 : 0) ?? latin1(d);
}

// `html` or `text` for bytes that decode as text with no control byte but tab, line feed, form feed and carriage
// return; HTML is any text with an HTML tag, whatever its encoding, and is refused when it embeds an image.
function textFormat(d: Uint8Array): "html" | "text" {
  if (
    d.length >= 8 &&
    d[0] === 0xd0 &&
    d[1] === 0xcf &&
    d[2] === 0x11 &&
    d[3] === 0xe0 &&
    d[4] === 0xa1 &&
    d[5] === 0xb1 &&
    d[6] === 0x1a &&
    d[7] === 0xe1
  ) {
    if (latin1(d).includes("E\0n\0c\0r\0y\0p\0t\0e\0d\0P\0a\0c\0k\0a\0g\0e\0"))
      throw refusedAt("encrypted", "office-encrypted-package");
    throw refusedAt("not-a-cleanable-format", "compound-file");
  }
  const s = decodeText(d);
  if (s === null || /[\x00-\x08\x0b\x0e-\x1f\x7f]/.test(s)) throw refusedAt("not-a-cleanable-format", "not-text");
  const head = s
    .slice(0, 4096)
    .replace(/^\uFEFF/, "")
    .trimStart();
  if (/^\{\\rtf/.test(head)) throw refusedAt("not-a-cleanable-format", "rtf");
  if (/^%!PS/.test(head)) throw refusedAt("not-a-cleanable-format", "postscript");
  if (/^MIME-Version\s*:/im.test(head)) throw refusedAt("not-a-cleanable-format", "mime-message");
  if (/^<(?:\?xml|svg[\s>])/i.test(head) && !/<html(?=[\s>])/i.test(s))
    throw refusedAt("not-a-cleanable-format", "xml-or-svg");
  const html =
    /<(?:!doctype\s+html|html|head|body|img|picture|iframe|object|embed|style|link|meta|div|p|a|table)(?=[\s/>])/i.test(
      s,
    );
  if (!html) return "text";
  const m = /data\s*(?::|&colon;|&#0*58;?|&#x0*3a;?)\s*image/i.exec(s);
  if (m) throw refusedAt("html-embeds-image", "data-image-uri", { at: m.index });
  return "html";
}

// A web page without what it does not show of who wrote it and when, or null where it holds none. Its bytes are kept as
// they are: in every encoding read here a sign of its markup is one byte, or two in UTF-16.
function cleanPage(d: Uint8Array): { bytes: Uint8Array; images: { stripped: number; unchanged: number } } | null {
  const isWide = (d[0] === 0xff && d[1] === 0xfe) || (d[0] === 0xfe && d[1] === 0xff);
  const [size, start] = isWide ? [2, 2] : [1, 0];
  const s = isWide ? decodeText(d)! : latin1(d);
  const kept: Uint8Array[] = [];
  let at = 0;
  for (const { from, to } of untoldIn(s)) {
    kept.push(d.subarray(at, start + size * from));
    at = start + size * to;
  }
  if (at === 0) return null;
  kept.push(d.subarray(at));
  return { bytes: concat(kept), images: { stripped: 0, unchanged: 0 } };
}

/** The contract's `cleanDocument`. */
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function cleanDocument(
  bytes: Uint8Array,
  options: CleanOptions,
): Promise<AlreadyClean | Cleaned | CleanRefusal> {
  const counts = options.scan;
  const scan: Scan = newScan(options.yieldNow);
  return catchingAsync<AlreadyClean | Cleaned, CleanRefusal>(async () => {
    try {
      if (!(bytes instanceof Uint8Array)) throw refusedAt("not-a-cleanable-format", "not-bytes");
      const d = bytes;
      if (d.length > CLEAN_MAX_BYTES)
        throw refused("document-too-large", {
          detail: "bytes",
          key: "limit.document.clean_bytes",
          size: d.length,
          bound: CLEAN_MAX_BYTES,
        });
      let format: CleanFormat;
      let done: { bytes: Uint8Array; images: { stripped: number; unchanged: number } } | null;
      if (latin1(d, 0, Math.min(d.length, 1024)).includes("%PDF-")) {
        format = "pdf";
        done = await cleanPdf(d, CLEAN_MAX_PART_BYTES, options.openPdf);
      } else if (hasZipMagic(d)) {
        const pkg = await packageFormat(d, options);
        format = pkg.format;
        done = await cleanPackage(d, pkg.family, scan);
      } else {
        format = textFormat(d);
        done = format === "html" ? cleanPage(d) : null;
      }
      return done === null
        ? { ok: true, clean: true, format }
        : { ok: true, clean: false, bytes: done.bytes, format, images: done.images };
    } finally {
      if (counts) {
        counts.scanned = scan.scanned;
        counts.tokens = scan.tokens;
        counts.yields = scan.yields;
      }
    }
  });
}
