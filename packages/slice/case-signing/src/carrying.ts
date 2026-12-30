// Carrying a signed case's files into the published store, and dropping them where it was stopped (rule: a file
// carried). Every state is written before what it stands for is begun, so that no file is ever in that store which
// nothing here names.
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { FileUpload } from "@civicsmith/kernel-store";
import { type OwnersLooks, type PreparedCase, readOwedFile } from "@civicsmith/slice-case-preparation";
import {
  abandonCarrying,
  beginCarrying,
  type ClearedEdition,
  carryFile,
  carryPart,
  dropCarried,
  filesOwed,
  finishCarrying,
  type OwedFile,
} from "@civicsmith/slice-publication";
import { type Fault, FILE_GONE, faultOf, LATER, ofPrepared } from "./faults.ts";
import { fileNow, filesIn, keepPlace, moveFile, othersWith } from "./files.ts";
import { asItIs, looksAt, type Signing, signingsOf, standsOf, whyOver } from "./signings.ts";
import type { FileEvent, State } from "./state.ts";
import { accept } from "./values.ts";

/** The most one call carries. The first bounds the time it computes, the digest of every byte included; the second,
 *  with up to four requests a file, how often it asks the stores. */
const BYTES_A_CALL = 2 * 1024 ** 3;
const FILES_A_CALL = 5000;
/** The most requests a call is counted to make of the stores, under the 50,000 that `app/plane` allows it: up to four for
 *  a file, two for each of its parts, and one for each file of the case whenever the edition is made ready. */
const ASKS_A_CALL = 45_000;
/** How often one call begins a file. One that the store lost, or was destroying, is carried anew at once; where that one
 *  goes too the store needs a while (`dropCarried` of `slice/publication`), and the next call carries it. */
const BEGUN_A_CALL = 2;
/** A part in memory at a time: above the store's least, and in 10,000 parts far more than any file here. */
const PART = 8 * 1024 ** 2;
/** How long a call carries at most, so that it ends before its claim on the signing does. */
const CARRIES_FOR = 10 * 60 * 1000;
const EMPTY = sha256(new Uint8Array(0));

/** What came of carrying: all are held; there is more than one call may carry; the signing is `publishing` no more; or
 *  what stood in the way. */
export type CarriedAll = "held" | "more" | "ended" | Fault;
/** What a call has carried so far, over every round of it, and the owners' looks that it goes by: they are taken anew before
 *  the edition is published. */
export type Call = {
  bytes: number;
  files: number;
  asks: number;
  readonly from: number;
  readonly begun: Map<string, number>;
  readonly looks: OwnersLooks;
};
export const callNow = async (state: State, { project }: Signing): Promise<Call> => ({
  ...{ bytes: 0, files: 0, asks: 0 },
  ...{ from: state.given.clock.now(), begun: new Map() },
  looks: await looksAt(state, project),
});
/** Whether a call may still ask for every file of the case, as making the edition ready does, and counts that. */
export function mayMakeReady(call: Call, cleared: ClearedEdition): boolean {
  call.asks += filesOwed(cleared).length;
  return call.asks <= ASKS_A_CALL;
}
const isSpent = (state: State, call: Call): boolean =>
  call.files >= FILES_A_CALL || call.bytes + PART > BYTES_A_CALL || state.given.clock.now() - call.from >= CARRIES_FOR;

/** Whether the signing may still be gone on with, asked before each file and each part. */
function mayGoOn(state: State, signing: Signing, { looks }: Call): "ended" | Fault | null {
  const stands = standsOf(state, asItIs(state, signing));
  if (stands.is !== "publishing") return "ended";
  const over = whyOver(state, signing, stands.until, looks);
  return over === null ? null : faultOf(over);
}
const move = (
  state: State,
  ctx: CallContext | null,
  signing: Signing,
  digest: Sha256Hex,
  event: FileEvent,
): boolean => {
  let moved = false;
  state.transact(signing.project, ctx, (tx) => {
    moved = moveFile(state, tx, signing, digest, event);
    return accept(true);
  });
  return moved;
};

/** Carries as many of a signing's files as one call may, those lost on the way included. */
export async function carryFiles(
  state: State,
  ctx: CallContext,
  signing: Signing,
  prepared: PreparedCase,
  cleared: ClearedEdition,
  call: Call,
): Promise<CarriedAll> {
  const owed = new Map(filesOwed(cleared).map((file) => [file.sha256, file]));
  for (;;) {
    const left = filesIn(state, signing, ["owed", "owed_again", "being_put"], FILES_A_CALL + 1);
    if (left.length === 0) return "held";
    const begun = (digest: Sha256Hex) => call.begun.get(digest) ?? 0;
    const next = left.filter(({ digest }) => begun(digest) < BEGUN_A_CALL);
    if (next.length === 0) return "more";
    for (const { digest } of next) {
      const stopped = mayGoOn(state, signing, call);
      if (stopped !== null) return stopped;
      if (isSpent(state, call)) return "more";
      const file = owed.get(digest);
      if (file === undefined) throw new TypeError("case-signing: a file of a signing is none of its case's");
      if (!move(state, ctx, signing, digest, "begun")) continue;
      call.begun.set(digest, begun(digest) + 1);
      call.files += 1;
      call.asks += 4;
      const put = await putFile(state, ctx, signing, prepared, cleared, file, call);
      if (put !== "held" && put !== "lost") return put;
    }
  }
}

