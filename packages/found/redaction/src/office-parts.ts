// The parts of an office package a copy never carries, and what in the other parts names them.

import { formatRows } from "@civicsmith/found-formats";
import { parseRels } from "@civicsmith/found-formats-container";
import type { LeftOut } from "../contract.ts";
import { type OfficeFormat, type Parts, setText } from "./package.ts";
import { unproven } from "./refusal.ts";
import type { LeftOuts } from "./words.ts";
import { Edits, expand, valueOf } from "./xml.ts";

// What is left out, by where it stands. A store of bound data, a thumbnail and a kept calculation order repeat what the
// document says; a shared workbook's log of changes, what its cells said before; a macro is a program and may hold its words in a form that cannot be judged.
const OOXML: readonly (readonly [RegExp, LeftOut])[] = [
  [/^customXml\//i, "program_data"],
  [/^docProps\/thumbnail\./i, "thumbnails"],
  [/(?:^|\/)printerSettings\d*\.bin$/i, "program_data"],
  [/^xl\/calcChain\.(?:xml|bin)$/i, "program_data"],
  [/^xl\/revisions\//i, "earlier_versions"],
  [/^_xmlsignatures\//i, "signatures"],
  [/(?:^|\/)vba(?:Project|ProjectSignature\w*|Data)\.(?:bin|xml)$/i, "active_content"],
  [/^(?:word|ppt)\/fonts\//i, "fonts"],
];
const ODF: readonly (readonly [RegExp, LeftOut])[] = [
  [/^Thumbnails\//i, "thumbnails"],
  [/^META-INF\/.*signatures?.*\.xml$/i, "signatures"],
  [/^Versions\/|^VersionList\.xml$/i, "earlier_versions"],
  [/^ObjectReplacements\//i, "thumbnails"],
  [/^(?:Basic|Scripts|Dialogs)\//i, "active_content"],
  [/^Fonts\//i, "fonts"],
  [/^layout-cache$/i, "program_data"],
];

/** A part that is a picture, by its name. */
export const PICTURE = /\.(?:png|jpe?g|jfif|gif|emf|wmf|tiff?|bmp|webp|ico|wdp|heic)$/i;

/** Takes out of the package every part a copy never carries, with its listing, the relationships to it and what names
 *  those. A part whose content cannot be judged refuses the copy. */
export function dropParts(format: OfficeFormat, parts: Parts, leftOut: LeftOuts): void {
  const odf = format.startsWith("od");
  const gone = new Set<string>();
  const drop = (name: string, as: LeftOut): void => {
    gone.add(name);
    leftOut.add(as);
  };
  const charts = new Set(odf ? [] : embeddedByCharts(parts));
  for (const [name, part] of parts) {
    const rule = (odf ? ODF : OOXML).find(([where]) => where.test(name));
    if (rule) drop(name, rule[1]);
    else if (charts.has(name)) drop(name, "attached_files");
    else if (!part.markup && part.bytes.length > 0 && name !== "mimetype" && !PICTURE.test(name))
      throw unproven("part_unread");
  }
  for (const name of gone) {
    parts.delete(name);
    const rels = relsOf(name);
    if (parts.delete(rels)) gone.add(rels);
  }
  if (odf) unlist(parts, gone);
  else {
    unlist(parts, gone);
    unrelate(parts, gone);
  }
}

// The words programs name their parts by, which a passage of the same word is not looked for among.
const PART_WORDS = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${(
    "word xl ppt docProps rels media theme themes style styles stylesWithEffects settings webSettings fontTable numbering " +
    "header footer footnotes endnotes comments commentsExtended commentsIds people persons person document core app custom " +
    "customXml item itemProps thumbnail worksheets worksheet sheet chartsheets workbook sharedStrings metadata drawing " +
    "drawings vmlDrawing chart charts colors table tables slide slides slideLayout slideLayouts slideMaster slideMasters " +
    "notesSlide notesSlides notesMaster notesMasters handoutMaster handoutMasters presentation presProps viewProps " +
    "tableStyles tags image images picture pictures object content meta manifest mimetype glossary embeddings " +
    "externalLink externalLinks queryTable queryTables connections threadedComment threadedComments printerSettings " +
    "diagrams data layout quickStyle configurations2 accelerator current xml png jpeg"
  )
    .split(" ")
    .join("|")})\\d*(?![\\p{L}\\p{N}])`,
  "giu",
);
/** What of a part's name, or a path to one, is its file's own. */
export const ownWords = (name: string): string => name.replace(PART_WORDS, " ");

const relsOf = (name: string): string => name.replace(/([^/]*)$/, "_rels/$1.rels");

// The part a relationships part is of; the empty name for the package's own.
const sourceOf = (rels: string): string => rels.replace(/(^|\/)_rels\/([^/]*)\.rels$/, "$1$2");

/** A relationship's target as a part's name, from the part that states it. */
export function targetOf(source: string, target: string): string {
  const base = target.startsWith("/") ? [] : source.split("/").slice(0, -1);
  for (const step of target.split("/")) {
    if (step === "..") base.pop();
    else if (step !== "" && step !== ".") base.push(step);
  }
  return base.join("/");
}

/** Every relationship of the package, with the part that states it and the one it is of. */
export function* relationships(parts: Parts) {
  for (const [name, part] of parts) {
    if (!name.endsWith(".rels") || !part.markup) continue;
    const read = parseRels(part.markup.source);
    if (!read.ok) throw unproven("part_unread");
    for (const r of read.relationships) yield { rels: name, source: sourceOf(name), ...r };
  }
}

const embeddedByCharts = (parts: Parts): string[] =>
  [...relationships(parts)]
    .filter((r) => !r.external && /(?:^|\/)charts?\//.test(r.source) && /(?:^|\/)embeddings\//.test(r.target))
    .map((r) => targetOf(r.source, r.target));

// Takes the parts out of the package's list of them; a main part that said it held macros says it holds none.
function unlist(parts: Parts, gone: ReadonlySet<string>): void {
  for (const name of ["[Content_Types].xml", "META-INF/manifest.xml"]) {
    const part = parts.get(name);
    if (!part?.markup) continue;
    const m = part.markup;
    const e = new Edits();
    for (const x of m.elements) {
      const listed = valueOf(m, x, x.local === "file-entry" ? "full-path" : "PartName")?.replace(/^\//, "");
      if (listed === undefined || listed === "") continue;
      if (
        gone.has(listed) ||
        (listed.endsWith("/") &&
          listed !== "/" &&
          [...gone].some((g) => g.startsWith(listed)) &&
          ![...parts.keys()].some((p) => p.startsWith(listed)))
      )
        e.put(x.from, x.to, "");
      const type = x.attrs.find((a) => a.name === "ContentType");
      const plain = type && withoutMacros(m.source.slice(type.from, type.to));
      if (plain) e.put(type.from, type.to, plain);
    }
    if (e.any) setText(part, e.apply(m.source));
  }
}

const OPEN = "application/vnd.openxmlformats-officedocument";
const MACRO_TYPES: Readonly<Record<string, string>> = {
  "application/vnd.ms-word.document.macroEnabled.main+xml": `${OPEN}.wordprocessingml.document.main+xml`,
  "application/vnd.ms-word.template.macroEnabledTemplate.main+xml": `${OPEN}.wordprocessingml.template.main+xml`,
  "application/vnd.ms-excel.sheet.macroEnabled.main+xml": `${OPEN}.spreadsheetml.sheet.main+xml`,
  "application/vnd.ms-excel.template.macroEnabled.main+xml": `${OPEN}.spreadsheetml.template.main+xml`,
  "application/vnd.ms-powerpoint.presentation.macroEnabled.main+xml": `${OPEN}.presentationml.presentation.main+xml`,
  "application/vnd.ms-powerpoint.slideshow.macroEnabled.main+xml": `${OPEN}.presentationml.slideshow.main+xml`,
  "application/vnd.ms-powerpoint.template.macroEnabled.main+xml": `${OPEN}.presentationml.template.main+xml`,
};
const withoutMacros = (type: string): string | undefined => MACRO_TYPES[type];

// Elements that are nothing without the part they name.
const OWNERS = /^(?:externalData|embedRegular|embedBold|embedItalic|embedBoldItalic|embeddedFont)$/;

// Takes out every relationship to a part that is gone, and an outward one that nothing in its part uses any longer; and
// what in the part names one.
function unrelate(parts: Parts, gone: ReadonlySet<string>): void {
  const lost = new Map<string, Set<string>>();
  for (const r of relationships(parts)) {
    if (r.id === null) continue;
    const own = parts.get(r.source)?.markup;
    const unused = r.external && own != null && !own.source.includes(`"${r.id}"`) && !own.source.includes(`'${r.id}'`);
    if (!(r.external ? unused : gone.has(targetOf(r.source, r.target)))) continue;
    const set = lost.get(r.rels) ?? new Set();
    set.add(r.id);
    lost.set(r.rels, set);
  }
  for (const [rels, ids] of lost) {
    const part = parts.get(rels)!;
    const m = part.markup!;
    const e = new Edits();
    for (const x of m.elements)
      if (x.local === "Relationship" && ids.has(valueOf(m, x, "Id") ?? "")) e.put(x.from, x.to, "");
    setText(part, e.apply(m.source));
    const source = parts.get(sourceOf(rels));
    if (!source?.markup) continue;
    const s = source.markup;
    const edits = new Edits();
    for (const x of s.elements)
      for (const a of x.attrs) {
        if (!/^r:/.test(a.name) || !ids.has(expand(s.source.slice(a.from, a.to)))) continue;
        const owner = OWNERS.test(x.local) ? (x.parent?.local === "embeddedFont" ? x.parent : x) : null;
        if (owner) edits.put(owner.from, owner.to, "");
        else edits.put(a.from - a.name.length - 2, a.to + 1, "");
      }
    if (edits.any) setText(source, edits.apply(s.source));
  }
}

/** The media type a copy of `format` is served as. */
export const plainType = (format: OfficeFormat): string => formatRows.find((r) => r.format === format)!.mediaType;
