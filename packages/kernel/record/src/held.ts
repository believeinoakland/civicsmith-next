// Reads of any id and of any passage under the call's sight: whether an id is held and seen, as a bundle or as a row
// another package holds; and the one reader of a passage, which applies the sight to its document and asks the passage
// reader whether a version holds it. And the registrations they rest on: row kinds and the passage reader.
import type { Id, IdKind, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, Sight } from "@civicsmith/kernel-ops";
import type {
  DocumentNotInUse,
  HeldBundle,
  HeldRow,
  IdUnknown,
  KindNotDeclared,
  LargeFile,
  PassageRead,
  PassageReader,
  PassageReaderRegistered,
  PassageRef,
  PassagesUnreadable,
  PassageUnknown,
  RecordHold,
  RecordKernel,
  RowKindTaken,
  RowResolver,
  UsesUnreadable,
  VersionKey,
} from "../contract.ts";
import { Hold, Kernel, sameKind } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { rowSeen } from "./row-kinds.ts";
import {
  type BundleRow,
  bundleRow,
  type Reach,
  restrictionOf,
  textOf,
  type VersionRow,
  versionRow,
  versionRows,
  visible,
  type WriterReader,
} from "./rows.ts";
import { heldFor } from "./use.ts";
import { readReach, readReaches, writerReader } from "./write.ts";

// canon:aj9ta0 — Every edge's target resolves
// canon:e7h6gf — The cascade
export function registerRowKind(
  given: RecordHold,
  kind: IdKind<string>,
  resolver: RowResolver,
): Outcome<true, KindNotDeclared | RowKindTaken> {
  const hold = Hold.of(given);
  const kernel = hold.kernel;
  kernel.starting();
  if (typeof resolver !== "function") throw new TypeError("record: a row resolver is a function");
  if (!hold.pkg.idKinds.some((declared) => sameKind(declared, kind))) return refuse("kind_not_declared");
  if (kernel.rowKinds.has(kind.prefix)) return refuse("row_kind_taken");
  for (const { type } of kernel.types.values()) if (type.kind.prefix === kind.prefix) return refuse("row_kind_taken");
  kernel.rowKinds.set(kind.prefix, Object.freeze({ kind, owner: hold.pkg.name, resolve: resolver }));
  return accept(true);
}

// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export function registerPassageReader(
  record: RecordKernel,
  reader: PassageReader,
): Outcome<true, PassageReaderRegistered> {
  const kernel = Kernel.of(record);
  kernel.starting();
  if (kernel.passageReader !== null) return refuse("passage_reader_registered");
  if (typeof reader !== "function") throw new TypeError("record: a passage reader is a function");
  kernel.passageReader = reader;
  return accept(true);
}

/** A live bundle the sight may see, looked for where the hold is and then in each team-wide scope: its reach and row,
 *  or `null`. A deleted bundle has no live row and so is not found; a project-scoped hold not opened on a project
 *  reaches none, as `onProject` promises. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:s12nnt — The record keeps one set of bundle tables in each scope
function bundleSeen(hold: Hold, sight: Sight, id: string): { readonly reach: Reach; readonly row: BundleRow } | null {
  if (readReach(hold) === null) return null;
  for (const reach of readReaches(hold)) {
    if (!visible(sight, reach.project)) continue;
    const row = bundleRow(reach, id);
    if (row === null) continue;
    if (!visible(sight, reach.project, restrictionOf(reach, id))) return null;
    return { reach, row };
  }
  return null;
}

// A bundle held and seen. Its use is asked for only when it is read, and afresh each time: most callers ask only
// whether the bundle is seen, many times in one read, and the answer can be withdrawn.
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function heldBundle(kernel: Kernel, reach: Reach, row: BundleRow): HeldBundle {
  const why = (): ForeignCode | UsesUnreadable | null => {
    const live = bundleRow(reach, row.id);
    const version = live === null ? null : versionRow(reach, row.id, live.version, writerReader(kernel));
    return version === null ? "uses_unreadable" : heldFor(kernel, row.id, version.files);
  };
  return Object.freeze({
    held: "bundle" as const,
    type: row.type,
    project: row.project as Id<string> | null,
    get inUse() {
      return why() === null;
    },
    get heldFor() {
      return why();
    },
  });
}

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function heldAndVisible(
  given: RecordHold,
  ctx: CallContext,
  id: Id<string>,
): Outcome<HeldBundle | HeldRow, IdUnknown> {
  const hold = Hold.of(given);
  hold.kernel.serve();
  if (typeof id !== "string" || id === "") return refuse("id_unknown");
  const bundle = bundleSeen(hold, ctx.sight, id);
  if (bundle !== null) return accept(heldBundle(hold.kernel, bundle.reach, bundle.row));
  const row = rowSeen(hold.kernel, id, ctx);
  return row === null ? refuse("id_unknown") : accept(Object.freeze({ held: "row", owner: row.owner }));
}

// The file the version states to be the captured original, or `null` when it states none.
function capturedIn(version: VersionRow): LargeFile | null {
  const file = version.files.find((one) => one.path === version.capture);
  return file !== undefined && file.held === "large" ? file : null;
}

// Asks the passage reader whether the version holds the passage; any answer but a boolean is cannot tell.
async function judged(reach: Reach, reader: PassageReader, passage: PassageRef, version: VersionRow) {
  const files = version.files;
  const text = (path: string): string | null => {
    const file = files.find((one) => one.path === path);
    return file === undefined || file.held === "large" ? null : textOf(reach, version.bundle, file.sha256);
  };
  const answer: unknown = await reader(
    passage,
    Object.freeze({ bundle: version.bundle, version: version.version, files, capture: capturedIn(version), text }),
  );
  return typeof answer === "boolean" ? answer : null;
}

/** Whether two versions hold the same files, path for path and digest for digest, and state the same one of them to be
 *  the captured original. */
