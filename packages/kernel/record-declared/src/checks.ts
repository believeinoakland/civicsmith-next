// Registering a check: a gate check, run on every write it applies to, or an audit check, run only by the audit.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  AuditCheckSpec,
  CheckId,
  CheckMalformed,
  CheckSpec,
  CheckTaken,
  RecordHold,
  ScopesEmpty,
} from "../contract.ts";
import { checkId, type Judge } from "./catalog.ts";
import { heldBy } from "./kernel.ts";
import { accept, refuse } from "./outcome.ts";
import { isLowerWords } from "./words.ts";

/** Adds a check to the catalog under the hold's package, or refuses it. */
function addCheck(
  given: RecordHold,
  check: Omit<CheckSpec<string>, "judge">,
  judge: Judge,
): Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> {
  const { kernel, pkg } = heldBy(given);
  kernel.starting();
  if (!isLowerWords(check.name) || check.codes.length === 0 || !check.codes.every(isLowerWords)) {
    return refuse("check_malformed");
  }
  if (check.scopes.length === 0) return refuse("scopes_empty");
  const id = checkId(pkg.name, check.name);
  if (kernel.catalog.some((entry) => entry.id === id)) return refuse("check_taken");
  kernel.catalog.push(
    Object.freeze({
      id,
      name: check.name,
      invariant: check.invariant,
      appliesTo: check.appliesTo === "every" ? "every" : Object.freeze([...check.appliesTo]),
      scopes: Object.freeze([...check.scopes]),
      readsAcross: Object.freeze([...check.readsAcross]),
      codes: Object.freeze([...check.codes]),
      ...judge,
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
  return addCheck(hold, check, { runs: "gate", judge: check.judge });
}

// canon:cne6jn — What the audit finds on the record reaches members as a Noticed item
export function registerAuditCheck<C extends string>(
  hold: RecordHold,
  check: AuditCheckSpec<C>,
): Outcome<CheckId, CheckMalformed | CheckTaken | ScopesEmpty> {
  return addCheck(hold, check, { runs: "audit", judge: check.judge });
}
