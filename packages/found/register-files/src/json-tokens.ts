// The tokens of JSON, one value after another, from slices cut anywhere. All that is carried is plain data.

import type { JsonValue } from "@civicsmith/found-jurisdictions";
import { RECORD_CHARS_MAX } from "./limits.ts";

/** What meets the tokens. `at` counts characters from the text's start; where a thing ends is the character after it.
 *  An answer of `false` stops the reading there. */
export interface JsonMeets {
  opened(isList: boolean, at: number): boolean;
  closed(at: number): boolean;
  named(name: string, at: number): boolean;
  valued(value: JsonValue, from: number, to: number): boolean;
}

/** Between two things: what is open, from the outermost in, a list as "1" and an object as "0"; what may stand next; and
 *  the line. */
export type JsonPlace = {
  readonly open: string;
  readonly next: "value" | "value_or_end" | "name" | "name_or_end" | "colon" | "comma_or_end";
  readonly line: number;
  readonly afterReturn: boolean;
};

export type TokenState = {
  at: number;
  open: string;
  next: JsonPlace["next"];
  line: number;
  afterReturn: boolean;
  /** Whether what was read so far is no JSON. Nothing more is told once it is so. */
  isBroken: boolean;
  // What the reader is in the midst of: where it began, on which line, its characters, whether some were passed by, and
  // whether an escape stands among them.
  within: "between" | "string" | "escape" | "word";
  from: number;
  fromLine: number;
  raw: string;
  isCut: boolean;
  isEscaped: boolean;
};

/** How deep JSON may nest and still be read as such: a value that deep could not be written out again. */
const DEPTH_MAX = 1000;
const QUOTE = 34;
const BACKSLASH = 92;
const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
const ESCAPES: Readonly<Record<string, string>> = { b: "\b", f: "\f", n: "\n", r: "\r", t: "\t" };

const isSpace = (code: number): boolean => code === 32 || code === 10 || code === 13 || code === 9;
/** Blanks, `,`, `:`, brackets, braces and a quotation mark. */
const endsWord = (code: number): boolean =>
  isSpace(code) ||
  code === 44 ||
  code === 58 ||
  code === 91 ||
  code === 93 ||
  code === 123 ||
  code === 125 ||
  code === QUOTE;

/** A number as its digits stand: as a number where that writes the same digits, and else as their text. */
function numberOf(digits: string): JsonValue {
  const number = Number(digits);
  return String(number) === digits ? number : digits;
}

export class JsonTokens {
  readonly #meets: JsonMeets;
  readonly #s: TokenState;

