// Who made a text layer, read from the document's own `/Info`. A producer or creator naming OCR software makes the
// layer `ocr` with the product named from the file's own bytes; everything else stays undetermined, never authored:
// an absent marker is an absent marker. The table decides only whether a marker is present, and a row added can only
// move a document from undetermined to a named engine.

import type { Producer } from "../contract.ts";
import type { PdfDoc } from "./document.ts";
import { isStr } from "./values.ts";

/** Products whose named function is optical character recognition, matched as words without regard to case; the
 *  `marker` says which row fired. The list may be incomplete: a name it lacks leaves the layer undetermined. */
const OCR_PRODUCER_MARKERS: readonly { readonly marker: string; readonly re: RegExp }[] = [
  { marker: "abbyy", re: /\babbyy\b/i },
  { marker: "finereader", re: /\bfine\s?reader\b/i },
  { marker: "tesseract", re: /\btesseract\b/i },
  { marker: "omnipage", re: /\bomnipage\b/i },
  { marker: "readiris", re: /\breadiris\b/i },
  { marker: "ocrmypdf", re: /\bocrmypdf\b/i },
  { marker: "acrobat-capture", re: /\bacrobat\s+capture\b/i },
  // A producer that says OCR of itself, anchored so a word merely containing the letters does not fire.
  { marker: "ocr", re: /(^|[^0-9a-z])ocr([^0-9a-z]|$)/i },
];

/** Classifies producer and creator strings: `/Producer` first, then `/Creator`. */
export function classifyProducer(fields: {
  readonly producer?: string | null;
  readonly creator?: string | null;
  readonly unreadable?: "encrypted" | "info-unreadable" | null;
}): Producer {
  const clean = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
  if (fields.unreadable)
    return { producer: null, creator: null, determination: "undetermined", ocr: null, why: fields.unreadable };
  const p = clean(fields.producer);
  const c = clean(fields.creator);
  for (const [field, value] of [
    ["producer", p],
    ["creator", c],
  ] as const) {
    if (!value) continue;
    for (const m of OCR_PRODUCER_MARKERS) {
      if (!m.re.test(value)) continue;
      return {
        producer: p,
        creator: c,
        determination: "ocr",
        why: null,
        ocr: { engine: value, field, marker: m.marker },
      };
    }
  }
  return {
    producer: p,
    creator: c,
    determination: "undetermined",
    ocr: null,
    why: p || c ? "no-ocr-marker-in-producer-metadata" : "no-producer-metadata",
  };
}

/** Reads an opened document's `/Info` and classifies it; a read that fails is `info-unreadable`, a string that is not
 *  one is absent. */
export function readProducer(doc: PdfDoc): Producer {
  if (doc.isEncrypted()) return classifyProducer({ unreadable: "encrypted" });
  try {
    const info = doc.infoDict();
    if (!info) return classifyProducer({});
    const str = (k: string): string | null => {
      const v = doc.resolve(info[k]);
      return isStr(v) ? v.v : null;
    };
    return classifyProducer({ producer: str("Producer"), creator: str("Creator") });
  } catch {
    return classifyProducer({ unreadable: "info-unreadable" });
  }
}
