// The gate: every check that applies to a write's stamp and scope, the record's own first and then those packages
// registered. The record imports no package that registers one.
import type { Scope } from "@civicsmith/kernel-store";
import type { CheckId, CheckReader, CheckSubject, Finding, FindingCode, Invariant } from "../contract.ts";
import type { Kernel } from "./kernel.ts";
import { type Judged, OWN_CHECKS, type OwnContext } from "./own-checks.ts";

/** Makes a finding from what a check judged; a code the check did not declare is its owner's defect. */
export function findingOf(
  entry: { readonly id: CheckId; readonly invariant: Invariant; readonly codes: readonly string[] },
  judged: Judged,
): Finding {
  if (!entry.codes.includes(judged.code) || (judged.severity !== "error" && judged.severity !== "warning")) {
    throw new TypeError(`record: check ${entry.id} found a code or severity it did not declare`);
  }
  return Object.freeze({
    check: entry.id,
    invariant: entry.invariant,
    code: judged.code as FindingCode,
    severity: judged.severity,
    path: judged.path,
  });
}

/** Reads a bundle's view by id in the scopes given. */
export type ScopedReader = (scopes: readonly Scope[] | "all") => CheckReader;

/** Runs every gate check, the record's own included, that applies to the subject's stamp in the scope; each reads
 *  only the scopes it declared, its own and those it reads across. */
// canon:63d8g8 — The checks run against what was written, before anything is presented or promoted
// canon:ta5ckm — A check is fed identical input wherever it runs
export function runGate(
  kernel: Kernel,
  scope: Scope,
  subject: CheckSubject,
  reader: ScopedReader,
  own: OwnContext,
): readonly Finding[] {
  const findings: Finding[] = [];
  for (const entry of OWN_CHECKS) {
    if (entry.runs !== "gate") continue;
    for (const one of entry.judge(subject, reader("all"), own)) findings.push(findingOf(entry, one));
  }
  for (const entry of kernel.declared.checks(subject.stamp, scope)) {
    if (entry.runs !== "gate") continue;
    const read = reader([scope, ...entry.readsAcross]);
    for (const one of entry.judge(subject, read)) findings.push(findingOf(entry, one));
  }
  return findings;
}

/** Whether any finding stops the write. */
export const anyError = (findings: readonly Finding[]): boolean =>
  findings.some((finding) => finding.severity === "error");
