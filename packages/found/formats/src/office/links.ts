// A document's links by partition, none followed: a web address or one not carried, and a file embedded in the
// container, known by its hash.

import { listArchive, normalizePartName, type Sha256Hex, streamMember } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentLink } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";

/** A link to an address outside the document: a web address, or one with no scheme, is resolved when read; any other
 * scheme (`mailto:`, `file:`, `javascript:`) is not carried. */
// canon:2c79mb — Every link is put in one of four partitions
// canon:kgrsqt — "We will not carry this address" is recorded apart from "the record holds nothing at this address"
export function outsideLink(url: string, from: Extent | null): DocumentLink {
  const scheme = /^\s*([a-z][a-z0-9+.-]*):/i.exec(url)?.[1]?.toLowerCase();
  const carried = url.trim() !== "" && (scheme === undefined || scheme === "http" || scheme === "https");
  return { partition: carried ? "deferred" : "refused", url, from };
}

/** The members `embedded` names, each a link to the file it is, by the hash of its bytes, taken as they pass and never
 * held whole; one that could not be read whole is undetermined. `from` gives the place each is embedded at. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export async function embeddedLinks(
  file: OfficeFile,
  embedded: readonly string[],
  from: (part: string) => Extent | null,
): Promise<readonly DocumentLink[]> {
  if (embedded.length === 0) return [];
  const listing = await listArchive(file.source);
  // The archive's listing refuses a member two tools could read two ways, one over its limits, and an archive whose
  // members together declare too much; a hash of any of them would address nothing sure.
  const rows = new Map<string, Parameters<typeof streamMember>[1]>();
  if (listing.ok && listing.verdict === "ok")
    for (const row of listing.entries) {
      const name = normalizePartName(row.name);
      if (name !== "" && !rows.has(name)) rows.set(name, row);
    }
  const links: DocumentLink[] = [];
  for (const name of embedded) {
    const part = normalizePartName(name);
    const row = rows.get(part);
    const sha256 = row === undefined ? null : await hashOf(file, row);
    links.push(
      sha256 === null
        ? { partition: "undetermined", why: "embedded-unreadable", target: part, from: from(part) }
        : { partition: "intra", sha256, part, name: part.slice(part.lastIndexOf("/") + 1), from: from(part) },
    );
    await file.breathe();
  }
  return links;
}

async function hashOf(file: OfficeFile, row: Parameters<typeof streamMember>[1]): Promise<Sha256Hex | null> {
  const member = streamMember(file.source, row);
  for await (const _ of member.chunks) {
    // The member is hashed as it passes.
  }
  const cut = await member.done;
  return cut.ok ? cut.sha256 : null;
}
