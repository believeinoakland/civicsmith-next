// What a content holds and does not paint: the text it states for those who cannot see it, remarks, words given to an
// operator no reader knows, the names of what it uses. Found and taken out in place, so that all else stays as it was.

import type { PdfValue } from "@civicsmith/found-formats-pdf";
import { bytesOf, concat, inflatedTo, latin1 } from "../platform.ts";
import { Room, unproven } from "../refusal.ts";
import type { LeftOuts, Passages } from "../words.ts";
import { copyOf, type Dict, dict, list, name, nameOf, text, valueText } from "./graph.ts";
import type { Names } from "./names.ts";
import { saidIn, tellsPacked } from "./said.ts";
import { type Operation, operations, type Span } from "./syntax.ts";

const KNOWN = new Set(
  (
    "b B b* B* BDC BI BMC BT BX c cm CS cs d d0 d1 Do DP EMC ET EX f F f* G g gs h i j J K k l m M MP n q Q re RG rg ri s " +
    "S SC sc SCN scn sh T* Tc Td TD Tf Tj TJ TL Tm Tr Ts Tw Tz v w W W* y ' \""
  ).split(" "),
);
/** By the operators that show text, which of their operands they show. */
const SHOWN: Readonly<Record<string, number>> = { Tj: 0, TJ: 0, "'": 0, '"': 2 };

/** What is gathered of one content before it is written again may weigh, and what each part does beside its letters. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const GATHERED_MOST = 16 * 1024 * 1024;
const GATHERED = 64;

/** The keys under which a file states a text for those who cannot see it. */
export const DESCRIBES: readonly string[] = ["ActualText", "Alt", "E"];

/** A content without what it holds unseen of the passages removed, and without any text that it states for those who
 *  cannot see it, which no reader of ours gives and nobody could mark; or `null` where it holds none of them. What it lost
 *  is told to `leftOut`. */
export async function scrubbed(
  plain: Uint8Array,
  passages: Passages,
  names: Names,
  leftOut: LeftOuts = new Set(),
): Promise<Uint8Array | null> {
  // One that is packed once more paints nothing.
  if (await tellsPacked(plain, passages)) throw unproven("still_hidden");
  const remarks: Span[] = [];
  const strays: string[] = [];
  // What is gathered of a content, by its weight.
  const room = new Room(GATHERED_MOST);
  for (const { op } of operations(plain, remarks)) {
    if (op === "" || KNOWN.has(op)) continue;
    room.take(GATHERED + op.length);
    strays.push(op);
  }
  const said = (s: Span): string => {
    room.take(GATHERED + s.to - s.from);
    return latin1(plain, s.from, s.to);
  };
  const remarked = remarks.length > 0 && passages.inHidden(remarks.map(said).join(" "));
  const stray = strays.length > 0 && passages.inHidden(strays.join(" "));

  const edits: { readonly from: number; readonly to: number; readonly with: string }[] = [];
  const edit = (from: number, to: number, instead: string): void => {
    room.take(GATHERED + instead.length);
    edits.push({ from, to, with: instead });
  };
  let next = 0;
  for (const o of operations(plain)) {
    if (remarked)
      for (; next < remarks.length && remarks[next]!.from < o.from; next++)
        edit(remarks[next]!.from, remarks[next]!.to, "");
    let within = false;
    for (; next < remarks.length && remarks[next]!.from < o.to; next++) within = true;
    if (o.op === "BI") {
      if (await inlineTells(o, plain, passages)) throw unproven("still_hidden");
      continue;
    }
    if (stray && !KNOWN.has(o.op)) {
      edit(o.from, o.to, "");
      continue;
    }
    const args = o.args.map((v, i) =>
      Object.hasOwn(SHOWN, o.op) && SHOWN[o.op] === i
        ? unshown(v, o.op, passages, names, leftOut)
        : unseen(v, passages, names, leftOut),
    );
    if ((within && remarked) || args.some((v, i) => v !== o.args[i]))
      edit(o.from, o.to, `${args.map((v) => valueText(v, () => null)).join(" ")} ${o.op}`);
  }
  if (remarked) for (; next < remarks.length; next++) edit(remarks[next]!.from, remarks[next]!.to, "");
  if (!edits.length) return null;
  if (remarked || stray) leftOut.add("hidden_words");
  const out: Uint8Array[] = [];
  let at = 0;
  for (const e of edits) {
    out.push(plain.subarray(at, e.from), bytesOf(e.with));
    at = e.to;
  }
  out.push(plain.subarray(at));
  return concat(out);
}

