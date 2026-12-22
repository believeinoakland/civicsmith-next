// One story of a Word file read from its characters: the body, the notes, the comments, the pages' headers and footers,
// the text boxes. In one pass it gives the paragraphs with their text, and the places of what hangs on them: tables,
// tracked changes, links, pictures, other programs' objects.
//
// A place is a character's, counted from the document's beginning; a paragraph is told from one by where paragraphs
// end. The mark that ends a table's row is no paragraph: Word shows none, and its newer format has none there.

import type { TableRead } from "../../contract.ts";
import { Kept } from "../docx/kept.ts";
import { type Action, actionOfField, linkOfField } from "../docx/story.ts";
import type { Gathered } from "../office/parts.ts";
import { isVisible } from "../units.ts";
import type { Range } from "./fib.ts";
import { stop } from "./stop.ts";
import type { DocStyles } from "./styles.ts";
import { type Cell, Tables } from "./tables.ts";
import { type DocText, lastAtOrBefore, NO_CHARACTER, type Run, type Stretch } from "./text.ts";

/** A paragraph: where it ends, just past its mark, its words, and what its properties say. */
export type Paragraph = {
  readonly end: number;
  readonly text: string;
  readonly style: number;
  readonly outline: number | null;
  readonly cell: Cell | null;
  /** The list it states itself to be in, and its level there; and whether Word 6 numbers it. */
  readonly list: number | null;
  readonly level: number | null;
  readonly numbered: boolean;
  /** Whether it has words and shows none of them, and whether its mark is hidden too: it then takes no number. */
  readonly hidden: boolean;
  readonly endHidden: boolean;
};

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
  readonly ends: readonly number[];
  readonly tables: readonly TableRead[];
  readonly changes: readonly Change[];
  readonly links: readonly Link[];
  readonly actions: readonly Action[];
  /** Where in the data stream each picture in the text is, and where it is first shown. */
  readonly pictures: ReadonlyMap<number, number>;
  /** The number of each object's storage, and where it is first shown. */
  readonly objects: ReadonlyMap<number, number>;
  /** Paragraphs that show no word and hold a picture, or a drawing, by the drawing's place. */
  readonly pictured: readonly { readonly at: number; readonly drawings: readonly number[] | null }[];
  /** Where a field begins that nothing ends; what follows it is read as text. */
  readonly unended: readonly number[];
  /** How many characters are a symbol font's own, which stand for no text. */
  readonly symbols: number;
  readonly held: { readonly objects: number; readonly chars: number };
};

