// Putting bytes under their digest, and removing them. The store keeps one object for a digest, whichever rows want it: a
// file, and a part of one that comes in parts, may be the same bytes. So a row that wants the bytes is written before
// they are put, bytes are removed only while no row wants them, and whoever removes some holds a claim on their digest
// meanwhile, by which a put that comes then is turned away.
import type { Sha256Hex } from "@civicsmith/kernel-grammar";
import { acquireClaim, type Claim, deleteFile, putFile, releaseClaim, sql } from "@civicsmith/kernel-store";
import { fileOf, ITSELF, type State, settle } from "./state.ts";
import { BEGUN, PART } from "./tables.ts";
import { must, TERM } from "./values.ts";

// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
/** The claim on a digest's bytes, or `null` while another has it. */
function claim(state: State, capture: Sha256Hex): Claim | null {
  const claimed = acquireClaim(state.given.store, `bytes ${capture}`, ITSELF, TERM);
  if (claimed.ok) return claimed.value;
  if (claimed.code !== "claim_held") must(claimed, "a claim on a file's bytes");
  return null;
}
/** Whether nobody is removing a digest's bytes. Asked after the row that wants them is written, with nothing awaited
 *  between: whoever claims them later finds that row. */
export function isFree(state: State, capture: Sha256Hex): boolean {
  const claimed = claim(state, capture);
  return claimed !== null && releaseClaim(state.given.store, claimed);
}

/** Removes a digest's bytes while the claim is had and `wanted` says that they may go; answers whether that is done. */
async function removed(state: State, capture: Sha256Hex, mayGo: () => boolean): Promise<boolean> {
  const claimed = claim(state, capture);
  if (claimed === null) return false;
  try {
    if (!mayGo()) return true;
    const gone = await deleteFile(state.given.files, capture);
    if (!gone.ok && gone.code !== "files_unavailable") must(gone, "removing a file");
    return gone.ok;
  } finally {
    releaseClaim(state.given.store, claimed);
  }
}
/** Removes bytes that no row wants any longer; answers whether that is done, which it is where one does. */
export const removeUnwanted = (state: State, capture: Sha256Hex): Promise<boolean> =>
  removed(state, capture, () => {
    const file = fileOf(state, capture);
    if (file !== null && file.state !== "going") return false;
    const [part] = state.rows(
      sql`SELECT 1 FROM ${PART} p JOIN ${BEGUN} b ON b.begun = p.begun WHERE p.capture = ${capture} AND b.state IN ('coming', 'made') LIMIT 1`,
    );
    return part === undefined;
  });
/** Removes bytes held under a digest that is not theirs, so that its own can be put. */
export const removeWrong = (state: State, capture: Sha256Hex): Promise<boolean> => removed(state, capture, () => true);

/** Puts bytes at hand under their digest, a row that wants them being written; answers whether they are there. Where a
 *  file of that digest was made of parts, and is not read back or is altered, these take its place, and it is held. */
export async function putWhole(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const { store, files } = state.given;
  const put = async (): Promise<boolean> => {
    const done = await putFile(files, capture, bytes);
    if (!done.ok && done.code !== "files_unavailable") must(done, "putting a file");
    return done.ok;
  };
  const isUnsure = () => ["making", "unread", "altered"].includes(fileOf(state, capture)?.state ?? "");
  if (!isUnsure()) return isFree(state, capture) && put();
  const claimed = claim(state, capture);
  if (claimed === null) return false;
  try {
    // What a store holds under a digest it doesn't write again.
    const gone = await deleteFile(files, capture);
    if (!gone.ok || !(await put())) return false;
    state.write((tx) => {
      const file = fileOf(state, capture);
      if (file !== null && isUnsure()) settle(state, tx, file, "held");
    });
    return true;
  } finally {
    releaseClaim(store, claimed);
  }
}
