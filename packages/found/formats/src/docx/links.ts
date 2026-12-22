// The links a Word document makes: those its text names by a relationship, by a field or to a bookmark; the addresses
// its relationships name that no link in the text uses; and the files embedded in it.

import type { Relationship } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentLink, DocumentRefusal } from "../../contract.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { type Relationships, sourceOfRels } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import type { WordParts } from "./parts.ts";
import type { Link, Spot, Story } from "./story.ts";

/** A part's reading, and the place each spot in it is cited by. */
export type Told = { readonly part: string; readonly story: Story; readonly place: (at: Spot) => Extent | null };

// A program writes an address that names a place in its page as two: the address, and the place.
const addressOf = (url: string, anchor: string | null): string =>
  anchor === null || anchor === "" || url.includes("#") ? url : `${url}#${anchor}`;

/** Every link of the document: its text's, part by part, then the addresses only a relationship names, then the files
 * embedded in it. None is followed. */
// canon:2c79mb — Every link is put in one of four partitions
export async function linksOf(
  file: OfficeFile,
  relationships: Relationships,
  parts: WordParts,
  told: readonly Told[],
): Promise<{ readonly ok: true; readonly links: readonly DocumentLink[] } | DocumentRefusal> {
  const links: DocumentLink[] = [];
  const used = new Set<Relationship>();
  const embedded = new Set<string>(parts.carried().embedded);
  const embeddedAt = new Map<string, Extent>();
  const lost = new Set(relationships.unread.map((u) => sourceOfRels(u.part)));

  const bookmark = (name: string, from: Extent | null): DocumentLink => {
    for (const { story, place } of told) {
      const at = story.bookmarks.get(name);
      if (at !== undefined) return { partition: "anchor", name, to: place(at), from };
    }
    return { partition: "undetermined", why: "place-absent", target: name, from };
  };

  for (const { part, story, place } of told) {
    const byId = new Map<string, Relationship>();
    for (const r of relationships.of.get(part) ?? []) if (r.id !== null && !byId.has(r.id)) byId.set(r.id, r);
    const linkOf = ({ rid, url, anchor, at }: Link): DocumentLink | null => {
      const from = place(at);
      if (rid !== null) {
        const r = byId.get(rid);
        // Where the relationships could not be read, that is stated, and what this one names is not known to be absent.
        if (r === undefined)
          return lost.has(part) ? null : { partition: "undetermined", why: "target-absent", target: rid, from };
        used.add(r);
        if (r.external) return outsideLink(addressOf(r.target, anchor), from);
        if (r.target.startsWith("#")) return bookmark(r.target.slice(1), from);
        const target = parts.target(part, r);
        if (!target.held) return { partition: "undetermined", why: "target-absent", target: r.target, from };
        embedded.add(target.part);
        if (from !== null && !embeddedAt.has(target.part)) embeddedAt.set(target.part, from);
        return null;
      }
      if (url !== null) return outsideLink(addressOf(url, anchor), from);
      return anchor === null ? null : bookmark(anchor, from);
    };
    for (const link of story.links) {
      const made = linkOf(link);
      if (made !== null) links.push(made);
    }
    for (const [id, at] of story.uses) {
      const r = byId.get(id);
      const from = place(at);
      if (r === undefined || r.external || from === null) continue;
      const { part: member } = parts.target(part, r);
      if (!embeddedAt.has(member)) embeddedAt.set(member, from);
    }
  }

  const placeOf = new Map(told.map((t) => [t.part, t]));
  for (const [part, list] of relationships.of) {
    const from = placeOf.get(part);
    for (const r of list) {
      if (!r.external || used.has(r)) continue;
      const at = r.id === null ? undefined : from?.story.uses.get(r.id);
      links.push(outsideLink(r.target, at === undefined ? null : (from?.place(at) ?? null)));
    }
  }

  const files = await embeddedLinks(
    file,
    parts.all.filter((p) => embedded.has(p)),
    (part) => embeddedAt.get(part) ?? null,
  );
  return files.ok ? { ok: true, links: [...links, ...files.links] } : files;
}
