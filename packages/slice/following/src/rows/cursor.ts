// A place in a text that comes a piece at a time. What reads by it is written as though the whole were there, and asks
// for more where what is there runs out.
import type { Text } from "./source.ts";
import { RowTooLong, rowTextMax } from "./values.ts";

export class Cursor {
  text = "";
  at = 0;
  /** From where the text is still wanted, or -1. */
  private kept = -1;
  private isOver = false;

  /** Takes the next piece of the text, or `null` at its end. */
  take(piece: string | null): void {
    if (piece === null) {
      this.isOver = true;
      return;
    }
    const from = this.kept < 0 ? this.at : this.kept;
    if (this.text.length - from > rowTextMax) throw new RowTooLong();
    this.text = this.text.slice(from) + piece;
    this.at -= from;
    if (this.kept >= 0) this.kept = 0;
  }

  /** Asks for more of the text, answering whether any came. */
  *more(): Generator<void, boolean> {
    const held = this.text.length - this.at;
    while (!this.isOver) {
      yield;
      if (this.text.length - this.at > held) return true;
    }
    return false;
  }

  /** Whether anything stands at the place, once more of the text is asked for where it must be. */
  *holds(): Generator<void, boolean> {
    return this.at < this.text.length || (yield* this.more());
  }

  /** Whether the text goes on with these words from the place. */
  *begins(words: string): Generator<void, boolean> {
    while (this.text.length - this.at < words.length) if (!(yield* this.more())) return false;
    return this.text.startsWith(words, this.at);
  }

  /** Goes on past the next place where these words stand, or to the end, answering whether they do. */
  *past(words: string): Generator<void, boolean> {
    for (;;) {
      const found = this.text.indexOf(words, this.at);
      if (found >= 0) {
        this.at = found + words.length;
        return true;
      }
      // The words may be cut between two pieces.
      this.at = Math.max(this.at, this.text.length - words.length + 1);
      if (yield* this.more()) continue;
      this.at = this.text.length;
      return false;
    }
  }

  /** Has the text kept from this place on. */
  keep(): void {
    this.kept = this.at;
  }
  /** What was read since it was kept. */
  read(): string {
    const text = this.text.slice(this.kept, this.at);
    this.kept = -1;
    return text;
  }

  /** Goes on to the next place where one of a pattern's characters stands, answering whether there is one. */
  *seek(pattern: RegExp): Generator<void, boolean> {
    for (;;) {
      pattern.lastIndex = this.at;
      const found = pattern.exec(this.text);
      if (found !== null) {
        this.at = found.index;
        return true;
      }
      this.at = this.text.length;
      if (!(yield* this.holds())) return false;
    }
  }
}

/** Has a reading read a whole text. */
export async function drive<T>(text: Text, reading: (cursor: Cursor) => Generator<void, T>): Promise<T> {
  const cursor = new Cursor();
  const work = reading(cursor);
  let step = work.next();
  for await (const piece of text()) {
    if (step.done === true) return step.value;
    cursor.take(piece);
    step = work.next();
  }
  cursor.take(null);
  while (step.done !== true) step = work.next();
  return step.value;
}
