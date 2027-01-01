// What a PDF says that no page shows, and by which whoever gave or wrote it is often named: its bookmarks, its
// descriptions for those who can't see a page, and the names its maker gave fields, layers and places. None of it is in a
// copy, whatever it says; where the file needs a name there, a number stands for it. `found/redaction` leaves out the
// same (its `src/pdf/kept.ts`), by a table of what may stay, for which it holds all of a file.

import type { PdfStream, PdfValue } from "../../contract.ts";
import { latin1 } from "../bytes.ts";
import { utf8 } from "../platform.ts";
import { refusedAt } from "../refusal.ts";
import { isLocal } from "./places.ts";

type Dict = Readonly<Record<string, PdfValue>>;
type Held = PdfValue | PdfStream | undefined;
/** What a value is, through the object that it names. */
export type At = (v: PdfValue | undefined) => Held;

const isA = <T extends "str" | "name" | "arr" | "dict">(v: Held, t: T): v is Extract<PdfValue, { readonly t: T }> =>
  v !== null && v !== undefined && typeof v === "object" && v.t === t;
const nameOf = (v: Held): string | null => (isA(v, "name") ? v.v : null);

/** What the catalog says of the file, or has done as it is opened. A file that is attached refuses the copy by itself. */
const OF_FILE = new Set("Outlines Threads OpenAction SpiderInfo Legal Collection".split(" "));
/** Keys whose text describes, or names, and is no part of a page, whatever holds them: descriptions; what a file says of
 *  itself, which a picture or a page that was put in brings along; where a file lay; and what a field held at first. */
const DESCRIBING = new Set(
  (
    "ActualText Alt E TU TM Subj NM Summary Title Author Subject Keywords Creator Producer CreationDate ModDate " +
    "F UF DOS Mac Unix Desc DV"
  ).split(" "),
);
/** What a field that no page shows holds, or a comment that is hidden. */
const HELD = new Set("V DV RV Contents RC AP MK Opt".split(" "));
/** The annotations whose words a reader opens as a note; of any other they only describe it. */
const SAYS_WORDS = new Set(
  "Text FreeText Line Square Circle Polygon PolyLine Highlight Underline Squiggly StrikeOut Stamp Caret Ink Popup Redact".split(
    " ",
  ),
);
/** What runs a program, sends, leads to another file by where that lay, or calls a field by its name. One that plays
 *  refuses the copy by itself. */
const ACTIONS = new Set("JavaScript Launch GoToR GoToE Thread SubmitForm ImportData ResetForm Hide".split(" "));
const FIELD = /^Field-\d+-\d+$/;
const LAYER = /^Layer-\d+-\d+$/;

/** Where each name leads that a link may have for a place: a list, by what stands for its name. */
export type Aims = ReadonlyMap<string, PdfValue>;
/** The most names gone through; past that the file is too large. Each is held. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const AIMS_MOST = 100_000;

const keyOf = (v: Held): string | null => (isA(v, "str") ? `(${latin1(v.raw)}` : isA(v, "name") ? `/${v.v}` : null);

/** Every named place of a file, from its catalog. */
export function aimsOf(root: Dict, at: At): Aims {
  const aims = new Map<string, PdfValue>();
  let met = 0;
  const count = (): void => {
    if (++met > AIMS_MOST) throw refusedAt("document-too-large", "pdf-named-places");
  };
  const add = (key: string | null, to: PdfValue | undefined): void => {
    count();
    const held = at(to);
    const aim = isA(held, "dict") ? at(held.map.D) : held;
    if (key !== null && isA(aim, "arr") && !aims.has(key)) aims.set(key, aim);
  };
  const old = at(root.Dests);
  if (isA(old, "dict")) for (const [k, to] of Object.entries(old.map)) add(`/${k}`, to);
  const names = at(root.Names);
  const waiting: (PdfValue | undefined)[] = [isA(names, "dict") ? names.map.Dests : undefined];
  while (waiting.length > 0) {
    count();
    const node = at(waiting.pop());
    if (!isA(node, "dict")) continue;
    const named = at(node.map.Names);
    if (isA(named, "arr"))
      for (let i = 0; i + 1 < named.items.length; i += 2) add(keyOf(at(named.items[i])), named.items[i + 1]);
    const kids = at(node.map.Kids);
    if (isA(kids, "arr")) for (const kid of kids.items) waiting.push(kid);
  }
  return aims;
}

