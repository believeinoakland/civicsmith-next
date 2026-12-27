// What the published record is told of the team's own: of which bytes a document is, and which archives hold them. By it
// the record judges what an act would publish; none of it is shown to a reader.

import { arrivalsOf, arrivalsUntold, type Capturing, tiesOf } from "@civicsmith/intake-capture";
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
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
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
 *  nothing says what it was, since what is unlawful to hold is not to come back in public for want of that. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
function mayBeArchive(given: Parameters<typeof archivesHolding>[0], source: Id<string>): boolean {
  if (filesInArchive(given.gathering, source, null, 1).ok) return true;
  if (given.digests([source])[0] !== null) return false;
  const made = tiesOf(given.capturing, [source]).filter(
    (tie) => tie.source === source && tie.way !== "same_bytes" && tie.way !== "part",
  );
  return made.length === 0 || made.some(({ way }) => way === "unpacked");
}

/** The documents of some bytes, as far as the register can be read. A row that can't be is one the record knows nothing by:
 *  a deletion waits for no such row, and an archive found once it is mended counts from then on. */
function homesOf(provenance: Provenance, bytes: Sha256Hex): readonly Id<string>[] {
  const homes = registeredHomes(provenance, bytes);
  return homes.home === "held" ? homes.documents : [];
}
