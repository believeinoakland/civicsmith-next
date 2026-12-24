// One story of a Word file read from its characters: the body, the notes, the comments, the pages' headers and footers,
// the text boxes. In one pass it gives the paragraphs with their text, and the places of what hangs on them: tables,
// tracked changes, links, pictures, other programs' objects.
//
// A place is a character's, counted from the document's beginning; a paragraph is told from one by where paragraphs
// end. The mark that ends a table's row is no paragraph: Word shows none, and its newer format has none there.

import type { TableRead, Unread } from "../../contract.ts";
import { Kept } from "../docx/kept.ts";
import { type Action, actionOfField, linkOfField } from "../docx/story.ts";
import { type Kept as KeptParagraph, Paragraphs } from "../office/paragraphs.ts";
import type { Gathered } from "../office/parts.ts";
import { type HiddenWords, isVisible, Parted, symbolsIn } from "../units.ts";
import { NO_CHARACTER } from "./charset.ts";
import type { Range } from "./fib.ts";
import { MAIN_STREAM } from "./names.ts";
import { stop } from "./stop.ts";
import type { DocStyles } from "./styles.ts";
import { type Cell, Tables } from "./tables.ts";
import { type DocText, lastAtOrBefore, type Run, type Stretch } from "./text.ts";

/** A paragraph: its words, its cell, and what its properties say. */
export type Paragraph = KeptParagraph<Cell, Said>;
type Said = {
  readonly style: number;
  readonly outline: number | null;
  /** The list it states itself to be in, and its level there; and whether Word 6 numbers it, null where it says
   * nothing of that itself. */
  readonly list: number | null;
  readonly level: number | null;
  readonly numbered: boolean | null;
  /** How much of its words is hidden, and whether its mark is too: one all hidden then takes no number. */
  readonly hidden: HiddenWords;
  readonly endHidden: boolean;
  /** Whether its mark was deleted with changes tracked: as the text now stands, it and the next are one. */
  readonly endDeleted: boolean;
};

const alike = (a: Said, b: Said): boolean =>
  a.style === b.style &&
  a.outline === b.outline &&
  a.list === b.list &&
  a.level === b.level &&
  a.numbered === b.numbered &&
  a.hidden === b.hidden &&
  a.endHidden === b.endHidden &&
  a.endDeleted === b.endDeleted;

/** A tracked change: whose, by a number in the file's list, when, in the file's form, and its words. */
export type Change = {
  readonly change: "insertion" | "deletion";
  readonly author: number | null;
  readonly time: number | null;
  readonly at: number;
  readonly text: string;
};

export type Link = { readonly at: number; readonly url: string | null; readonly anchor: string | null };

/** What a story holds beside its paragraphs' words, each at its place. */
export type Story = {
  /** Where each paragraph ends, in order. */
  readonly ends: ArrayLike<number>;
  readonly tables: readonly TableRead[];
  readonly tableCount: number;
  readonly changes: readonly Change[];
  readonly links: readonly Link[];
  readonly actions: readonly Action[];
  /** Where in the data stream each picture in the text is, and where it is first shown. */
  readonly pictures: ReadonlyMap<number, number>;
  /** The number of each object's storage, and where it is first shown. */
  readonly objects: ReadonlyMap<number, number>;
  /** Paragraphs that hold a picture, or a drawing, by the drawing's place. */
  readonly pictured: readonly { readonly at: number; readonly drawings: readonly number[] | null }[];
  /** The marks of pictures and drawings that the text does not show: deleted with changes tracked, or hidden. */
  readonly unseen: ReadonlySet<number>;
  /** Where a field begins that nothing ends; what follows it is read as text. */
  readonly unended: readonly number[];
  /** How many characters are a symbol font's own, which stand for no text; one written among the words stays there. */
  readonly symbols: number;
  /** The paragraphs with words struck out. */
  readonly struck: Parted;
  readonly held: { readonly objects: number; readonly chars: number };
};

/** A tracked change as it is read: its words so far, the paragraph the last of them is in, and, once it is ended with
 * words in it, the change as it is told. */
