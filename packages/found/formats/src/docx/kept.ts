// Text kept from a part that is read in pieces. A run of text the scanner gives is a slice of its piece, and one slice
// kept keeps the whole piece in memory; so what is kept is copied out, and joined a few runs at a time, since a file
// may write a paragraph one character a run.

/** The text as a string of its own, no part of the one it was cut from. It is joined and not cut, since a string cut
 * from another is an object beside the characters. */
export const owned = (text: string): string => (text.length < 13 ? text : [text.slice(0, 1), text.slice(1)].join(""));

const JOINED = 256;

/** A text that grows as it is read. */
export class Kept {
  private readonly blocks: string[] = [];
  private runs: string[] = [];
  add(text: string): void {
    this.runs.push(text);
    if (this.runs.length === JOINED) this.join();
  }
  get empty(): boolean {
    return this.blocks.length === 0 && this.runs.length === 0;
  }
  text(): string {
    this.join();
    return this.blocks.length > 1 ? this.blocks.join("") : (this.blocks[0] ?? "");
  }
  private join(): void {
    if (this.runs.length === 0) return;
    this.blocks.push(this.runs.length === 1 ? owned(this.runs[0] ?? "") : this.runs.join(""));
    this.runs = [];
  }
}
