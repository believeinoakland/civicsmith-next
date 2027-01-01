// An OOXML or ODF package's copy: a fresh ZIP of the same parts in the same order (less the parts removed), each
// written from its verified bytes with its original method, one fixed time, no extra field and no comment; only image
// parts and the parts holding a document's authors, dates and properties change.

import {
  type Container,
  type ContainerEntry,
  corePropertiesPart,
  crc32,
  normalizePartName,
  odfManifestPart,
  type PartRefusal,
  readContainer,
  readPart,
} from "@civicsmith/found-formats-container";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { compress, latin1 } from "../bytes.ts";
import { utf8 } from "../platform.ts";
import { refused, refusedAt } from "../refusal.ts";
import { cleanImage, imageKind, mediaKind } from "./images.ts";
import { isFileName, isLocal, isPath, namesPath } from "./places.ts";
import {
  AS_SHOWN,
  attributesAt,
  editXml,
  FIXED_DATE,
  NOWHERE,
  newScan,
  type QName,
  type Scan,
  type XmlRules,
} from "./xml.ts";

/** The most entries a package may hold. */
const CLEAN_MAX_ENTRIES = boundOf("office", "entries");
/** The most one part may inflate to, over what it holds. */
const RATIO_MAX = boundOf("archive", "ratio");
/** The most uncompressed bytes one part may declare. */
export const CLEAN_MAX_PART_BYTES = boundOf("document", "part_bytes");

const CUSTOM_PART = "docProps/custom.xml";
// The OOXML parts removed: custom properties, custom XML data (which can carry a document library's properties,
// people's names among them), printer settings (a printer's name), PowerPoint's logs of a shared deck's edits (who
// made each, and when), the small picture of the first page, which shows it as it was when it was last saved, the
// signatures, which hold their signers' certificates and are void in any copy, a label that names the office whose
// rules the file was under, and the list of those to whom a letter goes.
const REMOVED_PART = (n: string): boolean =>
  n === CUSTOM_PART ||
  /^customXml\//i.test(n) ||
  /(^|\/)printerSettings\//i.test(n) ||
  /^ppt\/(?:revisionInfo[^/]*\.xml$|changesInfos\/)/i.test(n) ||
  /^(?:docProps\/thumbnail\.[^/]*$|_xmlsignatures\/|docMetadata\/|word\/recipientData[^/]*\.xml$)/i.test(n);
/** The same of an OpenDocument package: its small picture, its signatures, and its earlier versions, each whole. */
const REMOVED_ODF_PART = (n: string): boolean =>
  /^(?:Thumbnails\/|Versions\/|VersionList\.xml$|META-INF\/[^/]*signatures?[^/]*\.xml$)/i.test(n);
const named = (el: QName, attrs: readonly string[], value: "" | typeof FIXED_DATE | null = "") =>
  attrs.map((a) => ({ el, attr: ["", a] as const, value }));

// The parts that state a file's properties, each written anew without one, whatever it said: no page shows them, and who
// gave a document, or whom it is about, is often named in its title or its subject. So nothing of them is to be looked for
// in the copy.
const XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NO_CORE = utf8(
  `${XML_HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"/>`,
);
const NO_APP = utf8(
  `${XML_HEAD}<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"/>`,
);
const NO_META = utf8(
  `${XML_HEAD}<office:document-meta xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" office:version="1.2"><office:meta/></office:document-meta>`,
);

/** Whether a part of a package's properties states any: a text, or a remark. OpenDocument's states some by attributes. */
function statesAny(bytes: Uint8Array, without: Uint8Array): boolean {
  if (without === NO_META) return latin1(bytes) !== latin1(NO_META);
  const s = latin1(bytes).replace(/^(?:\xef\xbb\xbf)?<\?xml[^>]*\?>/, "");
  return /<[!?]/.test(s) || /\S/.test(s.replace(/<[^>]*>/g, ""));
}

