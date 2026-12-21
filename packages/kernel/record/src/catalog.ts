// The shape of the check catalog's entries, shared by the record's own checks, the gate and the audit.
import type { SchemaStamp } from "@civicsmith/kernel-grammar";
import type { PackageName, Scope } from "@civicsmith/kernel-store";
import type {
  BytesProbe,
  CheckId,
  CheckReader,
  CheckSubject,
  ErrorSeverity,
  Invariant,
  WarningSeverity,
} from "../contract.ts";
import type { OwnContext } from "./own-checks.ts";

/** What a check returns: its own code, a severity and the path it concerns. */
export type Judged = {
  readonly code: string;
  readonly severity: ErrorSeverity | WarningSeverity;
  readonly path: string | null;
};

/** How an entry of the catalog judges: as the record's own check, given what the record alone knows; as a gate check a
 *  package registered; or as an audit check, run only by the audit. */
export type Judge =
  | { readonly form: "own"; readonly judge: (subject: CheckSubject, read: CheckReader, own: OwnContext) => Judged[] }
  | { readonly form: "gate"; readonly judge: (subject: CheckSubject, read: CheckReader) => readonly Judged[] }
  | {
      readonly form: "audit";
      readonly judge: (subject: CheckSubject, read: CheckReader, probe: BytesProbe) => Promise<readonly Judged[]>;
    };

/** One check of the catalog. */
export type CatalogEntry = {
  readonly id: CheckId;
  readonly owner: PackageName;
  readonly name: string;
  readonly invariant: Invariant;
  readonly appliesTo: readonly SchemaStamp[] | "every";
  readonly scopes: readonly Scope[];
  readonly readsAcross: readonly Scope[];
  readonly codes: readonly string[];
  readonly judge: Judge;
};

/** A check's identity: its owner's name and its own. */
export const checkId = (owner: PackageName, name: string): CheckId => `${owner}#${name}` as CheckId;
