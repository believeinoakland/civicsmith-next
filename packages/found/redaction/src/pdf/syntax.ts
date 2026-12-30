// A content stream as its operations: each operator with its operands and where it stands, so that an operation that is
// not changed is written as it was.

import type { PdfValue } from "@civicsmith/found-formats-pdf";
import { Room } from "../refusal.ts";

/** One operation. `data` is where an inline image's samples begin, whose operands are its dictionary's. */
export interface Operation {
  readonly op: string;
  readonly args: readonly PdfValue[];
  readonly from: number;
  readonly to: number;
  readonly data?: number;
}

/** A stretch of a content's bytes. */
export interface Span {
  readonly from: number;
  readonly to: number;
}

const WHITE = new Set([0, 9, 10, 12, 13, 32]);
const DELIMITER = new Set([..."()<>[]{}/%"].map((c) => c.charCodeAt(0)));
const regular = (c: number): boolean => !WHITE.has(c) && !DELIMITER.has(c);
const hexOf = (c: number): number =>
  c >= 48 && c <= 57 ? c - 48 : c >= 65 && c <= 70 ? c - 55 : c >= 97 && c <= 102 ? c - 87 : -1;

/** What the operands of one operation may weigh, and what each weighs beside its bytes. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const OPERANDS_MOST = 16 * 1024 * 1024;
const OPERAND = 64;
/** What a byte of a text weighs while the text is read. */
const TEXT_BYTE = 12;

type Token = { readonly value: PdfValue } | { readonly word: string };

class Reader {
  at = 0;
  readonly d: Uint8Array;
  private readonly remarks: Span[] | null;
  private readonly remarked = new Room(OPERANDS_MOST);
  private room = new Room(OPERANDS_MOST);
  constructor(d: Uint8Array, remarks: Span[] | null) {
    this.d = d;
    this.remarks = remarks;
  }

  /** Begins another operation. */
  next(): void {
    this.room = new Room(OPERANDS_MOST);
  }

  /** Passes white space and comments; answers whether anything is left. */
  more(): boolean {
    const { d } = this;
    while (this.at < d.length) {
      const c = d[this.at]!;
      if (WHITE.has(c)) this.at++;
      else if (c === 37) {
        const from = this.at;
        while (this.at < d.length && d[this.at] !== 10 && d[this.at] !== 13) this.at++;
        if (this.remarks === null) continue;
        this.remarked.take(OPERAND);
        this.remarks.push({ from, to: this.at });
      } else return true;
    }
    return false;
  }

  /** The next value or operator; a stray delimiter is a word of its own. */
  token(depth = 0): Token {
    const { d } = this;
    const c = d[this.at]!;
    this.room.take(OPERAND);
    if (c === 47) return { value: { t: "name", v: this.name() } };
    if (c === 40) return { value: { t: "str", raw: this.literal(), v: "" } };
    if (c === 60 && d[this.at + 1] !== 60) return { value: { t: "str", raw: this.hex(), v: "" } };
    if ((c === 60 || c === 91) && depth < 64) {
      const close = c === 60 ? ">>" : "]";
      this.at += c === 60 ? 2 : 1;
      const items: PdfValue[] = [];
      while (this.more()) {
        if (d[this.at] === close.charCodeAt(0)) {
          this.at += close.length;
          break;
        }
        const t = this.token(depth + 1);
        items.push("value" in t ? t.value : null);
      }
      if (c === 91) return { value: { t: "arr", items } };
      const map = Object.create(null) as Record<string, PdfValue>;
      for (let i = 0; i + 1 < items.length; i += 2) {
        const k = items[i];
        if (k !== null && typeof k === "object" && k?.t === "name") map[k.v] = items[i + 1] ?? null;
      }
      return { value: { t: "dict", map } };
    }
    if (!regular(c)) {
      this.at++;
      return { word: String.fromCharCode(c) };
    }
    const from = this.at;
    while (this.at < d.length && regular(d[this.at]!)) this.at++;
    const word = String.fromCharCode(...d.subarray(from, Math.min(this.at, from + 256)));
    if (/^[+-]*(?:\d+\.?\d*|\.\d+)(?:-\d*)?$/.test(word))
      return { value: Number.parseFloat(word.replace(/^[+-]*(?=[+-])/, "")) };
    if (word === "true" || word === "false") return { value: word === "true" };
    return word === "null" ? { value: null } : { word };
  }

