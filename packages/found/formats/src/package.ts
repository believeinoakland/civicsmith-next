// Opening a workbook's package: its size against the published limit, its flavour from its own parts against the
// registry's rows, and each part it needs read whole and decoded, or refused by code.

import {
  type Container,
  declaredTextBytes,
  decodeText,
  discriminate,
  normalizePartName,
  type PartName,
  readContainer,
  readPart,
} from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { OverLimit, PackageRefused, PartDetail, PartRefused } from "../contract.ts";
import { decoder } from "./platform.ts";
import { FLAVOURS, isOtherFormat } from "./registry.ts";

/** An opened spreadsheet package: its format, its variant, its bytes and its central directory. */
export type Opened = {
  readonly format: "xlsx" | "ods";
  readonly variant: string | null;
  readonly bytes: Uint8Array;
  readonly container: Container;
};

/** A refusal for a limit, with the size measured. */
export const overLimit = (key: OverLimit["key"], limit: number, size: number | null): OverLimit => ({
  ok: false,
  code: "over-limit",
  key,
  limit,
  size,
});

/** A part refused, by its code and name, with the container's detail for an unreadable one. */
export const partRefused = (code: PartRefused["code"], part: string, detail: PartDetail | null): PartRefused => ({
  ok: false,
  code,
  part,
  detail,
});

// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
/** Opens `bytes` as an XLSX or ODS package, or refuses: over the spreadsheet limit, not a ZIP, a ZIP of no
 * spreadsheet flavour, or one whose flavour is undetermined. */
export async function openWorkbook(bytes: Uint8Array): Promise<Opened | PackageRefused | OverLimit> {
  const bound = readBounds.workbook.bytes;
  if (bytes.length > bound.standard) return overLimit(bound.key, bound.standard, bytes.length);
  const found = await discriminate(bytes, FLAVOURS);
  if (!found.ok) {
    if (found.code === "over-limit" && found.key !== undefined && found.limit !== undefined)
      return overLimit(found.key, found.limit, null);
    return { ok: false, code: "not-a-workbook", detail: found.code };
  }
  if ("code" in found) return { ok: false, code: "format-undetermined", detail: found.code };
  if (found.format !== "xlsx" && found.format !== "ods")
    return isOtherFormat(found.format)
      ? { ok: false, code: "not-a-spreadsheet", detail: found.format }
      : { ok: false, code: "format-undetermined", detail: "opc-main-part-unrecognized" };
  const container = readContainer(bytes);
  if (!container.ok)
    return container.code === "over-limit"
      ? overLimit(container.key, container.limit, null)
      : { ok: false, code: "not-a-workbook", detail: container.code };
  return { format: found.format, variant: found.format === "xlsx" ? found.variant : null, bytes, container };
}

/** Whether the package holds a member of this name. */
export function hasPart(opened: Opened, name: string): boolean {
  return opened.container.byName.has(normalizePartName(name));
}

/** A member's bytes, whole and verified, or its refusal. Every part this package reads is first held to a text limit
 * below the container's inline figure, so a member left for the background (`over-inline-bound`) is not met here; were
 * one met, this package has no background to read it in, and it is refused as unreadable with that code. */
export async function partBytes(opened: Opened, name: string): Promise<Uint8Array | PartRefused | OverLimit> {
  const read = await readPart(opened.bytes, opened.container, name);
  if (read.ok) return read.bytes;
  if (read.code === "over-limit") return overLimit(read.key, read.limit, read.declared ?? null);
  return partRefused("part-unreadable", normalizePartName(name), read.code);
}

/** A member's text, decoded as XML declares it, and as UTF-8 when it declares nothing (XML 1.0, 4.3.3); a member with
 * bytes that encoding cannot read is refused, never read as another. The decoder counts every U+FFFD in its text, so
 * a part holding one is decoded again strictly: a U+FFFD the bytes themselves spell is text, one put for an
 * unreadable byte is not. */
export async function partText(opened: Opened, name: string): Promise<string | PartRefused | OverLimit> {
  const bytes = await partBytes(opened, name);
  if (!(bytes instanceof Uint8Array)) return bytes;
  const text = decodeText(bytes, { kind: "xml", name });
  const undecodable = partRefused("part-undecodable", normalizePartName(name), null);
  if (!text.ok || (text.assumed && text.encoding !== "utf-8")) return undecodable;
  if (text.replaced > 0) {
    const strict = decoder(text.encoding, true);
    if (strict === null) return undecodable;
    try {
      strict.decode(bytes);
    } catch {
      return undecodable;
    }
  }
  return text.text;
}

/** A structural part's text (a workbook part, its styles, a relationships part, the content types), its declared size
 * held to the office structural limit before a byte of it is inflated. */
// canon:63h1kb — Before a file is added, each kind's largest file read whole is stated, and a file over it is refused, never half-read
export async function structuralText(opened: Opened, name: string): Promise<string | PartRefused | OverLimit> {
  const bound = readBounds.office.structural_part_bytes;
  const declared = opened.container.byName.get(normalizePartName(name))?.uncompressedSize ?? 0;
  if (declared > bound.standard) return overLimit(bound.key, bound.standard, declared);
  return partText(opened, name);
}

/** A refusal for a part whose markup is malformed. */
export const malformed = (part: string): PartRefused => partRefused("part-malformed", part, null);

/** The declared uncompressed bytes of the parts `isText` accepts, against a text limit, or its refusal. */
export function textWithin(
  opened: Opened,
  isText: (name: PartName) => boolean,
  bound: { readonly standard: number; readonly key: OverLimit["key"] },
): OverLimit | null {
  const declared = declaredTextBytes(opened.container, isText).total;
  return declared > bound.standard ? overLimit(bound.key, bound.standard, declared) : null;
}
