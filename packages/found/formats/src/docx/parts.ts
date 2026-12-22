// The parts of a Word package beside its body: those that hold its other text, found by the relationships that name
// them or else by their usual names; the files embedded in it; and the parts that may hold text and are not opened.

import type { PartName, Relationship } from "@civicsmith/found-formats-container";
import { partNames, type Relationships, resolveTarget } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";

export type SideKind = "footnote" | "endnote" | "header" | "footer" | "comment";

/** A part of text beside the body, and the ids the body's relationships name it by. */
export type SidePart = { readonly kind: SideKind; readonly part: string; readonly ids: readonly string[] };

/** How each kind of part is found and read: its relationship's type, its usual name, its root element, and the element
 * that divides it into pieces of their own. */
export const SIDES: {
  readonly [K in SideKind]: {
    readonly type: string;
    readonly named: RegExp;
    readonly root: string;
    readonly unit: string | null;
  };
} = {
  footnote: { type: "footnotes", named: /^footnotes\.xml$/i, root: "footnotes", unit: "footnote" },
  endnote: { type: "endnotes", named: /^endnotes\.xml$/i, root: "endnotes", unit: "endnote" },
  header: { type: "header", named: /^header\d*\.xml$/i, root: "hdr", unit: null },
  footer: { type: "footer", named: /^footer\d*\.xml$/i, root: "ftr", unit: null },
  comment: { type: "comments", named: /^comments\.xml$/i, root: "comments", unit: "comment" },
};
const KINDS = Object.keys(SIDES) as SideKind[];

const EMBEDDED: ReadonlySet<string> = new Set(["oleObject", "package", "aFChunk"]);
const UNOPENED: ReadonlySet<string> = new Set(["chart", "chartEx", "diagramData", "glossaryDocument"]);
const UNOPENED_NAME = /^(?:charts\/chart[^/]*|diagrams\/data[^/]*|glossary\/document)\.xml$/i;

/** Whether a relationship embeds a file in the part it is of. */
export const embeds = (r: Relationship): boolean => EMBEDDED.has(typeOf(r));

/** Whether a relationship's target is told of elsewhere when the package lacks it: a link among the links, a part of
 * text by its own reading. */
export const toldElsewhere = (r: Relationship): boolean =>
  typeOf(r) === "hyperlink" || KINDS.some((k) => SIDES[k].type === typeOf(r));

/** The last word of a relationship's type, which says what its target is. */
export const typeOf = (r: Relationship): string => /\/relationships\/([^/]+)$/.exec(r.type ?? "")?.[1] ?? "";

// Part names are the same whatever their case, and a target may write a character by its number.
function sameName(name: string): string {
  try {
    return decodeURIComponent(name).toLowerCase();
  } catch {
    return name.toLowerCase();
  }
}

/** What a Word package holds, by what its relationships and its parts' names say. */
export class WordParts {
  /** The body's folder, with its slash: where the format's programs put its other parts. */
  readonly folder: string;
  private readonly file: OfficeFile;
  private readonly relationships: Relationships;
  /** Every member of the package, in its order. */
  readonly all: readonly PartName[];
  private readonly byName: ReadonlyMap<string, PartName>;

  constructor(file: OfficeFile, relationships: Relationships) {
    this.file = file;
    this.relationships = relationships;
    this.folder = file.mainPart.slice(0, file.mainPart.lastIndexOf("/") + 1);
    this.all = partNames(file);
    this.byName = new Map(this.all.map((n) => [sameName(n), n]));
  }

  /** The member a relationship of `part` names, or the name of one the package does not hold. */
  target(part: string, r: Relationship): { readonly part: PartName; readonly held: boolean } {
    const named = resolveTarget(part, r.target);
    const held = this.byName.get(sameName(named));
    return { part: held ?? named, held: held !== undefined };
  }

  private ofBody(): readonly Relationship[] {
    return (this.relationships.of.get(this.file.mainPart) ?? []).filter((r) => !r.external && r.target !== "");
  }

  /** The parts of text beside the body, by kind in the order their text is given. One a relationship names is here
   * though the package does not hold it, so that its absence is stated. */
  sides(): readonly SidePart[] {
    const found = new Map<string, { readonly kind: SideKind; readonly part: string; readonly ids: string[] }>();
    for (const r of this.ofBody()) {
      const kind = KINDS.find((k) => SIDES[k].type === typeOf(r));
      if (kind === undefined) continue;
      const { part } = this.target(this.file.mainPart, r);
      if (part === this.file.mainPart) continue;
      const known = found.get(part) ?? { kind, part, ids: [] };
      if (r.id !== null) known.ids.push(r.id);
      found.set(part, known);
    }
    for (const part of this.all) {
      if (found.has(part) || part === this.file.mainPart || !part.startsWith(this.folder)) continue;
      const kind = KINDS.find((k) => SIDES[k].named.test(part.slice(this.folder.length)));
      if (kind !== undefined) found.set(part, { kind, part, ids: [] });
    }
    return KINDS.flatMap((k) => [...found.values()].filter((s) => s.kind === k));
  }

  /** The part that defines the styles, or null for none. */
  styles(): PartName | null {
    const stated = this.ofBody().find((r) => typeOf(r) === "styles");
    if (stated !== undefined) return this.target(this.file.mainPart, stated).part;
    return this.byName.get(sameName(`${this.folder}styles.xml`)) ?? null;
  }

  /** The files embedded in the package, and every part that may hold text and is not opened, which they are among; each
   * in the package's order. */
  carried(): { readonly embedded: readonly PartName[]; readonly unopened: readonly PartName[] } {
    const embedded = new Set<PartName>();
    const unopened = new Set<PartName>();
    for (const [from, list] of this.relationships.of)
      for (const r of list) {
        const type = typeOf(r);
        if (r.external || !(EMBEDDED.has(type) || UNOPENED.has(type))) continue;
        const { part, held } = this.target(from, r);
        if (held) (EMBEDDED.has(type) ? embedded : unopened).add(part);
      }
    for (const part of this.all) {
      if (!part.startsWith(this.folder)) continue;
      const name = part.slice(this.folder.length);
      if (/^embeddings\/./i.test(name)) embedded.add(part);
      else if (UNOPENED_NAME.test(name)) unopened.add(part);
    }
    return {
      embedded: this.all.filter((n) => embedded.has(n)),
      unopened: this.all.filter((n) => embedded.has(n) || unopened.has(n)),
    };
  }
}
