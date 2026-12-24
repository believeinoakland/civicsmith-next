// The archives that need more memory than there is here, as the fleet's archive worker is asked for them. It is given a
// key and a digest and nothing else. What it says of itself or of the store says nothing of the archive.
import type { NotCut, NotListed } from "@civicsmith/fleet-archive-worker";
import type { PackedFormat, PackedListing, PackedMember, PackedRow } from "@civicsmith/found-formats-container";
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { readAnew } from "./keep.ts";
import type { State } from "./state.ts";
import type { ArchiveRow, DocRow } from "./tables.ts";

/** How a turn ends that got no answer about the archive. `busy`: the worker is reading another, and is there. */
type Unanswered = "away" | "busy";
type Silent = { readonly code: Exclude<NotCut["code"], "over-limit"> };
/** What each refusal means that says nothing of the archive. `doubted`: the file may be damaged or gone here.
 *  `defect`: this package asked wrongly. */
const MEANS: Readonly<Record<Silent["code"], Unanswered | "doubted" | "defect">> = {
  "worker-absent": "away",
  "worker-unreachable": "away",
  "answer-unreadable": "away",
  "route-unknown": "away",
  "store-not-bound": "away",
  "reader-not-bound": "away",
  "reader-unavailable": "away",
  "file-unreadable": "away",
  "reader-busy": "busy",
  "file-not-found": "doubted",
  "part-not-found": "doubted",
  "digest-mismatch": "doubted",
  "request-malformed": "defect",
};
const isSilent = (refused: { readonly code: string }): refused is Silent => Object.hasOwn(MEANS, refused.code);

function unanswered(state: State, capture: Sha256Hex, { code }: Silent): Unanswered {
  const means = MEANS[code];
  if (means === "defect") throw new TypeError(`capture: the archive worker was asked wrongly (${code})`);
  if (means !== "doubted") return means;
  readAnew(state, capture);
  return "away";
}

/** Asks the worker for an archive's list, outside any transaction: the list, its refusal of the archive, or how the
 *  turn ends. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export async function listLarge(
  state: State,
  { capture }: DocRow,
  format: PackedFormat,
): Promise<PackedListing | Exclude<Extract<NotListed, { readonly ok: false }>, Silent> | Unanswered> {
  const large = state.given.largeArchives;
  if (large === null || capture === null) return "away";
  const said = await large.worker.list({ key: large.keyOf(capture), digest: capture }, format);
  if (said.ok) return said.listing;
  return isSilent(said) ? unanswered(state, capture, said) : said;
}
/** Asks the worker to cut these files, and answers them as they come, or how the turn ends. The container is held until
 *  they are gone through or left, so whoever is given them begins at once. */
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export async function cutLarge(
  state: State,
  { capture }: DocRow,
  { format, tar }: ArchiveRow,
  rows: readonly PackedRow[],
): Promise<AsyncIterable<PackedMember> | Unanswered> {
  const large = state.given.largeArchives;
  if (large === null || capture === null || format === "zip") return "away";
  const said = await large.worker.cut({ key: large.keyOf(capture), digest: capture }, { format, tar }, rows);
  if (said.ok) return said.members;
  // It was listed, so it is within the limit: a worker that says otherwise is of another build.
  return isSilent(said) ? unanswered(state, capture, said) : "away";
}
