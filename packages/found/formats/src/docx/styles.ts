// What a Word file's styles say of a paragraph: whether it is a heading and at what level, by its own outline level,
// else by its style's or by that of the styles it is based on; which list it is in; and whether its words are hidden.
// How a paragraph looks is asked for nothing else.

import type { PartName } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { Nearest } from "../office/nearest.ts";
import { Gathered, scanSidePart } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { type HiddenWords, ofNoText, unread } from "../units.ts";
import { owned } from "./kept.ts";
import type { ListPlace, Shows } from "./story.ts";

/** The list a paragraph is in: its number, the level in it where one is stated, and the style that names the list. */
export type ListIn = { readonly list: string; readonly level: number | null; readonly by: string | null };

/** A heading's level from 1, `null` for a document's title, which has none. */
export type Heading = { readonly level: number | null };

/** The list that is none: it takes a paragraph out of its style's. */
const NO_LIST = "0";

type Style = {
  name: string | null;
  basedOn: string | null;
  outline: number | null;
  list: string | null;
  level: number | null;
  vanish: boolean | null;
};
const blank = (): Style => ({ name: null, basedOn: null, outline: null, list: null, level: null, vanish: null });

/** What each style of a kind states of one thing. */
const nearest = <T>(styles: ReadonlyMap<string, Style>, stated: (style: Style) => T | null): Nearest<T> =>
  new Nearest((id) => {
    const style = styles.get(id);
    return style === undefined ? undefined : { value: stated(style), basedOn: style.basedOn };
  });

/** A toggle of formatting as an element states it: on, unless it says otherwise. */
export const isOn = (attrs: Attributes): boolean => !/^(?:0|false|off)$/.test(attrs.get("val") ?? "");

/** An outline level as a file states it, from 0; 9 is body text. */
export const outlineOf = (stated: string | null): number | null =>
  stated !== null && /^[0-9]$/.test(stated) ? Number(stated) : null;

const headingAt = (outline: number): Heading | null => (outline < 9 ? { level: outline + 1 } : null);

/** The heading a style's name makes: Word writes its built-in styles' names in English whatever language it is in. A
 * name that says nothing is undefined. */
function headingNamed(name: string): Heading | undefined {
  const level = /^heading ?([1-9])$/i.exec(name)?.[1];
  if (level !== undefined) return { level: Number(level) };
  return /^title$/i.test(name) ? { level: null } : undefined;
}

export class Styles {
  private readonly byId = new Map<string, Style>();
  private readonly ofRuns = new Map<string, Style>();
  private readonly lists = nearest(this.byId, (s) => s.list);
  private readonly levels = nearest(this.byId, (s) => s.level);
  private readonly vanishing = nearest(this.byId, (s) => s.vanish);
  private readonly vanishingRuns = nearest(this.ofRuns, (s) => s.vanish);
  private readonly known = new Map<string, Heading | null>();
  private usual: string | null = null;

  add(id: string, style: Style, usual: boolean): void {
    this.byId.set(id, style);
    if (usual) this.usual = id;
  }

  /** Adds a style of runs. */
  addRuns(id: string, style: Style): void {
    this.ofRuns.set(id, style);
  }

  /** The list a paragraph is in: what it states itself, and for what it does not, what its style does; and the style
   * that names the list, where the paragraph does not. Null for none, stated or not. */
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  listOf(style: string | null, own: ListPlace | null): ListIn | null {
    const at = style ?? this.usual;
    const by = own?.list === undefined || own.list === null ? this.lists.of(at) : null;
    const list = own?.list ?? by?.value ?? null;
    if (list === null || list === NO_LIST) return null;
    return { list, level: own?.level ?? this.levels.of(at)?.value ?? null, by: by?.id ?? null };
  }

  /** How much of a text is hidden. */
  // canon:vkfdk1 — What the envelope adds
  hidden({ shown, hid, by }: Shows): HiddenWords {
    let some = hid;
    let shows = shown;
    for (const styles of by) {
      if (some && shows) break;
      if (this.hides(styles)) some = true;
      else shows = true;
    }
    return shows ? (some ? "part" : "none") : "all";
  }

