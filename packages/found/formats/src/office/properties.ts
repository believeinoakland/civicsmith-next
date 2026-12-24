// What an office file states about itself, as it writes it, and the title a document is headed by.

import { corePropertiesPart, decodeText, parseCoreProperties, readPart } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentProperties, DocumentRefusal, PartDetail, Unread } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";
import { isVisible, refused, unread } from "../units.ts";
import { hasPart, partNames, type Relationships, resolveTarget, sourceOfRels } from "./parts.ts";

const CORE = /\/relationships\/metadata\/core-properties$/;

const TITLE_CHARS = 200;

/** A title as a document's head gives it: its white space made single spaces, at most 200 characters; null for one
 * that shows nothing. */
export function titleOf(stated: string | null): string | null {
  if (stated === null) return null;
  // The first characters are enough, and a stated title may be of any length.
  const title = Array.from(
    stated
      .slice(0, 16 * TITLE_CHARS)
      .replace(/\s+/g, " ")
      .trim(),
  )
    .slice(0, TITLE_CHARS)
    .join("")
    .trimEnd();
  return isVisible(title) ? title : null;
}

/** An OPC package's core properties, in the part its own relationships name, or in the usual one where they name none:
 * `null` with nothing unread where the package has none, `null` with why where they could not be read or the
 * relationships that would name them could not. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
export async function readProperties(
  file: OfficeFile,
  relationships: Relationships,
): Promise<
  | { readonly ok: true; readonly properties: DocumentProperties | null; readonly unread: Unread | null }
  | DocumentRefusal
> {
  const lost = (part: string, detail: PartDetail | null) =>
    ({ ok: true, properties: null, unread: unread("properties-unread", false, { part, detail }) }) as const;
  const stated = relationships.of.get("")?.find((r) => !r.external && CORE.test(r.type ?? ""));
  let part: string = corePropertiesPart;
  if (stated !== undefined) {
    const target = resolveTarget("", stated.target);
    // Part names are the same whatever their case.
    const same = (name: string): boolean => name.toLowerCase() === target.toLowerCase();
    part = hasPart(file, target) ? target : (partNames(file).find(same) ?? target);
  } else if (!hasPart(file, part)) {
    const root = relationships.unread.find((u) => sourceOfRels(u.part) === "");
    return root === undefined ? { ok: true, properties: null, unread: null } : lost(root.part, root.code);
  }
  // As every small part of a package is, it is held to its limit before it is inflated.
  const declared = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (declared > readBounds.office.structural_part_bytes.standard) return lost(part, "over-limit");
  const read = await readPart(file.source, file.container, part);
  if (!read.ok) return read.code === "source-unreadable" ? refused("source-unreadable") : lost(part, read.code);
  const text = decodeText(read.bytes, { kind: "xml", name: part });
  const core = text.ok ? parseCoreProperties(text.text) : null;
  if (core === null || !core.ok) return lost(part, null);
  const { creator, lastModifiedBy, created, modified, title, revision } = core;
  return { ok: true, properties: { creator, lastModifiedBy, created, modified, title, revision }, unread: null };
}
