import type {
  Container,
  CoreProperties,
  CorePropertiesUnparseable,
  Determined,
  Flavour,
  MemberUnread,
  NotAZip,
  OdfFlavour,
  OpcFlavour,
  PartName,
  PlainZip,
  Relationship,
  RelsUnparseable,
  RelsWalk,
  Source,
  Undetermined,
} from "../contract.ts";
import { sigLocal, u32 } from "./bytes.ts";
import { decodeText } from "./decode.ts";
import { malformedReferences, xmlElements, xmlElementText } from "./xml.ts";
import {
  hasPart,
  hasZipMagic,
  isRangeSource,
  keyOf,
  listEntries,
  normalizePartName,
  type Ranged,
  readContainer,
  readContainerFrom,
  readPartOf,
  sourceOf,
  toBytes,
  Unreadable,
} from "./zip.ts";

export const contentTypesPart = "[Content_Types].xml" as PartName;
export const odfMimetypePart = "mimetype" as PartName;
export const odfManifestPart = "META-INF/manifest.xml" as PartName;
export const corePropertiesPart = "docProps/core.xml" as PartName;
// The conforming media types are 39 to 47 bytes; this bound keeps a container declaring a huge `mimetype` member from
// being inflated to settle a short question.
export const odfMimetypeMaxBytes = 128;

// ---- the content-type map ----

type ContentTypes = { readonly defaults: Map<string, string>; readonly overrides: Map<PartName, string> };

function parseContentTypes(xml: string): ContentTypes | { readonly ok: false; readonly final?: true } {
  if (!/<(?:[\w.-]+:)?Types\b/.test(xml)) return { ok: false };
  if (malformedReferences(xml)) return { ok: false, final: true };
  const defaults = new Map<string, string>();
  const overrides = new Map<PartName, string>();
  for (const d of xmlElements(xml, "Default")) {
    if (d.Extension && d.ContentType) defaults.set(d.Extension.toLowerCase(), d.ContentType);
  }
  for (const o of xmlElements(xml, "Override")) {
    if (o.PartName && o.ContentType) overrides.set(normalizePartName(o.PartName), o.ContentType);
  }
  return { defaults, overrides };
}

// A part's content type: its override first, the default for its extension second, null when neither speaks.
function partContentType(name: PartName, types: ContentTypes): string | null {
  const o = types.overrides.get(name);
  if (o) return o;
  const dot = name.lastIndexOf(".");
  if (dot < 0) return null;
  return types.defaults.get(name.slice(dot + 1).toLowerCase()) ?? null;
}

// ---- flavours ----

type Discrimination = Determined | PlainZip | Undetermined | NotAZip;

export async function discriminate(
  source: Source,
  flavours: readonly Flavour[],
  declaredType?: string | null,
): Promise<Discrimination> {
  const signals: string[] = [];
  if (declaredType) {
    let declared: string;
    try {
      declared = String(declaredType);
    } catch {
      declared = "(not-a-string)";
    }
    signals.push(`declared-content-type:${declared}:unused`);
  }
  const range = isRangeSource(source) ? sourceOf(source) : null;
  if (isRangeSource(source) && !range) return { ok: false, code: "source-unreadable", signals };
  try {
    return await judge(range ? null : toBytes(source), range, signals, flavours);
  } catch (e) {
    if (e instanceof Unreadable) return { ok: false, code: "source-unreadable", signals };
    throw e;
  }
}

