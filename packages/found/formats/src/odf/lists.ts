// The numbers an OpenDocument part's lists and headings are shown with. A program counts them and the file does not write
// them, so what is told here is how many paragraphs have one.

import { owned } from "../docx/kept.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";

const LEVEL_STYLE = /^text:(?:list-level-style-(number|bullet|image)|(outline)-level-style)$/;
/** The most levels a list has. */
const LEVELS = 10;

const levelOf = (stated: string | null): number | null => {
  const level = /^\d{1,2}$/.test(stated ?? "") ? Number(stated) : 0;
  return level >= 1 && level <= LEVELS ? level : null;
};

/** A list open in a part: what holds it, its style, its level, and whether an item of it opened that has shown no
 * paragraph yet, whose first alone has the number. */
type Open = { readonly holder: unknown; readonly style: string | null; readonly level: number; fresh: boolean };

/** A paragraph's place among a part's numbers: a level of a list's style, or of the headings' where the style is null. */
type Place = { readonly style: string | null; readonly level: number; count: number };

export class Lists {
  // Whether each level of each style shows a number, and each level of the headings.
  private readonly styles = new Map<string, Map<number, boolean>>();
  private readonly outline = new Map<number, boolean>();
  private style: Map<number, boolean> | null = null;
  private readonly standing: Open[] = [];
  private readonly places = new Map<string, Place>();
  private readonly gathered: Gathered;
  constructor(gathered: Gathered) {
    this.gathered = gathered;
  }

  /** Takes an element as it opens in `holder`: a list, an item of one, or what defines their styles. */
  open(name: string, attrs: Attributes, holder: unknown): void {
    if (name === "text:list") {
      const outer = this.standing.at(-1);
      const within = outer !== undefined && outer.holder === holder ? outer : null;
      const style = attrs.get("style-name") ?? within?.style ?? null;
      this.standing.push({ holder, style, level: Math.min(LEVELS, (within?.level ?? 0) + 1), fresh: false });
    } else if (name === "text:list-item" || name === "text:list-header") {
      const list = this.standing.at(-1);
      if (list !== undefined) list.fresh = name === "text:list-item";
    } else if (name === "text:list-style") {
      const named = attrs.get("name");
      this.style = new Map();
      if (named === null) return;
      this.gathered.object();
      this.gathered.text(named.length);
      this.styles.set(owned(named), this.style);
    } else if (name === "text:outline-style") this.style = this.outline;
    else if (this.style !== null) {
      const kind = LEVEL_STYLE.exec(name);
      const level = kind === null ? null : levelOf(attrs.get("level"));
      if (kind === null || level === null) return;
      const counts = kind[1] === "number" || kind[2] !== undefined;
      this.style.set(level, counts && (attrs.get("num-format") ?? "") !== "");
    }
  }

  close(name: string): void {
    if (name === "text:list") this.standing.pop();
    else if (name === "text:list-style" || name === "text:outline-style") this.style = null;
  }

  /** The place a paragraph that opens in `holder` has among the numbers, null for none. */
  place(name: string, attrs: Attributes, holder: unknown): Place | null {
    const list = this.standing.at(-1);
    if (list !== undefined && list.holder === holder && list.fresh) {
      list.fresh = false;
      return this.placeOf(list.style ?? "", list.level);
    }
    if (name !== "text:h" || attrs.get("is-list-header") === "true") return null;
    return this.placeOf(null, levelOf(attrs.get("outline-level")) ?? 1);
  }

  private placeOf(style: string | null, level: number): Place {
    const key = `${level} ${style === null ? "heading" : `list ${style}`}`;
    let place = this.places.get(key);
    if (place === undefined) {
      this.gathered.object();
      this.gathered.text(key.length);
      place = { style: style === null ? null : owned(style), level, count: 0 };
      this.places.set(key, place);
    }
    return place;
  }

  /** How many paragraphs have a number, by the styles of these parts; one whose style they do not define may have one,
   * and is counted. */
  // canon:8ghvb1 — Undetermined is a first-class answer
  numbered(parts: readonly Lists[]): number {
    let numbered = 0;
    for (const { style, level, count } of this.places.values()) {
      const says =
        style === null
          ? parts.some((p) => p.outline.get(level) === true)
          : (parts
              .map((p) => p.styles.get(style))
              .find((s) => s !== undefined)
              ?.get(level) ?? true);
      if (says) numbered += count;
    }
    return numbered;
  }
}
