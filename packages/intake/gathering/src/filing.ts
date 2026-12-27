// One file filed by the one act of `intake/capture`, in the same transaction as what brought it.
import {
  type AlreadyHeld,
  armCapture,
  type Captured,
  type DocumentFiling,
  type FilingRefused,
  fileDocument,
  type HeldOpenly,
  type LetterAsSent,
  readyFile,
} from "@civicsmith/intake-capture";
import type { FileKept, FilesUnavailable } from "@civicsmith/intake-captured-files";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import type { NOT_READ, Told } from "./slot.ts";
import type { State } from "./state.ts";

/** What is stated of a file that was brought and not fetched, and of which nothing more is known. */
export const PLAIN = {
  name: null,
  mediaType: null,
  note: null,
  transport: null,
  evidence: "document",
  letter: null,
  weighing: null,
  purpose: { question: null, project: null },
  asked: null,
  member: null,
  limitedTo: null,
  heldOpenly: "refuse",
  // Nobody who brought a file was shown that a save tells the public of it, so none is asked for.
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  archiveSave: "declined",
  place: null,
  copy: null,
} as const satisfies Partial<DocumentFiling>;

/** Files a kept file. `first` judges anew what waiting may have changed, and `then` writes what goes with the filing,
 *  both in its transaction; a refusal of `first`, or of the filing, leaves everything as it was. */
// canon:he108p — No intake path writes the live record directly
export async function fileKept<K extends string>(
  state: State,
  ctx: CallContext,
  file: FileKept,
  told: Told | typeof NOT_READ,
  filing: DocumentFiling,
  first: (tx: Transaction) => Outcome<true, K>,
  then: (tx: Transaction, filed: Captured | AlreadyHeld) => void,
): Promise<Outcome<Captured | AlreadyHeld, K | FilingRefused | HeldOpenly | LetterAsSent | FilesUnavailable>> {
  const { captureHold, capturing } = state.given;
  const ready = await readyFile(captureHold, file, told as unknown as JsonValue);
  if (!ready.ok) return ready;
  const filed = state.transact(
    ctx,
    (tx): Outcome<Captured | AlreadyHeld, K | FilingRefused | HeldOpenly | LetterAsSent> => {
      const judged = first(tx);
      if (!judged.ok) return judged;
      const done = fileDocument(captureHold, tx, ctx, ready.value, filing);
      if (done.ok) then(tx, done.value);
      return done;
    },
  );
  if (filed.ok) await armCapture(capturing);
  return filed;
}
