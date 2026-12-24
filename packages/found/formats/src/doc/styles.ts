// The styles of a Word file: which make a heading, which put a paragraph in a list or number it, which hide their text,
// and in what font it is. A style is named by its place in the table; the ones Word defines itself carry a number that
// is the same in every language.

import { type Heading, type ListIn, Styles } from "../docx/styles.ts";
import { codePageDecoder } from "../ole/text.ts";
import type { HiddenWords } from "../units.ts";
import type { Fib } from "./fib.ts";
import { isNumber, listOfChange, SPRM, sprmsOf } from "./sprm.ts";
import type { Streams } from "./streams.ts";

/** A style's own word on hiding its text, as a run's: 0x80 for what the one it is based on says, 0x81 its opposite. */
type Hides = { readonly own: number | null; readonly basedOn: number | null };

/** What a Word 6 file's style says of its text's font and character set and of its paragraphs' numbers, null for what it
 * leaves to the style it is based on. */
type Old = { font: number | null; charset: number | null; numbered: boolean | null };

const NONE = 0xfff;
const TITLE = 62;
const PARAGRAPH = 1;
const CHARACTER = 2;

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);

export class DocStyles {
  private readonly paragraphs = new Styles();
  private readonly said = new Map<number, Hides>();
  private readonly old = new Map<number, Old>();
  // What each style proved to say of hiding: every paragraph asks, and a chain of styles may be long.
  private readonly hiding = new Map<number, boolean>();
  private readonly numbering = new Map<number, boolean>();
  /** The font of text whose styles name none; null in a file that states it otherwise. */
  font: number | null = null;

  static async read(streams: Streams, fib: Fib): Promise<DocStyles> {
    const styles = new DocStyles();
    const table = await streams.table(fib, "styles");
    if (table !== null && !styles.take(table, fib)) streams.broken(fib.tables, fib.old);
    return styles;
  }

  heading(style: number, outline: number | null): Heading | null {
    return this.paragraphs.heading(String(style), outline);
  }

  /** The list a paragraph is in: what it states itself, and for what it does not, what its style does. */
  listOf(style: number, list: number | null, level: number | null): ListIn | null {
    return this.paragraphs.listOf(String(style), { list: list === null ? null : String(list), level });
  }

  /** Whether a run shows nothing: by its own word, or by its styles', of which the run's turns about the paragraph's. */
  // canon:vkfdk1 — What the envelope adds
  hidden(run: number | null, character: number | null, paragraph: number): boolean {
    if (run === 0 || run === 1) return run === 1;
    const styled = this.styleHides(paragraph) !== (character !== null && this.styleHides(character));
    return run === 0x81 ? !styled : styled;
  }

  /** How much of a text is hidden, by what the runs of its visible words say. */
  hides(
    runs: Iterable<{ readonly hidden: number | null; readonly style: number | null }>,
    paragraph: number,
  ): HiddenWords {
    let [some, shows] = [false, false];
    for (const { hidden, style } of runs) {
      if (this.hidden(hidden, style, paragraph)) some = true;
      else shows = true;
      if (some && shows) return "part";
    }
    return some ? "all" : "none";
  }

  /** The font and the character set a Word 6 file's style gives its runs. */
  fontOf(style: number | null): { readonly font: number | null; readonly charset: number | null } {
    return { font: this.stated(style, "font"), charset: this.stated(style, "charset") };
  }

  /** Whether a Word 6 file's style numbers its paragraphs. */
  numbers(style: number): boolean {
    let known = this.numbering.get(style);
    if (known === undefined) {
      known = this.stated(style, "numbered") ?? false;
      this.numbering.set(style, known);
    }
    return known;
  }

  private stated<K extends keyof Old>(style: number | null, what: K): Old[K] | null {
    for (let at = style, left = this.old.size; at !== null && left > 0; left--) {
      const own = this.old.get(at)?.[what] ?? null;
      if (own !== null) return own;
      at = this.said.get(at)?.basedOn ?? null;
    }
    return null;
  }

