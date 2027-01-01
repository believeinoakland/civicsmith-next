// The parts of an office package a copy never carries, and what in the other parts names them.

import { formatRows } from "@civicsmith/found-formats";
import { parseRels } from "@civicsmith/found-formats-container";
import type { LeftOut } from "../contract.ts";
import type { OfficeFormat, Parts } from "./package.ts";
import { unproven } from "./refusal.ts";
import type { LeftOuts } from "./words.ts";
import { expand, valueOf } from "./xml.ts";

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
  [/^word\/people\d*\.xml$/i, "hidden_words"],
];
const ODF: readonly (readonly [RegExp, LeftOut])[] = [
  [/(?:^|\/)Thumbnails\//i, "thumbnails"],
  [/^META-INF\/.*signatures?.*\.xml$/i, "signatures"],
  [/^Versions\/|^VersionList\.xml$/i, "earlier_versions"],
  [/(?:^|\/)ObjectReplacements\//i, "thumbnails"],
  [/^(?:Basic|Scripts|Dialogs)\//i, "active_content"],
  [/^Fonts\//i, "fonts"],
  [/^layout-cache$/i, "program_data"],
];

/** Whether a copy never carries a part, by where it stands. */
export const isLeftOut = (format: OfficeFormat, name: string): boolean =>
  (format.startsWith("od") ? ODF : OOXML).some(([where]) => where.test(name));

/** The same by what a relationship says its part is, wherever that stands. */
const BY_TYPE: readonly (readonly [RegExp, LeftOut])[] = [
  [/\/metadata\/thumbnail$/i, "thumbnails"],
  [/\/customXml$/i, "program_data"],
];

/** A part that is a picture, by its name. */
export const PICTURE = /\.(?:png|jpe?g|jpe|jfif|gif|emf|wmf|tiff?|bmp|webp|ico|wdp|heic)$/i;

/** Takes out of the package every part a copy never carries, and `strays`, with its listing, the relationships to it and
 *  what names those. A part whose content cannot be judged refuses the copy. */
export async function dropParts(
  format: OfficeFormat,
  parts: Parts,
  strays: ReadonlySet<string>,
  leftOut: LeftOuts,
): Promise<void> {
  const odf = format.startsWith("od");
  const gone = new Set<string>();
  const drop = (name: string, as: LeftOut): void => {
    gone.add(name);
    leftOut.add(as);
  };
  if (!odf)
    for await (const r of relationships(parts)) {
      const rule = r.external ? undefined : BY_TYPE.find(([type]) => type.test(r.type ?? ""));
      const name = targetOf(r.source, r.target);
      if (rule) for (const one of namesOf(name)) if (parts.has(one)) drop(one, rule[1]);
    }
  for (const name of strays) drop(name, "program_data");
  const charts = new Set(odf ? [] : await embeddedByCharts(parts));
  for (const name of parts.names()) {
    const rule = (odf ? ODF : OOXML).find(([where]) => where.test(name));
    if (rule) drop(name, rule[1]);
    else if (gone.has(name)) continue;
    else if (charts.has(name)) drop(name, "attached_files");
    else if (!parts.isMarkup(name) && parts.size(name) > 0 && name !== "mimetype" && !PICTURE.test(name))
      throw unproven("part_unread");
  }
  for (const name of gone) {
    parts.delete(name);
    const rels = relsOf(name);
    if (parts.delete(rels)) gone.add(rels);
  }
  await unlist(parts, gone);
  if (!odf) await unrelate(parts, gone);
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

/** The name of the part that states a part's relationships. */
export const relsOf = (name: string): string => name.replace(/([^/]*)$/, "_rels/$1.rels");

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

/** A target as the name of a part it may be: written with an address's codes or without. */
export function decoded(target: string): string {
  try {
    return decodeURIComponent(target);
  } catch {
    return target;
  }
}

const namesOf = (target: string): readonly string[] => [target, decoded(target)];

/** What a relationship weighs in memory as it is read, in bytes about. */
const RELATIONSHIP_WEIGHT = 300;

/** Every relationship of the package, with the part that states it and the one it is of. */
export async function* relationships(parts: Parts) {
  for (const name of parts.names()) {
    if (!name.endsWith(".rels")) continue;
    // They are read all at once, so they are counted first.
    let weight = 0;
    const read = await parts.read(name, (m) => {
      weight = RELATIONSHIP_WEIGHT * m.elements.length;
      parts.room.take(weight);
      return parseRels(m.source);
    });
    if (read?.ok === false) throw unproven("part_unread");
    for (const r of read?.relationships ?? []) yield { rels: name, source: sourceOf(name), ...r };
    parts.room.give(weight);
  }
}

/** The parts that state properties wherever they stand: those the package's own relationships say do, and what an
 *  embedded object of an OpenDocument file states of itself. */
export async function propertyParts(parts: Parts): Promise<ReadonlySet<string>> {
  const named = new Set<string>();
  for await (const r of relationships(parts))
    if (!r.external && /\/(?:metadata\/core-properties|(?:extended|custom)-?properties)$/i.test(r.type ?? ""))
      for (const name of namesOf(targetOf(r.source, r.target))) named.add(name.toLowerCase());
  // Part names are the same whatever their case.
  return new Set(parts.names().filter((name) => name.endsWith("/meta.xml") || named.has(name.toLowerCase())));
}

/** Takes out the package of its own that an older drawing may keep in an attribute, with its words and pictures; and
 *  refuses a file with a picture written in its markup, which no place names and nobody is told of. */
export async function dropWritten(parts: Parts, leftOut: LeftOuts): Promise<void> {
  for (const name of parts.names())
    await parts.read(name, async (m) => {
      if (m.names.some((one) => /(?:^|:)bin(?:Data|ary-data)$/.test(one)))
        for (const t of m.texts)
          if (/^bin(?:Data|ary-data)$/.test(t.in?.local ?? "") && m.source.slice(t.from, t.to).trim() !== "")
            throw unproven("part_unread");
      if (!m.names.some((one) => /(?:^|:)gfxdata$/.test(one))) return;
      const e = parts.edits();
      m.eachAttribute((_, one, from, to) => {
        if (/(?:^|:)gfxdata$/.test(one)) e.put(from, to, "");
      });
      if (!e.any) return;
      leftOut.add("program_data");
      await parts.write(name, m, e);
    });
}

async function embeddedByCharts(parts: Parts): Promise<string[]> {
  const out: string[] = [];
  for await (const r of relationships(parts))
    if (!r.external && /(?:^|\/)charts?\//.test(r.source) && /(?:^|\/)embeddings\//.test(r.target))
      out.push(...namesOf(targetOf(r.source, r.target)));
  return out;
}

// Takes the parts out of the package's list of them; a main part that said it held macros says it holds none.
async function unlist(parts: Parts, gone: ReadonlySet<string>): Promise<void> {
  const [kept, went] = [parts.names().sort(), [...gone].sort()];
  for (const name of ["[Content_Types].xml", "META-INF/manifest.xml"])
    await parts.read(name, async (m) => {
      const e = parts.edits();
      for (const x of m.elements) {
        const listed = valueOf(m, x, x.local === "file-entry" ? "full-path" : "PartName")?.replace(/^\//, "");
        if (listed === undefined || listed === "") continue;
        // A folder is listed while a part stands in it.
        if (gone.has(listed) || (listed.endsWith("/") && isUnder(went, listed) && !isUnder(kept, listed)))
          e.put(x.from, x.to, "");
        const type = x.attrs.find((a) => a.name === "ContentType");
        const plain = type && withoutMacros(m.source.slice(type.from, type.to));
        if (plain) e.put(type.from, type.to, plain);
      }
      if (e.any) await parts.write(name, m, e);
    });
}

// Whether one of these names, in the order of their letters, begins with `folder`.
function isUnder(names: readonly string[], folder: string): boolean {
  let [lo, hi] = [0, names.length];
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (names[mid]! < folder) lo = mid + 1;
    else hi = mid;
  }
  return names[lo]?.startsWith(folder) ?? false;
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
async function unrelate(parts: Parts, gone: ReadonlySet<string>): Promise<void> {
  const lost = new Map<string, Set<string>>();
  const outward = new Map<string, Set<string>>();
  const add = (all: Map<string, Set<string>>, rels: string, id: string): void => {
    let ids = all.get(rels);
    if (!ids) all.set(rels, (ids = new Set()));
    if (ids.has(id)) return;
    parts.room.take(ID_WEIGHT + 2 * id.length);
    ids.add(id);
  };
  for await (const r of relationships(parts)) {
    if (r.id === null) continue;
    if (r.external) add(outward, r.rels, r.id);
    else if (namesOf(targetOf(r.source, r.target)).some((name) => gone.has(name))) add(lost, r.rels, r.id);
  }
  for (const [rels, ids] of outward)
    await parts.read(sourceOf(rels), (m) => {
      const used = quotedIn(m.source, ids);
      for (const id of ids) if (!used.has(id)) add(lost, rels, id);
    });
  for (const rels of parts.names()) {
    const ids = lost.get(rels);
    if (!ids) continue;
    await parts.read(rels, async (m) => {
      const e = parts.edits();
      for (const x of m.elements)
        if (x.local === "Relationship" && ids.has(valueOf(m, x, "Id") ?? "")) e.put(x.from, x.to, "");
      await parts.write(rels, m, e);
    });
    await parts.read(sourceOf(rels), async (m) => {
      const e = parts.edits();
      for (const x of m.elements)
        for (const a of x.attrs) {
          if (!/^r:/.test(a.name) || !ids.has(expand(m.source.slice(a.from, a.to)))) continue;
          const owner = OWNERS.test(x.local) ? (x.parent?.local === "embeddedFont" ? x.parent : x) : null;
          if (owner) e.put(owner.from, owner.to, "");
          else e.put(a.from - a.name.length - 2, a.to + 1, "");
        }
      if (e.any) await parts.write(sourceOf(rels), m, e);
    });
  }
}

/** What an identifier kept weighs in memory beside its letters, in bytes about. */
const ID_WEIGHT = 80;

/** Which of `ids` stand somewhere in `source` between two quotation marks of a kind, gone through once however many
 *  there are. */
export function quotedIn(source: string, ids: ReadonlySet<string>): ReadonlySet<string> {
  const longest = [...ids].reduce((n, id) => Math.max(n, id.length), 0);
  const out = new Set(
    [...ids].filter((id) => /["']/.test(id) && (source.includes(`"${id}"`) || source.includes(`'${id}'`))),
  );
  for (const quote of ['"', "'"])
    for (let at = source.indexOf(quote); at >= 0; ) {
      const next = source.indexOf(quote, at + 1);
      if (next >= 0 && next - at - 1 <= longest) {
        const says = source.slice(at + 1, next);
        if (ids.has(says)) out.add(says);
      }
      at = next;
    }
  return out;
}

/** The media type a copy of `format` is served as. */
export const plainType = (format: OfficeFormat): string => formatRows.find((r) => r.format === format)!.mediaType;