type OpenChange = Omit<Change, "text"> & {
  /** Whether it is one asked for. */
  readonly kept: boolean;
  readonly words: Kept;
  paragraph: number;
  told: Told | null;
};
type Told = { -readonly [K in keyof Change]: Change[K] };
type Shown = Pick<Run, "hidden" | "style" | "struck">;
/** Words that stand in a field's code, by the paragraph and the tracked change they are in and by what their run says of
 * hiding them. */
type Passed = {
  readonly paragraph: number;
  readonly change: OpenChange | null;
  readonly run: Shown;
  readonly words: Kept;
};
type OpenField = {
  readonly at: number;
  /** The paragraph it begins in. */
  readonly paragraph: number;
  inCode: boolean;
  /** What stands in its code, which is the paragraphs' own text where the field proves to have no end. */
  readonly passed: Passed[];
  /** Where the data stream keeps what a form's field shows, null for a field without it; and whether its text shows
   * anything. */
  form: number | null;
  shown: boolean;
};

// Marks, by their numbers. The first four are such in a run that says it is special, and else show nothing.
const PICTURE = 0x01;
const DRAWING = 0x08;
const SYMBOL = 0x28;
const CELL_END = 0x07;
const PAGE_BREAK = 0x0c;
const PARAGRAPH_END = 0x0d;
const FIELD_BEGIN = 0x13;
const FIELD_RESULT = 0x14;
const FIELD_END = 0x15;

/** The text each other mark is. */
const TEXT_OF: ReadonlyMap<number, string> = new Map([
  [0x09, "\t"],
  [0x0b, "\n"],
  [PAGE_BREAK, "\n"],
  [0x0e, "\n"],
  [0x1e, "-"],
]);

/** What is kept of each paragraph once it is let go: where it ends. */
const END_BYTES = Int32Array.BYTES_PER_ELEMENT;

const MARK = new RegExp(`[\\u0000-\\u001f${NO_CHARACTER}]`);

/** The character a symbol's font code names; empty for one of a symbol font's own, which names none. */
const symbolOf = (code: number): string =>
  code < 0x20 || (code >= 0xd800 && code <= 0xf8ff) ? "" : String.fromCharCode(code);

/** What takes a story's paragraphs as they are read, each with its number and in their order, and says whether it keeps
 * one; it is then the taker's to count. */
export type Taker = (para: number, one: Paragraph) => boolean;

/** The paragraphs whose changes, links, actions and tables a reading keeps: from `from`, up to `to` and without it. A story
 * may hold more of them than can be kept at once, and is then read again for each stretch of it. What stands in a table
 * of the file's own, a picture or an object, is kept wherever it is shown, since such a table is held whole. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export type Reach = { readonly from: number; readonly to: number };
export const ALL: Reach = { from: 0, to: Number.POSITIVE_INFINITY };
export const NONE: Reach = { from: 0, to: 0 };

/** Reads one story. With a `taker`, `paragraphs` holds only those it was not yet given. */
export class StoryReader {
  readonly paragraphs = new Paragraphs<Cell, Said>(alike);
  private readonly taker: Taker | null;
  private readonly styles: DocStyles;
  private readonly gathered: Gathered;
  private readonly sections: ReadonlySet<number>;
  private readonly reach: Reach;
  private readonly tables: Tables;
  private ends = new Int32Array(1024);
  private count = 0;
  private readonly changes: Told[] = [];
  private change: OpenChange | null = null;
  private readonly links: Link[] = [];
  private readonly actions: Action[] = [];
  /** The fields not ended, and those of them whose code is not, both from the outermost. */
  private readonly fields: OpenField[] = [];
  private readonly coding: OpenField[] = [];
  private readonly unended: number[] = [];
  private symbols = 0;
  private readonly struck = new Parted();
  /** The last paragraph counted there. */
  private strikes = -1;
  private readonly pictures = new Map<number, number>();
  private readonly objects = new Map<number, number>();
  private readonly pictured: { at: number; drawings: number[] | null }[] = [];
  private readonly held = { objects: 0, chars: 0 };

