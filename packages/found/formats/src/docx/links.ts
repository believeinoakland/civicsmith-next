// The links a Word document makes: those its text names by a relationship, by a field or to a bookmark; the addresses
// its relationships name that no link in the text uses; and the files embedded in it.

import type { Relationship } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentLink, DocumentRefusal } from "../../contract.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { type Gathered, type Relationships, sourceOfRels } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import { embeds, type WordParts } from "./parts.ts";
import type { Link, Spot, Story } from "./story.ts";

/** A part's reading, and the place each spot in it is cited by. */
export type Told = { readonly part: string; readonly story: Story; readonly place: (at: Spot) => Extent | null };

// A program writes an address that names a place in its page as two: the address, and the place.
const addressOf = (url: string, anchor: string | null): string =>
  anchor === null || anchor === "" || url.includes("#") ? url : `${url}#${anchor}`;

/** What a relationship's target is, told once however many links name it: an address outside, with the links made of it
 * by the place in it each names, or by none where the address already has one (`whole`); a place in the document; or a
 * part. */
type Named =
  | { readonly is: "address"; readonly url: string; readonly whole: boolean; readonly made: Map<string, DocumentLink> }
  | { readonly is: "place"; readonly name: string }
  | { readonly is: "part"; readonly part: string; readonly held: boolean };

// The bookmarks looked at, and the links made, between one breath and the next.
const BREATH = 4096;

/** Every link of the document: its text's, part by part, then the addresses only a relationship names, then the files
 * embedded in it. None is followed. An address joined with a place in it is counted in `gathered`. */
// canon:2c79mb — Every link is put in one of four partitions
export async function linksOf(
  file: OfficeFile,
  relationships: Relationships,
  parts: WordParts,
  told: readonly Told[],
  gathered: Gathered,
): Promise<{ readonly ok: true; readonly links: readonly DocumentLink[] } | DocumentRefusal> {
  const links: DocumentLink[] = [];
  const used = new Set<Relationship>();
  const embedded = new Set<string>(parts.carried().embedded);
  const embeddedAt = new Map<string, Extent>();
  const lost = new Set(relationships.unread.map((u) => sourceOfRels(u.part)));

  let passed = 0;
  const pass = async (): Promise<void> => {
    if (++passed % BREATH === 0) await file.breathe();
  };

  const bookmarks = new Map<string, { readonly at: Spot; readonly place: Told["place"] }>();
  for (const { story, place } of told)
    for (const [name, at] of story.bookmarks) {
      if (!bookmarks.has(name)) bookmarks.set(name, { at, place });
      await pass();
    }
  const bookmark = (name: string, from: Extent | null): DocumentLink => {
    const known = bookmarks.get(name);
    return known === undefined
      ? { partition: "undetermined", why: "place-absent", target: name, from }
      : { partition: "anchor", name, to: known.place(known.at), from };
  };

  const address = (url: string, anchor: string | null, from: Extent | null): DocumentLink => {
    const whole = addressOf(url, anchor);
    if (whole !== url) gathered.text(whole.length);
    return outsideLink(whole, from);
  };

  for (const { part, story, place } of told) {
    const byId = new Map<string, Relationship>();
    for (const r of relationships.of.get(part) ?? []) if (r.id !== null && !byId.has(r.id)) byId.set(r.id, r);
    const names = new Map<Relationship, Named>();
    const namedBy = (r: Relationship): Named => {
      const known = names.get(r);
      if (known !== undefined) return known;
      const named: Named = r.external
        ? { is: "address", url: r.target, whole: r.target.includes("#"), made: new Map() }
        : r.target.startsWith("#")
          ? { is: "place", name: r.target.slice(1) }
          : { is: "part", ...parts.target(part, r) };
      names.set(r, named);
      return named;
    };
    const linkOf = ({ rid, url, anchor, at }: Link): DocumentLink | null => {
      const from = place(at);
      if (rid !== null) {
        const r = byId.get(rid);
        // Where the relationships could not be read, that is stated, and what this one names is not known to be absent.
        if (r === undefined)
          return lost.has(part) ? null : { partition: "undetermined", why: "target-absent", target: rid, from };
        used.add(r);
        const named = namedBy(r);
        if (named.is === "address") {
          const place = named.whole ? "" : (anchor ?? "");
          const made = named.made.get(place) ?? address(named.url, place, from);
          named.made.set(place, made);
          return { ...made, from };
        }
        if (named.is === "place") return bookmark(named.name, from);
        if (!named.held) return { partition: "undetermined", why: "target-absent", target: r.target, from };
        embedded.add(named.part);
        if (from !== null && !embeddedAt.has(named.part)) embeddedAt.set(named.part, from);
        return null;
      }
      if (url !== null) return address(url, anchor, from);
      return anchor === null ? null : bookmark(anchor, from);
    };
    for (const link of story.links) {
      const made = linkOf(link);
      if (made !== null) links.push(made);
      if (gathered.refusal !== null) return gathered.refusal;
      await pass();
    }
    for (const [id, at] of story.uses) {
      const r = byId.get(id);
      const from = place(at);
      await pass();
      if (r === undefined || r.external || from === null) continue;
      const { part: member, held } = parts.target(part, r);
      if (!held && embeds(r) && !used.has(r))
        links.push({ partition: "undetermined", why: "target-absent", target: r.target, from });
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