/** What is known of a dictionary whose keys are looked at. */
export interface Holder {
  readonly map: Dict;
  readonly isRoot: boolean;
  readonly isAnnot: boolean;
  /** Whether it is a field, or a comment, that no page shows. */
  readonly isHidden: () => boolean;
  readonly at: At;
  readonly aims: Aims;
  /** A number that no other name of the copy is made of, the same each time the dictionary is rewritten. */
  readonly number: () => string;
}

const textOf = (s: string): PdfValue => ({ t: "str", raw: utf8(s) });
const isPage = ({ map }: Holder): boolean => nameOf(map.Type) === "Page";
/** Whether it is a part of the file's structure: its kind, and the part it stands in. */
const isPart = ({ map, isAnnot, at }: Holder): boolean =>
  !isAnnot && map.FT === undefined && isA(map.S, "name") && isA(at(map.P), "dict");

const isBarred = (v: Held, at: At): boolean => {
  if (isA(v, "dict")) {
    const does = nameOf(at(v.map.S));
    const address = does === "URI" ? at(v.map.URI) : undefined;
    return ACTIONS.has(does ?? "") || (isA(address, "str") && isLocal(latin1(address.raw)));
  }
  return isA(v, "arr") && v.items.some((one) => isBarred(at(one), at));
};

/** What stands under `k` in the copy: `x` itself, another in its place, or undefined where nothing does. */
export function seenOf(holder: Holder, k: string, x: PdfValue): PdfValue | undefined {
  const { map, isRoot, isAnnot, at, aims } = holder;
  if (isRoot && OF_FILE.has(k)) return undefined;
  // TeX says of each picture from which file it was put in, and what that file says of itself.
  if (k.startsWith("PTEX.")) return undefined;
  if (HELD.has(k) && holder.isHidden()) return undefined;
  if (DESCRIBING.has(k)) return isA(at(x), "str") ? undefined : x;
  const sub = nameOf(at(map.Subtype));
  switch (k) {
    case "JS": {
      const held = at(x);
      return isA(held, "str") || (held !== null && typeof held === "object" && held.t === "stream") ? undefined : x;
    }
    case "Base": {
      const held = at(x);
      return isA(held, "str") && isLocal(latin1(held.raw)) ? undefined : x;
    }
    case "Lock":
    case "SV":
      // Which fields a signature holds fast, by their names, and who may sign.
      return nameOf(at(map.FT)) === "Sig" ? undefined : x;
    case "AA":
    case "XFA":
    case "CreatorInfo":
      return undefined;
    case "Dests":
    case "JavaScript":
    case "Templates":
    case "IDS":
    case "URLS":
    case "AP": {
      // Pages and looks that are kept for a program alone, and where the file was fetched. A page may have a font or a
      // picture of such a name.
      const held = at(x);
      const isTree = isA(held, "dict") && (held.map.Names !== undefined || held.map.Kids !== undefined);
      return (isRoot && k === "Dests") || isTree ? undefined : x;
    }
    case "B":
    case "Thumb":
      // The order of an article; and a small picture of the page as it was when that was made.
      return isPage(holder) ? undefined : x;
    case "Order":
      // The list of layers that a reader offers, with headings of its maker's.
      return isA(at(x), "arr") ? undefined : x;
    case "User":
      return isA(at(x), "dict") && /^(?:Ind|Ttl|Org)$/.test(nameOf((at(x) as { map: Dict }).map.Type) ?? "")
        ? undefined
        : x;
    case "Name": {
      const held = at(x);
      if (!isA(held, "str")) return x;
      if (nameOf(map.Type) !== "OCG") return undefined;
      return LAYER.test(latin1(held.raw)) ? x : textOf(`Layer-${holder.number()}`);
    }
    case "T": {
      const held = at(x);
      if (isAnnot && sub !== "Widget") return undefined;
      if (!isA(held, "str")) return x;
      if (isPart(holder)) return undefined;
      return held.raw.length === 0 || FIELD.test(latin1(held.raw)) ? x : textOf(`Field-${holder.number()}`);
    }
    case "P":
      // The words before a page's number; and what a maker's own program says of a part of the structure.
      if (nameOf(map.O) === "UserProperties") return undefined;
      return isA(at(x), "str") ? undefined : x;
    case "Contents":
    case "RC":
      return isAnnot && !SAYS_WORDS.has(sub ?? "") ? undefined : x;
    case "A":
    case "PA":
    case "Next":
      return isBarred(at(x), at) ? undefined : x;
    case "Dest":
    case "D": {
      const key = keyOf(at(x));
      if (key === null || (k === "D" && nameOf(at(map.S)) !== "GoTo")) return x;
      return aims.get(key);
    }
    default:
      return x;
  }
}