  constructor(meets: JsonMeets, from: TokenState | (JsonPlace & { readonly at: number }) | null) {
    this.#meets = meets;
    this.#s = {
      at: 0,
      open: "",
      next: "value",
      line: 1,
      afterReturn: false,
      isBroken: false,
      within: "between",
      from: 0,
      fromLine: 1,
      raw: "",
      isCut: false,
      isEscaped: false,
      ...from,
    };
  }

  get state(): TokenState {
    return this.#s;
  }

  get place(): JsonPlace {
    const { open, next, line, afterReturn } = this.#s;
    return { open, next, line, afterReturn };
  }

  push(slice: string): void {
    const s = this.#s;
    const base = s.at;
    let i = 0;
    let goesOn = true;
    while (i < slice.length && goesOn && !s.isBroken) {
      const code = slice.charCodeAt(i);
      if (s.within === "string") {
        const start = i;
        while (i < slice.length && slice.charCodeAt(i) !== QUOTE && slice.charCodeAt(i) !== BACKSLASH) i++;
        this.#gather(slice, start, i);
        if (i === slice.length) break;
        if (slice.charCodeAt(i) === QUOTE) goesOn = this.#endString(base + i + 1);
        else {
          this.#gather(slice, i, i + 1);
          s.isEscaped = true;
          s.within = "escape";
        }
        i++;
      } else if (s.within === "escape") {
        this.#gather(slice, i, i + 1);
        s.within = "string";
        i++;
      } else if (s.within === "word") {
        const start = i;
        while (i < slice.length && !endsWord(slice.charCodeAt(i))) i++;
        this.#gather(slice, start, i);
        if (i < slice.length) goesOn = this.#endWord(base + i);
      } else if (isSpace(code)) {
        if (code === 13 || (code === 10 && !s.afterReturn)) s.line++;
        s.afterReturn = code === 13;
        i++;
      } else {
        s.afterReturn = false;
        const met = this.#meet(code, base + i);
        // A word's first character is taken with the rest of it.
        if (met !== "word") i++;
        goesOn = met !== "stop";
      }
    }
    s.at = base + slice.length;
  }

  /** Ends the text, and says whether it ended whole. */
  end(): boolean {
    const s = this.#s;
    if (s.within === "word") this.#endWord(s.at);
    return !s.isBroken && s.within === "between" && s.open === "";
  }

  #gather(slice: string, from: number, to: number): void {
    const s = this.#s;
    const room = RECORD_CHARS_MAX - s.raw.length;
    if (to - from > room) s.isCut = true;
    if (room > 0 && to > from) s.raw += slice.slice(from, Math.min(to, from + room));
  }

  #begin(within: "string" | "word", at: number): void {
    const s = this.#s;
    s.within = within;
    s.from = at;
    s.fromLine = s.line;
    s.raw = "";
    s.isCut = false;
    s.isEscaped = false;
  }

  /** Takes one character that stands between things. */
  #meet(code: number, at: number): "on" | "stop" | "word" {
    const s = this.#s;
    const takesValue = s.next === "value" || s.next === "value_or_end";
    if (code === QUOTE && (takesValue || s.next === "name" || s.next === "name_or_end")) this.#begin("string", at);
    else if (code === 123 || code === 91) return this.#open(code === 91, takesValue, at) ? "on" : "stop";
    else if (code === 125 || code === 93) return this.#close(code === 93, at) ? "on" : "stop";
    else if (code === 44 && s.next === "comma_or_end") s.next = s.open.endsWith("1") ? "value" : "name";
    else if (code === 58 && s.next === "colon") s.next = "value";
    else if (code !== QUOTE && code !== 44 && code !== 58 && takesValue) {
      this.#begin("word", at);
      return "word";
    } else s.isBroken = true;
    return "on";
  }

  #open(isList: boolean, takesValue: boolean, at: number): boolean {
    const s = this.#s;
    if (!takesValue || s.open.length >= DEPTH_MAX) {
      s.isBroken = true;
      return false;
    }
    s.open += isList ? "1" : "0";
    s.next = isList ? "value_or_end" : "name_or_end";
    return this.#meets.opened(isList, at);
  }

  #close(isList: boolean, at: number): boolean {
    const s = this.#s;
    const mayEnd = s.next === "comma_or_end" || s.next === (isList ? "value_or_end" : "name_or_end");
    if (!s.open.endsWith(isList ? "1" : "0") || !mayEnd) {
      s.isBroken = true;
      return false;
    }
    s.open = s.open.slice(0, -1);
    this.#valueEnded();
    return this.#meets.closed(at + 1);
  }

  #valueEnded(): void {
    this.#s.next = this.#s.open === "" ? "value" : "comma_or_end";
  }

  #endString(to: number): boolean {
    const s = this.#s;
    s.within = "between";
    const text = s.isEscaped ? this.#unescaped() : s.raw;
    s.raw = "";
    if (s.next === "name" || s.next === "name_or_end") {
      s.next = "colon";
      return this.#meets.named(text, to);
    }
    this.#valueEnded();
    return this.#meets.valued(text, s.from, to);
  }

  #unescaped(): string {
    const s = this.#s;
    return s.raw.replace(/\\(?:u([0-9a-fA-F]{4})|([\s\S]))/g, (written, hex: string | undefined, one: string) => {
      if (hex !== undefined) return String.fromCharCode(Number.parseInt(hex, 16));
      if (one === '"' || one === "\\" || one === "/") return one;
      const meant = ESCAPES[one];
      if (meant !== undefined) return meant;
      // A string that was cut may end within an escape.
      if (!s.isCut) s.isBroken = true;
      return written;
    });
  }

  #endWord(to: number): boolean {
    const s = this.#s;
    s.within = "between";
    const word = s.raw;
    s.raw = "";
    let value: JsonValue;
    if (word === "null") value = null;
    else if (word === "true" || word === "false") value = word === "true";
    else if (NUMBER.test(word)) value = numberOf(word);
    else if (s.isCut && /^-?\d/.test(word)) value = word;
    else {
      s.isBroken = true;
      return false;
    }
    this.#valueEnded();
    return this.#meets.valued(value, s.from, to);
  }
}