const sameFiles = (one: VersionRow, other: VersionRow): boolean =>
  one.capture === other.capture &&
  one.files.length === other.files.length &&
  one.files.every((file) => other.files.some((held) => held.path === file.path && held.sha256 === file.sha256));

/** The kinds of write that capture a document's content; a state change, a re-evaluation or a migration does not. */
const CAPTURES: ReadonlySet<string> = new Set(["revised", "accreted"]);

/** The newest live version later than the one judged that captured the document anew: a revision or an accretion
 *  that changed the files, or the captured original, of the live version before it. `null` when there is none. */
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
function newerCapture(reach: Reach, judgedVersion: VersionRow, writerOf: WriterReader): VersionRow | null {
  let newest: VersionRow | null = null;
  let content = judgedVersion;
  for (const version of versionRows(reach, judgedVersion.bundle, writerOf)) {
    if (version.order <= judgedVersion.order || !version.live) continue;
    if (CAPTURES.has(version.kind) && !sameFiles(version, content)) newest = version;
    content = version;
  }
  return newest;
}

// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function readPassage(
  given: RecordHold,
  ctx: CallContext,
  passage: PassageRef,
  cited: VersionKey | null,
): Promise<
  Outcome<
    PassageRead,
    PassageUnknown | PassagesUnreadable | DocumentNotInUse,
    { readonly heldFor?: ForeignCode | UsesUnreadable; readonly newer?: PassageRead["newer"] }
  >
> {
  const hold = Hold.of(given);
  hold.kernel.serve();
  const reader = hold.kernel.passageReader;
  if (reader === null) return refuse("passages_unreadable");
  if (typeof passage !== "object" || passage === null || typeof passage.document !== "string") {
    return refuse("passage_unknown");
  }
  const found = bundleSeen(hold, ctx.sight, passage.document);
  if (found === null) return refuse("passage_unknown");
  const writerOf = writerReader(hold.kernel);
  const live = versionRow(found.reach, passage.document, found.row.version, writerOf);
  if (live === null) throw new Error("record: a live bundle's version is held");
  const judgedVersion = cited === null ? live : versionRow(found.reach, passage.document, cited, writerOf);
  // A kept branch was never the document's live text, so a passage is never cited from one.
  // canon:343836 — A write over a stale base is never silently applied
  if (judgedVersion === null || judgedVersion.kind === "diverged") return refuse("passage_unknown");
  const why = heldFor(hold.kernel, passage.document, judgedVersion.files);
  const holds = why === null ? await judged(found.reach, reader, passage, judgedVersion) : null;
  const capture = newerCapture(found.reach, judgedVersion, writerOf);
  // A newer capture awaiting its verdict is not read for the passage either.
  const newer =
    capture === null
      ? null
      : Object.freeze({
          version: capture.version,
          holds:
            heldFor(hold.kernel, passage.document, capture.files) === null
              ? await judged(found.reach, reader, passage, capture)
              : null,
        });
  // A fact already held on the version cited still learns of a newer capture when that version's use is withdrawn.
  if (why !== null) return refuse("document_not_in_use", { heldFor: why, newer });
  return accept(Object.freeze({ document: passage.document, version: judgedVersion.version, holds, newer }));
}
