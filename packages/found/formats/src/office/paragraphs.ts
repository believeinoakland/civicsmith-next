// The paragraphs of a word-processing document as its reader keeps them until its elements are made. A document may hold
// hundreds of thousands, so none is an object of its own here, and what is told of those that follow one another and are
// alike is one.

/** A paragraph: its text, the cell it stands in, and what else is told of it. */
export type Kept<C, T> = { readonly text: string; readonly cell: C | null; readonly of: T };

type Block<C, T> = { readonly texts: string[]; readonly told: T[]; readonly cells: Map<number, C> };
const BLOCK = 4096;

/** Paragraphs by their numbers. `alike` says whether two are told of in the same words. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
export class Paragraphs<C, T> {
  /** One more than the highest number set. */
  length = 0;
  private next = 0;
  // By blocks, so that those taken are let go before all are.
  private readonly blocks: (Block<C, T> | undefined)[] = [];
  private readonly alike: (a: T, b: T) => boolean;
  private last: T | undefined;

  constructor(alike: (a: T, b: T) => boolean) {
    this.alike = alike;
  }

  set(number: number, text: string, cell: C | null, of: T): void {
    if (this.last === undefined || !this.alike(this.last, of)) this.last = of;
    const at = Math.floor(number / BLOCK);
    while (this.blocks.length <= at) this.blocks.push({ texts: [], told: [], cells: new Map() });
    const block = this.blocks[at];
    if (block === undefined) return;
    block.texts[number % BLOCK] = text;
    block.told[number % BLOCK] = this.last;
    if (cell !== null) block.cells.set(number, cell);
    this.length = Math.max(this.length, number + 1);
  }

  at(number: number): Kept<C, T> | null {
    const block = this.blocks[Math.floor(number / BLOCK)];
    const [text, of] = [block?.texts[number % BLOCK], block?.told[number % BLOCK]];
    return text === undefined || of === undefined ? null : { text, cell: block?.cells.get(number) ?? null, of };
  }

  /** Gives each paragraph before `end` that was not given yet, in order, with its number, and lets it go: none can be
   * asked for again. */
  *taken(end = this.length): Generator<readonly [number, Kept<C, T>]> {
    while (this.next < Math.min(end, this.length)) {
      const n = this.next++;
      const one = this.at(n);
      const block = Math.floor(n / BLOCK);
      const texts = this.blocks[block]?.texts;
      if (n % BLOCK === BLOCK - 1) this.blocks[block] = undefined;
      else if (texts !== undefined && one !== null) texts[n % BLOCK] = "";
      if (one !== null) yield [n, one];
    }
  }

  /** Those not yet given. */
  *[Symbol.iterator](): Generator<Kept<C, T>> {
    for (let n = this.next; n < this.length; n++) {
      const one = this.at(n);
      if (one !== null) yield one;
    }
  }
}