  private name(): string {
    const { d } = this;
    let s = "";
    this.at++;
    while (this.at < d.length && regular(d[this.at]!)) {
      const [a, b] = [hexOf(d[this.at + 1] ?? 0), hexOf(d[this.at + 2] ?? 0)];
      if (d[this.at] === 35 && a >= 0 && b >= 0) {
        s += String.fromCharCode(a * 16 + b);
        this.at += 3;
      } else s += String.fromCharCode(d[this.at++]!);
    }
    return s;
  }

  private hex(): Uint8Array {
    const { d } = this;
    const digits: number[] = [];
    for (this.at++; this.at < d.length && d[this.at] !== 62; this.at++) {
      const h = hexOf(d[this.at]!);
      if (h < 0) continue;
      this.room.take(TEXT_BYTE);
      digits.push(h);
    }
    this.at++;
    if (digits.length % 2) digits.push(0);
    return Uint8Array.from({ length: digits.length / 2 }, (_, i) => digits[2 * i]! * 16 + digits[2 * i + 1]!);
  }

  private literal(): Uint8Array {
    const { d } = this;
    const out: number[] = [];
    let depth = 1;
    for (this.at++; this.at < d.length; ) {
      let c = d[this.at++]!;
      if (c === 40) depth++;
      else if (c === 41 && --depth === 0) break;
      else if (c === 13) {
        if (d[this.at] === 10) this.at++;
        c = 10;
      } else if (c === 92) {
        c = d[this.at++] ?? 0;
        if (c >= 48 && c <= 55) {
          let v = c - 48;
          for (let k = 0; k < 2 && d[this.at]! >= 48 && d[this.at]! <= 55; k++) v = v * 8 + d[this.at++]! - 48;
          c = v & 255;
        } else if (c === 13 || c === 10) {
          if (c === 13 && d[this.at] === 10) this.at++;
          continue;
        } else c = ({ 110: 10, 114: 13, 116: 9, 98: 8, 102: 12 } as Record<number, number>)[c] ?? c;
      }
      this.room.take(TEXT_BYTE);
      out.push(c);
    }
    return Uint8Array.from(out);
  }

  /** Passes an inline image's samples, which `ID` begins and `EI` ends. */
  samples(): void {
    const { d } = this;
    this.at++;
    for (; this.at < d.length; this.at++) {
      if (d[this.at] !== 69 || d[this.at + 1] !== 73 || !WHITE.has(d[this.at - 1]!)) continue;
      const after = d[this.at + 2];
      // Samples may hold the two letters by chance: what follows an end is text.
      if (after !== undefined && !WHITE.has(after)) continue;
      const next = d.subarray(this.at + 2, this.at + 12);
      if (next.some((c) => c > 126 || (c < 32 && !WHITE.has(c)))) continue;
      this.at += 2;
      return;
    }
  }
}

/** The operations of a content stream, in order, its remarks added to `remarks`, if given, as they are passed. Operands no operator
 *  follows end it as an operation of no name. */
export function* operations(d: Uint8Array, remarks: Span[] | null = null): Generator<Operation> {
  const r = new Reader(d, remarks);
  let args: PdfValue[] = [];
  let from = -1;
  while (r.more()) {
    if (from < 0) from = r.at;
    const t = r.token();
    if ("value" in t) {
      args.push(t.value);
      continue;
    }
    if (t.word === "BI") {
      const map: PdfValue[] = [];
      while (r.more()) {
        const e = r.token();
        if ("value" in e) map.push(e.value);
        else if (e.word === "ID") break;
      }
      const data = r.at + 1;
      r.samples();
      yield { op: "BI", args: map, from, to: r.at, data };
    } else yield { op: t.word, args, from, to: r.at };
    args = [];
    from = -1;
    r.next();
  }
  if (args.length) yield { op: "", args, from, to: d.length };
}
