import type { ByteInput, DecodedText, DecodeOptions, EncodingUnsupported, TextKind } from "../contract.ts";
import { toBytes } from "./bytes.ts";
import { decoder } from "./platform.ts";

// The bytes read for an in-text declaration and for the layout of UTF-16, and the window whose own detection is
// compared with the file's.
export const sniffBytes = 1024;
const paritySample = 4096;
const detectWindow = 65536;

const latin1 = decoder("latin1");

// The encodings read: UTF-8, UTF-16, windows-125x and ISO-8859-x. A declaration naming another is refused.
const encodingLabel =
  /^(?:utf-?8|unicode-1-1-utf-8|utf-?16(?:le|be)?|ucs-?2|unicode|us-ascii|ascii|iso[-_ ]?8859[-_ ]?\d{1,2}|latin[1-9]|l[1-9]|(?:windows|cp|x-cp)[-_ ]?125[0-8])$/;

// The platform's canonical name for a label read here, or null.
function canonicalEncoding(label: unknown): string | null {
  let l: string;
  try {
    l = String(label ?? "")
      .trim()
      .toLowerCase();
  } catch {
    return null;
  }
  if (!encodingLabel.test(l)) return null;
  try {
    return decoder(l).encoding;
  } catch {
    return null;
  }
}

function bomOf(b: Uint8Array): string | null {
  if (b.length >= 3 && b[0] === 0xef && b[1] === 0xbb && b[2] === 0xbf) return "utf-8";
  if (b.length >= 2 && b[0] === 0xff && b[1] === 0xfe) return "utf-16le";
  if (b.length >= 2 && b[0] === 0xfe && b[1] === 0xff) return "utf-16be";
  return null;
}

// Text laid out as UTF-16 without a mark: one byte of each pair NUL, as the ASCII range of UTF-16 is.
function utf16Layout(b: Uint8Array): string | null {
  const n = Math.min(b.length, paritySample) & ~1;
  if (n < 2) return null;
  let even = 0;
  let odd = 0;
  for (let i = 0; i < n; i += 2) {
    if (b[i] === 0) even++;
    if (b[i + 1] === 0) odd++;
  }
  const pairs = n / 2;
  if (odd >= pairs * 0.3 && even <= pairs * 0.02) return "utf-16le";
  if (even >= pairs * 0.3 && odd <= pairs * 0.02) return "utf-16be";
  return null;
}

// One UTF-8 sequence's length and least code point for its lead byte (RFC 3629), or null for a byte that leads none.
function lead(c: number): readonly [need: number, min: number] | null {
  if (c >= 0xc2 && c <= 0xdf) return [1, 0x80];
  if (c >= 0xe0 && c <= 0xef) return [2, 0x800];
  if (c >= 0xf0 && c <= 0xf4) return [3, 0x10000];
  return null;
}

// The code point of the well-formed sequence at `i`, or -1: no overlong form, no surrogate, nothing above U+10FFFF.
function sequenceAt(b: Uint8Array, i: number, need: number, min: number, to: number): number {
  if (i + need >= to) return -1;
  let cp = b[i]! & (0x3f >> need);
  for (let k = 1; k <= need; k++) {
    const x = b[i + k]!;
    if ((x & 0xc0) !== 0x80) return -1;
    cp = (cp << 6) | (x & 0x3f);
  }
  return cp < min || cp > 0x10ffff || (cp >= 0xd800 && cp <= 0xdfff) ? -1 : cp;
}

// Whether `b[from, to)` is valid UTF-8, and whether it holds any character outside ASCII.
function utf8Check(b: Uint8Array, from = 0, to = b.length): { valid: boolean; multi: boolean } {
  let multi = false;
  for (let i = from; i < to; ) {
    const c = b[i]!;
    if (c < 0x80) {
      i++;
      continue;
    }
    multi = true;
    const l = lead(c);
    if (!l || sequenceAt(b, i, l[0], l[1], to) < 0) return { valid: false, multi };
    i += l[0] + 1;
  }
  return { valid: true, multi };
}

// Whether `b`, not wholly valid UTF-8, is still UTF-8 with stray bytes: its well-formed multi-byte sequences number at
// least four times its invalid bytes. Real Latin-1 holds almost no valid sequence.
function mostlyUtf8(b: Uint8Array): boolean {
  let valid = 0;
  let invalid = 0;
  for (let i = 0; i < b.length; ) {
    const c = b[i]!;
    if (c < 0x80) {
      i++;
      continue;
    }
    const l = lead(c);
    if (l && sequenceAt(b, i, l[0], l[1], b.length) >= 0) {
      valid++;
      i += l[0] + 1;
    } else {
      invalid++;
      i++;
    }
  }
  return valid > 0 && invalid * 4 <= valid;
}

