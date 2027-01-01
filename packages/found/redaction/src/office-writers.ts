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

/** Whether a field in Word, by its instruction, draws one of the file's properties. With these gone a program would draw it
 *  empty, in a page's head as soon as the copy is opened. */
const OF_FILE =
  /^\s*(?:TITLE|SUBJECT|AUTHOR|KEYWORDS|COMMENTS|LASTSAVEDBY|DOCPROPERTY|INFO|CREATEDATE|SAVEDATE|PRINTDATE|EDITTIME|REVNUM|TEMPLATE)(?![a-z])/i;
/** A field's instruction that no program draws anew: it goes on showing what it showed. */
const AS_SHOWN = "ADDIN";
/** A store of values that no file has: a box that repeats a property keeps the words it shows. */
const NO_STORE = "{00000000-0000-0000-0000-000000000000}";
/** An OpenDocument field that draws one of the file's properties. */
const ODF_OF_FILE =
  /^text:(?:title|subject|description|keywords|initial-creator|creator|(?:creation|modification|print)-(?:date|time)|printed-by|editing-(?:duration|cycles)|user-defined|template-name)$/;

/** What an attribute that names a writer says in the copy, or null for any other. */
function insteadOf(e: Element, a: Attr): string | null {
  const local = localOf(a);
  // A list of a slide show's or a workbook's writers has an element for each.
  const isWriter = /^(?:cmAuthor|author|person)$/.test(e.local);
  if (local === "author" || local === "userName" || (isWriter && /^(?:name|displayName)$/.test(local))) return WRITER;
  if (local === "initials") return INITIALS;
  // Where the list of a letter sent to many lies, and how it is asked.
  if (local === "val" && /^(?:connectString|query|udl)$/.test(e.local)) return "";
  if (e.local === "dataBinding" && local === "storeItemID") return NO_STORE;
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

/** A file on somebody's own machine or in their office's folders. */
const LOCAL = /^(?:file:|[a-z]:[\\/]|\\\\)/i;

/** Where a file that the package leads to lies, as the copy has it, or null where that stays: no template's address, and of
 *  another file on somebody's machine its name alone. */
function leadingTo(type: string, target: string): string | null {
  if (/\/attachedTemplate$/i.test(type)) return "about:blank";
  if (!LOCAL.test(target) || !/\/(?:externalLinkPath|mailMerge(?:Header)?Source)$/i.test(type)) return null;
  return target.split(/[\\/]/).at(-1) || "about:blank";
}

/** Gives every writer of the package one name, takes out where the file lay, and leaves what a field drew of the file's
 *  properties as the page shows it. */
export async function forgetWriters(parts: Parts, leftOut: LeftOuts): Promise<void> {
  const leading = new Map<string, Map<string, string>>();
  for await (const r of relationships(parts)) {
    const instead = r.external && r.id !== null ? leadingTo(r.type ?? "", r.target) : null;
    if (instead === null || r.id === null) continue;
    const ids = leading.get(r.rels) ?? new Map<string, string>();
    ids.set(r.id, instead);
    leading.set(r.rels, ids);
  }
  for (const name of parts.names())
    await parts.read(name, async (m) => {
      const e = parts.edits();
      const ids = leading.get(name);
      for (const x of m.elements) {
        if (isNaming(x)) {
          const instead = /initials$/.test(x.local) ? INITIALS : WRITER;
          if (x.close > x.open && m.source.slice(x.open, x.close) !== instead) e.put(x.open, x.close, instead);
          continue;
        }
        // What it shows stands there as plain text. The element stays one, by which others after it are found.
        if (ODF_OF_FILE.test(x.name) && x.close > x.open) {
          e.put(x.from, x.open, "<text:span>");
          e.put(x.close, x.to, "</text:span>");
          continue;
        }
        if (x.local === "instrText" && OF_FILE.test(m.source.slice(x.open, x.close))) e.put(x.open, x.close, AS_SHOWN);
        const leads = ids?.get(valueOf(m, x, "Id") ?? "");
        for (const a of x.attrs) {
          const isField =
            x.local === "fldSimple" && localOf(a) === "instr" && OF_FILE.test(m.source.slice(a.from, a.to));
          const instead = isField ? AS_SHOWN : leads !== undefined && a.name === "Target" ? leads : insteadOf(x, a);
          if (instead !== null && a.to > a.from && m.source.slice(a.from, a.to) !== instead)
            e.put(a.from, a.to, escapeXml(instead));
        }
      }
      if (!e.any) return;
      leftOut.add("hidden_words");
      await parts.write(name, m, e);
    });
}
