// A page as it looked, and a document's digests, as a call may have them.
import { armCapture, documentsSeen } from "@civicsmith/intake-capture";
import { type Instant, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { readDerived } from "./files.ts";
import { pageSeen } from "./links.ts";
import { dueAnew } from "./making.ts";
import { runIn, State } from "./state.ts";
import { COMPANION, DIGEST } from "./tables.ts";
import { accept, refuse } from "./values.ts";

const UNAVAILABLE = "about:capture#unavailable";
/** The label that `found/html-capture` begins a copy with, which names that mark too. */
const LABEL = /<!-- civicsmith:derived [^>]*-->/;

/** The copy names each part that is held, and what of these is out of use is judged as it is read: a copy of which a
 *  part had to be left out so is other bytes, and has the digest of these. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export const companionOf: typeof C.companionOf = async (handle, ctx, document) => {
  const state = State.of(handle);
  const page = pageSeen(state, ctx, document);
  if (!page.ok) return refuse(page.code);
  const [row] = state.rows(sql`SELECT digest, made FROM ${COMPANION} WHERE document = ${document}`);
  if (row === undefined) return refuse("not_derived_yet");
  const file = await readDerived(state, String(row.digest));
  if (!file.ok) {
    if (file.code !== "file_absent") return refuse("files_unavailable");
    // The store has lost it, or it was made anew since: whichever, it is made again.
    state.transact(null, (tx) => {
      const [still] = runIn(tx, sql`SELECT digest FROM ${COMPANION} WHERE document = ${document}`);
      if (still?.digest === row.digest) dueAnew(state, tx, document);
      return accept(true);
    });
    await armCapture(state.given.capturing);
    return refuse("not_derived_yet");
  }
  // Read again, since the document may have been taken out of use while its copy was read.
  const now = pageSeen(state, ctx, document);
  if (!now.ok) return refuse(now.code);
  const kept = new TextDecoder().decode(file.value.bytes);
  const outOfUse = new Set(
    now.value.parts.flatMap((part) => (part.heldFrom === null ? [] : (part.held?.capture ?? []))),
  );
  let html = kept;
  for (const capture of outOfUse) html = html.replaceAll(`about:capture#${capture}`, UNAVAILABLE);
  return accept({
    of: page.value.capture,
    digest: html === kept ? (String(row.digest) as Sha256Hex) : sha256(html),
    html,
    made: String(row.made) as Instant,
    unavailable: html.replace(LABEL, "").split(UNAVAILABLE).length - 1,
  });
};

export const digestsOf: typeof C.digestsOf = (handle, ctx, document) => {
  const state = State.of(handle);
  const [seen] = documentsSeen(state.given.captureHold, ctx, [document]);
  if (seen === null || seen === undefined) return refuse("document_unknown");
  if (seen.capture === null) return refuse("nothing_captured");
  if (seen.heldFrom !== null) return refuse("document_not_in_use");
  const [row] = state.rows(sql`SELECT * FROM ${DIGEST} WHERE document = ${document}`);
  if (row === undefined) return refuse("not_derived_yet");
  return accept({
    identity: seen.capture,
    rendition: String(row.rendition) as Sha256Hex,
    evidentiary: String(row.evidentiary) as Sha256Hex,
    normalized: JSON.parse(String(row.normalized)) as C.DocumentDigests["normalized"],
    method: String(row.method),
  });
};