// Whether a picture written into a content repeats a passage, in its entries or in its points as they are stored.
async function inlineTells(o: Operation, plain: Uint8Array, passages: Passages): Promise<boolean> {
  if (passages.inBytes(plain.subarray(o.from, o.to))) return true;
  const filter = o.args.findIndex((v) => /^F(?:ilter)?$/.test(nameOf(v) ?? ""));
  const said = o.args[filter + 1];
  const filters = (said !== null && typeof said === "object" && said?.t === "arr" ? said.items : [said]).map(nameOf);
  if (filter < 0 || o.data === undefined) return false;
  let data: Uint8Array | null = plain.subarray(o.data, o.to - 2);
  for (const one of filters) {
    if (/^A(?:Hx|SCIIHexDecode)$/.test(one ?? "")) data = fromHex(data);
    else if (/^Fl(?:ateDecode)?$/.test(one ?? "")) data = await inflatedTo(data, INLINE_MOST);
    else return false;
    if (data === null) return false;
    if (passages.inBytes(data)) return true;
  }
  return false;
}
/** What a picture written into a content comes to at most: the format asks that it be small. */
const INLINE_MOST = 4 * 1024 * 1024;

function fromHex(data: Uint8Array): Uint8Array {
  const digits = latin1(data)
    .replace(/>[\s\S]*$/, "")
    .replace(/[^0-9A-Fa-f]/g, "");
  return Uint8Array.from({ length: digits.length >> 1 }, (_, i) => Number.parseInt(digits.slice(2 * i, 2 * i + 2), 16));
}

// The operand that an operator shows: what it shows is not looked at, and all else in it is.
function unshown(v: PdfValue, op: string, passages: Passages, names: Names, leftOut: LeftOuts): PdfValue {
  const isText = (x: PdfValue): boolean => x !== null && typeof x === "object" && x.t === "str";
  if (op !== "TJ") return isText(v) ? v : unseen(v, passages, names, leftOut);
  if (v === null || typeof v !== "object" || v.t !== "arr") return unseen(v, passages, names, leftOut);
  const items = v.items.map((x) => (isText(x) ? x : unseen(x, passages, names, leftOut)));
  return items.some((x, i) => x !== v.items[i]) ? list(items) : v;
}

// An operand without what it repeats and what describes the page, itself where it has neither.
function unseen(v: PdfValue, passages: Passages, names: Names, leftOut: LeftOuts): PdfValue {
  if (v === null || typeof v !== "object") return v;
  switch (v.t) {
    case "name": {
      const to = names.of(v.v);
      if (to !== v.v) leftOut.add("hidden_words");
      return to === v.v ? v : name(to);
    }
    case "str":
      if (!passages.inHidden(saidIn(v, ""))) return v;
      leftOut.add("hidden_words");
      return text(new Uint8Array(0));
    case "arr": {
      const items = v.items.map((x) => unseen(x, passages, names, leftOut));
      return items.some((x, i) => x !== v.items[i]) ? list(items) : v;
    }
    case "dict": {
      const out: Dict = copyOf({});
      let changed = false;
      for (const [k, x] of Object.entries(v.map)) {
        // An empty text for those who cannot see the page would say that it holds nothing there.
        if (DESCRIBES.includes(k)) {
          leftOut.add("text_descriptions");
          changed = true;
          continue;
        }
        const [key, left] = [names.of(k), unseen(x, passages, names, leftOut)];
        if (key !== k) leftOut.add("hidden_words");
        changed ||= key !== k || left !== x;
        out[key] = left;
      }
      return changed ? dict(out) : v;
    }
    default:
      return v;
  }
}
