// Verifying a signed entry: what its text states, the signature over it, the key's standing, and that the member owns
// the project. Nothing is stored here.
import {
  docketStatement,
  keyOfSignature,
  NS_DOCKET,
  type SshPublicKey,
  sha256Hex,
  verifySshsig,
} from "@civicsmith/found-signatures";
import { type KeyAbsent, type KeyUnaccepted, keyStanding, type SigningKey } from "@civicsmith/kernel-credentials";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type * as Contract from "../contract.ts";
import type { CaseUnknown, DocketEntry, KeyNotAccepted, SignatureWhy, TeamDiffers } from "../contract.ts";
import { Crossing } from "./crossing.ts";
import { fileOf, readDocketEntry } from "./entry-format.ts";
import { Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { written } from "./texts.ts";

const WHY = {
  malformed: "malformed",
  "wrong-namespace": "other_namespace",
  "unknown-key": "other_key",
  "bad-signature": "does_not_verify",
  "crypto-unavailable": "not_judged",
} as const satisfies Readonly<Record<string, SignatureWhy>>;

/** Asks whether a signature under the key is accepted as the member's now. */
// canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
export async function keyAccepted(
  kernel: Kernel,
  ctx: CallContext,
  member: Actor,
  key: SshPublicKey,
): Promise<Outcome<true, KeyNotAccepted | ForeignCode, { readonly why?: KeyUnaccepted | KeyAbsent }>> {
  const asked = await call(kernel.start.ops, ctx, keyStanding, { member, key: key as string as SigningKey });
  if (!asked.ok) return refuse(asked.code as string as ForeignCode);
  const { accepted, why } = asked.value;
  return accepted ? accept(true) : refuse("key_not_accepted", why === null ? {} : { why });
}

/** The project whose case an entry is on, where it names this team and the case is published. */
// canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
export function projectOfEntry(
  kernel: Kernel,
  { team, case: of }: DocketEntry,
): Outcome<Id<string>, TeamDiffers | CaseUnknown> {
  if (kernel.start.team() !== team) return refuse("team_differs");
  const held = kernel.editions.caseHeld(of);
  return held === null ? refuse("case_unknown") : accept(held.project);
}

// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export const verifyDocketEntry: typeof Contract.verifyDocketEntry = async (docket, ctx, signed, signer) => {
  const kernel = Kernel.of(docket);
  const read = readDocketEntry(signed.text);
  if (!read.ok) return read;
  const entry = read.value;
  const project = projectOfEntry(kernel, entry);
  if (!project.ok) return project;
  const text = written(signed.text);
  const by = keyOfSignature(signed.signature);
  if (!by.ok) return refuse("signature_refused", { why: "malformed" });
  const digest = sha256Hex(text.sha256);
  const statement = digest === null ? null : docketStatement(entry.case, entry.entry, digest);
  if (statement?.ok !== true) throw new Error("public-docket: an entry read has no statement to sign");
  const verified = await verifySshsig(signed.signature, statement.bytes, NS_DOCKET, [by.key]);
  if (!verified.ok) return refuse("signature_refused", { why: WHY[verified.code] });
  const standing = await keyAccepted(kernel, ctx, signer, by.key);
  if (!standing.ok) return standing;
  if (!kernel.owns(signer, project.value)) return refuse("signer_not_owner");
  const captured = "captured" in entry.body ? entry.body.captured : null;
  const act = {
    entry,
    text,
    signature: signed.signature,
    key: by.key,
    signer,
    project: project.value,
    file: captured?.carried === true ? fileOf(captured) : null,
  };
  return accept(new Crossing(kernel, "verified", act, null) as unknown as Contract.VerifiedEntry);
};
