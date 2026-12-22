// The links a Word document makes: those its text names by a relationship, by a field or to a bookmark; the addresses
// its relationships name that no link in the text uses; and the files embedded in it.

import type { Relationship } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type { DocumentLink, DocumentRefusal } from "../../contract.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { type Gathered, type Relationships, sourceOfRels } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import { embeds, type WordParts } from "./parts.ts";
import type { Link, Mark, Spot, Story } from "./story.ts";

/** A part's reading, and the place each spot in it is cited by. */
export type Told = { readonly part: string; readonly story: Story; readonly place: (at: Spot | Mark) => Extent | null };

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

/** The place of each bookmark of the names asked for, null for one no place is given. */
export type Bookmarks = ReadonlyMap<string, Extent | null>;

// The links made between one breath and the next.
const BREATH = 4096;

/** Makes a document's links, none followed: those of each part's text, then those its relationships alone tell of. */
// canon:2c79mb — Every link is put in one of four partitions
export class LinksOf {
  private readonly file: OfficeFile;
  private readonly relationships: Relationships;
  private readonly parts: WordParts;
  // What the links met so far have used, and the files embedded, with the place of the first of each.
  private readonly met = new Set<Relationship>();
  private readonly embedded: Set<string>;
  private readonly embeddedAt = new Map<string, Extent>();
  private readonly lost: ReadonlySet<string>;

  constructor(file: OfficeFile, relationships: Relationships, parts: WordParts) {
    this.file = file;
    this.relationships = relationships;
    this.parts = parts;
    this.embedded = new Set(parts.carried().embedded);
    this.lost = new Set(relationships.unread.map((u) => sourceOfRels(u.part)));
  }

  /** What tells the relationship an id names in a part, and its target. */
  private naming(part: string) {
    const byId = new Map<string, Relationship>();
    for (const r of this.relationships.of.get(part) ?? []) if (r.id !== null && !byId.has(r.id)) byId.set(r.id, r);
    const names = new Map<Relationship, Named>();
    const namedBy = (r: Relationship): Named => {
      const known = names.get(r);
      if (known !== undefined) return known;
      const named: Named = r.external
        ? { is: "address", url: r.target, whole: r.target.includes("#"), made: new Map() }
        : r.target.startsWith("#")
          ? { is: "place", name: r.target.slice(1) }
          : { is: "part", ...this.parts.target(part, r) };
      names.set(r, named);
      return named;
    };
    return { byId, namedBy };
  }

  /** The names of the bookmarks a part's links go to. */
  bookmarked({ part, story }: Told): ReadonlySet<string> {
    const { byId } = this.naming(part);
    const names = new Set<string>();
    for (const { rid, url, anchor } of story.links) {
      const r = rid === null ? undefined : byId.get(rid);
      if (r !== undefined && !r.external && r.target.startsWith("#")) names.add(r.target.slice(1));
      else if (rid === null && url === null && anchor !== null) names.add(anchor);
    }
    return names;
  }

  private meets(r: Relationship, named: Named, from: Extent | null): void {
    this.met.add(r);
    if (named.is !== "part" || !named.held) return;
    this.embedded.add(named.part);
    if (from !== null && !this.embeddedAt.has(named.part)) this.embeddedAt.set(named.part, from);
  }

  /** The links of a part's text. An address joined with a place in it is counted in `gathered`; null once that is over. */
  async of(
    { part, story, place }: Told,
    bookmarks: Bookmarks,
    gathered: Gathered,
  ): Promise<readonly DocumentLink[] | null> {
    const { byId, namedBy } = this.naming(part);
    const links: DocumentLink[] = [];
    const bookmark = (name: string, from: Extent | null): DocumentLink => {
      const to = bookmarks.get(name);
      return to === undefined
        ? { partition: "undetermined", why: "place-absent", target: name, from }
        : { partition: "anchor", name, to, from };
    };
    const address = (url: string, anchor: string | null, from: Extent | null): DocumentLink => {
      const whole = addressOf(url, anchor);
      if (whole !== url) gathered.text(whole.length);
      return outsideLink(whole, from);
    };
    const linkOf = ({ rid, url, anchor, at }: Link): DocumentLink | null => {
      const from = place(at);
      if (rid !== null) {
        const r = byId.get(rid);
        // Where the relationships could not be read, that is stated, and what this one names is not known to be absent.
        if (r === undefined)
          return this.lost.has(part) ? null : { partition: "undetermined", why: "target-absent", target: rid, from };
        const named = namedBy(r);
        this.meets(r, named, from);
        if (named.is === "address") {
          const place = named.whole ? "" : (anchor ?? "");
          const made = named.made.get(place) ?? address(named.url, place, from);
          named.made.set(place, made);
          return { ...made, from };
        }
        if (named.is === "place") return bookmark(named.name, from);
        return named.held ? null : { partition: "undetermined", why: "target-absent", target: r.target, from };
      }
      if (url !== null) return address(url, anchor, from);
      return anchor === null ? null : bookmark(anchor, from);
    };
    let passed = 0;
    for (const link of story.links) {
      const made = linkOf(link);
      if (made !== null) links.push(made);
      if (gathered.refusal !== null) return null;
      if (++passed % BREATH === 0) await this.file.breathe();
    }
    return links;
  }

  /** Takes note of what a part's links use, for a part whose links were made by another. */
  names({ part, story, place }: Told): void {
    const { byId, namedBy } = this.naming(part);
    for (const [id, at] of story.linked) {
      const r = byId.get(id);
      if (r !== undefined) this.meets(r, namedBy(r), place(at));
    }
  }

  /** What else a part's text uses by a relationship: each file embedded that the package lacks. Asked after the part's
   * links are known. */
  used({ part, story, place }: Told): readonly DocumentLink[] {
    const { byId } = this.naming(part);
    const links: DocumentLink[] = [];
    for (const [id, at] of story.uses) {
      const r = byId.get(id);
      const from = place(at);
      if (r === undefined || r.external || from === null) continue;
      const { part: member, held } = this.parts.target(part, r);
      if (!held && embeds(r) && !this.met.has(r))
        links.push({ partition: "undetermined", why: "target-absent", target: r.target, from });
      if (!this.embeddedAt.has(member)) this.embeddedAt.set(member, from);
    }
    return links;
  }

  /** The addresses only a relationship names, then the files embedded, once every part's links are known. */
  async rest(
    told: readonly Told[],
  ): Promise<{ readonly ok: true; readonly links: readonly DocumentLink[] } | DocumentRefusal> {
    const links: DocumentLink[] = [];
    const placeOf = new Map(told.map((t) => [t.part, t]));
    for (const [part, list] of this.relationships.of) {
      const from = placeOf.get(part);
      for (const r of list) {
        if (!r.external || this.met.has(r)) continue;
        const at = r.id === null ? undefined : from?.story.uses.get(r.id);
        links.push(outsideLink(r.target, at === undefined ? null : (from?.place(at) ?? null)));
      }
    }
    const files = await embeddedLinks(
      this.file,
      this.parts.all.filter((p) => this.embedded.has(p)),
      (part) => this.embeddedAt.get(part) ?? null,
    );
    return files.ok ? { ok: true, links: [...links, ...files.links] } : files;
  }
}
