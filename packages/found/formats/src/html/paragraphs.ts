// A page's visible text as paragraphs, from any place one begins at. A block's tag ends a paragraph, two breaks in a
// row do too, and a table's row is one, its cells told apart by a tab.

import type { CellOver, Unit, UnitKind, Unread } from "../../contract.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { NO_SEAM, runsOf, runUnit, type Seam } from "../text/runs.ts";
import { type TextView, WINDOW, type Window } from "../text/view.ts";
import { countWords, isVisible, paraPlace, stating } from "../units.ts";
import { readable } from "./entities.ts";
import type { Plan } from "./furniture.ts";
import type { Links } from "./links.ts";
import { headingOf, holdsPicture, isBlock, isCell, isRowPart, showsPicture, spanOf } from "./names.ts";
import { type Rest, Scan, type Tokens, textEnd } from "./scan.ts";

/** Where a paragraph begins, and what must be known there: the cells of the row begun, how many are open, the heading
 * it stands in, and what the page before it held. */
export type Start = {
  readonly at: number;
  readonly cells: number;
  readonly open: number;
  readonly level: number;
  readonly para: number;
  /** One more than the number of the last paragraph that shows something, or 0. */
  readonly shown: number;
  readonly seq: number;
  readonly words: number;
  readonly aside: number;
};
/** Where a piece begins: a paragraph's start, and how many of its units were given. */
export type Place = Start & { readonly given: number };

const FIELDS = ["at", "cells", "open", "level", "para", "shown", "seq", "words", "aside", "given"] as const;
export const stateOf = (place: Place): CursorState => FIELDS.map((f) => place[f]);
export function placeOf(state: CursorState, size: number): Place | null {
  if (!Array.isArray(state) || state.length !== FIELDS.length || !state.every(isCount)) return null;
  const place = Object.fromEntries(FIELDS.map((f, i) => [f, state[i]])) as unknown as Place;
  return place.at <= size ? place : null;
}

/** Goes over a page's tokens from a paragraph's start and makes units of its content, each with the place a piece that
 * begins with it stands at. The words set aside are counted. */
export class Paragraphs implements Tokens {
  private readonly view: TextView;
  private readonly plan: Plan;
  private readonly scan: Scan;
  private readonly links: Links | null;
  // How far the page was gone over, and the first place set aside that is not past.
  private at: number;
  private next = 0;
  // Whether that place is entered.
  private inAside = false;
  private readonly ready: { readonly unit: Unit; readonly start: Start; given: number }[] = [];
  private first = 0;
  // Units of the first paragraph that an earlier piece gave.
  private skip: number;

  private begins: Start;
  private cells: number;
  private open: number;
  private level: number;
  private para: number;
  private lastShown: number;
  private seq: number;
  private words: number;
  private aside: number;

  // The paragraph in hand: the text not yet cut into runs, and what follows its last word before the next.
  private held = "";
  // Whether that text ends with a tab. The text is not asked: it grows by parts, and to look at it is to copy it.
  private tabbed = false;
  // The tabs of the paragraph so far, by which a row's cells are counted; and those of its cells that are over more than
  // one column or row, until a unit takes them along.
  private tabs = 0;
  private over: CellOver[] = [];
  private space = false;
  private lineEnded = false;
  private any = false;
  private shown = false;
  private kind: UnitKind = "body";
  private kindLevel: number | null = null;
  private seam: Seam = NO_SEAM;
  private made = 0;
  // The pictures whose bytes the page holds, met since the paragraph in hand began: in it, and in what is set aside;
  // and those of the paragraphs that ended, each by where its paragraph began, those between two paragraphs together.
  private inHand = 0;
  private besides = 0;
  private pictures: { readonly from: number; readonly para: number | null; count: number }[] = [];
  private between = false;

  /** `links` is told of the page's links, for a reading of what is beside the text. */
  constructor(view: TextView, plan: Plan, place: Place | null, links: Links | null = null) {
    this.view = view;
    this.plan = plan;
    this.links = links;
    this.scan = new Scan(this, "raw");
    const { given, ...start } = place ?? {
      ...{ at: view.start, cells: 0, open: 0, level: 0, para: 0, shown: 0, seq: 0, words: 0, aside: 0 },
      given: 0,
    };
    this.begins = start;
    this.skip = given;
    this.at = start.at;
    this.cells = start.cells;
    this.open = start.open;
    this.level = start.level;
    this.para = start.para;
    this.lastShown = start.shown;
    this.seq = start.seq;
    this.words = start.words;
    this.aside = start.aside;
    const { aside } = plan;
    while ((aside[this.next]?.to ?? Number.POSITIVE_INFINITY) <= this.at) this.next++;
  }