  private words = new Kept();
  /** The place just past the last character taken. */
  private at = 0;
  private begun = false;
  /** What the runs with visible words say of hiding them, each once. */
  private shown = new Map<string, Pick<Run, "hidden" | "style">>();
  private picture = false;
  private drawings: number[] = [];
  /** The paragraph's marks of pictures and drawings, each with what its run says. */
  private marks: { readonly cp: number; readonly run: Run }[] = [];
  private readonly unseen = new Set<number>();

  /** `sections` are the places where a section of the body ends. */
  constructor(
    styles: DocStyles,
    gathered: Gathered,
    sections: ReadonlySet<number> = new Set(),
    taker: Taker | null = null,
    reach: Reach = ALL,
  ) {
    this.styles = styles;
    this.gathered = gathered;
    this.taker = taker;
    this.tables = new Tables(gathered, () => {
      const kept = this.keeps(this.count);
      if (kept) this.holds();
      return kept;
    });
    this.sections = sections;
    this.reach = reach;
  }

  /** The paragraph the reading has come to. */
  get reached(): number {
    return this.count;
  }

  private keeps(paragraph: number): boolean {
    return paragraph >= this.reach.from && paragraph < this.reach.to;
  }

  async read(
    text: DocText,
    range: Range,
    breathe: () => Promise<void>,
  ): Promise<Story & { readonly unread: readonly Unread[] }> {
    const unread = await text.read(range, breathe, async (stretch) => {
      await this.take(text, stretch);
      if (this.gathered.refusal !== null) stop(this.gathered.refusal);
    });
    // Words that no mark ends are those of a text cut short.
    if (this.begun) await this.endParagraph(text, this.at, null, null);
    this.endChange();
    this.restore();
    if (this.taker !== null) this.gives(this.taker);
    if (this.gathered.refusal !== null) stop(this.gathered.refusal);
    return {
      ends: this.ends.subarray(0, this.count),
      tables: this.tables.all(),
      tableCount: this.tables.count,
      changes: this.changes,
      links: this.links,
      actions: this.actions,
      pictures: this.pictures,
      objects: this.objects,
      pictured: this.pictured,
      unseen: this.unseen,
      unended: this.unended,
      symbols: this.symbols,
      struck: this.struck,
      held: this.held,
      unread,
    };
  }

  private async take(text: DocText, { cp, text: words, run }: Stretch): Promise<void> {
    this.turn(run, cp);
    let from = 0;
    const plain = !MARK.test(words) && !(run.special && words.includes("("));
    for (let i = plain ? words.length : 0; i <= words.length; i++) {
      const code = i < words.length ? words.charCodeAt(i) : 0;
      if (i < words.length && code >= 0x20 && code !== NO_CHARACTER.charCodeAt(0) && !(run.special && code === SYMBOL))
        continue;
      if (i > from) this.put(words.slice(from, i), run);
      from = i + 1;
      if (i >= words.length) break;
      await this.mark(text, code, cp + i, run);
    }
    this.at = cp + words.length;
  }

  private async mark(text: DocText, code: number, cp: number, run: Run): Promise<void> {
    if (code === NO_CHARACTER.charCodeAt(0)) return;
    this.begun = true;
    switch (code) {
      case PARAGRAPH_END:
      case CELL_END:
        await this.endParagraph(text, cp + 1, code, run);
        return;
      case PAGE_BREAK:
        if (this.sections.has(cp + 1)) await this.endParagraph(text, cp + 1, code, run);
        else this.put("\n", run);
        return;
      case FIELD_BEGIN:
        this.gathered.object();
        {
          const field = { at: cp, paragraph: this.count, inCode: true, passed: [], form: null, shown: false };
          this.fields.push(field);
          this.coding.push(field);
        }
        return;
      case FIELD_RESULT:
      case FIELD_END:
        if (run.object) this.used(run, cp);
        await this.field(text, code, run);
        return;
      case PICTURE:
      case DRAWING:
        if (!run.special) return;
        // A drawing is found by its own place, and what else its mark may lead to is no picture; so with a field's marks.
        if (code === PICTURE || run.object) this.used(run, cp);
        if (!run.data) {
          this.gathered.object();
          this.marks.push({ cp, run });
        }
        if (code === DRAWING) this.drawings.push(cp);
        // The same mark carries what a form's field or a link holds beside its words; and one that leads to no picture, or
        // to the likeness of another program's object, which is stated by itself, shows none of its own.
        else if (!run.data) this.picture ||= run.picture !== null && !run.object;
        else {
          const field = this.fields.at(-1);
          if (field !== undefined) field.form = run.picture;
        }
        return;
      case SYMBOL:
        if (run.symbol === null) return;
        if (symbolOf(run.symbol) === "") this.symbols++;
        this.put(symbolOf(run.symbol), run);
        return;
      default: {
        const words = TEXT_OF.get(code);
        if (words !== undefined) this.put(words, run);
      }
    }
  }