const SPACE = 0x20;
const isBlank = (c: number | undefined): boolean =>
  c === 0x20 || c === 0x0a || c === 0x0d || c === 0x09 || c === 0x0c || c === 0;
const ENDS = new Set([..."()<>[]{}/%"].map((c) => c.charCodeAt(0)));

/** Where the text that begins at `i` ends. */
function pastText(d: Uint8Array, i: number): number {
  if (d[i] === 0x3c) {
    const end = d.indexOf(0x3e, i);
    return end < 0 ? d.length : end + 1;
  }
  let depth = 0;
  for (; i < d.length; i++) {
    if (d[i] === 0x5c) i++;
    else if (d[i] === 0x28) depth++;
    else if (d[i] === 0x29 && --depth === 0) return i + 1;
  }
  return d.length;
}

/** Where a picture that is written into a content ends, whose entries begin at `i`. */
function pastPicture(d: Uint8Array, i: number): number {
  while (i < d.length && !(isBlank(d[i - 1]) && d[i] === 0x49 && d[i + 1] === 0x44 && isBlank(d[i + 2]))) i++;
  for (i += 3; i < d.length; i++)
    if (isBlank(d[i - 1]) && d[i] === 0x45 && d[i + 1] === 0x49 && (i + 2 >= d.length || isBlank(d[i + 2]))) {
      // The picture's own data may hold the same two letters; what stands after its end is text.
      const next = d.subarray(i + 2, i + 8);
      if (next.every((c) => isBlank(c) || (c > 0x20 && c < 0x7f))) return i + 2;
    }
  return d.length;
}

/** A content without its remarks and the texts that it states and doesn't paint, blanks in the place of each so that all
 *  else stands where it stood; `null` where it has none. */
export function withoutUnseen(d: Uint8Array): Uint8Array | null {
  let out: Uint8Array | null = null;
  const blank = (from: number, to: number): void => {
    out ??= d.slice();
    out.fill(SPACE, from, to);
  };
  let depth = 0;
  for (let i = 0; i < d.length; ) {
    const c = d[i]!;
    if (c === 0x25) {
      const from = i;
      while (i < d.length && d[i] !== 0x0a && d[i] !== 0x0d) i++;
      blank(from, i);
    } else if (c === 0x3c && d[i + 1] === 0x3c) {
      depth++;
      i += 2;
    } else if (c === 0x3e && d[i + 1] === 0x3e) {
      depth = Math.max(0, depth - 1);
      i += 2;
    } else if (c === 0x28 || c === 0x3c) i = pastText(d, i);
    else if (isBlank(c) || (ENDS.has(c) && c !== 0x2f)) i++;
    else {
      const from = i++;
      while (i < d.length && !isBlank(d[i]) && !ENDS.has(d[i]!)) i++;
      const word = latin1(d, from, Math.min(i - from, 64));
      if (word === "BI" && depth === 0) i = pastPicture(d, i);
      if (c !== 0x2f) continue;
      const called = word.replace(/#([0-9A-Fa-f]{2})/g, (_, hex: string) =>
        String.fromCharCode(Number.parseInt(hex, 16)),
      );
      // Whatever text stands in what a content states is painted nowhere; the language alone is of use.
      if (depth === 0 ? !/^\/(?:ActualText|Alt|E)$/.test(called) : called === "/Lang") continue;
      let next = i;
      while (isBlank(d[next])) next++;
      if (d[next] !== 0x28 && (d[next] !== 0x3c || d[next + 1] === 0x3c)) continue;
      i = pastText(d, next);
      blank(from, i);
    }
  }
  return out;
}
