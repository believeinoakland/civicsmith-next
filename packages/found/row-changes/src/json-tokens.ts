// The tokens of JSON, one value after another, from slices cut anywhere.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import { DEPTH_MAX } from "./limits.ts";

/** What meets the tokens. `at` counts characters from the text's start; where a thing ends is the character after it. */
export interface JsonMeets {
  /** A value begins, of any kind. */
  begun?(at: number): void;
  opened(list: boolean, at: number): void;
  closed(at: number, list: boolean): void;
  named(name: string): void;
  valued(value: JsonValue, from: number, to: number): void;
}

/** What may stand next. */
type Next = "value" | "value_or_end" | "name" | "name_or_end" | "colon" | "comma_or_end";
/** What the reader is in the midst of. */
type Within = "between" | "string" | "escape" | "word";

const QUOTE = 34;
const BACKSLASH = 92;
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const ESCAPES: Readonly<Record<string, string>> = { b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" };

const isSpace = (code: number): boolean => code === 32 || code === 10 || code === 13 || code === 9;
const endsWord = (code: number): boolean =>
  isSpace(code) ||
  code === 44 ||
  code === 58 ||
  code === 93 ||
  code === 125 ||
  code === 91 ||
  code === 123 ||
  code === QUOTE;

/** A number as its digits stand: as a number where that writes the same digits, and else as their text. */
// canon:v4vvtc — What is followed, and how each is read
function numberOf(digits: string): JsonValue {
  const number = Number(digits);
  return String(number) === digits ? number : digits;
}

export class JsonTokens {
  /** Whether what was read so far is no JSON. Nothing more is told once it is so. */
  broken = false;
  readonly #meets: JsonMeets;
  /** The most characters of one string that are kept; the rest of it is passed by. */
  readonly #keep: number;
  readonly #lists: boolean[] = [];
  #next: Next = "value";
  #within: Within = "between";
  #at = 0;
  #from = 0;
  #raw = "";
  #cut = false;
  #escaped = false;

  constructor(meets: JsonMeets, keep: number) {
    this.#meets = meets;
    this.#keep = keep;
  }

  push(slice: string): void {
    let i = 0;
    while (i < slice.length && !this.broken) {
      const code = slice.charCodeAt(i);
      if (this.#within === "string") {
        const start = i;
        while (i < slice.length && slice.charCodeAt(i) !== QUOTE && slice.charCodeAt(i) !== BACKSLASH) i++;
        this.#gather(slice, start, i);
        if (i === slice.length) break;
        if (slice.charCodeAt(i) === QUOTE) this.#endString(this.#at + i + 1);
        else {
          this.#gather(slice, i, i + 1);
          this.#escaped = true;
          this.#within = "escape";
        }
        i++;
      } else if (this.#within === "escape") {
        this.#gather(slice, i, i + 1);
        this.#within = "string";
        i++;
      } else if (this.#within === "word") {
        const start = i;
        while (i < slice.length && !endsWord(slice.charCodeAt(i))) i++;
        this.#gather(slice, start, i);
        if (i < slice.length) this.#endWord(this.#at + i);
      } else {
        const beginsWord = !isSpace(code) && this.#meet(code, this.#at + i);
        // A word's first character is taken with the rest of it.
        if (!beginsWord) i++;
      }
    }
    this.#at += slice.length;
  }

  end(): void {
    if (this.#within === "word") this.#endWord(this.#at);
    if (this.#within !== "between" || this.#lists.length > 0) this.broken = true;
  }

  #gather(slice: string, from: number, to: number): void {
    const room = this.#keep - this.#raw.length;
    if (to - from > room) this.#cut = true;
    if (room > 0 && to > from) this.#raw += slice.slice(from, Math.min(to, from + room));
  }

  #begin(within: Within, at: number): void {
    this.#within = within;
    this.#from = at;
    this.#raw = "";
    this.#cut = false;
    this.#escaped = false;
  }

  /** Takes one character that stands between things, and answers whether it begins a word. */
  #meet(code: number, at: number): boolean {
    const next = this.#next;
    const takesValue = next === "value" || next === "value_or_end";
    if (takesValue && code !== 44 && code !== 58 && code !== 93 && code !== 125) this.#meets.begun?.(at);
    if (code === QUOTE && (takesValue || next === "name" || next === "name_or_end")) this.#begin("string", at);
    else if (code === 123 || code === 91) this.#open(code === 91, takesValue, at);
    else if (code === 125 || code === 93) this.#close(code === 93, at);
    else if (code === 44 && next === "comma_or_end") this.#next = this.#lists.at(-1) === true ? "value" : "name";
    else if (code === 58 && next === "colon") this.#next = "value";
    else if (code !== QUOTE && code !== 44 && code !== 58 && takesValue) {
      this.#begin("word", at);
      return true;
    } else this.broken = true;
    return false;
  }

  #open(list: boolean, takesValue: boolean, at: number): void {
    if (!takesValue || this.#lists.length >= DEPTH_MAX) {
      this.broken = true;
      return;
    }
    this.#lists.push(list);
    this.#next = list ? "value_or_end" : "name_or_end";
    this.#meets.opened(list, at);
  }

  #close(list: boolean, at: number): void {
    const mayEnd = this.#next === "comma_or_end" || this.#next === (list ? "value_or_end" : "name_or_end");
    if (this.#lists.at(-1) !== list || !mayEnd) {
      this.broken = true;
      return;
    }
    this.#lists.pop();
    this.#valueEnded();
    this.#meets.closed(at + 1, list);
  }

  #valueEnded(): void {
    this.#next = this.#lists.length === 0 ? "value" : "comma_or_end";
  }

  #endString(to: number): void {
    this.#within = "between";
    const text = this.#escaped ? this.#unescaped() : this.#raw;
    if (this.#next === "name" || this.#next === "name_or_end") {
      this.#next = "colon";
      this.#meets.named(text);
    } else {
      this.#valueEnded();
      this.#meets.valued(text, this.#from, to);
    }
  }

  #unescaped(): string {
    return this.#raw.replace(/\\(?:u([0-9a-fA-F]{4})|([\s\S]))/g, (written, hex: string | undefined, one: string) => {
      if (hex !== undefined) return String.fromCharCode(Number.parseInt(hex, 16));
      if (one === '"' || one === "\\" || one === "/") return one;
      const meant = ESCAPES[one];
      if (meant !== undefined) return meant;
      // A string that was cut may end within an escape.
      if (!this.#cut) this.broken = true;
      return written;
    });
  }

  #endWord(to: number): void {
    this.#within = "between";
    const word = this.#raw;
    let value: JsonValue;
    if (word === "null") value = null;
    else if (word === "true" || word === "false") value = word === "true";
    else if (NUMBER.test(word)) value = numberOf(word);
    else if (this.#cut && /^-?\d/.test(word)) value = word;
    else {
      this.broken = true;
      return;
    }
    this.#valueEnded();
    this.#meets.valued(value, this.#from, to);
  }
}