  /** The unit next to give and where a piece that begins with it stands; null at the page's end; undefined when the
   * source did not give its bytes. */
  async peek(): Promise<{ readonly unit: Unit; readonly place: Place } | null | undefined> {
    while (this.first >= this.ready.length) {
      this.ready.length = this.first = 0;
      if (this.at > this.view.size) return null;
      if (!(await this.fill())) return undefined;
    }
    const next = this.ready[this.first];
    return next === undefined ? null : { unit: next.unit, place: { ...next.start, given: next.given } };
  }
  /** Takes the unit last seen. */
  take(): void {
    this.first++;
  }
  /** The page's paragraphs, its words and those set aside, once its end is reached. */
  get totals(): { readonly paragraphs: number; readonly words: number; readonly setAside: number } {
    return { paragraphs: this.para, words: this.words, setAside: this.aside };
  }

  /** The pictures the page holds itself that stand before the place `at`, or all that were met, each given once. A piece
   * that goes on inside a paragraph begins at the paragraph, so what stands in that is given with its end. */
  picturesTo(at: number = Number.POSITIVE_INFINITY): readonly Unread[] {
    const [given, left] = [this.pictures.filter((p) => p.from < at), this.pictures.filter((p) => p.from >= at)];
    this.pictures = left;
    return stating(
      "picture-unread",
      true,
      given.map(({ para, count }) => ({
        at: para === null ? null : paraPlace(para),
        count: para === null || count > 1 ? count : null,
      })),
    );
  }
  private shows(para: number | null, count: number, from: number = this.begins.at): void {
    if (count === 0) return;
    const last = this.pictures.at(-1);
    // Those on the two sides of where the next stretch begins are stated apart, each side by its own stretch.
    const next = this.links?.next?.at ?? 0;
    const parted = last !== undefined && last.from < next && from >= next;
    if (para === null && this.between && last?.para === null && !parted) last.count += count;
    else this.pictures.push({ from, para, count });
    this.between = para === null;
  }

  /** Goes over the next window. The page's head is passed over, and what follows a tag that never ends is text. */
  private async fill(): Promise<boolean> {
    const { view, plan } = this;
    if (this.at === plan.head?.from && plan.head.to > this.at) {
      this.space = true;
      this.at = plan.head.to;
    }
    if (this.at >= view.size) {
      this.pastAsides(view.size);
      this.ends(view.size);
      // Past the end, so that it is not ended twice.
      this.at = view.size + 1;
      return true;
    }
    const literal = plan.literal ?? view.size;
    const to =
      this.at >= literal ? view.size : plan.head !== null && this.at < plan.head.from ? plan.head.from : literal;
    const window = await view.window(this.at, undefined, to);
    if (window === null) return false;
    if (this.at < literal) this.at += this.scan.over(window);
    else {
      const n = window.marks.length;
      const to = window.last ? n : textEnd(window.marks, n);
      this.text(window, 0, to);
      this.at += to;
    }
    return true;
  }

  // ---- what is set aside ----

  /** Whether a token stands in a place set aside, those before it being past. */
  private isAside(from: number): boolean {
    this.pastAsides(from);
    const next = this.plan.aside[this.next];
    if (next === undefined || next.from > from) return false;
    if (!this.inAside) {
      this.inAside = true;
      this.space = true;
    }
    return true;
  }
  private pastAsides(from: number): void {
    for (;;) {
      const next = this.plan.aside[this.next];
      if (next === undefined || next.to > from) return;
      this.next++;
      this.inAside = false;
      this.space = true;
      if (next.parts) {
        this.cells = this.open = this.level = 0;
        this.ends(next.to);
      }
    }
  }

  // ---- the page's tokens ----