  /** Counts a thing kept after the reading, with the characters it is kept with. */
  private holds(...texts: readonly (string | null)[]): void {
    this.gathered.object();
    this.held.objects++;
    const chars = texts.reduce((n, t) => n + (t?.length ?? 0), 0);
    this.gathered.text(chars);
    this.held.chars += chars;
  }

  private used({ picture, object, data }: Run, cp: number): void {
    if (picture === null || data) return;
    if (object) {
      if (this.objects.has(picture)) return;
      this.holds();
      this.objects.set(picture, cp);
    } else if (!this.pictures.has(picture)) {
      this.holds();
      this.pictures.set(picture, cp);
    }
  }

  // ---- text ----

  /** Text goes to the code of the field it stands in; else to the deletion it is of, and is then no part of what the
   * document says; else to its paragraph, and to the insertion it is of. */
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  private put(said: string, run: Run): void {
    if (said === "") return;
    this.begun = true;
    // What a font of symbols shows for a character is known to no one but the font.
    const words = run.symbols ? said.replace(/\S/g, "") : said;
    this.symbols += said.length - words.length;
    if (words === "") return;
    this.gathered.text(words.length);
    const { change } = this;
    const paragraph = this.count;
    const field = this.fields.at(-1);
    if (field !== undefined && !field.inCode && !field.shown) field.shown = isVisible(words);
    const passed = this.coding.at(-1)?.passed;
    if (passed !== undefined) {
      const last = passed.at(-1);
      if (
        last?.paragraph === paragraph &&
        last.change === change &&
        last.run.hidden === run.hidden &&
        last.run.style === run.style &&
        last.run.struck === run.struck
      )
        last.words.add(words);
      else {
        // A code is most often of one run, and is let go with its field.
        if (passed.length > 0) this.gathered.object();
        const { hidden, style, struck } = run;
        const begun: Passed = { paragraph, change, run: { hidden, style, struck }, words: new Kept() };
        begun.words.add(words);
        passed.push(begun);
      }
      return;
    }
    if (change !== null && !change.kept) {
      if (change.change === "deletion") {
        this.gathered.release(0, words.length);
        return;
      }
    } else if (change !== null) {
      if (change.paragraph !== paragraph && !change.words.empty) change.words.add("\n");
      change.paragraph = paragraph;
      change.words.add(words);
      if (change.change === "deletion") return;
      this.gathered.text(words.length);
    }
    this.words.add(words);
    this.symbols += symbolsIn(words);
    if (!isVisible(words)) return;
    this.shown.set(`${run.hidden} ${run.style}`, run);
    if (run.struck) this.strike(paragraph);
  }

  private strike(paragraph: number): void {
    if (paragraph !== this.strikes) this.struck.add(paragraph);
    this.strikes = paragraph;
  }

  /** Ends or begins a tracked change as the run does. Runs that follow one another and are of one person at one time are
   * one change. */
  private turn(run: Run, cp: number): void {
    const kind = run.deleted ? "deletion" : run.inserted ? "insertion" : null;
    // Word before 2000 kept one name and one time for either.
    const author = run.deleted ? (run.deletedBy ?? run.insertedBy) : run.insertedBy;
    const time = run.deleted ? (run.deletedAt ?? run.insertedAt) : run.insertedAt;
    const open = this.change;
    if (open !== null && open.change === kind && open.author === author && open.time === time) return;
    this.endChange();
    if (kind === null) return;
    const [paragraph, words] = [this.count, new Kept()];
    this.change = { kept: this.keeps(paragraph), change: kind, author, time, at: cp, words, paragraph, told: null };
  }

