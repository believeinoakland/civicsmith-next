// What the published record is told of the team's own: of which bytes a document is, and which archives hold them. By it
// the record judges what an act would publish; none of it is shown to a reader.

import { arrivalsOf, arrivalsUntold, type Capturing, madeFrom } from "@civicsmith/intake-capture";
import { filesInArchive, type Gathering } from "@civicsmith/intake-gathering";
import { heldDocuments, type Reviewing } from "@civicsmith/intake-review";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Provenance, registeredHomes } from "@civicsmith/kernel-provenance";
import type { CaptureReader, ContainersReader } from "@civicsmith/slice-public-docket";

type Whole = () => CallContext;

/** The most documents `heldDocuments` takes at once. */
const AT_ONCE = 200;

export const digestsOfDocuments =
  (reviewing: Reviewing, whole: Whole): CaptureReader =>
  (documents) =>
    documents.flatMap((_, at) =>
      at % AT_ONCE > 0
        ? []
        : heldDocuments(reviewing, whole(), documents.slice(at, at + AT_ONCE)).map((one) => one?.capture ?? null),
    );

/** The archives that some bytes were cut from: whichever documents are of those bytes, those that each says it was
 *  unpacked from, and those that brought it in untold. A limited archive is one that no arrival names where the team
 *  held its file openly already. */
// canon:7g44pt — A new edition or docket entry that brings a document an order names is refused, in whichever form it comes
export const archivesHolding =
  (given: {
    readonly provenance: Provenance;
    readonly capturing: Capturing;
    readonly gathering: Gathering;
    readonly digests: CaptureReader;
  }): ContainersReader =>
  (files) =>
    files.map((file) => [
      ...new Set(
        homesOf(given.provenance, file).flatMap((document) => [
          ...arrivalsOf(given.capturing, document).flatMap(({ came, from }) =>
            came === "unpacked" && from !== null ? [from] : [],
          ),
          ...arrivalsUntold(given.capturing, document).filter((source) => mayBeArchive(given, source)),
        ]),
      ),
    ]);

/** Whether what brought bytes in untold is an archive, and not a register's file, or the original of a redacted copy. Of
 *  a document removed since, only what is held of it tells: it counts where a file was unpacked from it, and where
 *  nothing says what it was, since what an order names is not to stay in public for want of that. */
// canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
function mayBeArchive(given: Parameters<typeof archivesHolding>[0], source: Id<string>): boolean {
  if (filesInArchive(given.gathering, source, null, 1).ok) return true;
  if (given.digests([source])[0] !== null) return false;
  const made = madeFrom(given.capturing, source);
  return made.length === 0 || made.some((one) => one.as === "unpacked");
}

/** The documents of some bytes, as far as the register can be read. A row that can't be is one the record knows nothing by:
 *  a court order waits for no such row, and an archive found once it is mended is withheld then. */
// canon:0dzqr5 — A court order addressed to the team is complied with, never silently
function homesOf(provenance: Provenance, bytes: Sha256Hex): readonly Id<string>[] {
  const homes = registeredHomes(provenance, bytes);
  return homes.home === "held" ? homes.documents : [];
}