async function judge(
  bytes: Uint8Array | null,
  range: Ranged | null,
  signals: string[],
  flavours: readonly Flavour[],
): Promise<Discrimination> {
  const magic = range ? range.size >= 4 && u32(await range.read(0, 4), 0) === sigLocal : hasZipMagic(bytes ?? []);
  if (!magic) {
    signals.push("magic:absent");
    return { ok: false, code: "not-a-zip", signals };
  }
  signals.push("magic:zip");

  const container = range ? await readContainerFrom(range) : readContainer(bytes ?? []);
  if (!container.ok) {
    // A ZIP whose directory cannot be read has no honest flavour; a limit it was refused on is carried.
    signals.push(`container:${container.code}`);
    if (container.code === "over-limit")
      return { ok: false, code: "over-limit", key: container.key, limit: container.limit, final: true, signals };
    return { ok: false, code: container.code, signals };
  }
  signals.push(`container:entries=${container.count}`);
  const file: Source = range
    ? { size: range.size, read: (o: number, n: number) => range.read(o, n) }
    : (bytes ?? new Uint8Array(0));

  // The table is partitioned by part map, so neither family can borrow the other's evidence.
  const opcRows: OpcFlavour[] = [];
  const odfRows: OdfFlavour[] = [];
  for (const f of Array.isArray(flavours) ? flavours : []) {
    if (f && typeof f === "object") {
      if ((f.partMap ?? "opc") === "odf") odfRows.push(f as OdfFlavour);
      else opcRows.push(f as OpcFlavour);
    }
  }

  if (!container.byName.has(contentTypesPart)) {
    // No content-type map: not OPC. OpenDocument gets its turn before the plain-ZIP answer; it is reached only here,
    // so a container carrying both declarations is read as OPC, and it answers null, adding nothing, for a container
    // with no `mimetype` member.
    const odf = odfRows.length ? await discriminateOdf(file, container, odfRows, signals) : null;
    if (odf) return odf;
    const claimed = odfRows.length ? await manifestClaim(file, container, odfRows, signals) : null;
    if (claimed) return claimed;
    signals.push(`part:${contentTypesPart}:absent`);
    // canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
    return { ok: true, format: "zip", signals };
  }

  const ctBytes = await readPartOf(file, container, contentTypesPart, true);
  if (!ctBytes.ok) {
    signals.push(`part:${contentTypesPart}:unreadable:${ctBytes.code}`);
    return {
      ok: true,
      format: "undetermined",
      code: "content-types-unreadable",
      cause: ctBytes.code,
      ...keyOf(ctBytes),
      signals,
    };
  }
  const ctText = decodeText(ctBytes.bytes, { name: contentTypesPart, kind: "xml" });
  const types = ctText.ok ? parseContentTypes(ctText.text) : ({ ok: false } as const);
  if ("ok" in types) {
    signals.push(`part:${contentTypesPart}:unparseable`);
    return {
      ok: true,
      format: "undetermined",
      code: "content-types-unparseable",
      ...(types.final ? { final: true as const } : {}),
      signals,
    };
  }
  signals.push(`part:${contentTypesPart}:parsed:defaults=${types.defaults.size}:overrides=${types.overrides.size}`);

  for (const f of opcRows) {
    // The declaration: an override carrying the row's main content type, or the conventional main part's computed
    // type, so a default-typed package is not missed.
    let declared: PartName | null = null;
    for (const [part, ct] of types.overrides) {
      if (ct === f.mainContentType) {
        declared = part;
        break;
      }
    }
    if (!declared) {
      const conv = normalizePartName(f.conventionalMainPart);
      if (partContentType(conv, types) === f.mainContentType) declared = conv;
    }
    if (!declared) continue;
    // The parts: the declared main part must exist.
    if (!hasPart(container, declared)) {
      signals.push(`content-type:${f.mainContentType}:declared-for:${declared}:absent`);
      return {
        ok: true,
        format: "undetermined",
        code: "declared-main-part-absent",
        flavourDeclared: f.flavour,
        signals,
      };
    }
    signals.push(`content-type:${f.mainContentType}`, `part:${declared}:present`);
    return {
      ok: true,
      format: f.flavour,
      variant: f.variant ?? null,
      mainPart: declared,
      confidence: "high",
      signals,
    };
  }

  // An OPC package of none of the table's types: undetermined, since a plain-ZIP answer would erase the OPC evidence.
  // canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
  signals.push("opc:no-known-main-content-type");
  return { ok: true, format: "undetermined", code: "opc-main-part-unrecognized", signals };
}