/** Whether bytes of no stated encoding are read as UTF-8: valid, or with few stray bytes. */
export const readsAsUtf8 = (b: Uint8Array): boolean => utf8Check(b).valid || mostlyUtf8(b);

// The encoding a text declares of itself: an XML prolog's `encoding`, an HTML `meta` charset.
function declaredInText(b: Uint8Array, kind: TextKind | undefined): string | null {
  if (kind !== "xml" && kind !== "html") return null;
  const head = latin1.decode(b.subarray(0, kind === "xml" ? sniffBytes : 4 * sniffBytes));
  const m =
    kind === "xml"
      ? head.match(/^\s*<\?xml[^>]*?\bencoding\s*=\s*["']([^"']+)["']/i)
      : head.match(/<meta\b[^>]*?\bcharset\s*=\s*["']?\s*([^\s"';>/]+)/i);
  return m ? (m[1] ?? null) : null;
}

export type Sniffed =
  { readonly ok: true; readonly encoding: string; readonly assumed: boolean } | { readonly ok: false };

/** The encoding of `b`; `detect` false leaves the text itself out of the evidence, so UTF-8 is what nothing else
 * declares. */
export function sniffEncoding(
  b: Uint8Array,
  o: { readonly declared: unknown; readonly kind: TextKind | undefined; readonly detect: boolean },
): Sniffed {
  const bom = bomOf(b);
  if (bom) return { ok: true, encoding: bom, assumed: false };
  const layout = utf16Layout(b);
  if (layout) return { ok: true, encoding: layout, assumed: o.kind !== "xml" };
  if (o.declared != null && o.declared !== "") {
    const encoding = canonicalEncoding(o.declared);
    return encoding ? { ok: true, encoding, assumed: false } : { ok: false };
  }
  const inText = declaredInText(b, o.kind);
  if (inText != null) {
    const encoding = canonicalEncoding(inText);
    if (!encoding) return { ok: false };
    // UTF-16 declared in the text of a file laid out as 8-bit is not UTF-16; the layout is how UTF-16 shows itself.
    return { ok: true, encoding: encoding.startsWith("utf-16") ? "utf-8" : encoding, assumed: false };
  }
  if (o.detect && !readsAsUtf8(b)) return { ok: true, encoding: "windows-1252", assumed: true };
  return { ok: true, encoding: "utf-8", assumed: true };
}

// The windows of an 8-bit text whose own detection differs from the file's: not UTF-8 in a file read as UTF-8, or
// UTF-8 with characters outside ASCII in a file read as a legacy charset. A window cut inside a character is judged
// without the cut ends.
function disagreeing(b: Uint8Array, encoding: string): number[] {
  const out: number[] = [];
  if (b.length <= detectWindow || encoding.startsWith("utf-16")) return out;
  const asUtf8 = encoding === "utf-8";
  for (let at = 0; at < b.length; at += detectWindow) {
    let from = at;
    let to = Math.min(b.length, at + detectWindow);
    if (at > 0) for (let k = 0; k < 3 && from < to && (b[from]! & 0xc0) === 0x80; k++) from++;
    if (to < b.length) {
      for (let k = 1; k <= 3 && to - k >= from; k++) {
        const x = b[to - k]!;
        if ((x & 0xc0) === 0x80) continue;
        if (x >= 0xc0 && (x >= 0xf0 ? 4 : x >= 0xe0 ? 3 : 2) > k) to -= k;
        break;
      }
    }
    const seen = utf8Check(b, from, to);
    if (asUtf8 ? !seen.valid : seen.valid && seen.multi) out.push(at);
  }
  return out;
}

export function decodeText(bytes: ByteInput, options?: DecodeOptions): DecodedText | EncodingUnsupported {
  const o: DecodeOptions = options && typeof options === "object" ? options : {};
  const unsupported: EncodingUnsupported = { ok: false, code: "encoding-unsupported", name: o.name ?? null };
  try {
    const b = toBytes(bytes);
    const seen = sniffEncoding(b, { declared: o.declared, kind: o.kind, detect: true });
    if (!seen.ok) return unsupported;
    const text = decoder(seen.encoding).decode(b);
    let replaced = 0;
    for (let at = text.indexOf("\uFFFD"); at >= 0; at = text.indexOf("\uFFFD", at + 1)) replaced++;
    let characters = text.length;
    for (const _ of text.matchAll(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g)) characters--;
    return {
      ok: true,
      text,
      encoding: seen.encoding,
      assumed: seen.assumed,
      replaced,
      replacedRatio: characters ? replaced / characters : 0,
      disagree: disagreeing(b, seen.encoding),
    };
  } catch {
    return unsupported;
  }
}
