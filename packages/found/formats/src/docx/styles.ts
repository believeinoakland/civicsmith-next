// Which paragraphs a Word file makes headings, and at what level: by a paragraph's own outline level, else by its
// style's or by that of the styles it is based on. How a paragraph looks is never asked.

import type { PartName } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentRefusal, Unread } from "../../contract.ts";
import { Gathered, scanSidePart } from "../office/parts.ts";
import type { OfficeFile } from "../reader.ts";
import { unread } from "../units.ts";
import { owned } from "./kept.ts";

/** A heading's level from 1, `null` for a document's title, which has none. */
export type Heading = { readonly level: number | null };

type Style = { name: string | null; basedOn: string | null; outline: number | null };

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
  private readonly known = new Map<string, Heading | null>();
  private usual: string | null = null;

  add(id: string, style: Style, usual: boolean): void {
    this.byId.set(id, style);
    if (usual) this.usual = id;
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
    into.push(unread(code, { part, detail: code === "part-unreadable" ? "over-limit" : null }));
    return { ok: true, styles: new Styles() } as const;
  };
  const size = file.container.byName.get(part)?.uncompressedSize ?? 0;
  if (size > readBounds.office.structural_part_bytes.standard) return byIdAlone("part-unreadable");
  const styles = new Styles();
  const gathered = new Gathered();
  let style: Style | null = null;
  // Inside a tracked change of formatting, which holds what a style said before.
  let former = false;
  const seen: { root: string | null; ended: boolean } = { root: null, ended: false };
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
        if (seen.root === null) {
          seen.root = name;
          seen.ended = empty;
        }
        if (name === "style") {
          const id = attrs.get("styleId");
          const type = attrs.get("type") ?? "paragraph";
          former = false;
          style = null;
          if (id === null || type !== "paragraph") return;
          gathered.object();
          style = { name: null, basedOn: null, outline: null };
          styles.add(own(id), style, /^(?:1|true|on)$/.test(attrs.get("default") ?? ""));
          if (empty) style = null;
        } else if (name === "pPrChange") former = !empty;
        else if (style === null || former) return;
        else if (name === "name") style.name = own(attrs.get("val"));
        else if (name === "basedOn") style.basedOn = own(attrs.get("val")) || null;
        else if (name === "outlineLvl") style.outline = outlineOf(attrs.get("val"));
      },
      close(name) {
        if (name === "style") style = null;
        else if (name === "pPrChange") former = false;
        else if (name === seen.root) seen.ended = true;
      },
      text() {},
    },
    notes,
    gathered,
  );
  if (gathered.refusal !== null) return byIdAlone("part-unreadable");
  if (typeof read !== "boolean") return read;
  if (read && seen.root !== "styles") return byIdAlone("part-malformed");
  into.push(...notes);
  if (read && !seen.ended && !notes.some((n) => n.code === "markup-unterminated"))
    into.push(unread("markup-unterminated", { part }));
  return { ok: true, styles: read ? styles : new Styles() };
}