const RELATIONSHIP = /<(?:[\w.-]+:)?Relationship(?=[\s/>])(?:[^>"']|"[^"]*"|'[^']*')*>/g;
/** The parts that state a package's properties, each with what stands in its place: by their names, and by what the
 *  package's own list says of one that stands elsewhere. */
function propertiesIn(family: "ooxml" | "odf", rels: Uint8Array | null): (name: string) => Uint8Array | null {
  const called = new Map<string, Uint8Array>();
  for (const [tag] of rels === null ? [] : latin1(rels).matchAll(RELATIONSHIP)) {
    const target = /\sTarget\s*=\s*["']([^"']*)["']/.exec(tag)?.[1];
    const made = /\/metadata\/core-properties["']/i.test(tag)
      ? NO_CORE
      : /\/extended-?properties["']/i.test(tag)
        ? NO_APP
        : null;
    if (target !== undefined && made !== null) called.set(resolvePath("", target).toLowerCase(), made);
  }
  return (name) => {
    const small = name.toLowerCase();
    if (family === "odf") return small === "meta.xml" ? NO_META : null;
    if (small === corePropertiesPart.toLowerCase()) return NO_CORE;
    return small === "docprops/app.xml" ? NO_APP : (called.get(small) ?? null);
  };
}

// The edits for one part of an OOXML package, or null when it holds none. `dropped` holds the relationship ids of this
// part (or, for a `.rels` part, of its source) whose targets are removed.
function ooxmlRules(
  name: string,
  removed: ReadonlySet<string>,
  dropped: ReadonlySet<string> | undefined,
  hasOwnViews: boolean,
  isNaming: boolean,
): XmlRules | null {
  const own = ownRules(name.toLowerCase(), name, removed, hasOwnViews, isNaming);
  if (!dropped?.size) return own;
  const r: XmlRules = own ?? {};
  if (/(^|\/)_rels\/[^/]*\.rels$/.test(name))
    return {
      ...r,
      drop: [
        {
          el: ["rel", "Relationship"],
          when: (a) => dropped.has(a.Id ?? "") || (r.drop ?? []).some(({ when }) => when(a)),
        },
      ],
    };
  return { ...r, attrs: [...(r.attrs ?? []), { attr: ["r", "id"], value: null, when: (v: string) => dropped.has(v) }] };
}

/** What a part leads to outside the package, where that is a file on somebody's computer: what it was is told no more. */
const OUTWARD_TARGET = {
  el: ["rel", "Relationship"],
  attr: ["", "Target"],
  value: NOWHERE,
  when: (v: string, attrs: () => Readonly<Record<string, string>>) => attrs().TargetMode === "External" && isLocal(v),
} as const;

/** What a picture or another drawing is called where that is the file it was put in from, which the program writes by
 *  itself. Any other description stays: whoever reads the document here is shown it. */
const DRAWINGS = (
  [
    ["wp", "docPr"],
    ["pic", "cNvPr"],
    ["p", "cNvPr"],
    ["xdr", "cNvPr"],
  ] as QName[]
).flatMap((el) => [
  { el, attr: ["", "name"] as const, value: "" as const, when: isFileName },
  { el, attr: ["", "descr"] as const, value: "" as const, when: isPath },
  { el, attr: ["", "title"] as const, value: "" as const, when: isPath },
]);
/** The same of the older kind of drawing. */
const OLD_DRAWINGS = [
  { attr: ["o", "title"] as const, value: "" as const, when: isFileName },
  ...["shape", "imagedata", "rect"].map((el) => ({
    ...{ el: ["v", el] as const, attr: ["", "alt"] as const },
    ...{ value: "" as const, when: isPath },
  })),
  { attr: ["o", "suggestedsigneremail"] as const, value: "" as const },
];
/** Whether a field in Word, by its instruction, draws one of the file's properties, or names a file on a computer. With
 *  the properties gone Word would draw the first empty, in a page's head as soon as it is opened. */
const OF_FILE =
  /^\s*(?:TITLE|SUBJECT|AUTHOR|KEYWORDS|COMMENTS|LASTSAVEDBY|DOCPROPERTY|DOCVARIABLE|INFO|CREATEDATE|SAVEDATE|PRINTDATE|EDITTIME|REVNUM|TEMPLATE)(?![a-z])/i;
const isOfFile = (instruction: string): boolean => OF_FILE.test(instruction) || namesPath(instruction);
/** The numbers Word gives each sitting in which something was written: two papers that share one were written in one
 *  file, so they lead from this one to others of the same hand. */
const SITTINGS = "rsidR rsidRPr rsidRDefault rsidP rsidTr rsidSect rsidDel"
  .split(" ")
  .map((one) => ({ attr: ["w", one] as const, value: null }));

const [CELLS, SCENARIO] = [utf8("sheetData"), utf8("scenario")];
/** Whether a sheet keeps other figures for its cells, which stand after these: what comes before is gone through for
 *  nothing else, and a sheet may be very long. */
function hasScenarios(bytes: Uint8Array): boolean {
  // One in UTF-16, which is rare, is taken to have some.
  if (bytes[0] === 0xff || bytes[0] === 0xfe) return true;
  const stands = (word: Uint8Array, at: number): boolean => word.every((c, k) => bytes[at + k] === c);
  for (let i = bytes.length - 1; i >= 0; i--) {
    if (bytes[i] !== 0x73) continue;
    if (stands(SCENARIO, i)) return true;
    if (stands(CELLS, i)) return false;
  }
  return false;
}

function ownRules(
  n: string,
  name: string,
  removed: ReadonlySet<string>,
  hasOwnViews: boolean,
  isNaming: boolean,
): XmlRules | null {
  if (name === "[Content_Types].xml" && removed.size)
    return { drop: [{ el: ["ct", "Override"], when: (a) => removed.has(normalizePartName(a.PartName ?? "")) }] };
  if (n.endsWith(".rels"))
    return {
      drop: [{ el: ["rel", "Relationship"], when: (a) => /\/(?:attachedTemplate|mailMerge\w+)$/.test(a.Type ?? "") }],
      attrs: [OUTWARD_TARGET],
    };
  if (/^(?:word|xl)\/documenttasks\/[^/]+\.xml$/.test(n))
    return {
      attrs: [
        ...named(["tasks", "Event"], ["time"], FIXED_DATE),
        ...["Attribution", "Assign", "Unassign"].flatMap((el) =>
          named(["tasks", el], ["userId", "userName", "userProvider"]),
        ),
      ],
    };
  if (n.endsWith(".vml")) return { attrs: OLD_DRAWINGS };
  if (
    /^(?:ppt\/(?:slides|slidelayouts|slidemasters|notesslides|notesmasters|handoutmasters)|xl\/drawings)\/[^/]+\.xml$/.test(
      n,
    )
  )
    return { attrs: DRAWINGS };
  if ((hasOwnViews || isNaming) && /^xl\/(?:worksheets|chartsheets)\/[^/]+\.xml$/.test(n))
    return {
      remove: hasOwnViews ? [["x", "customSheetViews"]] : [],
      attrs: [
        ...["display", "tooltip"].map((a) => ({
          ...{ el: ["x", "hyperlink"] as const, attr: ["", a] as const },
          ...{ value: null, when: isPath },
        })),
        // Who keeps other figures for some cells; what is said of these begins, by itself, with that name and the day.
        ...named(["x", "scenario"], ["user"], null),
        {
          ...{ el: ["x", "scenario"] as const, attr: ["", "comment"] as const, value: null },
          when: (v: string, attrs: () => Readonly<Record<string, string>>) => {
            const { user } = attrs();
            return Boolean(user) && v.includes(user!);
          },
        },
      ],
    };
  if (n === "xl/connections.xml")
    return {
      attrs: [
        ...named(["x", "connection"], ["sourceFile", "odcFile", "description"], null),
        ...named(["x", "dbPr"], ["connection"]),
        ...named(["x", "dbPr"], ["command", "serverCommand"], null),
        ...named(["x", "textPr"], ["sourceFile"], null),
        ...named(["x", "olapPr"], ["localConnection"], null),
        ...named(["x15", "oledbPr"], ["connection"]),
      ],
    };
  if (/^word\/.+\.xml$/.test(n))
    return {
      attrs: [
        ...SITTINGS,
        ...DRAWINGS,
        ...OLD_DRAWINGS,
        { el: ["w", "fldSimple"], attr: ["w", "instr"], value: AS_SHOWN, when: isOfFile },
        { el: ["w", "hyperlink"], attr: ["w", "tooltip"], value: "", when: isPath },
        ...(
          [
            ["w", "author"],
            ["w", "initials"],
            ["w15", "author"],
            ["w15", "providerId"],
            ["w15", "userId"],
          ] as QName[]
        ).map((attr) => ({ attr, value: "" as const })),
        ...(
          [
            ["w", "date"],
            ["w16cex", "dateUtc"],
            ["w16du", "dateUtc"],
          ] as QName[]
        ).map((attr) => ({ attr, value: null })),
        // Who reacted to a comment, and when.
        ...named(["cr", "reactionInfo"], ["dateUtc"], null),
        ...named(["cr", "user"], ["userId", "userName", "userProvider"]),
      ],
      // The second is that of a field taken out while changes were tracked.
      textWhen: ["instrText", "delInstrText"].map((el) => ({ el: ["w", el], when: isOfFile, to: AS_SHOWN })),
      fieldMark: { el: ["w", "fldChar"], attr: "fldCharType" },
      remove: [
        // A box that repeats one of the file's properties would be filled anew from it, and so stand empty.
        ["w", "dataBinding"],
        ["w15", "dataBinding"],
        // What a program keeps with a field and no page shows: of a link, its address once more.
        ["w", "fldData"],
        ["w", "rsid"],
        ...(/^word\/(?:glossary\/)?settings\.xml$/.test(n)
          ? ([
              ["w", "attachedTemplate"],
              ["w", "docVars"],
              ["w", "mailMerge"],
              ["w", "rsids"],
              ["w14", "docId"],
              ["w15", "docId"],
            ] as QName[])
          : []),
      ],
    };
  if (n === "ppt/commentauthors.xml")
    return {
      attrs: [
        ...named(["p", "cmAuthor"], ["name", "initials"]),
        ...named(["p15", "presenceInfo"], ["userId", "providerId"]),
      ],
    };
  if (n === "ppt/authors.xml")
    return { attrs: named(["p188", "author"], ["name", "initials", "userId", "providerId"]) };
  if (/^ppt\/comments\/[^/]+\.xml$/.test(n))
    return {
      attrs: [
        ...named(["p", "cm"], ["dt"], null),
        ...named(["p188", "cm"], ["created"], FIXED_DATE),
        ...named(["p188", "reply"], ["created"], FIXED_DATE),
        ...named(["p1912", "event"], ["time"], FIXED_DATE),
        ...named(["p228", "event"], ["time"], FIXED_DATE),
        ...named(["p223", "instance"], ["time"], FIXED_DATE),
      ],
    };
  if (/^xl\/(?:comments[^/]*|comments\/[^/]+)\.xml$/.test(n)) return { empty: [["x", "author"]], authorRuns: true };
  if (/^xl\/persons\/[^/]+\.xml$/.test(n))
    return { attrs: named(["xtc", "person"], ["displayName", "userId", "providerId"]) };
  if (/^xl\/threadedcomments\/[^/]+\.xml$/.test(n)) return { attrs: named(["xtc", "threadedComment"], ["dT"], null) };
  if (/^xl\/pivotcache\/pivotcachedefinition[^/]*\.xml$/.test(n))
    return {
      attrs: named(["x", "pivotCacheDefinition"], ["refreshedBy", "refreshedDate", "refreshedDateIso"], null),
    };
  if (/^xl\/revisions\/[^/]+\.xml$/.test(n))
    return {
      attrs: [
        ...named(["x", "header"], ["userName"]),
        ...named(["x", "header"], ["dateTime"], FIXED_DATE),
        ...named(["x", "userInfo"], ["name"]),
        ...named(["x", "userInfo"], ["dateTime"], FIXED_DATE),
        ...named(["x", "rcmt"], ["author"]),
      ],
    };
  if (n === "xl/workbook.xml")
    return {
      attrs: named(["x", "fileSharing"], ["userName"]),
      // Excel calls each member's own view of a shared workbook by that member's name.
      remove: [
        ["x15ac", "absPath"],
        ["x", "customWorkbookViews"],
      ],
    };
  return null;
}

// The elements emptied in every ODF part but the meta and the manifest: an annotation's or a change's author and date,
// a date in words too, and the initials under the name LibreOffice gave them before OpenDocument had one.
const ODF_EMPTIED: readonly QName[] = [
  ["dc", "creator"],
  ["dc", "date"],
  ["meta", "creator-initials"],
  ["meta", "date-string"],
  ["loext", "sender-initials"],
];

// A settings item naming the printer, a source of addresses, or the sittings in which something was written: its
// `config:name`, under whatever prefix the part declares.
const ODF_PRINTER_ITEMS = new Set(
  "PrinterName PrinterSetup CurrentDatabaseDataSource CurrentDatabaseCommand Rsid RsidRoot".split(" "),
);
/** What the other parts state beside their words: a file on somebody's computer, and the sittings. */
const ODF_ATTRS = [
  { attr: ["xlink", "href"] as const, value: NOWHERE, when: (v: string) => isPath(v) || /^\s*\.\.\//.test(v) },
  { attr: ["officeooo", "rsid"] as const, value: null },
  { attr: ["officeooo", "paragraph-rsid"] as const, value: null },
] as const;
/** The fields that draw one of the file's properties. With these gone they would be drawn empty, so each gives way to the
 *  text that it shows. */
const ODF_OF_FILE = (
  "title subject description keywords initial-creator creator creation-date creation-time modification-date " +
  "modification-time print-date print-time printed-by editing-duration editing-cycles user-defined template-name"
)
  .split(" ")
  .map((one): QName => ["text", one]);
/** A formula names a linked file by its whole address, and so does the sheet on which its values are kept: a number in
 *  its place, the same wherever the part names the file. An apostrophe in the address stands twice, or after a stroke. */
const LINKED_FILE = /(&apos;|')(file:(?:\1\1|\\\1|(?!\\?\1)[^"<>])*)\1(?=#)/gi;
function linkedFiles(): XmlRules["attrs"] {
  const numbers = new Map<string, number>();
  const value = (v: string): string =>
    v.replace(LINKED_FILE, (_, quote: string, address: string) => {
      if (!numbers.has(address)) numbers.set(address, numbers.size + 1);
      return `${quote}file:///${numbers.get(address)}${quote}`;
    });
  const when = (v: string): boolean => /file:/i.test(v);
  return (
    [
      ["table", "formula"],
      ["table", "name"],
      ["table", "expression"],
      ["table", "condition"],
      ["style", "condition"],
      ["calcext", "value"],
    ] as QName[]
  ).map((attr) => ({ attr, value, when }));
}
const isPrinterItem = ([k, v]: [string, string]): boolean =>
  (k === "name" || k.endsWith(":name")) && ODF_PRINTER_ITEMS.has(v);

// The edits for one part of an ODF package, or null.
function odfRules(name: string): XmlRules | null {
  if (name === odfManifestPart)
    return {
      drop: [
        {
          el: ["manifest", "file-entry"],
          when: (a) =>
            Object.entries(a).some(
              ([k, v]) => /(?:^|:)full-path$/.test(k) && v !== "/" && REMOVED_ODF_PART(normalizePartName(v)),
            ),
        },
      ],
    };
  // The printer's name and its driver's setup, which carries the name again, are the ODF printer settings.
  if (name === "settings.xml")
    return {
      drop: [{ el: ["config", "config-item"], when: (a) => Object.entries(a).some(isPrinterItem) }],
      empty: ODF_EMPTIED,
    };
  if (/\.xml$/i.test(name))
    return { empty: ODF_EMPTIED, unwrap: ODF_OF_FILE, attrs: [...ODF_ATTRS, ...(linkedFiles() ?? [])] };
  return null;
}

// A legacy Excel comment's text without its leading author run: the first run of a comment's text, bold, whose text
// is one of the part's authors and a colon, as Excel writes it; read before the authors are emptied.
function withoutAuthorRuns(bytes: Uint8Array): Uint8Array {
  const s = latin1(bytes);
  const authors = new Set(
    [...s.matchAll(/<(?:[\w.-]+:)?author>([^<]*)<\/(?:[\w.-]+:)?author>/g)].map((m) => `${m[1]}:`),
  );
  if (!authors.size) return bytes;
  const t = s.replace(
    /(<([\w.-]+:)?text>)\s*(<\2r>(?:(?!<\/\2r>)[\s\S])*?<\/\2r>)/g,
    (whole: string, open: string, p: string | undefined, run: string) => {
      const bold = new RegExp(`<${p ?? ""}b(?:\\s+val="(?:1|true)")?\\s*/>`).test(run);
      const text = new RegExp(`<${p ?? ""}t(?:\\s[^>]*)?>([^<]*)</${p ?? ""}t>`).exec(run)?.[1];
      return bold && text !== undefined && authors.has(text.trim()) ? open : whole;
    },
  );
  if (t === s) return bytes;
  const out = new Uint8Array(t.length);
  for (let i = 0; i < t.length; i++) out[i] = t.charCodeAt(i);
  return out;
}

const deflateRaw = (bytes: Uint8Array): Promise<Uint8Array> => compress(bytes, "deflate-raw");

// 1980-01-01, the one time every copied entry carries.
const DOS_DATE = 0x0021;
const le16 = (v: number): number[] => [v & 255, (v >> 8) & 255];
const le32 = (v: number): number[] => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
const u16 = (d: Uint8Array, o: number): number => (d[o] ?? 0) | ((d[o + 1] ?? 0) << 8);
const u32 = (d: Uint8Array, o: number): number =>
  ((d[o] ?? 0) | ((d[o + 1] ?? 0) << 8) | ((d[o + 2] ?? 0) << 16) | ((d[o + 3] ?? 0) << 24)) >>> 0;
const le64 = (v: number): number[] => [...le32(v % 4294967296), ...le32(Math.floor(v / 4294967296))];
const FIELD16 = 0xffff;
const FIELD32 = 0xffffffff;

interface ZipPart {
  readonly name: string;
  readonly method: number;
  readonly data: Uint8Array;
  readonly crc: number;
  readonly size: number;
}

// A ZIP of the parts (their data already compressed), in order. Past a 16-bit count, or a 32-bit size or offset,
// ZIP64's end record and locator are written before the end record, so nothing is dropped for a field's width.
function zip(parts: readonly ZipPart[]): Uint8Array {
  const local: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let at = 0;
  for (const p of parts) {
    const name = utf8(p.name);
    const flags = /^[\x00-\x7f]*$/.test(p.name) ? 0 : 0x0800;
    const head = [
      ...le16(20),
      ...le16(flags),
      ...le16(p.method),
      ...le16(0),
      ...le16(DOS_DATE),
      ...le32(p.crc),
      ...le32(p.data.length),
      ...le32(p.size),
      ...le16(name.length),
      ...le16(0),
    ];
    local.push(new Uint8Array([0x50, 0x4b, 3, 4, ...head]), name, p.data);
    central.push(
      new Uint8Array([
        0x50,
        0x4b,
        1,
        2,
        ...le16(20),
        ...head,
        ...le16(0),
        ...le16(0),
        ...le16(0),
        ...le32(0),
        ...le32(at),
      ]),
      name,
    );
    at += 30 + name.length + p.data.length;
  }
  const cdSize = central.reduce((k, c) => k + c.length, 0);
  const n = parts.length;
  const wide = n >= FIELD16 || cdSize >= FIELD32 || at >= FIELD32;
  const tail: Uint8Array[] = [];
  if (wide) {
    const recAt = at + cdSize;
    tail.push(
      new Uint8Array([
        0x50,
        0x4b,
        6,
        6,
        ...le64(44),
        ...le16(45),
        ...le16(45),
        ...le32(0),
        ...le32(0),
        ...le64(n),
        ...le64(n),
        ...le64(cdSize),
        ...le64(at),
      ]),
      new Uint8Array([0x50, 0x4b, 6, 7, ...le32(0), ...le64(recAt), ...le32(1)]),
    );
  }
  tail.push(
    new Uint8Array([
      0x50,
      0x4b,
      5,
      6,
      0,
      0,
      0,
      0,
      ...le16(wide ? FIELD16 : n),
      ...le16(wide ? FIELD16 : n),
      ...le32(cdSize >= FIELD32 ? FIELD32 : cdSize),
      ...le32(at >= FIELD32 ? FIELD32 : at),
      0,
      0,
    ]),
  );
  const all = [...local, ...central, ...tail];
  const out = new Uint8Array(all.reduce((k, c) => k + c.length, 0));
  let o = 0;
  for (const c of all) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

// Whether the original is already in the copy's form: no archive comment, and each entry's local and central record
// at the fixed time with no extra field and no comment.
function plainZip(d: Uint8Array, entries: readonly ContainerEntry[]): boolean {
  const e = d.length - 22;
  if (e < 0 || u32(d, e) !== 0x06054b50 || u16(d, e + 20) !== 0) return false;
  const fixed = (o: number): boolean => u16(d, o) === 0 && u16(d, o + 2) === DOS_DATE;
  let c = u32(d, e + 16);
  for (const entry of entries) {
    const l = entry.localHeaderOffset;
    if (u32(d, l) !== 0x04034b50 || !fixed(l + 10) || u16(d, l + 28) !== 0) return false;
    if (c + 46 > d.length || u32(d, c) !== 0x02014b50 || !fixed(c + 12) || u16(d, c + 30) !== 0 || u16(d, c + 32) !== 0)
      return false;
    c += 46 + u16(d, c + 28);
  }
  return true;
}

const why = (r: PartRefusal) => ({ part: r.name ?? null, cause: r.code });

// For each `.rels` part naming a removed part, the ids of those relationships, keyed by the `.rels` part and by its
// source part, whose `r:id` attributes naming them are removed too.
async function relsToRemoved(
  d: Uint8Array,
  c: Container,
  names: ReadonlySet<string>,
  removed: ReadonlySet<string>,
): Promise<Map<string, Set<string>>> {
  const out = new Map<string, Set<string>>();
  for (const n of names) {
    const m = /^(.*?)_rels\/([^/]*)\.rels$/.exec(n);
    if (!m || removed.has(n)) continue;
    const r = await readPart(d, c, n);
    if (!r.ok) throw refusedAt("document-unreadable", "part-unreadable", why(r));
    const ids = new Set<string>();
    for (const t of latin1(r.bytes).matchAll(/<(?:[\w.-]+:)?Relationship(?=[\s/>])((?:[^>"']|"[^"]*"|'[^']*')*)>/g)) {
      const attr = (k: string): string | undefined =>
        new RegExp(`\\s${k}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`)
          .exec(t[1] ?? "")
          ?.slice(1)
          .find((x) => x !== undefined);
      if (attr("TargetMode") === "External") continue;
      const target = attr("Target") ?? "";
      const resolved = target.startsWith("/") ? normalizePartName(target) : resolvePath(m[1] ?? "", target);
      const id = attr("Id");
      if (removed.has(resolved) && id) ids.add(id);
    }
    if (ids.size) {
      out.set(n, ids);
      out.set(m[1]! + m[2]!, ids);
    }
  }
  return out;
}
const resolvePath = (dir: string, target: string): string => {
  const parts: string[] = [];
  for (const seg of (dir + target).split("/")) {
    if (seg === "..") parts.pop();
    else if (seg !== "." && seg !== "") parts.push(seg);
  }
  return parts.join("/");
};

// The entry count a ZIP's end record declares (ZIP64's when the 16-bit field is the sentinel): the container's
// refusal names the limit, not the count.
function declaredEntries(d: Uint8Array): number {
  let e = d.length - 22;
  for (; e >= 0 && e >= d.length - 22 - FIELD16; e--) if (u32(d, e) === 0x06054b50) break;
  if (e < 0 || u32(d, e) !== 0x06054b50) return 0;
  const n = u16(d, e + 10);
  const loc = e - 20;
  if (n !== FIELD16 || loc < 0 || u32(d, loc) !== 0x07064b50) return n;
  const at = u32(d, loc + 8) + u32(d, loc + 12) * 4294967296;
  return at + 56 <= loc ? u32(d, at + 32) + u32(d, at + 36) * 4294967296 : n;
}

/** The package's entries over the ceiling, with the count its end record declares. */
export function tooManyEntries(d: Uint8Array) {
  return refused("too-many-entries", {
    detail: "entries",
    key: "limit.office.entries",
    size: declaredEntries(d),
    bound: CLEAN_MAX_ENTRIES,
  });
}

/** An OOXML (`ooxml`) or ODF (`odf`) package's copy, or null when the original is already clean. Parts are read,
 *  edited and compressed one at a time, so the working set is about one part's size twice. Throws a refusal. */
export async function cleanPackage(
  d: Uint8Array,
  family: "ooxml" | "odf",
  scan: Scan = newScan(),
): Promise<{ bytes: Uint8Array; images: { stripped: number; unchanged: number } } | null> {
  const c = readContainer(d);
  if (!c.ok && c.code === "over-limit" && c.key === "limit.office.entries") throw tooManyEntries(d);
  if (!c.ok) throw refusedAt("document-unreadable", "zip-directory", { cause: c.code });
  const names = new Set<string>();
  for (const e of c.entries) {
    const n = normalizePartName(e.name);
    if (names.has(n)) throw refusedAt("document-unreadable", "part-twice", { part: n });
    names.add(n);
    if (e.uncompressedSize > CLEAN_MAX_PART_BYTES)
      throw refused("document-too-large", {
        detail: "part-bytes",
        key: "limit.document.part_bytes",
        size: e.uncompressedSize,
        bound: CLEAN_MAX_PART_BYTES,
        facts: { part: n },
      });
    if (e.uncompressedSize > e.compressedSize * RATIO_MAX)
      throw refusedAt("document-unreadable", "part-ratio", {
        part: n,
        declared: e.uncompressedSize,
        compressed: e.compressedSize,
        ratio: RATIO_MAX,
      });
    if (family === "ooxml" && (/(^|\/)embeddings\//i.test(n) || /(^|\/)vbaProject\.bin$/i.test(n)))
      throw refusedAt("embedded-file", "embedding-or-macro-project", { part: n });
    if (family === "odf" && /^Object [^/]*(\/|$)/.test(n)) throw refusedAt("embedded-file", "odf-object", { part: n });
  }
  if (family === "odf") {
    const m = await readPart(d, c, odfManifestPart);
    if (!m.ok) throw refusedAt("document-unreadable", "part-unreadable", why(m));
    const s = latin1(m.bytes);
    if (/<([\w.-]+:)?encryption-data(?=[\s/>])/.test(s)) throw refusedAt("encrypted", "odf-encryption-data");
    const entry = /<(?:[\w.-]+:)?file-entry(?=[\s/>])/g;
    for (let t = entry.exec(s); t !== null; t = entry.exec(s)) {
      const tag = attributesAt(m.bytes, t.index, odfManifestPart);
      if (!tag) throw refusedAt("document-unreadable", "manifest-entry-malformed", { part: odfManifestPart });
      entry.lastIndex = tag.end;
      const path = tag.by.get("full-path") ?? "";
      const type = tag.by.get("media-type") ?? "";
      if (path !== "/" && path.endsWith("/") && /^application\/vnd\.oasis\.opendocument\./.test(type))
        throw refusedAt("embedded-file", "odf-object", { part: path });
    }
  }
  const removed = new Set([...names].filter(family === "ooxml" ? REMOVED_PART : REMOVED_ODF_PART));
  const dropped = removed.size ? await relsToRemoved(d, c, names, removed) : new Map<string, Set<string>>();
  const images = { stripped: 0, unchanged: 0 };
  const parts: ZipPart[] = [];
  let changed = removed.size > 0;
  const rootRels = family === "ooxml" && names.has("_rels/.rels") ? await readPart(d, c, "_rels/.rels") : null;
  // Whether members of a shared workbook have views of their own in it, which each sheet holds too.
  const workbook = family === "ooxml" && names.has("xl/workbook.xml") ? await readPart(d, c, "xl/workbook.xml") : null;
  const hasOwnViews = Boolean(workbook?.ok && latin1(workbook.bytes).includes("customWorkbookView"));
  const propertiesOf = propertiesIn(family, rootRels?.ok ? rootRels.bytes : null);
  for (const e of c.entries) {
    const n = normalizePartName(e.name);
    if (removed.has(n)) continue;
    const r = await readPart(d, c, e.name);
    if (!r.ok)
      throw refusedAt(
        r.code === "over-limit" || r.code === "over-inline-bound" ? "document-too-large" : "document-unreadable",
        "part-unreadable",
        why(r),
      );
    let bytes = r.bytes;
    const media = n.endsWith("/") ? null : mediaKind(bytes);
    if (media) throw refusedAt("embedded-media", "part-media", { part: n, media });
    const kind = n.endsWith("/") ? null : imageKind(bytes);
    const without = propertiesOf(n);
    if (without) {
      if (statesAny(bytes, without)) bytes = without;
    } else if (kind) {
      const out = await cleanImage(bytes, kind, n, CLEAN_MAX_PART_BYTES, scan);
      if (out.changed) {
        bytes = out.bytes;
        images.stripped++;
      } else images.unchanged++;
    } else {
      // A sheet may name somebody by its links to other files, which stand in a part beside it, or by its scenarios.
      const isNaming =
        names.has(n.replace(/([^/]+)$/, "_rels/$1.rels")) || (/^xl\/worksheets\//i.test(n) && hasScenarios(bytes));
      const rules = family === "ooxml" ? ooxmlRules(n, removed, dropped.get(n), hasOwnViews, isNaming) : odfRules(n);
      if (rules?.authorRuns) bytes = withoutAuthorRuns(bytes);
      if (rules) bytes = await editXml(bytes, rules, { inPlace: e.method === 8 && bytes === r.bytes, where: n, scan });
    }
    if (bytes !== r.bytes) changed = true;
    parts.push({
      name: e.name,
      method: e.method,
      size: bytes.length,
      crc: crc32(bytes),
      data: e.method === 8 ? await deflateRaw(bytes) : bytes,
    });
  }
  if (!changed && plainZip(d, c.entries)) return null;
  return { bytes: zip(parts), images };
}
