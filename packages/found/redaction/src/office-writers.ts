// Who wrote in an office file: the names it gives beside its comments and its tracked changes, whoever keeps it locked,
// and the folders it lay in, which are often called by a person. No page shows them, and no place names them, so a copy
// has the same word for every writer.

import { relationships } from "./office-parts.ts";
import type { Parts } from "./package.ts";
import type { LeftOuts } from "./words.ts";
import { type Attr, type Element, escapeXml, valueOf } from "./xml.ts";

/** What stands for every writer, and for their initials. */
const WRITER = "Author";
const INITIALS = "A";

const localOf = (a: Attr): string => a.name.slice(a.name.indexOf(":") + 1);

/** What an attribute that names a writer says in the copy, or null for any other. */
function insteadOf(e: Element, a: Attr): string | null {
  const local = localOf(a);
  // A list of a slide show's or a workbook's writers has an element for each.
  const isWriter = /^(?:cmAuthor|author|person)$/.test(e.local);
  if (local === "author" || local === "userName" || (isWriter && /^(?:name|displayName)$/.test(local))) return WRITER;
  if (local === "initials") return INITIALS;
  // The folder a workbook was last saved in.
  if (e.local === "absPath" && local === "url") return "";
  if (isWriter && /^(?:userId|providerId)$/.test(local)) return "None";
  return null;
}

/** The elements whose whole text names a writer: of a workbook's comments, and of an OpenDocument file's comments and
 *  changes, whose own properties stand elsewhere. */
function isNaming(e: Element): boolean {
  if (e.local === "author") return e.parent?.local === "authors";
  const isOfNote = /^(?:annotation|change-info)$/.test(e.parent?.local ?? "");
  return isOfNote && /^(?:creator|(?:creator|sender)-initials)$/.test(e.local);
}

/** Gives every writer of the package one name, and takes out where the file lay. */
export async function forgetWriters(parts: Parts, leftOut: LeftOuts): Promise<void> {
  const templates = new Map<string, Set<string>>();
  for await (const r of relationships(parts))
    if (r.external && r.id !== null && /\/attachedTemplate$/i.test(r.type ?? "")) {
      const ids = templates.get(r.rels) ?? new Set();
      ids.add(r.id);
      templates.set(r.rels, ids);
    }
  for (const name of parts.names())
    await parts.read(name, async (m) => {
      const e = parts.edits();
      const ids = templates.get(name);
      for (const x of m.elements) {
        if (isNaming(x)) {
          const instead = /initials$/.test(x.local) ? INITIALS : WRITER;
          if (x.close > x.open && m.source.slice(x.open, x.close) !== instead) e.put(x.open, x.close, instead);
          continue;
        }
        const isTemplate = ids?.has(valueOf(m, x, "Id") ?? "") ?? false;
        for (const a of x.attrs) {
          const instead = isTemplate && a.name === "Target" ? "about:blank" : insteadOf(x, a);
          if (instead !== null && a.to > a.from && m.source.slice(a.from, a.to) !== instead)
            e.put(a.from, a.to, escapeXml(instead));
        }
      }
      if (!e.any) return;
      leftOut.add("hidden_words");
      await parts.write(name, m, e);
    });
}
