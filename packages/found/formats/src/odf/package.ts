// An OpenDocument package beside its text: what its manifest lists, what it states of itself, the files and objects
// embedded in it, and what of it can act. The files themselves are never opened.

import { containerImages, normalizePartName, odfManifestPart } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ActivePart,
  DocumentLink,
  DocumentProperties,
  DocumentRefusal,
  DocumentStructure,
  PartRefused,
  Unread,
} from "../../contract.ts";
import { embeddedLinks } from "../office/links.ts";
import { type Gathered, hasPart, partNames, scanPart, scanSidePart } from "../office/parts.ts";
import type { PartReader } from "../office/scan.ts";
import type { OfficeFile } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { sourceUnreadable } from "../source.ts";
import { unread } from "../units.ts";
import { Tree, type TreeReader } from "./tree.ts";
import { type Acts, memberOf } from "./walk.ts";

export const META_PART = "meta.xml";
export const STYLES_PART = "styles.xml";

/** A scanner's reader for `reader`, and the end of what the part left open. */
function treeOf(reader: TreeReader, gathered: Gathered): { readonly scan: PartReader; end(): void } {
  const tree = new Tree(reader, gathered);
  return { scan: tree, end: () => tree.end() };
}

/** Walks a part the document cannot be read without. */
export async function walkPart(
  file: OfficeFile,
  part: string,
  reader: TreeReader,
  gathered: Gathered,
): Promise<{ readonly ok: true; readonly unread: readonly Unread[] } | DocumentRefusal> {
  const { scan, end } = treeOf(reader, gathered);
  const answer = await scanPart(file, part, scan, gathered);
  if (answer.ok) end();
  return gathered.refusal ?? answer;
}

/** Walks a part the document stands without: `false`, and why among `into`, where it could not be read. */
export async function walkSidePart(
  file: OfficeFile,
  part: string,
  reader: TreeReader,
  gathered: Gathered,
  into: Unread[],
): Promise<boolean | DocumentRefusal> {
  const { scan, end } = treeOf(reader, gathered);
  const answer = await scanSidePart(file, part, scan, into, gathered);
  if (answer === true) end();
  return gathered.refusal ?? answer;
}

// ---- the manifest ----

/** What the manifest lists: each file once, and whether it is encrypted. */
export type Manifest = { readonly files: ReadonlyMap<string, boolean>; readonly unread: readonly Unread[] };

/** Reads the manifest. One that cannot be read is stated as links that may be missing, since only it says what a file
 * is embedded as. */
// canon:66ax1y — What an OpenDocument reader does not open, stated
export async function readManifest(file: OfficeFile, gathered: Gathered): Promise<Manifest | DocumentRefusal> {
  const files = new Map<string, boolean>();
  let found = false;
  let entry: string | null = null;
  const into: Unread[] = [];
  const read = await walkSidePart(
    file,
    odfManifestPart,
    {
      open(name, attrs) {
        if (name === "manifest:manifest") found = true;
        else if (name === "manifest:encryption-data" && entry !== null) files.set(entry, true);
        else if (name === "manifest:file-entry") {
          const path = normalizePartName(attrs.get("full-path") ?? "");
          entry = path === "" || path.endsWith("/") ? null : path;
          if (entry === null || files.has(entry)) return;
          gathered.object();
          gathered.text(entry.length);
          files.set(entry, false);
        }
      },
      close(name) {
        if (name === "manifest:file-entry") entry = null;
      },
      text() {},
    },
    gathered,
    into,
  );
  if (typeof read !== "boolean") return read;
  if (read && found) return { files, unread: into };
  const lost = unread("links-unread", { part: odfManifestPart, detail: into[0]?.detail ?? null });
  return { files: new Map(), unread: [lost] };
}

/** The refusal of a document whose text is encrypted, or null. */
export const encrypted = (file: OfficeFile, manifest: Manifest): PartRefused | null =>
  manifest.files.get(file.mainPart) === true
    ? { ok: false, code: "part-unreadable", part: file.mainPart, detail: "member-encrypted" }
    : null;

// ---- what the file states of itself ----