  text(window: Window, from: number, to: number): void {
    const text = readable(this.view.text(window, from, to));
    if (this.isAside(window.at + from)) this.aside += countWords(text);
    else this.add(text);
  }
  gap(from: number): void {
    if (!this.isAside(from)) this.space = true;
  }
  start(name: string, attributes: string, _closes: boolean, from: number, to: number, rest: Rest | null): void {
    const picture = rest === null ? holdsPicture(attributes) : rest.picture || showsPicture(attributes);
    const aside = this.isAside(from);
    if (this.links !== null) {
      const after = this.shown ? this.para + 1 : this.lastShown;
      this.links.start(name, attributes, to - from, { aside, after, begins: this.begins });
    }
    if (aside) {
      if (picture) this.besides++;
      return;
    }
    this.opens(name, attributes, to);
    if (!picture) return;
    // A block's own tag stands before what the block holds, so a picture behind a block is in no paragraph.
    if (this.begins.at > from) this.shows(null, 1, from);
    else this.inHand++;
  }
  private opens(name: string, attributes: string, to: number): void {
    const level = headingOf(name);
    // What a heading does not hold ends one that was not closed.
    if (level > 0) this.level = level;
    else if (this.level > 0 && isBlock(name) && !/^(?:div|header)$/.test(name)) this.level = 0;
    if (this.tag(name, to)) return;
    if (isCell(name)) {
      this.open++;
      if (this.cells++ > 0) this.tab();
      const span = spanOf(attributes);
      if (span !== null) this.over.push({ cell: this.tabs, ...span });
    } else if (name === "br") this.line(to);
  }
  end(name: string, from: number, to: number): void {
    this.links?.end(name);
    if (this.isAside(from)) return;
    if (headingOf(name) > 0) this.level = 0;
    if (!this.tag(name, to) && isCell(name) && this.open > 0) this.open--;
  }

  /** What a tag does whether it opens or closes: a block's ends the paragraph, but one inside a cell leaves the row
   * whole. */
  private tag(name: string, to: number): boolean {
    if (!isBlock(name)) return false;
    if (this.open > 0 && !isRowPart(name)) {
      this.space = true;
      return true;
    }
    if (name === "tr" || name === "table") this.cells = this.open = 0;
    this.ends(to);
    return true;
  }

  // ---- the paragraph in hand ----

  private add(text: string): void {
    const words = text.trim();
    if (words !== "") {
      if (!this.any) {
        const level = this.open > 0 ? 0 : this.level;
        this.kind = this.open > 0 ? "table-row" : level > 0 ? "heading" : "body";
        this.kindLevel = level > 0 ? level : null;
      }
      const apart = (this.space || text.startsWith(" ")) && this.held !== "" && !this.tabbed;
      this.held += apart ? ` ${words}` : words;
      this.tabbed = false;
      this.any = true;
      this.space = false;
      this.lineEnded = false;
      if (isVisible(words)) {
        this.shown = true;
        this.links?.words(this.para);
      }
      if (this.held.length > WINDOW) this.cut(false);
    }
    this.space ||= text.endsWith(" ");
  }
  private tab(): void {
    this.held += "\t";
    this.tabs++;
    this.tabbed = true;
    this.space = false;
  }
  private line(to: number): void {
    if (this.lineEnded) this.ends(to);
    else {
      this.lineEnded = this.any;
      this.space = true;
    }
  }

  /** Makes units of the paragraph's text: all of it at its end, else the runs that are whole. */
  private cut(ends: boolean): void {
    const { runs, used, next } = runsOf(this.held, ends, this.seam);
    const { para, seq, kind } = this;
    runs.forEach((run, k) => {
      const number = ends && next.run === 1 ? null : this.seam.run + k;
      const unit = runUnit(run, number, { seq, para, kind, level: this.kindLevel });
      if (unit === null) return;
      this.words += unit.words;
      const over = kind === "table-row" ? this.over : [];
      if (this.made >= this.skip)
        this.ready.push({
          unit: over.length === 0 ? unit : { ...unit, over },
          start: this.begins,
          given: this.made,
        });
      this.made++;
      this.over = [];
    });
    this.held = this.held.slice(used);
    this.seam = next;
  }

  /** Ends the paragraph; the next begins at `at`. White space alone is no paragraph, and one that shows nothing is a
   * paragraph and no element. */
  private ends(at: number): void {
    // A piece may begin with a paragraph that shows something, so what is set aside in it is stated apart from before it.
    if (this.shown) this.between = false;
    this.shows(null, this.besides + (this.shown ? 0 : this.inHand));
    if (this.shown) {
      this.shows(this.para, this.inHand);
      this.between = false;
    }
    this.inHand = this.besides = 0;
    this.links?.ends(this.shown ? this.para : null);
    if (this.any) {
      this.cut(true);
      if (this.shown) this.lastShown = this.para + 1;
      this.para++;
      if (this.shown) this.seq++;
      this.skip = 0;
    }
    this.held = "";
    this.tabbed = this.space = this.lineEnded = this.any = this.shown = false;
    this.seam = NO_SEAM;
    this.made = this.tabs = 0;
    this.over = [];
    const { cells, open, level, para, lastShown: shown, seq, words, aside } = this;
    this.begins = { at, cells, open, level, para, shown, seq, words, aside };
  }
}
