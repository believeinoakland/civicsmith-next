// What an OpenDocument file's styles say of what is read: which words are formatted as hidden, and what has a picture
// behind it. A style says so, of a run or of a paragraph, itself or by
// the style it is based on, and the innermost that says anything stands; a part's text comes before all of the styles
// are known, so what a text rests on is kept as it is read, and asked of the styles once both are.

import { owned } from "../docx/kept.ts";
import { Nearest, type StyleSays } from "../office/nearest.ts";
import type { Attributes } from "../office/scan.ts";
import { type HiddenWords, isVisible } from "../units.ts";

type Style = {
  readonly parent: string | null;
  hidden: boolean | null;
  /** Whether it puts a picture behind what it styles, null where it says nothing of it. */
  picture: boolean | null;
};

/** A stretch of text by its style and the stretch it stands in, the outermost its paragraph's. A file nests them as deep
 * as it likes, so those alike are one, and its answer is kept with it. */
export class Stretch {
  readonly style: string;
  readonly around: Stretch | null;
  /** Whether it is hidden, once that was asked. */
  hidden: boolean | null;
  /** Those that stand in it, by their styles. */
  within: Map<string, Stretch> | null = null;
  /** What rests on it alone. */
  alone: Rests | null = null;
  constructor(style: string, around: Stretch | null, hidden: boolean | null = null) {
    this.style = style;
    this.around = around;
    this.hidden = hidden;
  }
}

/** The stretches the visible words of a text stand in. */
export type Rests = ReadonlySet<Stretch>;

/** What words rest on that the file hides whole, whatever their style: in a section or a paragraph it hides. */
export const HIDDEN: Stretch = Object.freeze(new Stretch("", null, true));
const ALL_HIDDEN: Rests = new Set([HIDDEN]);
const NONE: Rests = new Set();

/** The styles a part defines, and what texts rest on them. */
export class HidingStyles {
  private readonly styles = new Map<string, Style>();
  private style: Style | null = null;
  private readonly paragraphs = new Map<string, Stretch>();

  /** Takes an element that stands outside the part's text; counts the characters it keeps. */
  see(name: string, attrs: Attributes, keeps: (chars: number) => void): void {
    if (name === "style:style" || name === "style:default-style") {
      this.style = null;
      const family = attrs.get("family");
      const named = attrs.get("name");
      if (named !== null && family !== null) this.defines(family, named, attrs.get("parent-style-name"), keeps);
      return;
    }
    if (name === "style:page-layout") {
      this.style = null;
      const named = attrs.get("name");
      if (named !== null) this.defines(PAGE_LAYOUT, named, null, keeps);
      return;
    }
    const { style } = this;
    if (style === null) return;
    if (name === "style:text-properties") {
      const display = attrs.get("display");
      if (display !== null) style.hidden = display === "none";
    }
    // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
    const fill = name.endsWith("-properties") ? attrs.get("fill") : null;
    if (fill === "bitmap" || (name === "style:background-image" && attrs.get("href") !== null)) style.picture = true;
    else if (fill !== null || name === "style:background-image") style.picture ??= false;
  }

  private defines(family: string, named: string, parent: string | null, keeps: (chars: number) => void): void {
    keeps(named.length + (parent?.length ?? 0));
    this.style = { parent: parent === null ? null : owned(parent), hidden: null, picture: null };
    this.styles.set(`${owned(family)} ${owned(named)}`, this.style);
  }

  /** The stretch of this style in `around`; `made` is told of a new one within another. */
  stretch(style: string, around: Stretch | null, made: () => void): Stretch {
    if (around !== null) around.within ??= new Map();
    const alike = around?.within ?? this.paragraphs;
    let one = alike.get(style);
    if (one === undefined) {
      one = new Stretch(owned(style), around);
      alike.set(one.style, one);
      if (around !== null) made();
    }
    return one;
  }

  /** What a paragraph's words rest on, one set for all that rest on one stretch alone. */
  rests(stretches: Rests | null): Rests {
    const [one] = stretches ?? NONE;
    if (stretches === null || one === undefined) return NONE;
    if (stretches.size > 1) return stretches;
    if (one === HIDDEN) return ALL_HIDDEN;
    one.alone ??= stretches;
    return one.alone;
  }

  /** What a style of the family says of hiding, or of a picture behind what it styles, by a name of the form
   * `family name`. */
  says(named: string, of: "hidden" | "picture"): StyleSays<boolean> | undefined {
    const style = this.styles.get(named);
    if (style === undefined) return undefined;
    const family = named.slice(0, named.indexOf(" "));
    return { value: style[of], basedOn: style.parent === null ? null : `${family} ${style.parent}` };
  }
}

