// The one reader of a version's files and texts under the call's sight, whatever those files name and whether or not the
// document is in use, given once to the package that judges passages.
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type {
  LargeFile,
  RecordHold,
  RecordKernel,
  VersionKey,
  VersionRead,
  VersionReader,
  VersionReaderTaken,
} from "../contract.ts";
import { bundleSeen } from "./held.ts";
import { Hold, Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { textOf, type VersionRow, versionRow } from "./rows.ts";
import { heldFor } from "./use.ts";
import { writerReader } from "./write.ts";

// canon:vvzh0h — A guarantee the store states is enforced by something the store controls
export function openVersionReader(record: RecordKernel): Outcome<VersionReader, VersionReaderTaken> {
  const kernel = Kernel.starting(record);
  if (kernel.versionReaderGiven) return refuse("version_reader_taken");
  kernel.versionReaderGiven = true;
  return accept((given, ctx, document, version) => readVersion(kernel, given, ctx, document, version));
}

// The file the version states to be the captured original, or `null` when it states none.
function capturedIn(version: VersionRow): LargeFile | null {
  const file = version.files.find((one) => one.path === version.capture);
  return file !== undefined && file.held === "large" ? file : null;
}

// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
function readVersion(
  kernel: Kernel,
  given: RecordHold,
  ctx: CallContext,
  document: Id<string>,
  asked: VersionKey | null,
): VersionRead | null {
  const hold = Hold.of(given);
  if (hold.kernel !== kernel) throw new TypeError("record: a hold on another record reads none of this one's versions");
  const found = bundleSeen(hold, ctx.sight, document);
  if (found === null) return null;
  const { reach, row } = found;
  const version = versionRow(reach, row.id, asked ?? row.version, writerReader(kernel));
  if (version === null && asked === null) throw new Error("record: a live bundle's version is held");
  // A kept branch was never the document's live text.
  // canon:343836 — A write over a stale base is never silently applied
  if (version === null || !version.live) return null;
  const files = version.files;
  return Object.freeze({
    bundle: version.bundle,
    version: version.version,
    files,
    capture: capturedIn(version),
    text: (path: string): string | null => {
      const file = files.find((one) => one.path === path);
      return file === undefined || file.held === "large" ? null : textOf(reach, version.bundle, file.sha256);
    },
    heldFor: heldFor(kernel, row.id, files),
  });
}
