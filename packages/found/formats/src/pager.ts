// An office file's sections given as pieces. The cursor names a section, a stretch and an element of it and a run of
// that, with the counts reached, so a later piece reads the section it stands in and none before it. The section in
// hand is kept for the piece after it; its units are made as they are given and never all at once, since a unit takes
// far more memory than the element it is cut from.

import type { DocumentRefusal, DocumentTotals, PieceBudget, Unit, Unread } from "../contract.ts";
import { type CursorState, isCount } from "./cursor.ts";
import type { OfficeOpened, SectionRead, TextPiece } from "./reader.ts";
import { isVisible, PieceRoom, placed, refused, unitsOf } from "./units.ts";

/** Where a piece begins: the section and the stretch of it, the element in that and the unit of the element, whether the
 * stretch's own statements (its unread parts and its paragraphs) were given, and the elements, words and paragraphs before
 * it. */
type At = {
  section: number;
  stretch: CursorState;
  element: number;
  unit: number;
  told: boolean;
  seq: number;
  words: number;
  paragraphs: number | null;
};

const stateOf = (at: At): CursorState => [
  at.section,
  at.stretch,
  at.element,
  at.unit,
  at.told,
  at.seq,
  at.words,
  at.paragraphs,
];

function atOf(state: CursorState | null, sections: number): At | null {
  if (state === null)
    return { section: 0, stretch: null, element: 0, unit: 0, told: false, seq: 0, words: 0, paragraphs: null };
  if (!Array.isArray(state) || state.length !== 8) return null;
  const [section, stretch, element, unit, told, seq, words, paragraphs] = state as readonly CursorState[];
  if (!isCount(section) || section >= sections || !isCount(element) || !isCount(unit) || typeof told !== "boolean")
    return null;
  if (!isCount(seq) || !isCount(words) || !(paragraphs === null || isCount(paragraphs)) || stretch === undefined)
    return null;
  return { section, stretch, element, unit, told, seq, words, paragraphs };
}

/** A section as it is kept: the elements that show something, by which its units are numbered, or those of them it gave
 * from the `from`th on, and how many it has. */
type Held = Pick<SectionRead, "elements" | "unread" | "paragraphs" | "next"> & {
  readonly from: number;
  readonly count: number;
};

/** Whether a section as it is held has the element asked for, or none of its number. */
const holds = ({ from, count, elements }: Held, element: number): boolean =>
  element >= count || (element >= from && element < from + elements.length);

const shows = ({ text }: { readonly text: string }): boolean => isVisible(text);

/** Gives an opened office file's text in pieces. */
export function pagerOf(
  opened: OfficeOpened,
): (state: CursorState | null, budget: PieceBudget | undefined) => Promise<TextPiece | DocumentRefusal> {
  const { sections } = opened;
  const total = sections.reduce((n, s) => n + s.bytes, 0);
  let held: { readonly section: number; readonly stretch: string; readonly read: Held } | null = null;

  // A long element's units are kept, or each piece of it would cut the whole of it again.
  let cut: {
    readonly of: Held;
    readonly element: number;
    readonly seq: number;
    readonly units: readonly Unit[];
  } | null = null;

  /** The stretch of a section, with the element asked for among those it holds, where it has as many. */
  const sectionAt = async ({ section, stretch, element }: At): Promise<Held | DocumentRefusal> => {
    const named = JSON.stringify(stretch);
    if (held !== null && held.section === section && held.stretch === named && holds(held.read, element))
      return held.read;
    // What is held is let go before more is read, by every name: what a variable names lives through an `await`.
    held = cut = null;
    const read = await sections[section]?.read(element, stretch);
    if (read === undefined) return refused("cursor-differs");
    if (!read.ok) return read;
    const { elements: given, unread, paragraphs, window, next } = read;
    const elements = window !== undefined || given.every(shows) ? given : given.filter(shows);
    const now: Held = {
      elements,
      from: window?.from ?? 0,
      count: window?.count ?? elements.length,
      unread,
      ...(paragraphs === undefined ? {} : { paragraphs }),
      ...(next === undefined ? {} : { next }),
    };
    held = { section, stretch: named, read: now };
    return now;
  };

  const cutOf = (of: Held, element: number, seq: number): readonly Unit[] => {
    if (cut !== null && cut.of === of && cut.element === element && cut.seq === seq) return cut.units;
    const one = of.elements[element - of.from];
    const units = one === undefined ? [] : unitsOf(placed(one), seq);
    cut = units.length > 1 ? { of, element, seq, units } : null;
    return units;
  };

  return async (state, budget) => {
    const at = atOf(state, sections.length);
    if (at === null) return refused("cursor-differs");
    const room = new PieceRoom(budget);
    const unread: Unread[] = state === null ? [...opened.unread] : [];
    let given = 0;
    for (const s of sections.slice(0, at.section)) given += s.bytes;
    let within = 0;
    let here: Held | DocumentRefusal | null;
    while (at.section < sections.length && room.open) {
      // A window behind the reading is let go before the next one is read.
      here = null;
      here = await sectionAt(at);
      if ("ok" in here) return here;
      const { count } = here;
      const end = here.from + here.elements.length;
      if (at.element > count) return refused("cursor-differs");
      if (!at.told) {
        for (const u of here.unread) unread.push(u);
        if (here.paragraphs !== undefined) at.paragraphs = (at.paragraphs ?? 0) + here.paragraphs;
        at.told = true;
      }
      // How far into its section a stretch goes is not known, and progress never goes back.
      const bytes = at.stretch !== null || here.next !== undefined ? 0 : (sections[at.section]?.bytes ?? 0);
      let unit: Unit | undefined;
      for (; at.element < end; at.element++, at.unit = 0) {
        const units = cutOf(here, at.element, at.seq + at.element);
        if (at.unit >= units.length) return refused("cursor-differs");
        for (unit = units[at.unit]; unit !== undefined && room.take(unit); unit = units[++at.unit])
          at.words += unit.words;
        if (unit !== undefined) break;
      }
      if (unit !== undefined)
        return {
          ok: true,
          units: room.units,
          next: stateOf(at),
          through: given + Math.floor((bytes * at.element) / count),
          total,
          unread,
          totals: null,
        };
      // The rest of a long section is in another window of it.
      if (at.element < count) {
        if (end <= here.from) return refused("cursor-differs");
        within = Math.floor((bytes * at.element) / count);
        continue;
      }
      within = 0;
      const begun = { element: 0, unit: 0, told: false, seq: at.seq + count };
      if (here.next !== undefined) {
        Object.assign(at, begun, { stretch: here.next });
        continue;
      }
      given += sections[at.section]?.bytes ?? 0;
      Object.assign(at, begun, { section: at.section + 1, stretch: null });
    }
    const ended = at.section >= sections.length;
    const totals: DocumentTotals = { paragraphs: at.paragraphs, rows: null, words: at.words, setAside: 0 };
    return {
      ok: true,
      units: room.units,
      next: ended ? null : stateOf(at),
      through: given + within,
      total,
      unread,
      totals: ended ? totals : null,
    };
  };
}
