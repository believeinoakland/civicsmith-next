// What the key signs, and what may be said of when: from the case document alone, never from what a browser sent back.
import { caseRatifyStatement, ratifyStatement, sha256Hex } from "@civicsmith/found-signatures";
import { compareInstants, type Instant, instantAt, type Sha256Hex, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, writeFinding } from "@civicsmith/slice-case-document";
import { type CaseDay, type CaseMoment, dayOf, type Material } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";

/** A statement as text: it holds ids, a number and a digest, each of ASCII alone. */
const words = (statement: Uint8Array): string => String.fromCharCode(...statement);
/** A digest as the statements of `found/signatures` take one. */
const digest = (of: Sha256Hex) => {
  const read = sha256Hex(of);
  if (read === null) throw new TypeError("case-signing: a digest is none");
  return read;
};

/** Every statement the owner's key signs, each document and observation by the fingerprint the text states of it. */
// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:zy2tx8 — The case document is signed first; a finding is signed only at the version a signed case names
export const statementsOf = (document: CaseDocument, text: Sha256Hex): C.Statements => ({
  case: words(caseRatifyStatement(document.case, document.edition, digest(text))),
  findings: document.chain.map((finding) => ({
    finding: finding.key,
    statement: words(ratifyStatement(finding.inquiry, digest(sha256(writeFinding(finding, document.format))))),
  })),
  evidence: document.materials.map((material) => ({
    material: material.sha256,
    statement: words(ratifyStatement(material.document, digest(material.sha256))),
  })),
});

const isWithheld = (who: unknown): boolean => typeof who === "object" && who !== null && "withheld" in who;
/** Every day on which material may have come in, as the material itself states them: by its receipts, its custody, the
 *  project's record of it, a member's word for it, and the day as of which its author is undetermined. These are the
 *  days by which `hour_told` of `slice/case-judging` judges a case. A timestamp's day is none of them, since it was
 *  asked for after. */
function daysOf(material: Material): readonly (CaseDay | null)[] {
  if (!isWithheld(material.source)) return [];
  const { custody, source, attestations, author } = material as Extract<
    Material,
    { readonly earlierTimestamp: unknown }
  >;
  return [
    ...custody.map((hop) => hop.day),
    ...("receipts" in source ? source.receipts.map((one) => one.day) : []),
    ...attestations.flatMap((one) => ("day" in one && one.by !== "timestamp" ? [one.day] : [])),
    author !== null && "day" in author ? author.day : null,
  ];
}
/** The last day on which an unnamed source's material came in, by UTC, or `null` for a case with none. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function lastUnnamedDay(document: CaseDocument): CaseDay | null {
  const days = document.materials.flatMap(daysOf).filter((day) => day !== null);
  return days.sort().at(-1) ?? null;
}
const DAY = 24 * 60 * 60 * 1000;
/** The end of that day, or `null` for none or one that has passed. */
export function hourToldUntil(document: CaseDocument, now: Instant): Instant | null {
  const day = lastUnnamedDay(document);
  if (day === null) return null;
  const end = instantAt(Date.parse(`${day}T00:00:00.000Z`) + DAY, "second");
  return compareInstants(now, end) < 0 ? end : null;
}
/** When a case was signed, as the public is told it: by its day alone on that day or before, and else to the instant. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
export function momentSigned(document: CaseDocument, signedAt: Instant): CaseMoment {
  const last = lastUnnamedDay(document);
  const day = dayOf(signedAt);
  return last !== null && day <= last ? day : signedAt;
}