// OpenDocument's `dc:creator` is who saved the file last, and its author is `meta:initial-creator`: read by the names
// of the other office files, the last editor would be given for the author.
const FIELDS: ReadonlyMap<string, keyof DocumentProperties> = new Map([
  ["meta:initial-creator", "creator"],
  ["dc:creator", "lastModifiedBy"],
  ["meta:creation-date", "created"],
  ["dc:date", "modified"],
  ["dc:title", "title"],
  ["meta:editing-cycles", "revision"],
]);

/** The properties `meta.xml` states, or `null` with why: a package without the part has none to give, and that is
 * stated too, so a missing author is never read as a document that names none. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
// canon:66ax1y — What an OpenDocument reader does not open, stated
export async function readMeta(
  file: OfficeFile,
  gathered: Gathered,
): Promise<{ readonly properties: DocumentProperties | null; readonly unread: readonly Unread[] } | DocumentRefusal> {
  const lost = (detail: Unread["detail"]) => ({
    properties: null,
    unread: [unread("properties-unread", { part: META_PART, detail })],
  });
  if (!hasPart(file, META_PART)) return lost("part-absent");
  const declared = file.container.byName.get(META_PART)?.uncompressedSize ?? 0;
  if (declared > readBounds.office.structural_part_bytes.standard) return lost("over-limit");
  const stated: { -readonly [K in keyof DocumentProperties]: string | null } = {
    creator: null,
    lastModifiedBy: null,
    created: null,
    modified: null,
    title: null,
    revision: null,
  };
  let found = false;
  let field: keyof DocumentProperties | null = null;
  const into: Unread[] = [];
  const read = await walkSidePart(
    file,
    META_PART,
    {
      open(name) {
        if (name === "office:meta") found = true;
        const named = found ? FIELDS.get(name) : undefined;
        if (named !== undefined && stated[named] === null) field = named;
      },
      close(name) {
        if (FIELDS.has(name)) field = null;
      },
      text(text) {
        if (field === null) return;
        gathered.text(text.length);
        stated[field] = (stated[field] ?? "") + text;
      },
    },
    gathered,
    into,
  );
  if (typeof read !== "boolean") return read;
  if (!read || !found) return lost(into[0]?.detail ?? null);
  return { properties: stated, unread: into };
}

// ---- what is embedded ----

const OWN: ReadonlySet<string> = new Set([
  "mimetype",
  "content.xml",
  STYLES_PART,
  META_PART,
  "settings.xml",
  "manifest.rdf",
  "layout-cache",
]);
const OWN_FOLDERS = ["META-INF/", "Thumbnails/", "Configurations2/", "Basic/", "Scripts/", "Dialogs/"];
const PICTURES = "Pictures/";
const LIKENESSES = "ObjectReplacements/";
const isMacro = (part: string): boolean => /^(?:Basic|Scripts)\/.+/.test(part);

const isPicture = (part: string): boolean => {
  if (!part.startsWith(PICTURES)) return false;
  const dot = part.lastIndexOf(".");
  return dot > part.lastIndexOf("/") && Object.hasOwn(IMAGE_TYPES, part.slice(dot + 1).toLowerCase());
};

/** The embedded objects of a package: each a folder of its own document's parts, or one member. */
export type Objects = {
  /** The part that holds an object's text: its document, or the member itself. */
  readonly parts: ReadonlyMap<string, string>;
  /** The object a member is of, or null. */
  of(part: string): string | null;
};

/** The objects of a package, found by the folders that hold a document's parts, by the names OpenDocument's programs
 * give them, by the likenesses kept of them and by where the text draws them (`drawn`). */
export function objectsOf(file: OfficeFile, drawn: Iterable<string>): Objects {
  const names = partNames(file);
  const held: ReadonlySet<string> = new Set(names);
  const parts = new Map<string, string>();
  const folder = (part: string): string | null => /^([^/]+)\/./.exec(part)?.[1] ?? null;
  for (const name of names) {
    const top = folder(name);
    if (top !== null && (name === `${top}/content.xml` || /^Object [^/]*$/.test(top)))
      parts.set(top, held.has(`${top}/content.xml`) ? `${top}/content.xml` : name);
    if (name.startsWith(LIKENESSES)) {
      const source = name.slice(LIKENESSES.length);
      if (held.has(source)) parts.set(source, source);
    }
  }
  for (const href of drawn) {
    const name = memberOf(href).replace(/\/+$/, "");
    if (name !== "" && !parts.has(name)) parts.set(name, name);
  }
  return {
    parts,
    of: (part) => {
      const top = folder(part) ?? part;
      return parts.has(top) ? top : parts.has(part) ? part : null;
    },
  };
}

