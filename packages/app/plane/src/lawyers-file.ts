// The locked copies of a litigation hold, on their way out to a lawyer: what `slice/held-copies` is given of the files and
// of who sees a hold, and a part of the file as the door gives it out. Nothing of a part is logged here, nor its
// fingerprint, nor what made it break off.
import { sha256Hasher } from "@civicsmith/found-formats-container";
import { type LawyersAbout, writeLawyersFile } from "@civicsmith/found-lawyer-file";
import type { PartLocks } from "@civicsmith/found-part-locks";
import type { AwayCredentials } from "@civicsmith/kernel-credentials";
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { admitCaller, type CallContext } from "@civicsmith/kernel-ops";
import { type FileStore, fileSize, readFile } from "@civicsmith/kernel-store";
import {
  gaveWhole,
  type HeldCopies,
  type HeldCopiesStart,
  type LawyersPart,
  lawyersFile,
  myLawyersFile,
} from "@civicsmith/slice-held-copies";
import { type LitigationHolds, litigationHoldOf } from "@civicsmith/slice-litigation-holds";
import type { FileAskedOf } from "../contract.ts";

// ---- what the package that chooses the copies is given ----

/** The files that locked copies name, each from the first store that holds it. One that is in none is `null`; where a store
 *  can't be reached nothing is known of a file, and that is thrown. */
export function heldFiles(stores: readonly FileStore[]): HeldCopiesStart["files"] {
  const first = async <T>(
    ask: (store: FileStore) => Promise<Outcome<T, "file_absent" | "range_malformed" | "files_unavailable">>,
  ): Promise<T | null> => {
    for (const store of stores) {
      const said = await ask(store);
      if (said.ok) return said.value;
      if (said.code !== "file_absent") throw new Error(`app/plane: a locked copy's file can't be read: ${said.code}`);
    }
    return null;
  };
  return {
    sizeOf: (digest) => first((store) => fileSize(store, digest)),
    read: async (digest, offset, length) =>
      (await first((store) => readFile(store, digest, { offset, length })))?.bytes ?? null,
  };
}

/** The context of a member who is away, by which it is looked at what they may see; `null` of one who has left. */
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export const memberAway =
  (ops: Parameters<typeof admitCaller>[0], away: AwayCredentials): HeldCopiesStart["asMember"] =>
  async (member) => {
    const theirs = await admitCaller(ops, away(member));
    return theirs.ok ? theirs.value : null;
  };
/** A hold as a member sees it in a session of their own, looked at while they are away. One who has left sees none. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const holdSeenBy =
  (ops: Parameters<typeof admitCaller>[0], away: AwayCredentials, holds: LitigationHolds): HeldCopiesStart["holdFor"] =>
  async (member, hold) => {
    const theirs = await memberAway(ops, away)(member);
    if (theirs === null) return null;
    const seen = litigationHoldOf(holds, theirs, hold);
    return seen.ok ? seen.value : null;
  };

// ---- a part, as it is given out ----

/** What gives a part out: the package that chooses what is in it; what seals; the page that opens it, as the release has
 *  it, which throws where it can't be had; and what the team is called. */
export type LawyersGiven = {
  readonly copies: HeldCopies;
  readonly locks: PartLocks;
  readonly page: () => Promise<string>;
  readonly team: () => string;
};

/** How many of the last pieces wait until the fingerprint is kept: the last sealed page, without which the file opens to
 *  nothing, and the end of the web page after it. */
const HELD_BACK = 2;

/** Passes a file's bytes on as they come, and takes the digest of exactly those. The last pieces go only once `keep` has
 *  kept that digest: where it can't, or anything else fails, the file breaks off, and whoever has the rest of it has a
 *  file that isn't whole. What failed is told to nobody, since it may say something of what is in it. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:p762cz — Logs carry codes, keys, ids and measured numbers only
export async function* givenWhole(
  bytes: AsyncIterable<Uint8Array>,
  keep: (fingerprint: Sha256Hex) => boolean,
): AsyncGenerator<Uint8Array, void, void> {
  const digest = sha256Hasher();
  const waiting: Uint8Array[] = [];
  try {
    for await (const piece of bytes) {
      await digest.update(piece);
      waiting.push(piece);
      if (waiting.length > HELD_BACK) yield waiting.shift() as Uint8Array;
    }
    if (!keep((await digest.finish()) as string as Sha256Hex)) throw new Error("the fingerprint wasn't kept");
  } catch {
    throw new Error("app/plane: a lawyer's file broke off");
  }
  yield* waiting;
}

/** Opens a part for the member whom it is for, or refuses by the package's own code. The release's page is read first:
 *  that a part was given is recorded, and told, as it is opened. No length is said beforehand, since none is known, and
 *  nothing between may change the bytes, or their fingerprint would be another's. */
// canon:yeq2a5 — `slice/held-copies`: a litigation hold's locked copies, taken out for a lawyer
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
async function opensPart<K extends string>(
  { copies, locks, page, team }: LawyersGiven,
  opens: () => Promise<Outcome<LawyersPart, K>>,
) {
  const shell = await page();
  const opened = await opens();
  if (!opened.ok) return opened;
  const { taking, part, download, lock, entries } = opened.value;
  // A member is named by their handle: Civicsmith keeps no other name of theirs but a cover, which stands beside the
  // handle for administrators alone.
  const about: LawyersAbout = { ...opened.value.about, team: team() };
  const sealed = writeLawyersFile(
    shell,
    { taking, part },
    (bound, one) => locks.seal(lock, bound, one),
    about,
    entries,
  );
  const bytes = givenWhole(sealed, (fingerprint) => gaveWhole(copies, { download, fingerprint }).ok);
  return {
    ok: true,
    value: {
      bytes,
      size: null,
      mediaType: "application/octet-stream",
      // A member's own is called the same: a name that said so would tell whoever sees it that something was theirs alone.
      saveAs: `lawyers-file-part-${part}.html`,
      unchanged: true,
    },
  } as const;
}
/** A part of the team's file, for whoever asked for the taking. */
export const openLawyersFile = (given: LawyersGiven, ctx: CallContext, asked: FileAskedOf["lawyers_file"]) =>
  opensPart(given, () => lawyersFile(given.copies, ctx, asked));
/** A part of a member's own file, for that member. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export const openMyLawyersFile = (given: LawyersGiven, ctx: CallContext, asked: FileAskedOf["my_lawyers_file"]) =>
  opensPart(given, () => myLawyersFile(given.copies, ctx, asked));
