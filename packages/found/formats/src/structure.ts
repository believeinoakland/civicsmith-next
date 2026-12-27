// What a document holds beside its text, given in pieces. A reader gives it by stretches, each no more than is held at
// once, and most documents are one stretch; a piece is cut from the stretch in hand, which is kept for the piece after it.

import type {
  ActivePart,
  DocumentRefusal,
  DocumentStructure,
  PieceBudget,
  StructureEnd,
  StructureLists,
  StructurePiece,
} from "../contract.ts";
import { type CursorState, isCount } from "./cursor.ts";
import { holdsFile } from "./files/scan.ts";
import { Gathered } from "./office/parts.ts";
import { PieceRoom, refused } from "./units.ts";

/** A stretch of a document's structure: what of its lists it holds, and where the stretch after it begins, for the reader
 * alone to read. The last stretch is a `DocumentStructure` of what the ones before it did not give. */
export type StructureStretch = {
  readonly ok: true;
  readonly lists: Partial<StructureLists>;
  readonly next: CursorState;
};

/** Reads the stretch that begins at `stretch`, null for the first. A cursor held it, so its reader checks it. */
export type StructureReader = (stretch: CursorState) => Promise<StructureStretch | DocumentStructure | DocumentRefusal>;

/** A piece whose `next` is the state its cursor holds. */
export type StructureTaken = Omit<StructurePiece, "next"> & { readonly next: CursorState };

type ListName = keyof StructureLists;
const LISTS = ["tables", "named", "images", "links", "envelope", "active", "unread"] as const satisfies ListName[];
const MAY_LACK = ["tables", "images", "links", "active"] as const satisfies StructureEnd["unestablished"];

type Lists = { [L in ListName]: NonNullable<StructureLists[L]>[number][] };
const none = (): Lists => ({ tables: [], named: [], images: [], links: [], envelope: [], active: [], unread: [] });

const listsOf = (read: StructureStretch | DocumentStructure): Partial<StructureLists> =>
  "lists" in read ? read.lists : read;

// What of an item may be long: its texts, names and addresses. What `link` and `macros` hold is of the active list: an address
// a file is fetched from, and the names in a macro project; and of the envelope's, the sheet a hidden part is of.
const LONG = ["text", "url", "name", "target", "type", "author", "date", "initials", "sheet"] as const;
const LONG_LISTS = ["modules", "autoRun", "suspicious", "events"] as const;
const WITHIN = ["link", "macros", "hidden"] as const;

/** The texts, names and addresses an item is made of, its places aside. */
function wordsOf(item: object): string {
  const of = item as Readonly<Record<string, unknown>>;
  const words: string[] = [];
  for (const key of LONG) if (typeof of[key] === "string") words.push(of[key]);
  for (const key of LONG_LISTS) if (Array.isArray(of[key])) for (const name of of[key]) words.push(name);
  for (const key of WITHIN) if (typeof of[key] === "object" && of[key] !== null) words.push(wordsOf(of[key]));
  return words.join("");
}

/** Puts what a stretch holds from its `at`th item on into `lists`, while there is room: where it ended, and whether that
 * is the stretch's end. The items are numbered through the lists, one list after another. */
function fill(
  lists: Lists,
  given: Partial<StructureLists>,
  at: number,
  room: PieceRoom,
): { readonly at: number; readonly whole: boolean } | null {
  let first = 0;
  for (const name of LISTS) {
    const list: readonly object[] = given[name] ?? [];
    for (; at < first + list.length; at++) {
      const one = list[at - first];
      if (one === undefined || !room.holds(wordsOf(one))) return { at, whole: false };
      (lists[name] as object[]).push(one);
    }
    first += list.length;
  }
  return at > first ? null : { at, whole: true };
}

const endOf = (read: DocumentStructure, lacked: ReadonlySet<ListName>): StructureEnd => ({
  facts: read.facts,
  imagesWhy: read.imagesWhy,
  properties: read.properties,
  unestablished: MAY_LACK.filter((name) => lacked.has(name)),
});