  /** One with no words in it marks a paragraph's end or a picture, and changes no text. */
  private endChange(): void {
    const { change } = this;
    this.change = null;
    if (change === null || change.words.empty) return;
    const { change: kind, author, time, at, words } = change;
    this.holds();
    // Its words are held beside its places.
    this.gathered.paragraph();
    const text = words.text();
    this.held.chars += text.length;
    change.told = { change: kind, author, time, at, text };
    this.changes.push(change.told);
  }

  // ---- paragraphs ----

  private async endParagraph(text: DocText, end: number, mark: number | null, run: Run | null): Promise<void> {
    const marked = await text.paragraphAt(end - 1);
    if (mark === null) Object.assign(marked, { depth: 0, rowEnd: false });
    const depth = mark === CELL_END ? Math.max(1, marked.depth) : marked.depth;
    const endsRow = marked.rowEnd && depth > 0;
    const words = this.words.text();
    if (endsRow) {
      if (!isVisible(words)) {
        this.tables.endRow(depth, marked.row);
        this.fresh();
        return;
      }
      // The mark that ends a row has no words before it. Where it has, they are a paragraph's all the same,
      // and the table lacks the row.
      text.brokenBeside(MAIN_STREAM, ["tables"]);
    }
    this.gathered.paragraph();
    const cell = this.tables.cellAt(depth);
    const { style, outline, list, level, numbered } = marked;
    const hidden = this.styles.hides(this.shown.values(), style);
    const endDeleted = run?.deleted ?? false;
    const endHidden = run !== null && this.styles.hidden(run.hidden, run.style, style);
    const told = { style, outline, list, level, numbered, hidden, endHidden, endDeleted };
    this.paragraphs.set(this.count, words, cell, told);
    for (const { cp, run: of } of this.marks) {
      if (!of.deleted && !this.styles.hidden(of.hidden, of.style, style)) continue;
      this.holds();
      this.unseen.add(cp);
    }
    this.ended(end);
    if (this.picture || this.drawings.length > 0) {
      this.holds();
      this.pictured.push({ at: end - 1, drawings: this.picture ? null : this.drawings });
    }
    // Words after a field's beginning are given back to their paragraphs where nothing ends it, so none is given while
    // one is open.
    if (this.taker !== null && this.coding.length === 0) this.gives(this.taker);
    else if (cell !== null) cell.kept = true;
    if (mark === CELL_END || marked.cellEnd) this.tables.endCell(depth);
    if (endsRow) this.tables.endRow(depth, marked.row);
    this.fresh();
  }

  /** Gives the taker the paragraphs it has not had. */
  private gives(taker: Taker): void {
    for (const [para, one] of this.paragraphs.taken()) {
      this.gathered.release(1, one.text.length);
      if (taker(para, one) && one.cell !== null) one.cell.kept = true;
    }
  }

  /** Counts a paragraph, and keeps where it ends. */
  private ended(end: number): void {
    if (this.count === this.ends.length) {
      const longer = new Int32Array(2 * this.count);
      longer.set(this.ends);
      this.ends = longer;
    }
    this.gathered.text(END_BYTES);
    this.ends[this.count++] = end;
  }

  private fresh(): void {
    this.gathered.release(2 * this.marks.length, 0);
    this.words = new Kept();
    this.begun = false;
    this.shown = new Map();
    this.picture = false;
    this.drawings = [];
    this.marks = [];
  }

  // ---- fields ----

