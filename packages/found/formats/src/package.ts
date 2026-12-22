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
import type { OverLimit, PackageRefused, PartRefused } from "../contract.ts";
import { FLAVOURS } from "./registry.ts";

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

const partRefused = (code: PartRefused["code"], part: string, detail: string | null): PartRefused => ({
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
    return { ok: false, code: "not-a-spreadsheet", detail: found.format };
  const container = readContainer(bytes);
  if (!container.ok) return { ok: false, code: "not-a-workbook", detail: container.code };
  return { format: found.format, variant: found.format === "xlsx" ? found.variant : null, bytes, container };
}

/** Whether the package holds a member of this name. */
export function hasPart(opened: Opened, name: string): boolean {
  return opened.container.byName.has(normalizePartName(name));
}

/** A member's bytes, whole and verified, or its refusal. */
export async function partBytes(opened: Opened, name: string): Promise<Uint8Array | PartRefused | OverLimit> {
  const read = await readPart(opened.bytes, opened.container, name);
  if (read.ok) return read.bytes;
  if (read.code === "over-limit") return overLimit(read.key, read.limit, read.declared ?? null);
  return partRefused("part-unreadable", normalizePartName(name), read.code);
}

/** A member's text, decoded as XML declares it; a member with bytes its encoding cannot read is refused. */
export async function partText(opened: Opened, name: string): Promise<string | PartRefused | OverLimit> {
  const bytes = await partBytes(opened, name);
  if (!(bytes instanceof Uint8Array)) return bytes;
  const text = decodeText(bytes, { kind: "xml", name });
  if (!text.ok || text.replaced > 0) return partRefused("part-undecodable", normalizePartName(name), null);
  return text.text;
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