const lacked = (read: DocumentStructure): ReadonlySet<ListName> => new Set(LISTS.filter((l) => read[l] === null));

/** An office file's structure, with the files that its links, and what it would fetch, hold in their own addresses. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export const withAddressed =
  (reader: StructureReader): StructureReader =>
  async (stretch) => {
    const read = await reader(stretch);
    if (!read.ok) return read;
    const { links, active } = listsOf(read);
    const files: ActivePart[] = [];
    for (const link of links ?? [])
      if ("url" in link && holdsFile(link.url)) files.push({ kind: "embedded-file", part: link.from?.ref ?? "" });
    for (const part of active ?? [])
      if (part.kind === "external" && holdsFile(part.link.target))
        files.push({ kind: "embedded-file", part: part.link.part });
    if (files.length === 0) return read;
    const all = [...(active ?? []), ...files];
    return "lists" in read ? { ...read, lists: { ...read.lists, active: all } } : { ...read, active: all };
  };

/** Gives what a reader's stretches hold, in pieces or whole. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export function structureOf(reader: StructureReader): {
  piece(state: CursorState, budget: PieceBudget | undefined): Promise<StructureTaken | DocumentRefusal>;
  whole(): Promise<DocumentStructure | DocumentRefusal>;
} {
  let held: { readonly stretch: string; readonly read: StructureStretch | DocumentStructure } | null = null;

  const stretchAt = async (stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    const named = JSON.stringify(stretch);
    if (held?.stretch === named) return held.read;
    // What is held is let go before more is read.
    held = null;
    const read = await reader(stretch);
    if (read.ok) held = { stretch: named, read };
    return read;
  };

  return {
    async piece(state, budget) {
      const [from, item] = state === null ? [null, 0] : Array.isArray(state) ? (state as readonly CursorState[]) : [];
      if (from === undefined || !isCount(item)) return refused("cursor-differs");
      let stretch: CursorState = from;
      let at = item;
      const room = new PieceRoom(budget);
      const lists = none();
      let read: StructureStretch | DocumentStructure | DocumentRefusal | null;
      for (;;) {
        // The stretch behind is let go before the next is read, by every name: what a variable names lives through an
        // `await`, and two stretches with what the second is made of are more than a Worker holds.
        // canon:pwc60v — A Worker has a 128 MB memory ceiling
        read = null;
        read = await stretchAt(stretch);
        if (!read.ok) return read;
        const filled = fill(lists, listsOf(read), at, room);
        if (filled === null) return refused("cursor-differs");
        if (!filled.whole) return { ok: true, lists, next: [stretch, filled.at], end: null };
        if (!("next" in read)) {
          held = null;
          return { ok: true, lists, next: null, end: endOf(read, lacked(read)) };
        }
        stretch = read.next;
        at = 0;
        if (!room.open) return { ok: true, lists, next: [stretch, 0], end: null };
      }
    },

    async whole() {
      held = null;
      const lists = none();
      const gathered = new Gathered();
      for (let stretch: CursorState = null; ; ) {
        const read = await reader(stretch);
        if (!read.ok) return read;
        // One stretch is held to the limits as it is read.
        if (stretch === null && !("next" in read)) return read;
        const given = listsOf(read);
        for (const name of LISTS)
          for (const one of (given[name] ?? []) as readonly object[]) {
            gathered.object();
            gathered.text(wordsOf(one).length);
            if (gathered.refusal !== null) return gathered.refusal;
            (lists[name] as object[]).push(one);
          }
        if (!("next" in read)) {
          const lacks = (name: ListName) => read[name] === null;
          return {
            ...read,
            ...lists,
            tables: lacks("tables") ? null : lists.tables,
            images: lacks("images") ? null : lists.images,
            links: lacks("links") ? null : lists.links,
            active: lacks("active") ? null : lists.active,
          };
        }
        stretch = read.next;
      }
    },
  };
}