  // Hiding is a toggle: a run's style turns about what its paragraph's says.
  private hides(styles: string): boolean {
    const [paragraph = "", run = ""] = styles.split("\u0000");
    const ofParagraph = this.vanishing.of(paragraph || this.usual)?.value ?? false;
    return ofParagraph !== (this.vanishingRuns.of(run || null)?.value ?? false);
  }

  /** What a paragraph of this style and outline level of its own is; null for no heading. */
  heading(style: string | null, outline: number | null): Heading | null {
    if (outline !== null) return headingAt(outline);
    const id = style ?? this.usual;
    return id === null ? null : this.ofStyle(id);
  }

  private ofStyle(id: string): Heading | null {
    const passed: string[] = [];
    let found: Heading | null | undefined;
    for (let at: string | null = id; at !== null && found === undefined; ) {
      const style: Style | undefined = this.byId.get(at);
      if (this.known.has(at)) found = this.known.get(at) ?? null;
      // A style the file does not define says what it is by its id alone.
      else if (style === undefined) found = headingNamed(at) ?? null;
      else {
        passed.push(at);
        // Styles based on one another in a ring end here.
        this.known.set(at, null);
        found = style.outline !== null ? headingAt(style.outline) : headingNamed(style.name ?? "");
        at = style.basedOn;
      }
    }
    for (const one of passed) this.known.set(one, found ?? null);
    return found ?? null;
  }
}

/** Reads the part that defines a file's styles, `null` where it has none. One that cannot be read, or that holds more
 * than may be kept, is stated among `into`, and the styles are then known by their ids alone. Only a source that did
 * not give its bytes refuses. */
export async function readStyles(
  file: OfficeFile,
  part: PartName | null,
  into: Unread[],
): Promise<{ readonly ok: true; readonly styles: Styles } | DocumentRefusal> {
  if (part === null) return { ok: true, styles: new Styles() };
  const byIdAlone = (code: "part-unreadable" | "part-malformed") => {
    into.push(unread(code, false, { part, detail: code === "part-unreadable" ? "over-limit" : null, misses: [] }));
    return { ok: true, styles: new Styles() } as const;
  };
  const size = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (size > readBounds.office.structural_part_bytes.standard) return byIdAlone("part-unreadable");
  const styles = new Styles();
  const gathered = new Gathered();
  let style: Style | null = null;
  // Inside a tracked change of formatting, which holds what a style said before.
  let former = false;
  const seen: { root: string | null } = { root: null };
  const own = (text: string | null): string => {
    gathered.text(text?.length ?? 0);
    return owned(text ?? "");
  };
  const notes: Unread[] = [];
  const read = await scanSidePart(
    file,
    part,
    {
      open(name, attrs, empty) {
        seen.root ??= name;
        if (name === "style") {
          const id = attrs.get("styleId");
          const type = attrs.get("type") ?? "paragraph";
          former = false;
          style = null;
          if (id === null || (type !== "paragraph" && type !== "character")) return;
          gathered.object();
          style = blank();
          if (type === "character") styles.addRuns(own(id), style);
          else styles.add(own(id), style, /^(?:1|true|on)$/.test(attrs.get("default") ?? ""));
          if (empty) style = null;
        } else if (name === "pPrChange" || name === "rPrChange") former = !empty;
        else if (style === null || former) return;
        else if (name === "name") style.name = own(attrs.get("val"));
        else if (name === "basedOn") style.basedOn = own(attrs.get("val")) || null;
        else if (name === "outlineLvl") style.outline = outlineOf(attrs.get("val"));
        else if (name === "numId") style.list = own(attrs.get("val")) || null;
        else if (name === "ilvl") style.level = outlineOf(attrs.get("val"));
        else if (name === "vanish") style.vanish = isOn(attrs);
      },
      close(name) {
        if (name === "style") style = null;
        else if (name === "pPrChange" || name === "rPrChange") former = false;
      },
      text() {},
    },
    notes,
    gathered,
  );
  if (gathered.refusal !== null) return byIdAlone("part-unreadable");
  if (typeof read !== "boolean") return read;
  if (read && seen.root !== "styles") return byIdAlone("part-malformed");
  into.push(...ofNoText(notes, []));
  return { ok: true, styles: read ? styles : new Styles() };
}
