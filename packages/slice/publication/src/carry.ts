// The files that cross: clearing an edition, carrying each file that it or an entry of the docket owes into the published
// store, and finding the edition ready.
import type { Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import {
  abandonFile,
  beginFile,
  completeFile,
  type FilesUnavailable,
  type FileUpload,
  fileSize,
  putFile,
  putFilePart,
} from "@civicsmith/kernel-store";
import { type ClearedEntry, type FileNotCarried, fileOfEntry } from "@civicsmith/slice-public-docket";
import type * as Contract from "../contract.ts";
import type { ClearedEdition, OwedFile, ReadyEdition, SignedAct, VerifiedEdition } from "../contract.ts";
import { Crossing } from "./crossing.ts";
import { removalsOf } from "./dropping.ts";
import { askDrawn, judgeEdition } from "./judge.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { keyAccepted } from "./verify.ts";

// ---- clearing ----

// canon:md8pv8 — Nothing crosses to the public outside a signed case
// canon:krb8v7 — A published case is revised only as a new edition
export const clearEdition: typeof Contract.clearEdition = (publication, edition: VerifiedEdition, act: SignedAct) => {
  const kernel = Kernel.of(publication);
  const { act: signed } = Crossing.at(edition, "verified", kernel);
  const signedAct: SignedAct = { signedAt: act.signedAt, delivered: act.delivered };
  const judged = judgeEdition(kernel, signed, signedAct, askDrawn(kernel));
  return typeof judged === "object"
    ? judged
    : accept(new Crossing(kernel, "cleared", signed, signedAct) as unknown as ClearedEdition);
};

// ---- carrying ----

/** What an act owes. An entry's one file is the docket's to say, which made the entry. */
function owedBy(crossing: ClearedEdition | ClearedEntry, kernel?: Kernel): readonly OwedFile[] {
  if (Crossing.is(crossing)) return Crossing.at(crossing, "cleared", kernel).act.owed;
  const file = fileOfEntry(crossing as ClearedEntry, kernel?.start.docket);
  return file === null ? [] : [{ sha256: file, as: "captured_copy" }];
}

export const filesOwed: typeof Contract.filesOwed = (crossing) => owedBy(crossing).map((one) => ({ ...one }));

const owes = (kernel: Kernel, crossing: ClearedEdition | ClearedEntry, digest: Sha256Hex): boolean =>
  owedBy(crossing, kernel).some((one) => one.sha256 === digest);

// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export const carryFile: typeof Contract.carryFile = async (publication, crossing, digest, bytes) => {
  const kernel = Kernel.of(publication);
  if (!owes(kernel, crossing, digest)) return refuse("file_not_named");
  const put = await putFile(kernel.start.files, digest, bytes);
  return put.ok ? accept(true) : put;
};

export const beginCarrying: typeof Contract.beginCarrying = async (publication, crossing, digest) => {
  const kernel = Kernel.of(publication);
  if (!owes(kernel, crossing, digest)) return refuse("file_not_named");
  const begun = await beginFile(kernel.start.files, digest);
  return begun.ok ? accept(begun.value === "held" ? null : begun.value) : begun;
};

export const carryPart: typeof Contract.carryPart = (publication, upload: FileUpload, bytes) =>
  putFilePart(Kernel.of(publication).start.files, upload, bytes);

export const finishCarrying: typeof Contract.finishCarrying = async (publication, crossing, upload: FileUpload) => {
  const kernel = Kernel.of(publication);
  if (!owes(kernel, crossing, upload.digest)) return refuse("file_not_named");
  const held = await completeFile(kernel.start.files, upload);
  return held.ok ? accept(true) : held;
};

export const abandonCarrying: typeof Contract.abandonCarrying = (publication, upload: FileUpload) =>
  abandonFile(Kernel.of(publication).start.files, upload);

// ---- ready ----

// A Worker keeps at most six connections open at once, so more asked together would only wait.
const ASKED_TOGETHER = 6;

/** The size the store gives for each file, or the first in order it does not hold. */
// canon:rjqgja — What a relied-on finding rests on travels whole in the case file, with its text and fingerprints
async function sizesOf(
  kernel: Kernel,
  owed: readonly OwedFile[],
): Promise<Outcome<ReadonlyMap<Sha256Hex, number>, FileNotCarried | FilesUnavailable, { readonly file?: Sha256Hex }>> {
  const digests = [...new Set(owed.map((one) => one.sha256))];
  const sizes = new Map<Sha256Hex, number>();
  for (let from = 0; from < digests.length; from += ASKED_TOGETHER) {
    const asked = digests.slice(from, from + ASKED_TOGETHER);
    const answers = await Promise.all(asked.map((digest) => fileSize(kernel.start.files, digest)));
    for (const [i, digest] of asked.entries()) {
      const answer = answers[i];
      if (answer?.ok === true) sizes.set(digest, answer.value);
      else if (answer?.code === "file_absent") return refuse("file_not_carried", { file: digest });
      else return refuse("files_unavailable");
    }
  }
  return accept(sizes);
}

// The files are asked first, however long they take, so that the key's standing is the last thing waited for.
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
export const readyEdition: typeof Contract.readyEdition = async (publication, ctx, edition) => {
  const kernel = Kernel.of(publication);
  const { act, added: signedAct } = Crossing.at(edition, "cleared", kernel);
  const removals = removalsOf(
    kernel,
    act.owed.map((one) => one.sha256),
  );
  const sizes = await sizesOf(kernel, act.owed);
  if (!sizes.ok) return sizes;
  const standing = await keyAccepted(kernel, ctx, act.signer, act.key);
  if (!standing.ok) return standing;
  return accept(
    new Crossing(kernel, "ready", act, { signedAct, sizes: sizes.value, removals }) as unknown as ReadyEdition,
  );
};
