// An office file's sections given as pieces. The cursor names a section and a unit of it, with the counts reached, so a
// later piece reads the section it stands in and none before it. The section in hand is kept for the piece after it.

import type { DocumentRefusal, DocumentTotals, PieceBudget, Unit, Unread } from "../contract.ts";
import { type CursorState, isCount } from "./cursor.ts";
import type { OfficeOpened, SectionRead, TextPiece } from "./reader.ts";
import { PieceRoom, refused, unitsOf } from "./units.ts";

/** Where a piece begins: the section, the unit in it, whether the section's own statements (its unread parts and its
 * paragraphs) were given, and the elements, words and paragraphs before it. */
type At = {
  section: number;
  unit: number;
  told: boolean;
  seq: number;
  words: number;
  paragraphs: number | null;
};

const stateOf = (at: At): CursorState => [at.section, at.unit, at.told, at.seq, at.words, at.paragraphs];

function atOf(state: CursorState | null, sections: number): At | null {
  if (state === null) return { section: 0, unit: 0, told: false, seq: 0, words: 0, paragraphs: null };
  if (!Array.isArray(state) || state.length !== 6) return null;
  const [section, unit, told, seq, words, paragraphs] = state as readonly CursorState[];
  if (!isCount(section) || section >= sections || !isCount(unit) || typeof told !== "boolean") return null;
  if (!isCount(seq) || !isCount(words) || !(paragraphs === null || isCount(paragraphs))) return null;
  return { section, unit, told, seq, words, paragraphs };
}

/** A section's units, numbered from the section's first element, and how many elements they come from. */
type Held = Pick<SectionRead, "unread" | "paragraphs"> & { readonly units: readonly Unit[]; readonly elements: number };

/** Gives an opened office file's text in pieces. */
export function pagerOf(
  opened: OfficeOpened,
): (state: CursorState | null, budget: PieceBudget | undefined) => Promise<TextPiece | DocumentRefusal> {
  const { sections } = opened;
  const total = sections.reduce((n, s) => n + s.bytes, 0);
  let held: { readonly section: number; readonly units: Held } | null = null;

  const sectionAt = async (section: number): Promise<Held | DocumentRefusal> => {
    if (held !== null && held.section === section) return held.units;
    held = null;
    const read = await sections[section]?.read();
    if (read === undefined) return refused("cursor-differs");
    if (!read.ok) return read;
    const units: Unit[] = [];
    let elements = 0;
    for (const element of read.elements) {
      const of = unitsOf(element, elements);
      if (of.length === 0) continue;
      for (const unit of of) units.push(unit);
      elements++;
    }
    // The elements are let go: a section's text is not held twice while its pieces are asked for.
    const now: Held = {
      unread: read.unread,
      ...(read.paragraphs === undefined ? {} : { paragraphs: read.paragraphs }),
      units,
      elements,
    };
    held = { section, units: now };
    return now;
  };

  return async (state, budget) => {
    const at = atOf(state, sections.length);
    if (at === null) return refused("cursor-differs");
    const room = new PieceRoom(budget);
    const unread: Unread[] = state === null ? [...opened.unread] : [];
    let given = 0;
    for (const s of sections.slice(0, at.section)) given += s.bytes;
    while (at.section < sections.length && room.open) {
      const here = await sectionAt(at.section);
      if ("ok" in here) return here;
      const { units, elements } = here;
      if (at.unit > units.length) return refused("cursor-differs");
      if (!at.told) {
        for (const u of here.unread) unread.push(u);
        if (here.paragraphs !== undefined) at.paragraphs = (at.paragraphs ?? 0) + here.paragraphs;
        at.told = true;
      }
      let unit = units[at.unit];
      while (unit !== undefined && room.take({ ...unit, seq: at.seq + unit.seq })) {
        at.words += unit.words;
        unit = units[++at.unit];
      }
      const bytes = sections[at.section]?.bytes ?? 0;
      if (unit !== undefined)
        return {
          ok: true,
          units: room.units,
          next: stateOf(at),
          through: given + Math.floor((bytes * at.unit) / units.length),
          total,
          unread,
          totals: null,
        };
      given += bytes;
      Object.assign(at, { section: at.section + 1, unit: 0, told: false, seq: at.seq + elements });
    }
    const ended = at.section >= sections.length;
    const totals: DocumentTotals = { paragraphs: at.paragraphs, rows: null, words: at.words, setAside: 0 };
    return {
      ok: true,
      units: room.units,
      next: ended ? null : stateOf(at),
      through: given,
      total,
      unread,
      totals: ended ? totals : null,
    };
  };
}