const PAGE_LAYOUT = "page-layout";

/** The families a style of each element may be of. */
const FAMILIES: ReadonlyMap<string, readonly string[]> = new Map([
  ["text:p", ["paragraph"]],
  ["text:h", ["paragraph"]],
  ["text:section", ["section"]],
  ["table:table", ["table"]],
  ["table:table-row", ["table-row"]],
  ["table:table-cell", ["table-cell"]],
  ["table:covered-table-cell", ["table-cell"]],
  ["draw:page", ["drawing-page"]],
  ["presentation:notes", ["drawing-page"]],
  ["style:master-page", ["drawing-page"]],
  ["style:handout-master", ["drawing-page"]],
]);
const DRAWN = ["graphic", "presentation"];

/** What the nearest style that speaks says, by the styles of all a document's parts. */
const nearestIn = (parts: readonly HidingStyles[], of: "hidden" | "picture"): Nearest<boolean> =>
  new Nearest((named) => {
    for (const part of parts) {
      const says = part.says(named, of);
      if (says !== undefined) return says;
    }
    return undefined;
  });

/** Answers what has a picture behind it, once the styles of all a document's parts are known. */
export class Backgrounds {
  private readonly styles: Nearest<boolean>;
  constructor(parts: readonly HidingStyles[]) {
    this.styles = nearestIn(parts, "picture");
  }
  /** Whether an element shows a picture by its style, or a master page by its layout. */
  behind(name: string, attrs: Attributes): boolean {
    const families = FAMILIES.get(name) ?? (name.startsWith("draw:") ? DRAWN : []);
    if (families.length === 0) return false;
    const style = attrs.get("style-name");
    const layout = name === "style:master-page" ? attrs.get("page-layout-name") : null;
    return (
      (style !== null && families.some((family) => this.shows(family, style))) ||
      (layout !== null && this.shows(PAGE_LAYOUT, layout))
    );
  }
  private shows(family: string, style: string): boolean {
    return this.styles.of(`${family} ${style}`)?.value ?? false;
  }
}

/** Answers what is hidden, by the styles of all a document's parts. */
export class Hiding {
  private readonly styles: Nearest<boolean>;
  constructor(parts: readonly HidingStyles[]) {
    this.styles = nearestIn(parts, "hidden");
  }

  /** How much of a text is hidden; one with no visible words hides none. */
  // canon:vkfdk1 — What the envelope adds
  of(rests: Rests): HiddenWords {
    let some = false;
    let shows = false;
    for (const stretch of rests) {
      if (some && shows) break;
      if (this.hides(stretch)) some = true;
      else shows = true;
    }
    return some ? (shows ? "part" : "all") : "none";
  }

  hides(stretch: Stretch): boolean {
    const passed: Stretch[] = [];
    let said: boolean | null = null;
    for (let at: Stretch | null = stretch; at !== null && said === null; at = at.around) {
      said = at.hidden;
      if (said !== null) break;
      passed.push(at);
      said = this.styles.of(`${at.around === null ? "paragraph" : "text"} ${at.style}`)?.value ?? null;
    }
    for (const one of passed) one.hidden = said ?? false;
    return said ?? false;
  }
}

/** The styles open about the words of one paragraph. */
export class Standing {
  /** Whether the paragraph says itself that it is hidden, all of it. */
  hidden = false;
  private readonly styles: string[];
  // The stretches of the first of them, made when words or a drawing first stand there.
  private readonly stretches: Stretch[] = [];
  constructor(style: string | null) {
    this.styles = [style ?? ""];
  }
  enter(style: string | null): void {
    this.styles.push(style ?? "");
  }
  leave(): void {
    this.styles.pop();
    if (this.stretches.length > this.styles.length) this.stretches.pop();
  }
  /** The stretch that stands here. */
  stretch(of: HidingStyles, made: () => void): Stretch | null {
    for (const style of this.styles.slice(this.stretches.length))
      this.stretches.push(of.stretch(style, this.stretches.at(-1) ?? null, made));
    return this.stretches.at(-1) ?? null;
  }
  /** What words said here rest on, or null for words that do not show. */
  under(text: string, within: boolean, of: HidingStyles, made: () => void): Stretch | null {
    if (!isVisible(text)) return null;
    return within ? HIDDEN : this.stretch(of, made);
  }
}
