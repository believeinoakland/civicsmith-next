// The signatures a case calls for: what each is over, and whether it holds.

import {
  captureAccountStatement,
  caseRatifyStatement,
  keyOfSignature,
  NS_RATIFY,
  ratifyStatement,
  type Sha256Hex as SignedDigest,
  type SshPublicKey,
  verifySshsig,
} from "@civicsmith/found-signatures";
import { type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, writeFinding } from "@civicsmith/slice-case-document";
import { type CaseFileEntry } from "@civicsmith/slice-case-judging";
import type { SignatureFault, SignedThing } from "../contract.ts";
import type { Judged } from "./progress.ts";

/** One signature a case calls for: what it is over, the file it is in, or `null` where the case document holds it, and
 *  the bytes it must be over, `null` where the document holds nothing to make them from. */
export type Called = {
  readonly over: SignedThing;
  readonly file: CaseFileEntry | null;
  readonly statement: Uint8Array | null;
  /** The signature itself, where the case document holds it. */
  readonly held: string | null;
};

/** A digest as the statements take one: the same 64 characters, under a foundation's own name for them. */
const signed = (digest: Sha256Hex): SignedDigest => digest as string as SignedDigest;

const FAULTS = {
  malformed: "malformed",
  "wrong-namespace": "other_purpose",
  "unknown-key": "key_not_in_file",
  "bad-signature": "does_not_verify",
} as const satisfies Record<string, SignatureFault>;

/** Every signature a case calls for, in the order the case has its things. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
export function signaturesOf(document: CaseDocument, documentSha256: Sha256Hex): readonly Called[] {
  const chain = new Map(document.chain.map((finding) => [finding.key, finding]));
  const keys = new Set([...document.findings.map(({ key }) => key), ...chain.keys()]);
  return [
    {
      over: { signs: "case_document" },
      file: { is: "case_signature" },
      statement: caseRatifyStatement(document.case, document.edition, signed(documentSha256)),
      held: null,
    },
    ...[...keys].map((key): Called => {
      const finding = chain.get(key);
      return {
        over: { signs: "finding", finding: key },
        file: { is: "finding_signature", finding: key },
        statement:
          finding === undefined
            ? null
            : ratifyStatement(finding.inquiry, signed(sha256(writeFinding(finding, document.format)))),
        held: null,
      };
    }),
    ...document.materials.flatMap(({ sha256: material, document: id, attestations }): Called[] => [
      {
        over: { signs: "material", material },
        file: { is: "material_signature", material },
        statement: ratifyStatement(id, signed(material)),
        held: null,
      },
      ...attestations.flatMap((one, attestation): Called[] =>
        one.by === "member" && one.signed !== null
          ? [
              {
                over: { signs: "attestation", material, attestation },
                file: null,
                statement: captureAccountStatement(signed(material), one.signed.statement),
                held: one.signed.signature,
              },
            ]
          : [],
      ),
    ]),
  ];
}

/** Judges a signature over what it must be over, by a key the manifest lists. */
// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
export async function judgeSignature(
  armored: string | null,
  statement: Uint8Array,
  keys: readonly SshPublicKey[],
): Promise<Extract<Judged, { is: "signature" }>> {
  if (armored === null) return { is: "signature", key: null, fault: "malformed" };
  const carried = keyOfSignature(armored);
  const key = carried.ok ? carried.key : null;
  const verified = await verifySshsig(armored, statement, NS_RATIFY, keys);
  if (verified.ok) return { is: "signature", key, fault: null };
  return {
    is: "signature",
    key,
    fault: verified.code === "crypto-unavailable" ? "unavailable" : FAULTS[verified.code],
  };
}
