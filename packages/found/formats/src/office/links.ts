// A document's links by partition, none followed: a web address or one not carried, and a file embedded in the
// container, known by its hash.

import { type ArchiveRow, normalizePartName, type Sha256Hex, streamMember } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentLink, DocumentRefusal } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";
import { sourceUnreadable } from "../source.ts";
import { memberRows } from "./parts.ts";

/** A link to an address outside the document: a web address, or one with no scheme, is resolved when read; any other
 * scheme (`mailto:`, `file:`, `javascript:`) and a Windows share (`\\server\share`) are not carried. The scheme is
 * looked for as a browser reads an address, which lets go of tabs and line breaks anywhere in it and of controls and
 * spaces before it; the address is given as written. */
// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
export function outsideLink(url: string, from: Extent | null): DocumentLink {
  const read = url.replace(/[\t\n\r]/g, "").replace(/^[\s\p{Cc}]+/u, "");
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(read)?.[1]?.toLowerCase();
  const web = scheme === undefined ? !read.startsWith("\\\\") : scheme === "http" || scheme === "https";
  const carried = read !== "" && web;
  return { partition: carried ? "deferred" : "refused", url, from };
}

/** The members `embedded` names, each a link to the file it is, by the hash of its bytes, taken as they pass and never
 * held whole; one that could not be read whole is undetermined, and a source that did not give its bytes refuses them
 * all. `from` gives the place each is embedded at. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export async function embeddedLinks(
  file: OfficeFile,
  embedded: readonly string[],
  from: (part: string) => Extent | null,
): Promise<{ readonly ok: true; readonly links: readonly DocumentLink[] } | DocumentRefusal> {
  if (embedded.length === 0) return { ok: true, links: [] };
  const rows = await memberRows(file);
  if (rows === null) return sourceUnreadable;
  const links: DocumentLink[] = [];
  for (const name of embedded) {
    const part = normalizePartName(name);
    const row = rows.get(part);
    const sha256 = row === undefined ? null : await hashOf(file, row);
    if (sha256 === "source-unreadable") return sourceUnreadable;
    links.push(
      sha256 === null
        ? { partition: "undetermined", why: "embedded-unreadable", target: part, from: from(part) }
        : { partition: "intra", sha256, part, name: part.slice(part.lastIndexOf("/") + 1), from: from(part) },
    );
    await file.breathe();
  }
  return { ok: true, links };
}

async function hashOf(file: OfficeFile, row: ArchiveRow): Promise<Sha256Hex | "source-unreadable" | null> {
  const member = streamMember(file.source, row);
  for await (const _ of member.chunks) {
    // The member is hashed as it passes.
  }
  const cut = await member.done;
  if (cut.ok) return cut.sha256;
  return cut.code === "source-unreadable" ? cut.code : null;
}
