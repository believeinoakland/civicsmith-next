// The places an OPC package can act from when a program opens it, found and never run. Hyperlinks are the document's
// links and are not here: a person follows one, a program does not.

import { contentTypesPart, normalizePartName, readVbaProject } from "@civicsmith/found-formats-container";
import type { ActivePart, DocumentRefusal, Macros } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";
import { refused } from "../units.ts";
import { hasPart, partNames, type Relationships, resolveTarget, scanPart, sourceOfRels } from "./parts.ts";

const HYPERLINK = /\/relationships\/hyperlink$/;

type Acts = "macros" | "control" | "object" | "embedded-file" | "macro-sheet";

// What a relationship's type, by its last word, and a part's content type say it can do.
const BY_RELATIONSHIP: ReadonlyMap<string, Acts> = new Map([
  ["vbaProject", "macros"],
  ["xlMacrosheet", "macro-sheet"],
  ["xlIntlMacrosheet", "macro-sheet"],
  ["control", "control"],
  ["activeXControl", "control"],
  ["activeXControlBinary", "control"],
  ["oleObject", "object"],
  ["package", "embedded-file"],
]);
const BY_CONTENT_TYPE: ReadonlyMap<string, Acts> = new Map([
  ["application/vnd.ms-office.vbaproject", "macros"],
  ["application/vnd.ms-excel.macrosheet+xml", "macro-sheet"],
  ["application/vnd.ms-excel.macrosheet", "macro-sheet"],
  ["application/vnd.ms-excel.intlmacrosheet+xml", "macro-sheet"],
  ["application/vnd.ms-excel.intlmacrosheet", "macro-sheet"],
  ["application/vnd.ms-office.activex+xml", "control"],
  ["application/vnd.ms-office.activex", "control"],
  ["application/vnd.openxmlformats-officedocument.oleobject", "object"],
]);

/** What of a package can act, as its parts are named by one thing: the first of these a part is. */
const ORDER: readonly Acts[] = ["macros", "macro-sheet", "control", "object", "embedded-file"];

// Part names are the same whatever their case, and a target may write a character by its number.
function sameName(name: string): string {
  try {
    return decodeURIComponent(name).toLowerCase();
  } catch {
    return name.toLowerCase();
  }
}

/** The content type the package states for a part, in lower case: its own, else its extension's. */
async function contentTypes(file: OfficeFile): Promise<((part: string) => string | null) | DocumentRefusal> {
  const own = new Map<string, string>();
  const byExtension = new Map<string, string>();
  if (hasPart(file, contentTypesPart)) {
    const scan = await scanPart(file, contentTypesPart, {
      open(name, attrs) {
        const type = attrs.get("ContentType")?.toLowerCase();
        const part = attrs.get("PartName");
        const extension = attrs.get("Extension");
        if (type === undefined) return;
        if (name === "Override" && part !== null) own.set(sameName(normalizePartName(part)), type);
        else if (name === "Default" && extension !== null) byExtension.set(extension.toLowerCase(), type);
      },
      close() {},
      text() {},
    });
    // The file was told by this part, so one that cannot be read now is a file that changed or was lost.
    if (!scan.ok) return scan;
  }
  return (part) =>
    own.get(sameName(part)) ?? byExtension.get(part.slice(part.lastIndexOf(".") + 1).toLowerCase()) ?? null;
}

/** What each part named by a relationship can do, by the relationship. */
function related(relationships: Relationships): ReadonlyMap<string, ReadonlySet<Acts>> {
  const acts = new Map<string, Set<Acts>>();
  for (const [from, list] of relationships.of)
    for (const r of list) {
      const act = BY_RELATIONSHIP.get(/\/relationships\/([^/]+)$/.exec(r.type ?? "")?.[1] ?? "");
      if (r.external || act === undefined) continue;
      const target = sameName(resolveTarget(from, r.target));
      const known = acts.get(target);
      if (known === undefined) acts.set(target, new Set([act]));
      else known.add(act);
    }
  return acts;
}

/** What a part's own name says it can do, where the format's programs put such parts; another format's folder says
 * nothing. */
function actsByName(part: string, folder: string): Acts | null {
  const name = part.toLowerCase();
  const last = name.slice(name.lastIndexOf("/") + 1);
  if (last === "vbaproject.bin") return "macros";
  if (name.startsWith(`${folder}activex/`)) return "control";
  if (name.startsWith(`${folder}embeddings/`)) return last.startsWith("oleobject") ? "object" : "embedded-file";
  return folder === "xl/" && name.startsWith("xl/macrosheets/") ? "macro-sheet" : null;
}

/** One VBA project's names, or `source-unreadable` when the file's source did not give it. */
async function macrosOf(file: OfficeFile, part: string): Promise<Macros | "source-unreadable"> {
  const project = await readVbaProject(file.source, file.container, part);
  const none = { parts: [part], modules: [], autoRun: [], suspicious: [], events: [] };
  if (!project.ok)
    return project.code === "source-unreadable"
      ? "source-unreadable"
      : { ...none, unread: [{ part, code: project.code }] };
  return {
    parts: [part],
    modules: project.modules.flatMap((m) => (m.name === null ? [] : [m.name])),
    autoRun: project.autoRun,
    suspicious: project.suspicious,
    events: [],
    unread: project.undetermined.map((u) => ({ part, code: u.code })),
  };
}

/** Every part of an OPC package that can act, in directory order, and the targets outside the file each part's
 * relationships name, given with those relationships. A part is found as a program finds it, by the relationship that
 * names it or its content type, whatever it is called and wherever it stands, and by its name in `folder`, the format's
 * own (`word/`). */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function activeParts(
  file: OfficeFile,
  relationships: Relationships,
  folder: "word/" | "ppt/" | "xl/",
): Promise<{ readonly ok: true; readonly active: readonly ActivePart[] } | DocumentRefusal> {
  const typeOf = await contentTypes(file);
  if (typeof typeOf !== "function") return typeOf;
  const byRelationship = related(relationships);
  const active: ActivePart[] = [];
  const unread = new Map(relationships.unread.map((u) => [u.part, u.code]));
  for (const part of partNames(file)) {
    if (/(?:^|\/)_rels\/[^/]*\.rels$/.test(part)) {
      const code = unread.get(part);
      if (code !== undefined) active.push({ kind: "unread", part, code });
      const from = sourceOfRels(part);
      for (const r of relationships.of.get(from) ?? [])
        if (r.external && !HYPERLINK.test(r.type ?? ""))
          active.push({ kind: "external", link: { part: from, type: r.type, target: r.target } });
      continue;
    }
    const said = byRelationship.get(sameName(part));
    const typed = BY_CONTENT_TYPE.get(typeOf(part) ?? "");
    const named = actsByName(part, folder);
    // Its name is the least sure of what a part is, and is asked only where the package says nothing.
    const act = ORDER.find((a) => said?.has(a) || a === typed) ?? named;
    if (act === null) continue;
    if (act !== "macros" && named !== "macros") {
      active.push({ kind: act as Exclude<Acts, "macros">, part });
      continue;
    }
    const macros = await macrosOf(file, part);
    if (macros === "source-unreadable") return refused("source-unreadable");
    active.push({ kind: "macros", part, macros });
  }
  return { ok: true, active };
}
