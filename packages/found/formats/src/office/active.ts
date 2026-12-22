// The places an OPC package can act from when a program opens it, found and never run. Hyperlinks are the document's
// links and are not here: a person follows one, a program does not.

import { readVbaProject } from "@civicsmith/found-formats-container";
import type { ActivePart, DocumentRefusal, Macros } from "../../contract.ts";
import type { OfficeFile } from "../reader.ts";
import { refused } from "../units.ts";
import { partNames, type Relationships, sourceOfRels } from "./parts.ts";

const HYPERLINK = /\/relationships\/hyperlink$/;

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
 * relationships name, given with those relationships. `folder` is the format's own (`word/`): another's parts in the
 * package are no program's to run. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function activeParts(
  file: OfficeFile,
  relationships: Relationships,
  folder: "word/" | "ppt/" | "xl/",
): Promise<{ readonly ok: true; readonly active: readonly ActivePart[] } | DocumentRefusal> {
  const active: ActivePart[] = [];
  const unread = new Map(relationships.unread.map((u) => [u.part, u.code]));
  for (const part of partNames(file)) {
    const last = part.slice(part.lastIndexOf("/") + 1).toLowerCase();
    if (/(?:^|\/)_rels\/[^/]*\.rels$/.test(part)) {
      const code = unread.get(part);
      if (code !== undefined) active.push({ kind: "unread", part, code });
      const from = sourceOfRels(part);
      for (const r of relationships.of.get(from) ?? [])
        if (r.external && !HYPERLINK.test(r.type ?? ""))
          active.push({ kind: "external", link: { part: from, type: r.type, target: r.target } });
      continue;
    }
    if (last === "vbaproject.bin") {
      const macros = await macrosOf(file, part);
      if (macros === "source-unreadable") return refused("source-unreadable");
      active.push({ kind: "macros", part, macros });
    } else if (part.startsWith(`${folder}activeX/`)) active.push({ kind: "control", part });
    else if (part.startsWith(`${folder}embeddings/`))
      active.push({ kind: last.startsWith("oleobject") ? "object" : "embedded-file", part });
    else if (folder === "xl/" && part.startsWith("xl/macrosheets/")) active.push({ kind: "macro-sheet", part });
  }
  return { ok: true, active };
}
