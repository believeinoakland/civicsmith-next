// The anchor a machine reading of a page image carries: the page and the rectangle of the image read.
import type { Rect } from "@civicsmith/found-passages";
import type { Anchor, AnchorMissing } from "../contract.ts";
import { isRecord, plainCopy } from "./read.ts";

const isRect = (value: unknown): value is Rect =>
  Array.isArray(value) && value.length === 4 && value.every((n) => typeof n === "number" && Number.isFinite(n));

// canon:jp2ka4 — A machine reading of a page image carries the rectangle of the image it read
export function anchorOf(value: unknown): { readonly ok: true; readonly anchor: Anchor } | AnchorMissing {
  // The rectangle is judged as given, since the copy writes a non-finite number as null.
  let rect: unknown;
  try {
    rect = isRecord(value) ? value.rect : undefined;
  } catch {
    return { ok: false, code: "anchor_missing", field: "anchor" };
  }
  const copy = isRecord(value) ? plainCopy(value) : value;
  if (!isRecord(copy)) return { ok: false, code: "anchor_missing", field: "anchor" };
  if (copy.kind !== "pdf-page") return { ok: false, code: "anchor_missing", field: "kind" };
  if (!(Number.isInteger(copy.page) && (copy.page as number) >= 0))
    return { ok: false, code: "anchor_missing", field: "page" };
  if (!isRect(rect) || !isRect(copy.rect)) return { ok: false, code: "anchor_missing", field: "rect" };
  const space = copy.space ?? "user";
  if (!(typeof space === "string" && space.trim())) return { ok: false, code: "anchor_missing", field: "space" };
  if (copy.ref !== undefined && copy.ref !== null && typeof copy.ref !== "string")
    return { ok: false, code: "anchor_missing", field: "ref" };
  const anchor: Anchor = { kind: "pdf-page", page: copy.page as number, rect: copy.rect, space };
  return { ok: true, anchor: typeof copy.ref === "string" ? { ...anchor, ref: copy.ref } : anchor };
}
