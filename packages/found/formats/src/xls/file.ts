// The compound file an XLS is, opened to its workbook, and what stands in it beside: a VBA project, embedded objects,
// pivot tables' copies of other data.

import { normalizePartName, readVbaStreams } from "@civicsmith/found-formats-container";
import type { DocumentRefusal, Macros } from "../../contract.ts";
import { kindOf } from "../ole/embedded.ts";
import { type Ole, type OleEntry, pathOf } from "../ole/index.ts";
import { type Book, readBook } from "./book.ts";
import type { Stream } from "./records.ts";

/** The workbook's stream: the later form's before the one a file for two programs holds beside it. */
const streamOf = (ole: Ole): OleEntry | null =>
  ["Workbook", "Book"].map((name) => ole.find(name)).find((e) => e?.kind === "stream") ?? null;

/** Reads the workbook of a compound file that was told to hold one. */
export async function bookOf(ole: Ole, breathe?: () => Promise<void>): Promise<Book | DocumentRefusal> {
  const entry = streamOf(ole);
  if (entry === null) return { ok: false, code: "part-unreadable", part: "Workbook", detail: "part-absent" };
  const stream: Stream = { size: entry.size, read: (offset, length) => ole.read(entry, offset, length) };
  return readBook(pathOf(entry), stream, breathe);
}

/** Every stream of the file, in directory order. */
export function streamsOf(ole: Ole): readonly OleEntry[] {
  const all: OleEntry[] = [];
  const walk = (storage: OleEntry): void => {
    for (const child of storage.children) {
      if (child.kind === "stream") all.push(child);
      else walk(child);
    }
  };
  walk(ole.root);
  return all;
}

/** The objects embedded in the workbook's sheets, each a storage of its own, and what each is. */
export const objectsOf = (
  ole: Ole,
): readonly { readonly storage: OleEntry; readonly kind: ReturnType<typeof kindOf> }[] =>
  ole.root.children.flatMap((storage) =>
    storage.kind === "storage" && /^(?:MBD|LNK)[0-9A-F]{8}$/i.test(storage.name)
      ? [{ storage, kind: kindOf(storage) }]
      : [],
  );

/** The streams that hold copies of other data or of what was changed, which are not opened. */
export const copiesOf = (ole: Ole): readonly string[] =>
  streamsOf(ole)
    .map(pathOf)
    .filter((path) => /^(?:_SX_DB[^/]*\/.+|Revision Log)$/i.test(path));

const PROJECT = "_VBA_PROJECT_CUR";
const MODULES = "VBA";
/** Where Excel 5 and 95 keep a project, whose modules are sheets as well: a form that is not opened. */
const OLDER_PROJECT = "_VBA_PROJECT";

/** What the workbook's code is, read for its names and never run: its VBA project's, and, for one of Excel 5 or 95, the
 * sheets that hold a module and the project they are of, which are not opened. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function codeOf(ole: Ole, book: Book): Promise<readonly Macros[] | DocumentRefusal> {
  const none = { modules: [], autoRun: [], suspicious: [], events: [] };
  const found: Macros[] = book.sheets
    .filter((s) => s.kind === "module")
    .map(({ part }) => ({ ...none, parts: [part], unread: [{ part, code: "macro-not-read" }] }));
  if (ole.find(OLDER_PROJECT)?.kind === "storage")
    found.push({ ...none, parts: [OLDER_PROJECT], unread: [{ part: OLDER_PROJECT, code: "macro-not-read" }] });
  if (ole.find(PROJECT)?.kind !== "storage") return found;
  let lost: DocumentRefusal | null = null;
  const project = await readVbaStreams(PROJECT, async (name) => {
    const stream = ole.find(`${PROJECT}/${MODULES}/${name}`);
    if (stream === null || stream.kind !== "stream") return null;
    const bytes = await ole.read(stream, 0, stream.size);
    if (bytes instanceof Uint8Array) return bytes;
    if (bytes.code === "source-unreadable") lost = bytes;
    return null;
  });
  if (lost !== null) return lost;
  const part = normalizePartName(PROJECT);
  found.push(
    project.ok
      ? {
          parts: [part],
          modules: project.modules.flatMap((m) => (m.name === null ? [] : [m.name])),
          autoRun: project.autoRun,
          suspicious: project.suspicious,
          events: [],
          unread: project.undetermined.map((u) => ({ part, code: u.code })),
        }
      : { ...none, parts: [part], unread: [{ part, code: project.code }] },
  );
  return found;
}
