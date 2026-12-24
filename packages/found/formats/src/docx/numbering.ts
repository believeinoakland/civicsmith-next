// The numbers Word gives the paragraphs of its lists. A file holds none of them: a paragraph names a list and a level,
// the numbering part says how each level counts and how its number is written, and a program counts as it shows the
// text. So they are counted here in the same order, and a number whose form is not one read here is not guessed.

import type { PartName } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { Gathered, scanSidePart } from "../office/parts.ts";
import { oneBranch } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { ofNoText, unread } from "../units.ts";
import { owned } from "./kept.ts";
import { isOn, type ListIn, outlineOf } from "./styles.ts";

type Level = {
  start: number;
  /** How a count is written, `bullet` for a mark that says nothing. */
  format: string;
  /** The number's text, `%1` standing for the count of the first level; null for one too long to be a number's. */
  text: string | null;
  /** The level, from one, that begins this one's count again: any before it where it is null, none where it is 0. */
  restart: number | null;
  /** Whether every count in it is written in figures. */
  figures: boolean;
  style: string | null;
};
type Abstract = { readonly levels: Map<number, Level>; is: string | null; as: string | null };
type Override = { start: number | null; level: Level | null };
type List = { readonly id: string; abstract: string | null; readonly overrides: Map<number, Override> };

const LEVELS = 9;
/** The most characters of a number: one longer is no number a reader would know a clause by. */
const NUMBER_CHARS = 256;
/** The most times a letter is repeated for a count past the alphabet, and the highest count written in Roman figures. */
const LETTERS_MOST = 8;
const ZEROS = /^0{1,8}1$/;
const ROMAN_MOST = 4999;

const ROMAN: readonly (readonly [number, string])[] = [
  [1000, "m"],
  [900, "cm"],
  [500, "d"],
  [400, "cd"],
  [100, "c"],
  [90, "xc"],
  [50, "l"],
  [40, "xl"],
  [10, "x"],
  [9, "ix"],
  [5, "v"],
  [4, "iv"],
  [1, "i"],
];

/** A count as a format writes it, or null for a format or a count that has no form here. */
export function written(count: number, format: string): string | null {
  switch (format) {
    case "none":
      return "";
    case "decimal":
      return String(count);
    case "decimalZero":
      return String(count).padStart(2, "0");
    case "lowerLetter":
    case "upperLetter": {
      // Past the last letter each is written twice, and then three times.
      const times = Math.ceil(count / 26);
      if (count < 1 || times > LETTERS_MOST) return null;
      const letters = String.fromCharCode(97 + ((count - 1) % 26)).repeat(times);
      return format === "lowerLetter" ? letters : letters.toUpperCase();
    }
    case "lowerRoman":
    case "upperRoman": {
      if (count < 1 || count > ROMAN_MOST) return null;
      let left = count;
      let roman = "";
      for (const [value, figure] of ROMAN) for (; left >= value; left -= value) roman += figure;
      return format === "lowerRoman" ? roman : roman.toUpperCase();
    }
    default:
      // Figures filled out with zeros, as `001` shows them.
      return ZEROS.test(format) ? String(count).padStart(format.length, "0") : null;
  }
}

/** The lists of a document, and how far each has counted. */
export class Numbering {
  private readonly abstracts = new Map<string, Abstract>();
  private readonly lists = new Map<string, List>();
  // The counts of each abstract list, which every list made from it goes on with.
  private readonly counts = new Map<string, (number | null)[]>();
  // The levels a list states a start of its own for, once it has counted them.
  private readonly begun = new Set<string>();

  addAbstract(id: string): Abstract {
    const abstract: Abstract = { levels: new Map(), is: null, as: null };
    this.abstracts.set(id, abstract);
    return abstract;
  }
  addList(id: string): List {
    const list: List = { id, abstract: null, overrides: new Map() };
    this.lists.set(id, list);
    return list;
  }

  /** Counts every list from its beginning again. */
  begin(): void {
    this.counts.clear();
    this.begun.clear();
  }

  /** The number of the next paragraph, in the document's order: empty for one marked by a bullet, null
   * where it cannot be told. `by` is the style that puts it in the list, which may name its level. */
  next({ list: named, level: stated, by }: ListIn): string | null {
    const place = this.placed({ list: named, level: stated, by });
    if (place === null) return null;
    const { list, id, at, level, own } = place;
    // A start the list states for a level is where it begins each time, first or again.
    const start = (n: number): number => list.overrides.get(n)?.start ?? level(n)?.start ?? 1;

    const counts = this.counts.get(id) ?? new Array<number | null>(LEVELS).fill(null);
    this.counts.set(id, counts);
    const again = list.overrides.get(at)?.start ?? null;
    const key = `${list.id} ${at}`;
    const now = counts[at] ?? null;
    if (again !== null && !this.begun.has(key)) counts[at] = again;
    else counts[at] = now === null ? start(at) : now + 1;
    this.begun.add(key);
    for (let deeper = at + 1; deeper < LEVELS; deeper++) {
      const restart = level(deeper)?.restart ?? null;
      if (restart === null || at < restart) counts[deeper] = null;
    }
    if (own.format === "bullet") return "";
    return this.text(own, (n) => counts[n] ?? start(n), level);
  }

