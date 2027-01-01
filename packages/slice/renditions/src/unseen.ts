// What the copy of a document holds and no page of it shows: read from the copy's own file, and kept by that file's digest.
import { findUnseen } from "@civicsmith/found-redaction";
import { boundOf } from "@civicsmith/found-runtime-limits";
import type { DocumentNotInUse, DocumentUnknown, FilesUnavailable } from "@civicsmith/intake-capture";
import { type Id, type Outcome, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CopyHolds, CopyHoldsRead, CopyUnknown, Renditions } from "../contract.ts";
import { copyOf, readCopy } from "./copies.ts";
import { contactsIn, finderOf } from "./covering.ts";
import { accept, refuse } from "./outcome.ts";
import { type RenditionsState, runIn } from "./state.ts";
import { UNSEEN } from "./tables.ts";
import { json, written } from "./values.ts";
import { inUse } from "./viewer.ts";

/** How what is kept was read: another word wherever more, or something else, is told of a file. By the words of which
 *  place's language streets were looked for is part of it. */
const WAY = "unseen-2";
/** What is kept of one file, in characters: a row holds no more than 2 MB. */
const KEPT_MOST = 500_000;
const COPY_BYTES = boundOf("document", "clean_bytes");

export async function copyHolds(
  state: RenditionsState,
  renditions: Renditions,
  ctx: CallContext,
  { document, copy }: { readonly document: string; readonly copy: string },
): Promise<Outcome<CopyHolds, DocumentUnknown | DocumentNotInUse | CopyUnknown | FilesUnavailable>> {
  const [id, digest] = [document as Id<string>, copy as Sha256Hex];
  /** The copy as it stands for this call, asked again after each wait. */
  const standing = () => {
    const usable = inUse(state, ctx, document);
    if (!usable.ok) return refuse(usable.code === "nothing_captured" ? "copy_unknown" : usable.code);
    const stands = copyOf(state, id, { digest });
    return stands === null ? refuse("copy_unknown") : accept({ usable: usable.value, stands });
  };
  const now = standing();
  if (!now.ok) return now;
  const { stands } = now.value;
  // A photo's copy is made of its points alone, and holds nothing beside them.
  if (stands.is === "photo")
    return accept({ document: id, copy: digest, read: { format: null, holds: [], untold: [] } });
  const finder = finderOf(state);
  const way = `${WAY} ${sha256(written(state.given.jurisdiction().view))}`;
  const kept = state.row(
    sql`SELECT says FROM ${UNSEEN} WHERE document = ${document} AND digest = ${digest} AND way = ${way}`,
  );
  if (kept !== null) return accept({ document: id, copy: digest, read: json<CopyHoldsRead | null>(kept.says) });
  const file = await readCopy(renditions, ctx, id, digest, { offset: 0, length: COPY_BYTES });
  if (!file.ok) {
    const { code } = file;
    return refuse(code === "range_malformed" || code === "file_absent" ? "files_unavailable" : code);
  }
  const { bytes, size } = file.value;
  const found =
    size > bytes.length
      ? null
      : await findUnseen(
          bytes,
          (text) => contactsIn(finder, text).map(({ what, from, to }) => ({ what, words: text.slice(from, to) })),
          { declaredType: now.value.usable.held.mediaType },
        );
  const still = standing();
  if (!still.ok) return still;
  // What can't be read is said to be so, and never to hold nothing.
  const read: CopyHoldsRead | null = found?.ok
    ? { format: found.format, holds: found.holds, untold: found.untold }
    : null;
  const says = written(read);
  // What failed here, and not by the file, is tried anew the next time.
  const isOfFile = found === null || found.ok || found.detail !== "failed";
  if (isOfFile && says.length <= KEPT_MOST)
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`INSERT OR REPLACE INTO ${UNSEEN} (document, digest, way, says) VALUES (${document}, ${digest}, ${way}, ${says})`,
      ),
    );
  return accept({ document: id, copy: digest, read });
}
