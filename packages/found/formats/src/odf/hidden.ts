// Which words of an OpenDocument text are formatted as hidden. A style says so, of a run or of a paragraph, itself or by
// the style it is based on, and the innermost that says anything stands; a part's text comes before all of the styles
// are known, so what a text rests on is kept as it is read, and asked of the styles once both are.

import { owned } from "../docx/kept.ts";
import { Nearest, type StyleSays } from "../office/nearest.ts";
import type { Attributes } from "../office/scan.ts";
import { type HiddenWords, isVisible } from "../units.ts";

type Style = { readonly parent: string | null; hidden: boolean | null };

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

  /** What a style of the family says of hiding, by a name of the form `family name`. */
  says(named: string): StyleSays<boolean> | undefined {
    const style = this.styles.get(named);
    if (style === undefined) return undefined;
    const family = named.slice(0, named.indexOf(" "));
    return { value: style.hidden, basedOn: style.parent === null ? null : `${family} ${style.parent}` };
  }
}

/** Answers what is hidden, by the styles of all a document's parts. */
export class Hiding {
  private readonly styles: Nearest<boolean>;
  constructor(parts: readonly HidingStyles[]) {
    this.styles = new Nearest((named) => {
      for (const part of parts) {
        const says = part.says(named);
        if (says !== undefined) return says;
      }
      return undefined;
    });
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
