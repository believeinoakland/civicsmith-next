// Verifying a signed act: what its text states, every signature over it by one key, the key's standing, and that the
// member owns the project. Nothing is stored here.
import {
  captureAccountStatement,
  caseRatifyStatement,
  docketStatement,
  keyOfSignature,
  type Namespace,
  NS_DOCKET,
  NS_RATIFY,
  ratifyStatement,
  type Sha256Hex as SignedDigest,
  type SshPublicKey,
  sha256Hex,
  verifySshsig,
} from "@civicsmith/found-signatures";
import { type KeyAbsent, type KeyUnaccepted, keyStanding, type SigningKey } from "@civicsmith/kernel-credentials";
import type { Id, Outcome, Sha256Hex } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, sql } from "@civicsmith/kernel-store";
import { CASE_LIMITS, readCaseDocument } from "@civicsmith/slice-case-document";
import { type CheckFault, checkCaseDocument } from "@civicsmith/slice-case-judging";
import type * as Contract from "../contract.ts";
import type { KeyNotAccepted, SignatureWhy, SignedEdition, SignedEntry } from "../contract.ts";
import { evidenceFiles, findingText } from "./contents.ts";
import { Crossing, type EditionAct, type EntryAct, type SignedPart } from "./crossing.ts";
import { fileOf, readDocketEntry } from "./entry-format.ts";
import { Kernel, text } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { EDITIONS } from "./tables.ts";
import { written } from "./texts.ts";

const WHY = {
  malformed: "malformed",
  "wrong-namespace": "other_namespace",
  "unknown-key": "other_key",
  "bad-signature": "does_not_verify",
  "crypto-unavailable": "not_judged",
} as const satisfies Readonly<Record<string, SignatureWhy>>;

/** A digest as a statement takes one. */
function overDigest(digest: Sha256Hex): SignedDigest {
  const read = sha256Hex(digest);
  if (read === null) throw new Error("publication: a digest is not one");
  return read;
}

/** Why a signature is refused over a statement, or `null` where it verifies by the key. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
async function faultOf(
  armored: string,
  statement: Uint8Array,
  namespace: Namespace,
  key: SshPublicKey,
): Promise<SignatureWhy | null> {
  const read = await verifySshsig(armored, statement, namespace, [key]);
  return read.ok ? null : WHY[read.code];
}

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

/** The first thing with no signature, or with a signature and nothing it is of. */
function unmatched(needed: readonly string[], given: readonly string[]): string | null {
  const left = new Set(needed);
  for (const one of given) if (!left.delete(one)) return one;
  return needed.find((one) => left.has(one)) ?? null;
}

type VerifyEdition = typeof Contract.verifyEdition;

// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
// canon:36t8tj — The checks before signing
export const verifyEdition: VerifyEdition = async (publication, ctx, signed: SignedEdition, signer) => {
  const kernel = Kernel.of(publication);
  const read = readCaseDocument(signed.text);
  if (!read.ok) return read;
  const document = read.value;
  const owed = evidenceFiles(document);
  // The case file has three files of its own, two for each finding of the chain and one for each document's signature.
  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  if (3 + 2 * document.chain.length + document.materials.length + owed.length > CASE_LIMITS.manifestFiles)
    return refuse("case_too_large", { at: "manifestFiles" });
  // canon:km2fmf — The team's slug is public, written once, and its identity in everything signed
  if (kernel.start.team() !== document.team.slug) return refuse("team_differs");
  const faults: readonly CheckFault[] = checkCaseDocument(document);
  if (faults.length > 0) return refuse("case_checks_failed", { faults });

  const whole = written(signed.text);
  const by = keyOfSignature(signed.signature);
  if (!by.ok) return refuse("signature_refused", { why: "malformed" });
  const { key } = by;
  const why = await faultOf(
    signed.signature,
    caseRatifyStatement(document.case, document.edition, overDigest(whole.sha256)),
    NS_RATIFY,
    key,
  );
  if (why !== null) return refuse("signature_refused", { why });

  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  const finding = unmatched(
    document.chain.map((one) => one.key),
    signed.findings.map((one) => one.finding),
  );
  if (finding !== null) return refuse("finding_unsigned", { finding });
  const parts: SignedPart[] = [];
  const ofFindings = new Map(signed.findings.map((one) => [one.finding, one.signature]));
  for (const one of document.chain) {
    const signature = ofFindings.get(one.key) ?? "";
    const { sha256: digest } = findingText(document, one);
    const refused = await faultOf(signature, ratifyStatement(one.inquiry, overDigest(digest)), NS_RATIFY, key);
    if (refused !== null) return refuse("signature_refused", { finding: one.key, why: refused });
    parts.push({ of: "finding", named: one.key, id: one.inquiry, sha256: digest, signature });
  }

  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  const material = unmatched(
    document.materials.map((one) => one.sha256),
    signed.evidence.map((one) => one.material),
  );
  if (material !== null) return refuse("evidence_unsigned", { material: material as Sha256Hex });
  const ofEvidence = new Map(signed.evidence.map((one) => [one.material, one.signature]));
  for (const { sha256: digest, document: id } of document.materials) {
    const signature = ofEvidence.get(digest) ?? "";
    const refused = await faultOf(signature, ratifyStatement(id, overDigest(digest)), NS_RATIFY, key);
    if (refused !== null) return refuse("signature_refused", { material: digest, why: refused });
    parts.push({ of: "material", named: digest, id, sha256: digest, signature });
  }

  // An account is signed by the member who gave it, with their own key, which the case file then lists.
  // canon:fp4kz9 — What the case file holds
  for (const { sha256: material, attestations } of document.materials)
    for (const [account, one] of attestations.entries()) {
      if (one.by !== "member" || one.signed === null) continue;
      const theirs = keyOfSignature(one.signed.signature);
      const over = captureAccountStatement(overDigest(material), one.signed.statement);
      const refused = theirs.ok ? await faultOf(one.signed.signature, over, NS_RATIFY, theirs.key) : "malformed";
      if (refused !== null) return refuse("signature_refused", { material, account, why: refused });
    }

  const standing = await keyAccepted(kernel, ctx, signer, key);
  if (!standing.ok) return standing;
  if (!kernel.owns(signer, document.project)) return refuse("signer_not_owner");
  const act: EditionAct = {
    is: "edition",
    text: whole,
    signature: signed.signature,
    key,
    signer,
    document,
    parts,
    owed,
  };
  return accept(new Crossing(kernel, "verified", act) as unknown as Contract.VerifiedEdition);
};

type VerifyEntry = typeof Contract.verifyDocketEntry;

/** The project whose case it is, or `null` for a case not published. */
export function projectOf(kernel: Kernel, of: Id<"CASE">): Id<string> | null {
  const row = kernel.one(sql`SELECT project FROM ${EDITIONS} WHERE case_id = ${of} LIMIT 1`);
  return row === null ? null : (text(row, "project") as Id<string>);
}

// canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
export const verifyDocketEntry: VerifyEntry = async (publication, ctx, signed: SignedEntry, signer) => {
  const kernel = Kernel.of(publication);
  const read = readDocketEntry(signed.text);
  if (!read.ok) return read;
  const entry = read.value;
  if (kernel.start.team() !== entry.team) return refuse("team_differs");
  const project = projectOf(kernel, entry.case);
  if (project === null) return refuse("case_unknown");
  const whole = written(signed.text);
  const by = keyOfSignature(signed.signature);
  if (!by.ok) return refuse("signature_refused", { why: "malformed" });
  const statement = docketStatement(entry.case, entry.entry, overDigest(whole.sha256));
  if (!statement.ok) throw new Error("publication: an entry read has no statement to sign");
  const why = await faultOf(signed.signature, statement.bytes, NS_DOCKET, by.key);
  if (why !== null) return refuse("signature_refused", { why });
  const standing = await keyAccepted(kernel, ctx, signer, by.key);
  if (!standing.ok) return standing;
  if (!kernel.owns(signer, project)) return refuse("signer_not_owner");
  const captured = "captured" in entry.body ? entry.body.captured : null;
  const act: EntryAct = {
    is: "entry",
    text: whole,
    signature: signed.signature,
    key: by.key,
    signer,
    entry,
    project,
    owed: captured?.carried === true ? [{ sha256: fileOf(captured), as: "captured_copy" }] : [],
  };
  return accept(new Crossing(kernel, "verified", act) as unknown as Contract.VerifiedEntry);
};
