// The styles of a Word file: which make a heading, and which hide their text. A style is named by its place in the
// table; the ones Word defines itself carry a number that is the same in every language.

import { type Heading, Styles } from "../docx/styles.ts";
import { codePageDecoder } from "../ole/text.ts";
import type { Fib } from "./fib.ts";
import { SPRM, sprmsOf } from "./sprm.ts";
import type { Streams } from "./streams.ts";

/** A style's own word on hiding its text, as a run's: 0x80 for what the one it is based on says, 0x81 its opposite. */
type Hides = { readonly own: number | null; readonly basedOn: number | null };

const NONE = 0xfff;
const TITLE = 62;
const PARAGRAPH = 1;
const CHARACTER = 2;

const u16 = (b: Uint8Array, at: number): number => (b[at] ?? 0) | ((b[at + 1] ?? 0) << 8);

export class DocStyles {
  private readonly headings = new Styles();
  private readonly hides = new Map<number, Hides>();

  static async read(streams: Streams, fib: Fib): Promise<DocStyles> {
    const styles = new DocStyles();
    const table = await streams.table(fib, "styles");
    if (table !== null && !styles.take(table, fib)) streams.broken(fib.tables);
    return styles;
  }

  heading(style: number, outline: number | null): Heading | null {
    return this.headings.heading(String(style), outline);
  }

  /** Whether a run shows nothing: by its own word, else its character style's, else its paragraph's style's. */
  hidden(run: number | null, character: number | null, paragraph: number): boolean {
    if (run === 0 || run === 1) return run === 1;
    const styled = (character === null ? null : this.styleHides(character)) ?? this.styleHides(paragraph) ?? false;
    return run === 0x81 ? !styled : styled;
  }

  private styleHides(style: number): boolean | null {
    let turned = false;
    // Styles based on one another in a ring end when each has been asked.
    for (let at: number | null = style, left = this.hides.size; at !== null && left >= 0; left--) {
      const known = this.hides.get(at);
      if (known === undefined) break;
      if (known.own === 0 || known.own === 1) return (known.own === 1) !== turned;
      if (known.own === 0x81) turned = !turned;
      at = known.basedOn;
    }
    return turned ? true : null;
  }

  /** Takes the table's styles; false where it is cut short. */
  private take(b: Uint8Array, fib: Fib): boolean {
    const { old } = fib;
    const text = codePageDecoder(old ? fib.codePage : 1200);
    const head = u16(b, 0);
    const count = u16(b, 2);
    const fixed = u16(b, 4);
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
      if (kind === PARAGRAPH) {
        let outline: number | null = null;
        for (const { code, at: value } of sprmsOf((lists[0] ?? new Uint8Array(0)).subarray(2), old))
          if (code === SPRM.outline) outline = lists[0]?.[2 + value] ?? null;
        const name = builtIn >= 1 && builtIn <= 9 ? `heading ${builtIn}` : builtIn === TITLE ? "title" : stated;
        this.headings.add(String(n), { name, basedOn: basedOn === null ? null : String(basedOn), outline }, n === 0);
      } else if (kind !== CHARACTER) continue;
      const runs = lists[kind === PARAGRAPH ? 1 : 0];
      let own: number | null = null;
      if (runs !== undefined)
        for (const { code, at: value } of sprmsOf(runs, old)) if (code === SPRM.hidden) own = runs[value] ?? null;
      this.hides.set(n, { own, basedOn });
    }
    return true;
  }
}