  /** Whether a paragraph so placed has a number, for one that is not counted here: so too where it cannot be told. */
  numbers(one: ListIn): boolean {
    const own = this.placed(one)?.own;
    return own === undefined || (own.format !== "bullet" && own.text !== "");
  }

  private placed({ list: named, level: stated, by }: ListIn) {
    const list = this.lists.get(named);
    const id = list?.abstract ?? null;
    const abstract = id === null ? undefined : this.linked(id);
    if (list === undefined || id === null || abstract === undefined) return null;
    const at = stated ?? this.levelOf(abstract, by);
    const level = (n: number): Level | undefined => list.overrides.get(n)?.level ?? abstract.levels.get(n);
    const own = at < LEVELS ? level(at) : undefined;
    return own === undefined ? null : { list, id, at, level, own };
  }

  private text(own: Level, count: (n: number) => number, level: (n: number) => Level | undefined): string | null {
    if (own.text === null) return null;
    let known = true;
    const text = own.text.replace(/%([1-9])/g, (_, digit: string) => {
      const n = Number(digit) - 1;
      const format = level(n)?.format ?? "decimal";
      const one = written(count(n), own.figures && format !== "none" ? "decimal" : format);
      if (one === null) known = false;
      return one ?? "";
    });
    return known && text.length <= NUMBER_CHARS ? text.trim() : null;
  }

  // The abstract list that holds the levels: one may only name a style of lists, which another defines.
  private linked(id: string): Abstract | undefined {
    const abstract = this.abstracts.get(id);
    if (abstract?.as === null || abstract?.as === undefined || abstract.levels.size > 0) return abstract;
    this.styled ??= new Map(Array.from(this.abstracts.values(), (a) => [a.is, a]));
    return this.styled.get(abstract.as);
  }
  private styled: Map<string | null, Abstract> | null = null;

  private levelOf({ levels }: Abstract, by: string | null): number {
    if (by !== null) for (const [n, { style }] of levels) if (style === by) return n;
    return 0;
  }
}

const count = (stated: string | null): number | null =>
  stated !== null && /^\d{1,9}$/.test(stated) ? Number(stated) : null;

/** Reads the part that defines a document's lists; null for a document without one, or where it could not be read or
 * holds more than may be kept, which is stated among `into`. */
export async function readNumbering(
  file: OfficeFile,
  part: PartName | null,
  into: Unread[],
): Promise<{ readonly ok: true; readonly numbering: Numbering | null } | DocumentRefusal> {
  const none = { ok: true, numbering: null } as const;
  if (part === null) return none;
  const over = (): typeof none => {
    into.push(unread("part-unreadable", false, { part, detail: "over-limit", misses: [] }));
    return none;
  };
  const size = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (size > readBounds.office.structural_part_bytes.standard) return over();
  const notes: Unread[] = [];
  const numbering = new Numbering();
  const gathered = new Gathered();
  let abstract: Abstract | null = null;
  let list: List | null = null;
  let override: Override | null = null;
  let level: Level | null = null;
  const own = (text: string | null): string => {
    gathered.text(text?.length ?? 0);
    return owned(text ?? "");
  };
  const read = await scanSidePart(
    file,
    part,
    oneBranch({
      open(name, attrs, empty) {
        const value = attrs.get("val");
        if (name === "abstractNum" || name === "num") {
          gathered.object();
          const id = own(attrs.get(name === "num" ? "numId" : "abstractNumId"));
          abstract = name === "num" ? null : numbering.addAbstract(id);
          list = name === "num" ? numbering.addList(id) : null;
          level = override = null;
        } else if (name === "abstractNumId" && list !== null) list.abstract = own(value);
        else if (name === "styleLink" && abstract !== null) abstract.is = own(value);
        else if (name === "numStyleLink" && abstract !== null) abstract.as = own(value);
        else if (name === "lvlOverride" && list !== null) {
          const n = outlineOf(attrs.get("ilvl"));
          gathered.object();
          override = { start: null, level: null };
          if (n !== null) list.overrides.set(n, override);
          if (empty) override = null;
        } else if (name === "startOverride" && override !== null) override.start = count(value);
        else if (name === "lvl") {
          const n = outlineOf(attrs.get("ilvl"));
          gathered.object();
          level = { start: 0, format: "decimal", text: "", restart: null, figures: false, style: null };
          if (override !== null) override.level = level;
          else if (n !== null) abstract?.levels.set(n, level);
          if (empty) level = null;
        } else if (level === null) return;
        else if (name === "start") level.start = count(value) ?? 0;
        else if (name === "numFmt") {
          // A form of the author's own is shown by its first members: `001, 002, 003`.
          const shown = value === "custom" ? /^0+1(?=,|$)/.exec(attrs.get("format") ?? "")?.[0] : null;
          level.format = own(shown ?? value) || "decimal";
        } else if (name === "lvlText") level.text = (value?.length ?? 0) > NUMBER_CHARS ? null : own(value);
        else if (name === "lvlRestart") level.restart = count(value);
        else if (name === "isLgl") level.figures = isOn(attrs);
        else if (name === "pStyle") level.style = own(value) || null;
      },
      close(name) {
        if (name === "lvl") level = null;
        else if (name === "lvlOverride") override = null;
      },
      text() {},
    }),
    notes,
    gathered,
  );
  into.push(...ofNoText(notes, []));
  if (gathered.refusal !== null) return over();
  if (typeof read !== "boolean") return read;
  return read ? { ok: true, numbering } : none;
}
