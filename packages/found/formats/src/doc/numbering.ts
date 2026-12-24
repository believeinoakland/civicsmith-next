// The lists of a Word file, for the numbers it gives their paragraphs: how each level counts and how its number is
// written. The counting is the newer format's, whose lists are the same.

import { Numbering } from "../docx/numbering.ts";
import { codePageDecoder } from "../ole/text.ts";
import type { Fib } from "./fib.ts";
import type { Streams } from "./streams.ts";

type Level = NonNullable<Parameters<ReturnType<Numbering["addAbstract"]>["levels"]["set"]>[1]>;

/** How a count is written, by Word's numbers for it, in the newer format's words; any other is not read. */
const FORMATS: ReadonlyMap<number, string> = new Map([
  [0, "decimal"],
  [1, "upperRoman"],
  [2, "lowerRoman"],
  [3, "upperLetter"],
  [4, "lowerLetter"],
  [22, "decimalZero"],
  [23, "bullet"],
  [255, "none"],
]);

const LIST_BYTES = 28;
const LEVEL_BYTES = 28;
const USE_BYTES = 16;

/** Bytes taken in order; `short` once more was asked for than there is. */
class Taker {
  short = false;
  at = 0;
  private readonly b: Uint8Array;
  private readonly v: DataView;
  constructor(b: Uint8Array) {
    this.b = b;
    this.v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  }
  take(n: number): DataView {
    if (this.short || this.at + n > this.b.length) {
      this.short = true;
      return new DataView(new ArrayBuffer(n));
    }
    const taken = new DataView(this.v.buffer, this.v.byteOffset + this.at, n);
    this.at += n;
    return taken;
  }
}

function levelOf(from: Taker): Level {
  const head = from.take(LEVEL_BYTES);
  const flags = head.getUint8(5);
  from.take(head.getUint8(25) + head.getUint8(24));
  const words = from.take(2 * from.take(2).getUint16(0, true));
  const text = codePageDecoder(1200).decode(new Uint8Array(words.buffer, words.byteOffset, words.byteLength));
  return {
    start: head.getInt32(0, true),
    format: FORMATS.get(head.getUint8(4)) ?? "unread",
    // A number under nine stands for the count of a level.
    text: Array.from(text, (c) => (c.charCodeAt(0) < 9 ? `%${c.charCodeAt(0) + 1}` : c)).join(""),
    restart: (flags & 8) !== 0 ? head.getUint8(26) : null,
    figures: (flags & 4) !== 0,
    style: null,
  };
}

/** The lists of a file; null for one that has none, or whose lists could not be read, which is stated. */
export async function numberingOf(streams: Streams, fib: Fib): Promise<Numbering | null> {
  const lists = fib.at("lists");
  const uses = await streams.table(fib, "listUses");
  // The levels stand after the lists, in no table's length.
  const table = await streams.tableOnward(fib, "lists");
  if (table === null || uses === null || lists.length < 2) return null;
  const from = new Taker(table);
  const numbering = new Numbering();
  const heads = Array.from({ length: Math.min(from.take(2).getUint16(0, true), table.length / LIST_BYTES) }, () =>
    from.take(LIST_BYTES),
  );
  for (const head of heads) {
    const { levels } = numbering.addAbstract(String(head.getInt32(0, true)));
    const simple = (head.getUint8(26) & 1) !== 0;
    for (let n = 0; n < (simple ? 1 : 9) && !from.short; n++) levels.set(n, levelOf(from));
  }
  const used = new Taker(uses);
  const count = Math.min(used.take(4).getUint32(0, true), uses.length / USE_BYTES);
  const made = Array.from({ length: count }, (_, i) => {
    const use = used.take(USE_BYTES);
    const list = numbering.addList(String(i + 1));
    list.abstract = String(use.getInt32(0, true));
    return { list, changes: use.getUint8(12) };
  });
  for (const { list, changes } of made) {
    if (used.short) break;
    used.take(4);
    for (let k = 0; k < changes && !used.short; k++) {
      const change = used.take(8);
      const flags = change.getUint8(4);
      const start = (flags & 0x10) !== 0 && (flags & 0x20) === 0 ? change.getInt32(0, true) : null;
      const level = (flags & 0x20) !== 0 ? levelOf(used) : null;
      list.overrides.set(flags & 0xf, {
        start: start ?? ((flags & 0x10) !== 0 ? (level?.start ?? null) : null),
        level,
      });
    }
  }
  if (!from.short && !used.short) return numbering;
  streams.broken(fib.tables, false);
  return null;
}