/** The files embedded in the package, each by its hash: every member that is not the document's own, a picture its text
 * shows or a font it is set in, in the manifest's order and then the directory's. One the manifest lists and the
 * package does not hold, and one encrypted, are links not resolved. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export async function embeddedOf(
  file: OfficeFile,
  manifest: Manifest,
  fonts: ReadonlySet<string>,
  from: (part: string) => Extent | null,
): Promise<{ readonly ok: true; readonly links: readonly DocumentLink[] } | DocumentRefusal> {
  const names = new Set<string>([...manifest.files.keys(), ...partNames(file)]);
  const embedded = [...names].filter(
    (n) => !OWN.has(n) && !OWN_FOLDERS.some((f) => n.startsWith(f)) && !isPicture(n) && !fonts.has(n),
  );
  const readable = embedded.filter((n) => manifest.files.get(n) !== true && hasPart(file, n));
  const read = await embeddedLinks(file, readable, from);
  if (!read.ok) return read;
  const at = new Map(readable.map((n, k) => [n, read.links[k]]));
  return {
    ok: true,
    links: embedded.map(
      (n) =>
        at.get(n) ?? {
          partition: "undetermined",
          why: hasPart(file, n) ? "embedded-unreadable" : "target-absent",
          target: n,
          from: from(n),
        },
    ),
  };
}

// ---- what can act ----

/** Every part that can act when a program opens the document, in directory order: its macros and scripts, named and not
 * read; its embedded objects; and in the parts read for text, a script bound to an event and what they would fetch.
 * `lost` is why `styles.xml` was not looked into, or null. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:66ax1y — What an OpenDocument reader does not open, stated
export function activeOf(
  file: OfficeFile,
  objects: Objects,
  acts: ReadonlyMap<string, Acts>,
  lost: Unread | null,
): readonly ActivePart[] {
  const active: ActivePart[] = [];
  for (const part of partNames(file)) {
    const seen = acts.get(part);
    if (isMacro(part)) {
      const none = { modules: [], autoRun: [], suspicious: [], events: [] };
      const macros = { parts: [part], ...none, unread: [{ part, code: "macro-not-read" }] } as const;
      active.push({ kind: "macros", part, macros });
    } else if (seen !== undefined) {
      if (seen.events) active.push({ kind: "script-event", part });
      for (const link of seen.external) active.push({ kind: "external", link });
    } else if (part === lost?.part) active.push({ kind: "unread", part, code: codeOf(lost) });
    else if (!part.startsWith(LIKENESSES)) {
      const object = objects.of(part);
      // An object kept as one member is another program's own; one kept as a folder is a document of its own.
      if (object !== null) active.push({ kind: object === part ? "object" : "embedded-file", part });
    }
  }
  return active;
}

type UnreadCode = Extract<ActivePart, { readonly kind: "unread" }>["code"];
// A part's refusal carries the container's reason where the container refused it, and its own where its bytes did.
const codeOf = (lost: Unread): UnreadCode =>
  (lost.detail as UnreadCode | null) ?? (lost.code === "part-undecodable" ? "part-undecodable" : "part-malformed");

// ---- pictures ----

/** The package's pictures by their hashes and the parts a citation may name, or `null` for each where a picture could
 * not be read, since one missing would be refused as absent. */
// canon:1vxe1w — An image addressed by part belongs to an office container's own bytes; a web page's image is its own document
// canon:2j973e — A container's extents have three states, and are never zero
export async function picturesOf(
  file: OfficeFile,
): Promise<
  (Pick<DocumentStructure, "images" | "imagesWhy"> & { readonly parts: readonly string[] | null }) | DocumentRefusal
> {
  const { images, why } = await containerImages(file.source, file.container, PICTURES, IMAGE_TYPES);
  if (why?.code === "media-part-unreadable" && why.cause === "source-unreadable") return sourceUnreadable;
  return { images, imagesWhy: why, parts: images === null ? null : [...partNames(file), ...images.map((i) => i.part)] };
}
