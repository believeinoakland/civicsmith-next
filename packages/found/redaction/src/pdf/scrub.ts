// What a content holds and does not paint: the text it states for those who cannot see it, remarks, words given to an
// operator no reader knows, the names of what it uses. Found and taken out in place, so that all else stays as it was.

import type { PdfValue } from "@civicsmith/found-formats-pdf";
import { bytesOf, concat, latin1 } from "../platform.ts";
import { Room, unproven } from "../refusal.ts";
import type { Passages } from "../words.ts";
import { copyOf, type Dict, dict, list, name, text, textOf, valueText } from "./graph.ts";
import type { Names } from "./names.ts";
import { type Operation, operations, type Span } from "./syntax.ts";

const KNOWN = new Set(
  (
    "b B b* B* BDC BI BMC BT BX c cm CS cs d d0 d1 Do DP EMC ET EX f F f* G g gs h i j J K k l m M MP n q Q re RG rg ri s " +
    "S SC sc SCN scn sh T* Tc Td TD Tf Tj TJ TL Tm Tr Ts Tw Tz v w W W* y ' \""
  ).split(" "),
);
const SHOWS = /^(?:T[jJ]|['"])$/;

/** What is gathered of one content before it is written again may weigh, and what each part does beside its letters. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const GATHERED_MOST = 16 * 1024 * 1024;
const GATHERED = 64;

/** The keys under which a file states a text for those who cannot see it. */
export const DESCRIBES: readonly string[] = ["ActualText", "Alt", "E"];

/** A content without what it holds unseen of the passages removed, or `null` where it holds nothing of them. */
export function scrubbed(plain: Uint8Array, passages: Passages, names: Names): Uint8Array | null {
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
      if (passages.inBytes(plain.subarray(o.from, o.to))) throw unproven("still_hidden");
      continue;
    }
    if (stray && !KNOWN.has(o.op)) {
      edit(o.from, o.to, "");
      continue;
    }
    const args = o.args.map((v) => unseen(v, o, passages, names));
    if ((within && remarked) || args.some((v, i) => v !== o.args[i]))
      edit(o.from, o.to, `${args.map((v) => valueText(v, () => null)).join(" ")} ${o.op}`);
  }
  if (remarked) for (; next < remarks.length; next++) edit(remarks[next]!.from, remarks[next]!.to, "");
  if (!edits.length) return null;
  const out: Uint8Array[] = [];
  let at = 0;
  for (const e of edits) {
    out.push(plain.subarray(at, e.from), bytesOf(e.with));
    at = e.to;
  }
  out.push(plain.subarray(at));
  return concat(out);
}

// An operand without what it repeats, itself where it repeats nothing. What a showing operator shows is not looked at.
function unseen(v: PdfValue, o: Operation, passages: Passages, names: Names, depth = 0): PdfValue {
  if (v === null || typeof v !== "object") return v;
  switch (v.t) {
    case "name": {
      const to = names.of(v.v);
      return to === v.v ? v : name(to);
    }
    case "str":
      if (SHOWS.test(o.op) && depth < 2) return v;
      return passages.inHidden(textOf(v) ?? "") ? text(new Uint8Array(0)) : v;
    case "arr": {
      const items = v.items.map((x) => unseen(x, o, passages, names, depth + 1));
      return items.some((x, i) => x !== v.items[i]) ? list(items) : v;
    }
    case "dict": {
      const out: Dict = copyOf({});
      let changed = false;
      for (const [k, x] of Object.entries(v.map)) {
        const [key, left] = [names.of(k), unseen(x, o, passages, names, depth + 2)];
        changed ||= key !== k || left !== x;
        // An empty text for those who cannot see the page would say that it holds nothing there.
        if (left === x || !DESCRIBES.includes(k)) out[key] = left;
      }
      return changed ? dict(out) : v;
    }
    default:
      return v;
  }
}