  /** A field's code stands between its beginning and its result, or its end where it has none. */
  private async field(text: DocText, mark: number, run: Run): Promise<void> {
    const field = this.fields.at(-1);
    if (field === undefined) return;
    if (field.inCode) {
      field.inCode = false;
      this.coding.pop();
      const code = field.passed.map(({ words }) => words.text()).join("");
      // What a field is read with is let go with it; what is kept of it is counted by itself.
      this.gathered.release(2 * Math.max(0, field.passed.length - 1), code.length);
      field.passed.length = 0;
      this.does(code, field);
      // A list that shows its choice is told by its code; what else a form keeps beside its mark is no word.
      if (!/^\s*FORMDROPDOWN\b/i.test(code)) field.shown = true;
    }
    if (mark !== FIELD_END) return;
    this.fields.pop();
    this.gathered.release(2, 0);
    if (!field.shown) this.put(await text.chosen(field.form), run);
  }

  /** Takes what a field's code links to, and what it does as a program opens the document. */
  private does(code: string, { at, paragraph }: OpenField): void {
    if (!this.keeps(paragraph)) return;
    const link = linkOfField(code);
    const acts = link === null ? actionOfField(code) : null;
    if (acts !== null) {
      this.holds(acts.action.target);
      this.actions.push(acts.action);
    }
    const { url, anchor } = link ?? { url: acts?.url ?? null, anchor: null };
    if (url === null && anchor === null) return;
    this.holds(url, anchor);
    this.links.push({ at, url, anchor });
  }

  /** Gives back to their paragraphs, and to the tracked changes they are of, the words after the beginning of a field
   * that nothing ends. The code of a field inside it that has an end is still no text. */
  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  private restore(): void {
    const [open] = this.coding;
    if (open === undefined) return;
    this.unended.push(open.at);
    const added = new Map<number, { readonly words: Kept; readonly shown: Shown[] }>();
    const changed = new Map<OpenChange, Kept>();
    for (const { paragraph, change, run, words } of this.coding.flatMap((f) => f.passed)) {
      const said = words.text();
      if (change?.kept === false) {
        if (change.change === "deletion") continue;
      } else if (change !== null) {
        const kept = changed.get(change) ?? new Kept();
        changed.set(change, kept);
        if (change.paragraph !== paragraph && !(change.words.empty && kept.empty)) kept.add("\n");
        change.paragraph = paragraph;
        kept.add(said);
        if (change.change === "deletion") continue;
        this.gathered.text(said.length);
      }
      // Words after the last paragraph's mark are that one's, and where it was let go they are one of their own.
      if (this.taker !== null && paragraph === this.count) {
        const told = { style: 0, outline: null, list: null, level: null, numbered: null, hidden: "none" } as const;
        this.gathered.paragraph();
        this.paragraphs.set(this.count, "", null, { ...told, endHidden: false, endDeleted: false });
        this.ended(this.at);
      }
      const at = Math.min(paragraph, this.paragraphs.length - 1);
      const more = added.get(at) ?? { words: new Kept(), shown: [] };
      added.set(at, more);
      more.words.add(said);
      this.symbols += symbolsIn(said);
      if (!isVisible(said)) continue;
      more.shown.push(run);
      if (run.struck) this.strike(at);
    }
    for (const [at, { words, shown }] of added) {
      const known = this.paragraphs.at(at);
      if (known === null) continue;
      const { of } = known;
      const more = this.styles.hides(shown, of.style);
      const hidden = shown.length === 0 ? of.hidden : !isVisible(known.text) || more === of.hidden ? more : "part";
      this.paragraphs.set(at, known.text + words.text(), known.cell, { ...of, hidden });
    }
    for (const [change, kept] of changed) {
      const { change: kind, author, time, at } = change;
      const words = kept.text();
      if (change.told === null) {
        this.holds();
        change.told = { change: kind, author, time, at, text: "" };
        this.changes.push(change.told);
      }
      change.told.text += words;
      this.held.chars += words.length;
    }
    this.changes.sort((a, b) => a.at - b.at);
  }
}

/** The paragraph a place is in, by where a story's paragraphs end; the last for one after them, null where there is
 * none. */
export function paragraphAt(ends: ArrayLike<number>, cp: number): number | null {
  return ends.length === 0 ? null : Math.min(ends.length - 1, lastAtOrBefore(ends, cp) + 1);
}