type OpenChange = Omit<Change, "text"> & { readonly words: Kept; parted: boolean };
type OpenField = {
  readonly at: number;
  readonly code: Kept;
  inCode: boolean;
  /** What stood in its code by paragraph, for a field that proves to have no end. */
  readonly passed: { readonly paragraph: number; readonly words: Kept }[];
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

const MARK = new RegExp(`[\\u0000-\\u001f${NO_CHARACTER}]`);

/** The character a symbol's font code names; empty for one of a symbol font's own, which names none. */
const symbolOf = (code: number): string =>
  code < 0x20 || (code >= 0xd800 && code <= 0xf8ff) ? "" : String.fromCharCode(code);

export class StoryReader {
  readonly paragraphs: Paragraph[] = [];
  private readonly styles: DocStyles;
  private readonly gathered: Gathered;
  private readonly sections: ReadonlySet<number>;
  private readonly tables = new Tables();
  private readonly ends: number[] = [];
  private readonly changes: Change[] = [];
  private change: OpenChange | null = null;
  private readonly links: Link[] = [];
  private readonly actions: Action[] = [];
  private readonly fields: OpenField[] = [];
  private readonly unended: number[] = [];
  private symbols = 0;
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

  /** `sections` are the places where a section of the body ends. */
  constructor(styles: DocStyles, gathered: Gathered, sections: ReadonlySet<number> = new Set()) {
    this.styles = styles;
    this.gathered = gathered;
    this.sections = sections;
  }

  async read(text: DocText, range: Range, breathe: () => Promise<void>): Promise<Story> {
    await text.read(range, breathe, async (stretch) => {
      await this.take(text, stretch);
      if (this.gathered.refusal !== null) stop(this.gathered.refusal);
    });
    // Words that no mark ends are those of a text cut short.
    if (this.begun) await this.endParagraph(text, this.at, null, null);
    this.endChange();
    this.restore();
    if (this.gathered.refusal !== null) stop(this.gathered.refusal);
    return {
      ends: this.ends,
      tables: this.tables.all(),
      changes: this.changes,
      links: this.links,
      actions: this.actions,
      pictures: this.pictures,
      objects: this.objects,
      pictured: this.pictured,
      unended: this.unended,
      symbols: this.symbols,
      held: this.held,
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
        this.fields.push({ at: cp, code: new Kept(), inCode: true, passed: [] });
        return;
      case FIELD_RESULT:
      case FIELD_END:
        this.used(run, cp);
        this.field(code);
        return;
      case PICTURE:
      case DRAWING:
        if (!run.special) return;
        this.used(run, cp);
        if (code === DRAWING) this.drawings.push(cp);
        // The same mark carries what a form's field or a link holds beside its words.
        else if (!run.data) this.picture = true;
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
  private put(words: string, run: Run): void {
    if (words === "") return;
    this.begun = true;
    this.gathered.text(words.length);
    const inner = this.fields.findLast((f) => f.inCode);
    if (inner !== undefined) {
      inner.code.add(words);
      const { passed } = this.fields.find((f) => f.inCode) ?? inner;
      const last = passed.at(-1);
      if (last?.paragraph === this.ends.length) last.words.add(words);
      else {
        const begun = new Kept();
        begun.add(words);
        passed.push({ paragraph: this.ends.length, words: begun });
      }
      return;
    }
    const { change } = this;
    if (change !== null) {
      if (change.parted && !change.words.empty) change.words.add("\n");
      change.parted = false;
      change.words.add(words);
      if (change.change === "deletion") return;
      this.gathered.text(words.length);
    }
    this.words.add(words);
    if (isVisible(words)) this.shown.set(`${run.hidden} ${run.style}`, run);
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
    if (kind !== null) this.change = { change: kind, author, time, at: cp, words: new Kept(), parted: false };
  }

  /** One with no words in it marks a paragraph's end or a picture, and changes no text. */
  private endChange(): void {
    const { change } = this;
    this.change = null;
    if (change === null || change.words.empty) return;
    const { change: kind, author, time, at, words } = change;
    this.holds();
    const text = words.text();
    this.held.chars += text.length;
    this.changes.push({ change: kind, author, time, at, text });
  }

  // ---- paragraphs ----

  private async endParagraph(text: DocText, end: number, mark: number | null, run: Run | null): Promise<void> {
    const marked = await text.paragraphAt(end - 1);
    if (mark === null) Object.assign(marked, { depth: 0, rowEnd: false });
    const depth = mark === CELL_END ? Math.max(1, marked.depth) : marked.depth;
    if (marked.rowEnd && depth > 0) {
      this.tables.endRow(depth, marked.row);
      this.fresh();
      return;
    }
    this.gathered.object();
    const words = this.words.text();
    const cell = this.tables.cellAt(depth);
    if (mark === CELL_END || marked.cellEnd) this.tables.endCell(depth);
    const { style, outline, list, level, numbered } = marked;
    const hidden =
      this.shown.size > 0 && [...this.shown.values()].every((r) => this.styles.hidden(r.hidden, r.style, style));
    const endHidden = run !== null && this.styles.hidden(run.hidden, run.style, style);
    this.paragraphs.push({ end, text: words, style, outline, cell, list, level, numbered, hidden, endHidden });
    this.ends.push(end);
    if (!isVisible(words) && (this.picture || this.drawings.length > 0)) {
      this.holds();
      this.pictured.push({ at: end - 1, drawings: this.picture ? null : this.drawings });
    }
    if (this.change !== null) this.change.parted = true;
    this.fresh();
  }

  private fresh(): void {
    this.words = new Kept();
    this.begun = false;
    this.shown = new Map();
    this.picture = false;
    this.drawings = [];
  }

  // ---- fields ----

  /** A field's code stands between its beginning and its result, or its end where it has none. */
  private field(mark: number): void {
    const field = this.fields.at(-1);
    if (field === undefined) return;
    if (field.inCode) {
      field.inCode = false;
      this.does(field.code.text(), field.at);
    }
    if (mark === FIELD_END) this.fields.pop();
  }

  /** Takes what a field's code links to, and what it does as a program opens the document. */
  private does(code: string, at: number): void {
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

  /** Gives back to their paragraphs the words after the beginning of a field that nothing ends. */
  private restore(): void {
    const open = this.fields.find((f) => f.inCode);
    if (open === undefined) return;
    this.unended.push(open.at);
    for (const { paragraph, words } of open.passed) {
      const known = this.paragraphs[paragraph];
      if (known !== undefined) this.paragraphs[paragraph] = { ...known, text: known.text + words.text() };
    }
  }
}

/** The paragraph a place is in, by where a story's paragraphs end; the last for one after them, null where there is
 * none. */
export function paragraphAt(ends: readonly number[], cp: number): number | null {
  return ends.length === 0 ? null : Math.min(ends.length - 1, lastAtOrBefore(ends, cp) + 1);
}