/** Puts one file whole, or in parts from where it was left. */
async function putFile(
  state: State,
  ctx: CallContext,
  signing: Signing,
  prepared: PreparedCase,
  cleared: ClearedEdition,
  file: OwedFile,
  call: Call,
): Promise<CarriedAll | "lost"> {
  const { publication, preparing } = state.given;
  const digest = file.sha256;
  const held = (): "held" => {
    move(state, ctx, signing, digest, "stored");
    return "held";
  };
  /** The upload was lost: the file is owed again, from its start. */
  const lost = (): "lost" => {
    move(state, ctx, signing, digest, "lost");
    return "lost";
  };
  const refusedAs = (code: string): Fault => {
    if (code === "files_unavailable") return LATER;
    if (code === "digest_mismatch") return FILE_GONE;
    throw new TypeError(`case-signing: a file was refused (${code})`);
  };
  // The store refuses a range that begins where a file has no byte, so an empty file is never read.
  if (digest === EMPTY) {
    const put = await carryFile(publication, cleared, digest, new Uint8Array(0));
    return put.ok ? held() : refusedAs(put.code);
  }
  const before = fileNow(state, signing, digest);
  let upload: FileUpload | null = before?.upload ?? null;
  let size = before?.size ?? Number.POSITIVE_INFINITY;
  while (upload === null || upload.size < size) {
    if (upload !== null && isSpent(state, call)) return "more";
    const range = { offset: upload?.size ?? 0, length: PART };
    const read = await readOwedFile(preparing, ctx, prepared, file, range);
    if (!read.ok) {
      if (read.code === "file_absent" || read.code === "range_malformed") return FILE_GONE;
      if (read.code === "files_unavailable" || read.code === "file_not_owed") return refusedAs(read.code);
      return ofPrepared(state, prepared, { code: read.code });
    }
    const { bytes } = read.value;
    size = read.value.size;
    call.bytes += bytes.length;
    call.asks += 2;
    const stopped = mayGoOn(state, signing, call);
    if (stopped !== null) return stopped;
    if (upload === null && size <= PART) {
      const put = await carryFile(publication, cleared, digest, bytes);
      return put.ok ? held() : refusedAs(put.code);
    }
    if (upload === null) {
      const begun = await beginCarrying(publication, cleared, digest);
      if (!begun.ok) return refusedAs(begun.code);
      if (begun.value === null) return held();
      upload = begun.value;
      if (!(await keep(state, ctx, signing, digest, size, upload))) return "ended";
      const since = mayGoOn(state, signing, call);
      if (since !== null) return since;
    }
    const put = await carryPart(publication, upload, bytes);
    if (!put.ok) return put.code === "upload_lost" ? lost() : refusedAs(put.code);
    upload = put.value;
    if (!(await keep(state, ctx, signing, digest, size, upload))) return "ended";
  }
  const whole = await finishCarrying(publication, cleared, upload);
  if (whole.ok) return held();
  return whole.code === "upload_lost" ? lost() : refusedAs(whole.code);
}
/** Writes how far an upload has come. One that no row names any more, since its file was dropped as this call waited, is
 *  given up here, and it answers `false`. */
async function keep(
  state: State,
  ctx: CallContext,
  signing: Signing,
  digest: Sha256Hex,
  size: number,
  upload: FileUpload,
): Promise<boolean> {
  let isKept = false;
  state.transact(signing.project, ctx, (tx) => {
    isKept = keepPlace(tx, signing, digest, size, upload);
    return accept(true);
  });
  if (!isKept) await abandonCarrying(state.given.publication, upload);
  return isKept;
}

/** Has a file that the public store doesn't hold after all carried anew. */
export const loseFile = (state: State, ctx: CallContext, signing: Signing, digest: Sha256Hex): boolean =>
  move(state, ctx, signing, digest, "lost");

/** Whether another live signing of the project has the file among its own: then it stays, named by both, until that one
 *  ends. */
function isWantedElsewhere(state: State, signing: Signing, digest: Sha256Hex): boolean {
  const others = new Set(othersWith(state, signing, digest));
  return (
    others.size > 0 &&
    signingsOf(state, signing.project).some((one) => others.has(one.place) && standsOf(state, one).is === "publishing")
  );
}
/** Drops the files of a signing that are to be dropped, `most` at most, and answers how many went. */
export async function dropFiles(state: State, signing: Signing, most: number): Promise<number> {
  const { publication } = state.given;
  let gone = 0;
  for (const { digest, upload } of filesIn(state, signing, ["to_drop"], most)) {
    if (isWantedElsewhere(state, signing, digest)) continue;
    if (upload !== null) {
      if (!(await abandonCarrying(publication, upload)).ok) continue;
      // The case may have been signed again meanwhile, and that signing hold the file already.
      if (isWantedElsewhere(state, signing, digest)) continue;
    }
    if ((await dropCarried(publication, digest)).ok && move(state, null, signing, digest, "dropped")) gone += 1;
  }
  return gone;
}
export const isDropped = (state: State, signing: Signing): boolean =>
  filesIn(state, signing, ["to_drop"], 1).length === 0;
