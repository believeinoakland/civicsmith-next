// Reads of any id and of any passage under the call's sight: whether an id is held and seen, as a bundle or as a row
// another package holds; and the one reader of a passage, which applies the sight to its document and asks the passage
// reader whether a version holds it. And the registrations they rest on: row kinds and the passage reader.
import type { ExtentBounds } from "@civicsmith/found-passages";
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
import { newerDocuments } from "./newer.ts";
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
  visible,
  type WriterReader,
} from "./rows.ts";
import { heldFor } from "./use.ts";
import { isLowerWords } from "./words.ts";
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

type Seen = { readonly reach: Reach; readonly row: BundleRow };

/** A live bundle the sight may see, looked for where the hold is and then in each team-wide scope: its reach and row,
 *  or `null`. A deleted bundle has no live row and so is not found; a project-scoped hold not opened on a project
 *  reaches none, as `onProject` promises. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:s12nnt — The record keeps one set of bundle tables in each scope
function bundleSeen(hold: Hold, sight: Sight, id: string): Seen | null {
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

// What an answer that is none is read as: the record holds no fact of the document, its kind included, so the passage
// can be neither placed in it nor refused.
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
const NOTHING_HELD: ExtentBounds = Object.freeze({
  ok: true,
  within: "undetermined",
  level: "container_kind",
  why: "not_held",
});

// The bounds a reader answered, or `NOTHING_HELD` for any answer not of their shape.
function boundsIn(answer: unknown): ExtentBounds {
  if (typeof answer !== "object" || answer === null) return NOTHING_HELD;
  const { ok, code, within, level, why } = answer as Readonly<Record<string, unknown>>;
  const refused = ok === false && isLowerWords(code);
  const undetermined = within === "undetermined" && isLowerWords(level) && isLowerWords(why);
  const read = refused || (ok === true && (within === "inside" || undetermined));
  return read ? Object.freeze({ ...(answer as ExtentBounds) }) : NOTHING_HELD;
}

/** Whether bounds say that the version holds the passage; `null` when they cannot tell. */
const holdsBy = (bounds: ExtentBounds): boolean | null =>
  bounds.ok ? (bounds.within === "inside" ? true : null) : false;

// Asks the passage reader where the passage stands in the version.
async function judged(
  reach: Reach,
  reader: PassageReader,
  passage: PassageRef,
  version: VersionRow,
): Promise<Pick<PassageRead, "holds" | "bounds">> {
  const files = version.files;
  const text = (path: string): string | null => {
    const file = files.find((one) => one.path === path);
    return file === undefined || file.held === "large" ? null : textOf(reach, version.bundle, file.sha256);
  };
  const answer: unknown = await reader(
    passage,
    Object.freeze({ bundle: version.bundle, version: version.version, files, capture: capturedIn(version), text }),
  );
  const bounds = boundsIn(answer);
  return { holds: holdsBy(bounds), bounds };
}

// The live version of a bundle found by `bundleSeen`.
function liveVersion({ reach, row }: Seen, writerOf: WriterReader): VersionRow {
  const version = versionRow(reach, row.id, row.version, writerOf);
  if (version === null) throw new Error("record: a live bundle's version is held");
  return version;
}

// The newest later document of the document's address that the sight may see, with whether it holds the passage, and
// whether the address's history was read. One the sight may not see is passed over, and nothing says so.
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
async function newerOf(
  hold: Hold,
  sight: Sight,
  reader: PassageReader,
  passage: PassageRef,
  writerOf: WriterReader,
): Promise<Pick<PassageRead, "newer" | "historyRead">> {
  const later = newerDocuments(hold.kernel, passage.document);
  for (const document of later ?? []) {
    const found = bundleSeen(hold, sight, document);
    if (found === null) continue;
    const version = liveVersion(found, writerOf);
    // A newer document awaiting its verdict is not read for the passage either.
    // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
    const read =
      heldFor(hold.kernel, document, version.files) === null
        ? await judged(found.reach, reader, { ...passage, document }, version)
        : { holds: null, bounds: null };
    return { newer: Object.freeze({ document, version: version.version, ...read }), historyRead: true };
  }
  return { newer: null, historyRead: later !== null };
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
    {
      readonly heldFor?: ForeignCode | UsesUnreadable;
      readonly newer?: PassageRead["newer"];
      readonly historyRead?: boolean;
    }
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
  const judgedVersion =
    cited === null ? liveVersion(found, writerOf) : versionRow(found.reach, passage.document, cited, writerOf);
  // A kept branch was never the document's live text, so a passage is never cited from one.
  // canon:343836 — A write over a stale base is never silently applied
  if (judgedVersion === null || judgedVersion.kind === "diverged") return refuse("passage_unknown");
  const why = heldFor(hold.kernel, passage.document, judgedVersion.files);
  const newer = () => newerOf(hold, ctx.sight, reader, passage, writerOf);
  // A fact already held on the version cited still learns of a newer capture when that version's use is withdrawn.
  if (why !== null) return refuse("document_not_in_use", { heldFor: why, ...(await newer()) });
  const read = await judged(found.reach, reader, passage, judgedVersion);
  return accept(
    Object.freeze({
      document: passage.document,
      version: judgedVersion.version,
      ...read,
      ...(await newer()),
    }),
  );
}
