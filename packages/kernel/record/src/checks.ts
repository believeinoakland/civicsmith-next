// The check catalog: the record's own checks and those packages register through their holds, and the gate that runs
// every check applying to a write's stamp and scope. The record imports no package that registers one.
import type { Outcome, SchemaStamp } from "@civicsmith/kernel-grammar";
import type { Scope } from "@civicsmith/kernel-store";
import type {
  CheckId,
  CheckMalformed,
  CheckReader,
  CheckSpec,
  CheckSubject,
  CheckTaken,
  Finding,
  FindingCode,
  RecordHold,
  ScopesEmpty,
} from "../contract.ts";
import { type CatalogEntry, checkId, type Judge, type Judged } from "./catalog.ts";
import { Hold, type Kernel } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import type { OwnContext } from "./own-checks.ts";
import { isLowerWords } from "./words.ts";

type Declared = Omit<CheckSpec<string>, "judge">;

/** Adds a check to the catalog under the hold's package, or refuses it. */
export function addCheck(
  given: RecordHold,
  check: Declared,
  judge: Judge,
): Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> {
  const hold = Hold.of(given);
  hold.kernel.starting();
  if (!isLowerWords(check.name) || check.codes.length === 0 || !check.codes.every(isLowerWords)) {
    return refuse("check_malformed");
  }
  if (check.scopes.length === 0) return refuse("scopes_empty");
  const id = checkId(hold.pkg.name, check.name);
  if (hold.kernel.catalog.some((entry) => entry.id === id)) return refuse("check_taken");
  hold.kernel.catalog.push(
    Object.freeze({
      id,
      owner: hold.pkg.name,
      name: check.name,
      invariant: check.invariant,
      appliesTo: check.appliesTo === "every" ? "every" : Object.freeze([...check.appliesTo]),
      scopes: Object.freeze([...check.scopes]),
      readsAcross: Object.freeze([...check.readsAcross]),
      codes: Object.freeze([...check.codes]),
      judge,
    }),
  );
  return accept(id);
}

// canon:2psv4g — There is one check codebase
// canon:39sxw1 — An invariant binds only together with its executable check
export function registerCheck<C extends string>(
  hold: RecordHold,
  check: CheckSpec<C>,
): Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> {
  return addCheck(hold, check, { form: "gate", judge: check.judge });
}

/** Whether the check applies to a bundle of that stamp written in that scope. */
// canon:9dh0gq — Checks are versioned with schema stamps
export const applies = (entry: CatalogEntry, stamp: SchemaStamp, scope: Scope): boolean =>
  entry.scopes.includes(scope) &&
  (entry.appliesTo === "every" ||
    entry.appliesTo.some((given) => given.type === stamp.type && given.version === stamp.version));

/** Makes a finding from what a check judged; a code the check did not declare is its owner's defect. */
export function findingOf(entry: CatalogEntry, judged: Judged): Finding {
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
  for (const entry of kernel.catalog) {
    if (!applies(entry, subject.stamp, scope)) continue;
    const judge = entry.judge;
    if (judge.form === "audit") continue;
    const read = judge.form === "own" ? reader("all") : reader([scope, ...entry.readsAcross]);
    const judged = judge.form === "own" ? judge.judge(subject, read, own) : judge.judge(subject, read);
    for (const one of judged) findings.push(findingOf(entry, one));
  }
  return findings;
}

/** Whether any finding stops the write. */
export const anyError = (findings: readonly Finding[]): boolean =>
  findings.some((finding) => finding.severity === "error");
