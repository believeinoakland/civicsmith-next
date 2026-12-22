// The marks a slide's lists have from what it is drawn from. A program looks for a paragraph's mark in the paragraph,
// then in its shape, then in the shape of the layout that the slide's own fills, then in that of the master, then in the
// master's styles of titles and of text; and for a shape that fills none, in the deck's own style.

import type { PartName } from "@civicsmith/found-formats-container";
import type { DocumentRefusal } from "../../contract.ts";
import { owned } from "../docx/kept.ts";
import { Gathered, scanSidePart } from "../office/parts.ts";
import { type Attributes, oneBranch } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { type Deck, kindOf } from "./deck.ts";

/** How a paragraph's mark counts: the form its numbers are in, and where they begin; null for a mark or none. */
export type Bullet = { readonly type: string; readonly start: number } | null;
/** The marks a list's levels are given, by the level from one. */
export type Levels = ReadonlyMap<number, Bullet>;

/** The mark an element states, undefined for one that states none. */
export function bulletOf(name: string, attrs: Attributes): Bullet | undefined {
  if (!/^bu(?:AutoNum|None|Char|Blip)$/.test(name)) return undefined;
  if (name !== "buAutoNum") return null;
  const start = /^[1-9]\d{0,4}$/.exec(attrs.get("startAt") ?? "")?.[0] ?? "1";
  return { type: owned(attrs.get("type") ?? ""), start: Number(start) };
}
/** The level whose properties an element holds, or null for another. */
export const levelOf = (name: string): number | null => (/^lvl[1-9]pPr$/.test(name) ? Number(name.charAt(3)) : null);

/** What of a layout a shape fills. */
export type Filling = { readonly type: string; readonly idx: string };
export const fillingOf = (attrs: Attributes): Filling => ({
  type: owned(attrs.get("type") ?? "obj"),
  idx: owned(attrs.get("idx") ?? "0"),
});

type Family = "title" | "body" | "other";
const OTHERS: ReadonlySet<string> = new Set(["dt", "ftr", "hdr", "sldNum", "sldImg"]);
const familyOf = (type: string): Family =>
  type === "title" || type === "ctrTitle" ? "title" : OTHERS.has(type) ? "other" : "body";

type Holder = Filling & { readonly levels: Levels };
/** What a layout, a master or the deck's main part gives the lists drawn from it. */
type Given = { readonly holders: readonly Holder[]; readonly styles: ReadonlyMap<string, Levels> };

const STYLES: ReadonlySet<string> = new Set([
  "titleStyle",
  "bodyStyle",
  "otherStyle",
  "notesStyle",
  "defaultTextStyle",
]);

async function givenBy(file: OfficeFile, part: string): Promise<Given | DocumentRefusal> {
  const gathered = new Gathered();
  const holders: Holder[] = [];
  const styles = new Map<string, Levels>();
  let filling: Filling | null = null;
  let into: Map<number, Bullet> | null = null;
  let level = 1;
  const reader = oneBranch({
    open(name, attrs, empty) {
      const bullet = into === null ? undefined : bulletOf(name, attrs);
      if (name === "sp") filling = null;
      else if (name === "ph") filling = fillingOf(attrs);
      else if (STYLES.has(name) && !empty) {
        into = new Map();
        styles.set(name, into);
      } else if (name === "txBody" && filling !== null) {
        gathered.object();
        gathered.text(filling.type.length + filling.idx.length);
        into = new Map();
        holders.push({ ...filling, levels: into });
      } else if (name === "p") into = null;
      else if (bullet !== undefined) {
        gathered.paragraph();
        gathered.text(bullet?.type.length ?? 0);
        into?.set(level, bullet);
      } else level = levelOf(name) ?? level;
    },
    close(name) {
      if (name === "txBody" || STYLES.has(name)) into = null;
    },
    text() {},
  });
  // What of it is not read its own section states.
  const scan = await scanSidePart(file, part, reader, [], gathered);
  return typeof scan === "boolean" ? { holders, styles } : scan;
}

/** The marks given to the lists of a shape that fills this, the nearest first; null for one that fills nothing. */
export type Inherits = (filling: Filling | null) => readonly Levels[];

// How many parts are kept once read. A deck has a few, each drawn from by many slides.
const KEPT = 64;

/** What the parts of a deck are drawn from, each read once while it is asked for again. */
// canon:8ghvb1 — Undetermined is a first-class answer
export class Inherited {
  private readonly file: OfficeFile;
  private readonly deck: Deck;
  private readonly given = new Map<string, Given>();
  constructor(file: OfficeFile, deck: Deck) {
    this.file = file;
    this.deck = deck;
  }

  /** What the lists of a part are given: a slide's, its notes', a layout's or a master's. */
  async of(part: PartName): Promise<{ readonly ok: true; readonly inherits: Inherits } | DocumentRefusal> {
    const layout = this.drawnFrom(part, "slideLayout");
    const master = this.drawnFrom(layout ?? part, "slideMaster") ?? this.drawnFrom(part, "notesMaster");
    const parts: (Given | null)[] = [];
    // A master's own shapes take its styles, which it states after them.
    for (const from of [layout, master ?? (this.deck.masters.includes(part) ? part : null), this.file.mainPart]) {
      const given = from === null ? null : await this.read(from);
      if (given !== null && "ok" in given) return given;
      parts.push(given);
    }
    const [ofLayout, ofMaster, ofDeck] = parts;
    const defaults = ofDeck?.styles.get("defaultTextStyle");
    const inherits: Inherits = (filling) => {
      const ladder: (Levels | undefined)[] = [];
      if (filling !== null) {
        const filled = holderOf(ofLayout?.holders ?? [], filling);
        const type = filled?.type ?? filling.type;
        const family = familyOf(type);
        const same = (h: Holder): boolean => (family === "other" ? h.type === type : familyOf(h.type) === family);
        ladder.push(filled?.levels, ofMaster?.holders.find(same)?.levels);
        ladder.push(ofMaster?.styles.get("notesStyle") ?? ofMaster?.styles.get(`${family}Style`));
      }
      return [...ladder, defaults].filter((levels) => levels !== undefined);
    };
    return { ok: true, inherits };
  }

  private drawnFrom(part: PartName, kind: string): PartName | null {
    const r = this.deck.byPart.get(part)?.find((one) => kindOf(one) === kind);
    return r === undefined ? null : this.deck.targetOf(part, r);
  }

  private async read(part: string): Promise<Given | DocumentRefusal> {
    const known = this.given.get(part);
    if (known !== undefined) return known;
    const given = await givenBy(this.file, part);
    if ("ok" in given) return given;
    if (this.given.size >= KEPT) this.given.clear();
    this.given.set(part, given);
    return given;
  }
}

/** The shape of a layout that one of a slide fills: the one of its number, or else of its type. */
const holderOf = (holders: readonly Holder[], { type, idx }: Filling): Holder | undefined =>
  holders.find((h) => h.idx === idx && familyOf(h.type) === familyOf(type)) ?? holders.find((h) => h.type === type);
