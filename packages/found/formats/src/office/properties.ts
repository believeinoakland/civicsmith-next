// What an office file states about itself, as it writes it, and the title a document is headed by.

import { corePropertiesPart, readCoreProperties } from "@civicsmith/found-formats-container";
import type { DocumentProperties, DocumentRefusal, Unread } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";
import { isVisible, refused, unread } from "../units.ts";
import { hasPart } from "./parts.ts";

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

/** An OPC package's core properties: `null` with nothing unread where the package has none, `null` with why where they
 * could not be read. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
export async function readProperties(
  file: OfficeFile,
): Promise<
  | { readonly ok: true; readonly properties: DocumentProperties | null; readonly unread: Unread | null }
  | DocumentRefusal
> {
  if (!hasPart(file, corePropertiesPart)) return { ok: true, properties: null, unread: null };
  const core = await readCoreProperties(file.source, file.container);
  if (core.ok) {
    const { creator, lastModifiedBy, created, modified, title, revision } = core;
    return {
      ok: true,
      properties: { creator, lastModifiedBy, created, modified, title, revision },
      unread: null,
    };
  }
  if (core.code === "source-unreadable") return refused("source-unreadable");
  const detail = core.code === "core-properties-unparseable" ? null : core.code;
  return { ok: true, properties: null, unread: unread("properties-unread", { part: corePropertiesPart, detail }) };
}
