// The one reader of a passage, which reads its document's version under the call's sight and asks the passage reader
// whether it holds the passage. And the registration that rests on: the passage reader.
import type { ExtentBounds } from "@civicsmith/found-passages";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { openVersionReader, type VersionRead, type VersionReader } from "@civicsmith/kernel-record";
import {
  keepAt,
  keptAt,
  type PassageRef,
  type RecordHold,
  type RecordKernel,
  recordPlace,
  startingAt,
  type UsesUnreadable,
  type VersionKey,
} from "@civicsmith/kernel-record-declared";
import type {
  DocumentNotInUse,
  NotCitable,
  PassageRead,
  PassageReader,
  PassageReaderRegistered,
  PassagesUnreadable,
  PassageUnknown,
} from "../contract.ts";
import { boundsIn, notCitableIn } from "./bounds.ts";
import { newerDocuments } from "./newer.ts";
import { accept, refuse } from "./outcome.ts";

/** The passage reader registered with a record, and that record's reader of versions, taken with it. */
type Readers = { readonly reader: PassageReader; readonly versionOf: VersionReader };

/** Where a record keeps them. */
const READERS = recordPlace<Readers>();

// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
export function registerPassageReader(
  record: RecordKernel,
  reader: PassageReader,
): Outcome<true, PassageReaderRegistered> {
  if (startingAt(record, READERS) !== null) return refuse("passage_reader_registered");
  if (typeof reader !== "function") throw new TypeError("passages: a passage reader is a function");
  const versions = openVersionReader(record);
  if (!versions.ok) throw new TypeError("passages: the reader of versions is given to nobody but the passages");
  keepAt(record, READERS, Object.freeze({ reader, versionOf: versions.value }));
  return accept(true);
}

/** Whether bounds say that the version holds the passage; `null` when they cannot tell. */
const holdsBy = (bounds: ExtentBounds): boolean | null =>
  bounds.ok ? (bounds.within === "inside" ? true : null) : false;

type Judged = Pick<PassageRead, "holds" | "bounds">;

// Asks the passage reader where the passage stands in the version, or learns why nothing of it can be cited.
async function judged(
  reader: PassageReader,
  passage: PassageRef,
  { heldFor: _, ...version }: VersionRead,
): Promise<Judged | { readonly why: NotCitable["why"] }> {
  const answer: unknown = await reader(passage, Object.freeze(version));
  const why = notCitableIn(answer);
  if (why !== null) return { why };
  const bounds = boundsIn(answer);
  return { holds: holdsBy(bounds), bounds };
}

// The newest later document of the document's address that the sight may see, with whether it holds the passage, and
// whether the address's history was read. One the sight may not see is passed over, and nothing says so.
// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:pr6j14 — "No newer version" is said only where the version history was read
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
async function newerOf(
  hold: RecordHold,
  ctx: CallContext,
  { reader, versionOf }: Readers,
  passage: PassageRef,
): Promise<Pick<PassageRead, "newer" | "historyRead">> {
  const later = newerDocuments(hold, passage.document);
  for (const document of later ?? []) {
    const version = versionOf(hold, ctx, document, null);
    if (version === null) continue;
    // A newer document awaiting its verdict is not read for the passage either.
    // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
    const judgment = version.heldFor === null ? await judged(reader, { ...passage, document }, version) : null;
    const read = judgment === null || "why" in judgment ? { holds: null, bounds: null } : judgment;
    return { newer: Object.freeze({ document, version: version.version, ...read }), historyRead: true };
  }
  return { newer: null, historyRead: later !== null };
}

// canon:0vn2hx — Every read gives each passage's standing and whether a newer capture of its document holds it
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function readPassage(
  hold: RecordHold,
  ctx: CallContext,
  passage: PassageRef,
  cited: VersionKey | null,
): Promise<
  Outcome<
    PassageRead,
    PassageUnknown | PassagesUnreadable | DocumentNotInUse,
    {
      readonly heldFor?: ForeignCode | UsesUnreadable | NotCitable["why"];
      readonly newer?: PassageRead["newer"];
      readonly historyRead?: boolean;
    }
  >
> {
  const readers = keptAt(hold, READERS);
  if (readers === null) return refuse("passages_unreadable");
  if (typeof passage !== "object" || passage === null || typeof passage.document !== "string") {
    return refuse("passage_unknown");
  }
  const version = readers.versionOf(hold, ctx, passage.document, cited);
  if (version === null) return refuse("passage_unknown");
  const why = version.heldFor;
  const newer = () => newerOf(hold, ctx, readers, passage);
  // A fact already held on the version cited still learns of a newer capture when that version's use is withdrawn.
  if (why !== null) return refuse("document_not_in_use", { heldFor: why, ...(await newer()) });
  const read = await judged(readers.reader, passage, version);
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  if ("why" in read) return refuse("document_not_in_use", { heldFor: read.why, ...(await newer()) });
  return accept(
    Object.freeze({
      document: passage.document,
      version: version.version,
      ...read,
      ...(await newer()),
    }),
  );
}
