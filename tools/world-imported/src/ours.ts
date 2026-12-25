// A case this team published itself, taken through the published record's own steps, for what another team's copy may
// say of it.
import assert from "node:assert/strict";
import { caseRatifyStatement, NS_RATIFY, ratifyStatement } from "@civicsmith/found-signatures";
import { type Id, instantAt, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { type CaseDocument, writeCaseDocument, writeFinding } from "@civicsmith/slice-case-document";
import type { EditionRef } from "@civicsmith/slice-public-docket";
import {
  carryFile,
  clearEdition,
  drawCaseId,
  filesOwed,
  publishEdition,
  readyEdition,
  verifyEdition,
} from "@civicsmith/slice-publication";
import { bytesOf, caseOf, overDigest, sign } from "./case.ts";
import { actor, type Beneath, TIPS, value } from "./world.ts";

/** Publishes a case of this team's in the first project, and answers it with its text as it was signed. */
export async function publishOurs(w: Beneath): Promise<{ readonly at: EditionRef; readonly document: CaseDocument }> {
  const document = caseOf({
    team: { slug: "oakland-team" as TeamSlug, address: "https://oakland.example.org/" },
    case: value(drawCaseId(w.publication)) as Id<"CASE">,
    project: TIPS,
  });
  const text = writeCaseDocument(document);
  const over = (id: string, digest: string) => sign(w.key, NS_RATIFY, ratifyStatement(id, overDigest(digest)));
  const findings = [];
  for (const one of document.chain)
    findings.push({
      finding: one.key,
      signature: await over(one.inquiry, sha256(writeFinding(one, document.format))),
    });
  const evidence = [];
  for (const { sha256: material, document: id } of document.materials)
    evidence.push({ material, signature: await over(id, material) });
  const statement = caseRatifyStatement(document.case, document.edition, overDigest(sha256(text)));
  const signed = { text, signature: await sign(w.key, NS_RATIFY, statement), findings, evidence };
  const verified = value(await verifyEdition(w.publication, await w.as("ann"), signed, actor("ann")));
  const signedAt = instantAt(w.clock.now(), "second");
  const cleared = value(clearEdition(w.publication, verified, { signedAt, delivered: "by_signer" }));
  for (const { sha256: digest } of filesOwed(cleared))
    value(await carryFile(w.publication, cleared, digest, bytesOf(digest)));
  value(publishEdition(w.publication, value(await readyEdition(w.publication, await w.as("ann"), cleared))));
  assert.equal(document.edition, 1);
  return { at: { case: document.case, edition: 1 }, document };
}
