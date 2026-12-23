// The secret that seals an original's fingerprint, drawn once for a document and kept as long as the document is.
import type { DocumentUnknown, NothingCaptured } from "@civicsmith/intake-capture";
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type OriginalSecret, sealedFingerprint } from "@civicsmith/slice-case-document";
import type { Contents, NeverSealed, OriginalSeal } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { add, ContentState, runIn } from "./state.ts";
import { SEAL } from "./tables.ts";
import { textOrNull } from "./values.ts";
import { Viewer } from "./viewer.ts";

const heldSecret = (state: ContentState, document: string): OriginalSecret | null =>
  textOrNull<OriginalSecret>(state.row(sql`SELECT secret FROM ${SEAL} WHERE document = ${document}`)?.secret);

function drawSecret(state: ContentState): OriginalSecret {
  const drawn = new Uint8Array(32);
  state.given.randomness.fill(drawn);
  return [...drawn].map((byte) => byte.toString(16).padStart(2, "0")).join("") as OriginalSecret;
}

// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
export function originalSeal(
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
): Outcome<OriginalSeal, DocumentUnknown | NothingCaptured> {
  const state = ContentState.of(contents);
  const holder = new Viewer(state, ctx).document(document);
  if (holder === null) return refuse("document_unknown");
  const { capture } = holder;
  if (capture === null) return refuse("nothing_captured");
  const secret = state.write(null, (tx) => {
    // Asked again inside the transaction: a second secret would give one original two fingerprints.
    const [row] = runIn(tx, sql`SELECT secret FROM ${SEAL} WHERE document = ${document}`);
    if (row !== undefined) return String(row.secret) as OriginalSecret;
    const drawn = drawSecret(state);
    add(tx, SEAL, { document, secret: drawn });
    return drawn;
  });
  return accept({ fingerprint: sealedFingerprint(capture, secret), secret });
}

// canon:tb4xce — Every provenance claim in a distributed work product can be verified with standard tools that are not Civicsmith's
export function originalShown(
  state: ContentState,
  ctx: CallContext,
  { document }: { readonly document: string },
): Outcome<OriginalSeal & { readonly original: Sha256Hex }, DocumentUnknown | NeverSealed> {
  const holder = new Viewer(state, ctx).document(document);
  if (holder === null) return refuse("document_unknown");
  const secret = heldSecret(state, document);
  if (secret === null || holder.capture === null) return refuse("never_sealed");
  return accept({ original: holder.capture, secret, fingerprint: sealedFingerprint(holder.capture, secret) });
}