  private styleHides(style: number): boolean {
    let known = this.hiding.get(style);
    if (known === undefined) {
      known = this.toldHiding(style);
      this.hiding.set(style, known);
    }
    return known;
  }

  private toldHiding(style: number): boolean {
    let turned = false;
    // Styles based on one another in a ring end when each has been asked.
    for (let at: number | null = style, left = this.said.size; at !== null && left >= 0; left--) {
      const known = this.said.get(at);
      if (known === undefined) break;
      if (known.own === 0 || known.own === 1) return (known.own === 1) !== turned;
      if (known.own === 0x81) turned = !turned;
      at = known.basedOn;
    }
    return turned;
  }

  /** Takes the table's styles; false where it is cut short. */
  private take(b: Uint8Array, fib: Fib): boolean {
    const { old } = fib;
    const text = codePageDecoder(old ? fib.tablesPage : 1200);
    const head = u16(b, 0);
    const count = u16(b, 2);
    const fixed = u16(b, 4);
    if (old && head >= 14) this.font = u16(b, 14);
    let at = 2 + head;
    for (let n = 0; n < count; n++) {
      if (at + 2 > b.length) return false;
      const size = u16(b, at);
      const style = b.subarray(at + 2, at + 2 + size);
      if (style.length < size) return false;
      at += 2 + size;
      // A style no one defined keeps its place and is empty.
      if (size < fixed + 2) continue;
      const kind = u16(style, 2) & 0xf;
      const base = u16(style, 2) >>> 4;
      const basedOn = base === NONE ? null : base;
      const builtIn = u16(style, 0) & 0xfff;
      const unit = old ? 1 : 2;
      const length = (old ? (style[fixed] ?? 0) : u16(style, fixed)) * unit;
      const from = fixed + unit;
      const stated = text.decode(style.subarray(from, from + length));
      // Past the name and the zero that ends it, a list of changes for the style's paragraphs and one for its runs.
      let list = from + length + unit;
      const lists: Uint8Array[] = [];
      for (let k = 0; k < (u16(style, 4) & 0xf); k++) {
        list += list & 1;
        const bytes = u16(style, list);
        lists.push(style.subarray(list + 2, list + 2 + bytes));
        list += 2 + bytes;
      }
      const says: Old = { font: null, charset: null, numbered: null };
      if (kind === PARAGRAPH) {
        let outline: number | null = null;
        let inList: number | null = null;
        let level: number | null = null;
        const own = (lists[0] ?? new Uint8Array(0)).subarray(2);
        for (const { code, at: value } of sprmsOf(own, old))
          if (code === SPRM.outline) outline = own[value] ?? null;
          else if (code === SPRM.list) inList = listOfChange(u16(own, value));
          else if (code === SPRM.listLevel) level = own[value] ?? null;
          else if (code === SPRM.numbered) says.numbered = isNumber(own[value] ?? 0);
        const name = builtIn >= 1 && builtIn <= 9 ? `heading ${builtIn}` : builtIn === TITLE ? "title" : stated;
        // What a style says of hiding may be the opposite of its base's word, so it is kept beside and not here.
        const style = {
          name,
          basedOn: basedOn === null ? null : String(basedOn),
          outline,
          list: inList === null ? null : String(inList),
          level,
          vanish: null,
        };
        this.paragraphs.add(String(n), style, n === 0);
      } else if (kind !== CHARACTER) continue;
      const runs = lists[kind === PARAGRAPH ? 1 : 0];
      let own: number | null = null;
      if (runs !== undefined)
        for (const { code, at: value } of sprmsOf(runs, old))
          if (code === SPRM.hidden) own = runs[value] ?? null;
          else if (code === SPRM.font) says.font = u16(runs, value);
          else if (code === SPRM.charset) says.charset = (runs[value] ?? 0) === 0 ? null : (runs[value + 1] ?? 0);
      this.said.set(n, { own, basedOn });
      if (old) this.old.set(n, says);
    }
    return true;
  }
}