// OpenDocument's half, reached only where there is no content-type map. The `mimetype` member must be first and stored,
// more strictly than the standard asks: that placement is what makes the declaration worth anything, and refusing a
// package that breaks it states the refusal rather than flavouring something that may not be OpenDocument. The local
// header's extra field is not checked; the value is verified by length and CRC-32 either way.
// canon:9j827m — Civicsmith recognizes an OpenDocument package strictly, and states any other undetermined with the reason
// canon:ejvtwq — A readable ZIP that claims no office or OpenDocument type is a plain ZIP; one that claims a type it does not prove is undetermined
async function discriminateOdf(
  file: Source,
  container: Container,
  rows: readonly OdfFlavour[],
  signals: string[],
): Promise<Discrimination | null> {
  const entries = container.entries;
  const mimeEntry =
    container.byName.get(odfMimetypePart) ?? entries.find((e) => normalizePartName(e.name) === odfMimetypePart);
  if (!mimeEntry) return null;

  // First in the directory and first in the file, since the two orders need not agree.
  let earliest = Number.POSITIVE_INFINITY;
  for (const e of entries) if (e.localHeaderOffset < earliest) earliest = e.localHeaderOffset;
  if (entries[0] !== mimeEntry || mimeEntry.localHeaderOffset !== earliest) {
    signals.push(
      `odf:${odfMimetypePart}:not-first:index=${entries.indexOf(mimeEntry)}:offset=${mimeEntry.localHeaderOffset}:earliest=${earliest}`,
    );
    return { ok: true, format: "undetermined", code: "odf-mimetype-not-first", signals };
  }
  if (mimeEntry.method !== 0) {
    signals.push(`odf:${odfMimetypePart}:not-stored:method=${mimeEntry.method}`);
    return { ok: true, format: "undetermined", code: "odf-mimetype-not-stored", signals };
  }
  if (mimeEntry.uncompressedSize > odfMimetypeMaxBytes) {
    signals.push(`odf:${odfMimetypePart}:oversized:declared=${mimeEntry.uncompressedSize}:max=${odfMimetypeMaxBytes}`);
    return { ok: true, format: "undetermined", code: "odf-mimetype-oversized", signals };
  }

  const read = await readPartOf(file, container, odfMimetypePart, true);
  if (!read.ok) {
    signals.push(`odf:${odfMimetypePart}:unreadable:${read.code}`);
    return {
      ok: true,
      format: "undetermined",
      code: "odf-mimetype-unreadable",
      cause: read.code,
      ...keyOf(read),
      signals,
    };
  }

  // Compared exactly, never trimmed: the member is the media type and nothing else, so a trailing newline is a
  // non-conforming producer, named with the value it wrote.
  const decoded = decodeText(read.bytes, { name: odfMimetypePart, kind: "text" });
  const declared = decoded.ok ? decoded.text : null;
  const row = declared === null ? undefined : rows.find((f) => f.mimetype === declared);
  if (!row) {
    // A first, stored `mimetype` is evidence of a media-type-declaring container (EPUB is another), so it stays
    // undetermined rather than becoming a plain ZIP.
    signals.push(`odf:${odfMimetypePart}:unrecognized:${JSON.stringify(declared)}`);
    return { ok: true, format: "undetermined", code: "odf-mimetype-unrecognized", signals };
  }
  signals.push(`odf:${odfMimetypePart}:${declared}`);

  if (!hasPart(container, odfManifestPart)) {
    signals.push(`odf:${odfManifestPart}:absent`);
    return { ok: true, format: "undetermined", code: "odf-manifest-absent", flavourDeclared: row.flavour, signals };
  }
  const main = normalizePartName(row.conventionalMainPart);
  if (!hasPart(container, main)) {
    signals.push(`odf:${main}:absent:declared=${row.flavour}`);
    return {
      ok: true,
      format: "undetermined",
      code: "declared-main-part-absent",
      flavourDeclared: row.flavour,
      signals,
    };
  }
  signals.push(`part:${odfManifestPart}:present`, `part:${main}:present`);
  return { ok: true, format: row.flavour, variant: row.variant ?? null, mainPart: main, confidence: "high", signals };
}

// A ZIP with no `mimetype` member whose manifest names one of the table's media types for the package root claims to be
// OpenDocument without proving it: undetermined, never a plain ZIP. Only the table's media types count, since the
// format registry is the one place they are known. A manifest that cannot be read or parsed makes no claim this reader
// can see, and the reason is kept in the signals.
async function manifestClaim(
  file: Source,
  container: Container,
  rows: readonly OdfFlavour[],
  signals: string[],
): Promise<Undetermined | null> {
  if (!hasPart(container, odfManifestPart)) return null;
  const read = await readPartOf(file, container, odfManifestPart, true);
  if (!read.ok) {
    signals.push(`odf:${odfManifestPart}:unreadable:${read.code}`);
    return null;
  }
  const text = decodeText(read.bytes, { name: odfManifestPart, kind: "xml" });
  if (!text.ok || !/<(?:[\w.-]+:)?manifest\b/.test(text.text) || malformedReferences(text.text)) {
    signals.push(`odf:${odfManifestPart}:unparseable`);
    return null;
  }
  const root = xmlElements(text.text, "file-entry").find((e) => e["full-path"] === "/");
  const declared = root?.["media-type"];
  const row = declared === undefined ? undefined : rows.find((f) => f.mimetype === declared);
  if (!row) return null;
  signals.push(`odf:${odfMimetypePart}:absent`, `odf:${odfManifestPart}:root:${declared}`);
  return { ok: true, format: "undetermined", code: "odf-mimetype-absent", flavourDeclared: row.flavour, signals };
}

