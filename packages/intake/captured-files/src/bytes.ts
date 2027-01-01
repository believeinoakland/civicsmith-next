// Putting bytes under their digest, and removing them. The store keeps one object for a digest, whichever rows want it: a
// file, and a part of one that comes in parts, may be the same bytes. So a row that wants the bytes is written before
// they are put, bytes are removed only while no row wants them, and whoever removes some holds a claim on their digest
// meanwhile, by which a put that comes then is turned away.
import { type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import {
  acquireClaim,
  type Claim,
  deleteFile,
  fileSize,
  isLocked,
  putFile,
  readFile,
  releaseClaim,
  sql,
} from "@civicsmith/kernel-store";
import { begin, giveUp } from "./begun.ts";
import { fileOf, giveAnew, ITSELF, isHeld, runIn, type State, settle } from "./state.ts";
import { BEGUN, PART, REMOVED } from "./tables.ts";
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
/** Whether a digest's bytes are wanted: by a file's row, by a part's of one that still needs it, or by a locked copy of
 *  what was removed while a litigation hold stood. */
function isWanted(state: State, capture: Sha256Hex): boolean {
  if (isLocked(state.given.store, capture)) return true;
  const file = fileOf(state, capture);
  if (file !== null && file.state !== "going") return true;
  const [part] = state.rows(
    sql`SELECT 1 FROM ${PART} p JOIN ${BEGUN} b ON b.begun = p.begun WHERE p.capture = ${capture} AND b.state IN ('coming', 'made') LIMIT 1`,
  );
  return part !== undefined;
}
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
/** Removes bytes that no row wants any longer; answers whether that is done, which it is where one does. A put that was
 *  under way may land after it, and its call be cut off before it can tell, so the digest is written down first, to be
 *  removed once more (`REMOVED`); with `isLast` it was. */
export const removeUnwanted = (state: State, capture: Sha256Hex, isLast = false): Promise<boolean> =>
  removed(state, capture, () => {
    if (isWanted(state, capture)) return false;
    if (!isLast)
      state.write(
        (tx) =>
          void runIn(
            tx,
            sql`INSERT INTO ${REMOVED} (capture, clear_at) VALUES (${capture}, ${state.instant(TERM)}) ON CONFLICT (capture) DO UPDATE SET clear_at = excluded.clear_at`,
          ),
      );
    return true;
  });
/** Removes bytes held under a digest that is not theirs, so that its own can be put from parts that are held. */
export const removeWrong = (state: State, capture: Sha256Hex): Promise<boolean> => removed(state, capture, () => true);

/** How many bytes held are read at a time. */
const WINDOW = 8 * 1024 * 1024;
/** Whether what the store holds under a digest is its bytes; `null` where the files could not be reached. */
async function isItsOwn(state: State, capture: Sha256Hex, size: number): Promise<boolean | null> {
  if (size === 0) {
    const held = await fileSize(state.given.files, capture);
    return held.ok ? held.value === 0 : held.code === "files_unavailable" ? null : false;
  }
  const hash = startSha256();
  for (let at = 0; at < size; at += WINDOW) {
    const read = await readFile(state.given.files, capture, { offset: at, length: Math.min(WINDOW, size - at) });
    if (!read.ok) return read.code === "files_unavailable" ? null : false;
    if (read.value.size !== size) return false;
    hash.update(read.value.bytes);
  }
  return hash.digest() === capture;
}

const isUnsure = (state: State, capture: Sha256Hex): boolean =>
  ["unread", "altered"].includes(fileOf(state, capture)?.state ?? "");
/** Says that a file not read back, or altered, is its digest's bytes, while the claim on them is had. */
const nowSure = (state: State, capture: Sha256Hex): void =>
  state.write((tx) => {
    const file = fileOf(state, capture);
    if (file !== null && isUnsure(state, capture)) settle(state, tx, file, "held");
  });
/** Does what is given under the claim on a digest's bytes; `false` too where another has it. */
async function whileClaimed(state: State, capture: Sha256Hex, work: () => Promise<boolean>): Promise<boolean> {
  const claimed = claim(state, capture);
  if (claimed === null) return false;
  try {
    return await work();
  } finally {
    releaseClaim(state.given.store, claimed);
  }
}
async function put(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<"stored" | "held" | null> {
  const done = await putFile(state.given.files, capture, bytes);
  if (done.ok) return done.value;
  if (done.code !== "files_unavailable") must(done, "putting a file");
  return null;
}

/** Puts bytes at hand under their digest, a row that wants them being written; answers whether they are there, and are
 *  its own: what the store holds already it doesn't write again, so that is read first, and replaced where it is wrong.
 *  A file of that digest that was not read back, or is altered, is then held. */
export async function putWhole(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  if (isUnsure(state, capture)) {
    let isOwn: boolean | null = null;
    const isDone = await whileClaimed(state, capture, async () => {
      isOwn = await isItsOwn(state, capture, bytes.length);
      if (isOwn) nowSure(state, capture);
      return isOwn !== null;
    });
    return isDone && (isOwn || replace(state, capture, bytes));
  }
  if (!isFree(state, capture)) return false;
  // What a file held has already is only read: put, it could land after that file was cleared.
  if (!isHeld(fileOf(state, capture))) {
    const done = await put(state, capture, bytes);
    if (done !== "held") return done === "stored";
  }
  const isOwn = await isItsOwn(state, capture, bytes.length);
  return isOwn === null ? false : isOwn || replace(state, capture, bytes);
}

/** Puts bytes at hand in the place of what is held under their digest and is not theirs. */
async function replace(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const file = fileOf(state, capture);
  if (isHeld(file)) {
    if (bytes.length > 1) {
      if (!(await setAside(state, capture, bytes))) return false;
    } else
      state.write((tx) => {
        giveAnew(tx, capture);
        settle(state, tx, file, "unread");
      });
  }
  return whileClaimed(state, capture, async () => {
    // Another call may have put them meanwhile, the same bytes having come twice at once.
    const isOwn = await isItsOwn(state, capture, bytes.length);
    if (isOwn === null) return false;
    if (isOwn) {
      nowSure(state, capture);
      return true;
    }
    // The file may have been let go and cleared while its bytes were read.
    if (!isWanted(state, capture)) return false;
    const gone = await deleteFile(state.given.files, capture);
    if (!gone.ok || (await put(state, capture, bytes)) === null) return false;
    nowSure(state, capture);
    return true;
  });
}

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
/** Holds the bytes of a file that stands as the two parts of a file begun before what is held is removed, so that
 *  `capture-read-back` makes the file of them if this is stopped before they are put; answers whether that is done. */
async function setAside(state: State, capture: Sha256Hex, bytes: Uint8Array): Promise<boolean> {
  const middle = Math.ceil(bytes.length / 2);
  const halves = [bytes.subarray(0, middle), bytes.subarray(middle)].map((half) => ({ half, is: sha256(half) }));
  const begun = state.write((tx) => {
    const id = begin(state, tx, capture, bytes.length);
    for (const [place, { half, is }] of halves.entries())
      runIn(
        tx,
        sql`INSERT INTO ${PART} (begun, place, capture, bytes, held) VALUES (${id}, ${place}, ${is}, ${half.length}, 0)`,
      );
    return id;
  });
  let areHeld = true;
  for (const { half, is } of halves) areHeld &&= await putWhole(state, is, half);
  return state.write((tx) => {
    const file = fileOf(state, capture);
    if (areHeld) runIn(tx, sql`UPDATE ${PART} SET held = 1 WHERE begun = ${begun}`);
    if (!areHeld || !isHeld(file)) {
      giveUp(state, tx, begun);
      return false;
    }
    runIn(
      tx,
      sql`UPDATE ${BEGUN} SET state = 'made', whole = ${capture}, parts = 2, bytes = ${bytes.length}, clear_at = NULL WHERE begun = ${begun}`,
    );
    giveAnew(tx, capture);
    settle(state, tx, file, "unread");
    return true;
  });
}
