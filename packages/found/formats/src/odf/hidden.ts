// Which words of an OpenDocument text are formatted as hidden. A style says so, of a run or of a paragraph, itself or by
// the style it is based on, and the innermost that says anything stands; a part's text comes before all of the styles
// are known, so what a text rests on is kept as it is read, and asked of the styles once both are.

import { owned } from "../docx/kept.ts";
import type { Attributes } from "../office/scan.ts";
import { isVisible } from "../units.ts";

type Family = "paragraph" | "text";
type Style = { readonly parent: string | null; hidden: boolean | null };

/** What the visible words of a text rest on: for each stretch, its styles from the paragraph's inward, joined. */
export type Rests = ReadonlySet<string>;

const BETWEEN = "\u0000";
/** What rests on no style: words in a section or a paragraph the file hides whole. */
export const HIDDEN = "\u0001";
const NONE: Rests = new Set();

/** The styles a part defines, and what texts rest on them. */
export class HidingStyles {
  private readonly styles = new Map<string, Style>();
  private style: Style | null = null;
  private readonly single = new Map<string, Rests>();

  /** Takes an element that stands outside the part's text; counts the characters it keeps. */
  see(name: string, attrs: Attributes, keeps: (chars: number) => void): void {
    if (name === "style:style" || name === "style:default-style") {
      this.style = null;
      const family = attrs.get("family");
      const named = attrs.get("name");
      if (named === null || (family !== "paragraph" && family !== "text")) return;
      const parent = attrs.get("parent-style-name");
      keeps(named.length + (parent?.length ?? 0));
      this.style = { parent: parent === null ? null : owned(parent), hidden: null };
      this.styles.set(`${family} ${owned(named)}`, this.style);
    } else if (name === "style:text-properties" && this.style !== null) {
      const display = attrs.get("display");
      if (display !== null) this.style.hidden = display === "none";
    }
  }

  /** What a paragraph's stretches rest on, one set for all that rest on one stretch alone. */
  rests(stretches: ReadonlySet<string> | null): Rests {
    if (stretches === null) return NONE;
    const [one] = stretches;
    if (one === undefined || stretches.size > 1) return stretches;
    let known = this.single.get(one);
    if (known === undefined) {
      known = new Set([owned(one)]);
      this.single.set(known.values().next().value ?? one, known);
    }
    return known;
  }

  private stated(family: Family, name: string): Style | undefined {
    return this.styles.get(`${family} ${name}`);
  }

  /** Whether every stretch is hidden, by these styles and by those of the document's other part. */
  // canon:vkfdk1 — What the envelope adds
  static hides(rests: Rests, styles: readonly HidingStyles[]): boolean {
    if (rests.size === 0) return false;
    const ofStyle = (family: Family, named: string): boolean | null => {
      const passed = new Set<string>();
      for (let at: string | null = named; at !== null && !passed.has(at); ) {
        passed.add(at);
        const name: string = at;
        const style: Style | undefined = styles.map((s) => s.stated(family, name)).find((s) => s !== undefined);
        if (style === undefined) return null;
        if (style.hidden !== null) return style.hidden;
        at = style.parent;
      }
      return null;
    };
    for (const stretch of rests) {
      if (stretch === HIDDEN) continue;
      const [paragraph = "", ...runs] = stretch.split(BETWEEN);
      const said = runs.reduceRight<boolean | null>((s, run) => s ?? ofStyle("text", run), null);
      if (!(said ?? ofStyle("paragraph", paragraph) ?? false)) return false;
    }
    return true;
  }
}

/** The styles open about the words of one paragraph. */
export class Standing {
  /** Whether the paragraph says itself that it is hidden, all of it. */
  hidden = false;
  private readonly styles: string[];
  private joined: string | null = null;
  constructor(style: string | null) {
    this.styles = [style ?? ""];
  }
  enter(style: string | null): void {
    this.styles.push(style ?? "");
    this.joined = null;
  }
  leave(): void {
    this.styles.pop();
    this.joined = null;
  }
  /** What words said here rest on, or null for words that do not show. */
  under(text: string, within: boolean): string | null {
    if (!isVisible(text)) return null;
    if (within) return HIDDEN;
    this.joined ??= this.styles.join(BETWEEN);
    return this.joined;
  }
}
