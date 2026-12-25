// The check catalog's entries as packages register them, and which of them apply to a write.
import type { SchemaStamp } from "@civicsmith/kernel-grammar";
import type { PackageName, Scope } from "@civicsmith/kernel-store";
import type { AuditCheckSpec, CheckId, CheckSpec, DeclaredCheck } from "../contract.ts";

/** How an entry of the catalog judges: as a gate check, or as an audit check, run only by the audit. */
export type Judge =
  | { readonly runs: "gate"; readonly judge: CheckSpec<string>["judge"] }
  | { readonly runs: "audit"; readonly judge: AuditCheckSpec<string>["judge"] };

/** A check's identity: its owner's name and its own. */
export const checkId = (owner: PackageName, name: string): CheckId => `${owner}#${name}` as CheckId;

/** Whether the check applies to a bundle of that stamp written in that scope. */
// canon:9dh0gq — Checks are versioned with schema stamps
export const applies = (entry: DeclaredCheck, stamp: SchemaStamp, scope: Scope): boolean =>
  entry.scopes.includes(scope) &&
  (entry.appliesTo === "every" ||
    entry.appliesTo.some((given) => given.type === stamp.type && given.version === stamp.version));