// ---- relationships ----

export function relsPartFor(partName: string | null = null): PartName {
  if (partName == null || partName === "") return "_rels/.rels" as PartName;
  const norm = normalizePartName(partName);
  const slash = norm.lastIndexOf("/");
  const dir = slash < 0 ? "" : norm.slice(0, slash + 1);
  const base = slash < 0 ? norm : norm.slice(slash + 1);
  return `${dir}_rels/${base}.rels` as PartName;
}

function listRelsParts(container: Container): PartName[] {
  return listEntries(container)
    .map((e) => normalizePartName(e.name))
    .filter((n) => /(^|\/)_rels\/[^/]*\.rels$/.test(n));
}

export function parseRels(
  xml: unknown,
): { readonly ok: true; readonly relationships: Relationship[]; readonly outbound: Relationship[] } | RelsUnparseable {
  if (typeof xml !== "string" || !/<(?:[\w.-]+:)?Relationships\b/.test(xml))
    return { ok: false, code: "rels-unparseable" };
  if (malformedReferences(xml)) return { ok: false, code: "rels-unparseable", final: true };
  const relationships: Relationship[] = [];
  for (const a of xmlElements(xml, "Relationship")) {
    if (a.Target == null) continue;
    relationships.push({
      id: a.Id ?? null,
      type: a.Type ?? null,
      target: a.Target,
      targetMode: a.TargetMode ?? null,
      external: a.TargetMode === "External",
    });
  }
  return { ok: true, relationships, outbound: relationships.filter((r) => r.external) };
}

type Mutable<T> = { -readonly [K in keyof T]: T[K] extends readonly (infer E)[] ? E[] : T[K] };

export async function walkRels(source: Source, container: Container): Promise<RelsWalk> {
  const out: Mutable<RelsWalk> = { ok: true, byPart: [], outbound: [], undetermined: [] };
  for (const part of listRelsParts(container)) {
    const read = await readPartOf(source, container, part, true);
    if (!read.ok) {
      out.undetermined.push({ part, code: read.code, ...keyOf(read) });
      continue;
    }
    const text = decodeText(read.bytes, { name: part, kind: "xml" });
    const parsed = text.ok ? parseRels(text.text) : ({ ok: false, code: "rels-unparseable" } as const);
    if (!parsed.ok) {
      out.undetermined.push({ part, code: parsed.code, ...("final" in parsed && parsed.final ? { final: true } : {}) });
      continue;
    }
    out.byPart.push({ part, relationships: parsed.relationships, outbound: parsed.outbound });
    for (const r of parsed.outbound) out.outbound.push({ part, ...r });
  }
  return out;
}

// ---- core properties ----

export function parseCoreProperties(xml: unknown): CoreProperties | CorePropertiesUnparseable {
  if (typeof xml !== "string" || !/<(?:[\w.-]+:)?coreProperties\b/.test(xml))
    return { ok: false, code: "core-properties-unparseable" };
  if (malformedReferences(xml)) return { ok: false, code: "core-properties-unparseable", final: true };
  const revision = xmlElementText(xml, "revision");
  const revisionNumber =
    revision != null && /^\d+$/.test(revision.trim()) ? Number.parseInt(revision.trim(), 10) : null;
  return {
    ok: true,
    creator: xmlElementText(xml, "creator"),
    lastModifiedBy: xmlElementText(xml, "lastModifiedBy"),
    revision,
    revisionNumber,
    created: xmlElementText(xml, "created"),
    modified: xmlElementText(xml, "modified"),
    title: xmlElementText(xml, "title"),
  };
}

export async function readCoreProperties(
  source: Source,
  container: Container,
): Promise<CoreProperties | CorePropertiesUnparseable | MemberUnread> {
  const read = await readPartOf(source, container, corePropertiesPart, true);
  if (!read.ok) return { ok: false, code: read.code, ...keyOf(read) };
  const text = decodeText(read.bytes, { name: corePropertiesPart, kind: "xml" });
  return text.ok ? parseCoreProperties(text.text) : { ok: false, code: "core-properties-unparseable" };
}
