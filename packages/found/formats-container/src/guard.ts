import { boundOf } from "@civicsmith/found-runtime-limits";
import type {
  Container,
  DeclaredText,
  OverSizeBound,
  PartName,
  PartRefusal,
  PieceCut,
  PieceRefused,
  PieceUnbounded,
  TextPlan,
} from "../contract.ts";
import { listEntries, normalizePartName } from "./zip.ts";

// What a reader may hold at once: one text part inflated, decoded and walked whole. Container size is a poor proxy in
// both directions (an all-images deck, a workbook that inflates sevenfold), so the measure is the text parts'
// declared uncompressed size, which the directory states before any inflation and a compression bomb cannot game:
// a lying declared size surfaces later as a size mismatch.
export const textBound = boundOf("office", "text_bytes");
// The ceiling of declared text read in pieces: where the formats that need most heap for their text still fit a
// Worker beside the caller's own work.
export const streamedTextBound = boundOf("office", "streamed_text_bytes");

const metric = "declared-uncompressed-text-part-bytes";

export function declaredTextBytes(container: Container, isTextPart: (name: PartName) => boolean): DeclaredText {
  let total = 0;
  const parts: { name: PartName; declared: number }[] = [];
  if (typeof isTextPart !== "function") return { total, parts };
  for (const e of listEntries(container)) {
    const name = normalizePartName(e.name);
    if (!isTextPart(name)) continue;
    total += e.uncompressedSize;
    parts.push({ name, declared: e.uncompressedSize });
  }
  return { total, parts };
}

// `<=` rather than `!(>)`: a size that is not a number is never shown to be under the bound.
function under(size: unknown, bound: number): boolean {
  try {
    return (size as number) <= bound;
  } catch {
    return false;
  }
}

export function sizeGuard(declaredBytes: unknown): { readonly ok: true } | OverSizeBound {
  if (under(declaredBytes, textBound)) return { ok: true };
  return {
    ok: false,
    text: "undetermined",
    code: "over-size-bound",
    size: declaredBytes,
    bound: textBound,
    key: "limit.office.text_bytes",
    metric,
  };
}

export function textPlan(declaredBytes: unknown): TextPlan {
  if (typeof declaredBytes === "number" && declaredBytes <= textBound) return { read: "whole" };
  if (typeof declaredBytes === "number" && declaredBytes <= streamedTextBound) {
    return {
      read: "pieces",
      piecewise: { declared: declaredBytes, bound: textBound, key: "limit.office.text_bytes", metric },
    };
  }
  return {
    read: "none",
    guard: {
      ok: false,
      text: "undetermined",
      code: "over-size-bound",
      size: declaredBytes,
      bound: streamedTextBound,
      key: "limit.office.streamed_text_bytes",
      metric,
      final: true,
    },
  };
}

export const cutAfterTag: PieceCut = (buf) => buf.lastIndexOf(">") + 1;

export function cutBefore(re: RegExp): PieceCut {
  return (buf) => {
    re.lastIndex = 0;
    let at = 0;
    for (let m = re.exec(buf); m !== null; m = re.exec(buf)) {
      if (m.index > 0) at = m.index;
      if (m[0].length === 0) re.lastIndex++;
    }
    return at;
  };
}

export function pieceWhy(read: PartRefusal | PieceRefused | PieceUnbounded) {
  if (read?.code !== "piece-unbounded") return { code: read?.code };
  return { code: "over-size-bound", detail: "piece-unbounded", size: read.size, final: true } as const;
}
