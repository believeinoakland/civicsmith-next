// The links of a page, each at the paragraph it stands in, a stretch at a time. A stretch ends at any link, and the next
// begins with the paragraph that link stands in, past the links of it already given.

import type { DocumentLink } from "../../contract.ts";
import { owned } from "../docx/kept.ts";
import { outsideLink } from "../office/links.ts";
import { Gathered } from "../office/parts.ts";
import { SHARE } from "../office/stretch.ts";
import { paraPlace } from "../units.ts";
import { hrefOf, isHolder, isLink, isTablePart } from "./names.ts";
import type { Place, Start } from "./paragraphs.ts";
import { TAG } from "./scan.ts";

/** A link met, and its paragraph: null for none, undefined while that is not told. `after` is one more than the number of
 * the last paragraph that shows something before it, or 0. */
type Met = { readonly href: string; readonly after: number; para: number | null | undefined };

/** Where a tag stands: whether in what is set aside, after which paragraph, as `Met` says, and where the paragraph in
 * hand begins. */
type Standing = { readonly aside: boolean; readonly after: number; readonly begins: Start };

/** A place in the page itself is told by the address alone: whether the page holds it is not looked for. */
// canon:2c79mb — Every link is put in one of four partitions
function linkOf({ href, after, para }: Met): DocumentLink {
  const from = para === null || para === undefined ? null : paraPlace(para);
  const link: DocumentLink =
    href === "" || href.startsWith("#")
      ? { partition: "anchor", name: href.slice(1), to: null, from }
      : outsideLink(href, from);
  return from === null && after > 0 ? { ...link, after: paraPlace(after - 1) } : link;
}

/** Gathers a page's links as it is gone over, until no more may be held. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export class Links {
  /** Where the stretch after this begins, once this one is full: `given` is of the paragraph's links. */
  next: Place | null = null;
  private readonly met: Met[] = [];
  private readonly gathered = new Gathered(SHARE);
  // The links of the paragraph in hand, those that an earlier stretch gave, and how many were passed.
  private inHand: Met[] = [];
  private readonly skip: number;
  private skipping = true;
  private passed = 0;
  // The link whose first words are still to come, and how many of each holder began in it and have not ended.
  private open: Met | null = null;
  private readonly within = new Map<string, number>();
  constructor(skip: number) {
    this.skip = skip;
  }

  /** Whether the stretch is full and the paragraph of each of its links is told. */
  get ended(): boolean {
    return this.next !== null && this.open === null && this.inHand.length === 0;
  }
  get all(): readonly DocumentLink[] {
    return this.met.map(linkOf);
  }

  /** A start tag. One set aside is a link of the page and of no paragraph. */
  // canon:07z5wt — Site furniture is a classification on a link, never a deletion
  start(name: string, attributes: string, length: number, { aside, after, begins }: Standing): void {
    this.tablePart(name);
    if (this.open !== null && isHolder(name)) this.within.set(name, this.held(name) + 1);
    if (!isLink(name)) return;
    // A link holds none, so one that nothing closed ends where another begins.
    if (name === "a") this.open = null;
    const href = hrefOf(attributes, length > TAG);
    if (href === null) return;
    const before = this.passed++;
    if ((this.skipping && before < this.skip) || this.next !== null) return;
    this.gathered.object();
    this.gathered.text(href.length);
    if (this.gathered.refusal !== null) {
      this.next = { ...begins, given: before };
      return;
    }
    // A text cut from a window would keep all of it in memory.
    const link: Met = { href: owned(href), after, para: aside ? null : undefined };
    this.met.push(link);
    if (aside) return;
    this.inHand.push(link);
    if (name !== "a") return;
    this.open = link;
    this.within.clear();
  }
  /** An end tag. What holds a link ends it, as a browser has it, though the link was never closed. */
  end(name: string): void {
    this.tablePart(name);
    if (this.open === null) return;
    if (name === "a") this.open = null;
    else if (isHolder(name)) {
      const held = this.held(name);
      if (held > 0) this.within.set(name, held - 1);
      else this.open = null;
    }
  }
  private held(name: string): number {
    return this.within.get(name) ?? 0;
  }
  /** The parts of a table that began in the link are the link's own; any other ends it. */
  private tablePart(name: string): void {
    if (this.open !== null && isTablePart(name) && this.held("table") === 0) this.open = null;
  }
  /** Words that show, in the paragraph of this number. */
  words(para: number): void {
    if (this.open === null) return;
    this.open.para = para;
    this.open = null;
  }
  /** The paragraph in hand ends: `para` is its number, or null for one that shows nothing. A link still open may have its
   * first words in a later one, and then stands there. */
  ends(para: number | null): void {
    for (const link of this.inHand) link.para ??= para;
    this.inHand = [];
    this.passed = 0;
    this.skipping = false;
  }
}
