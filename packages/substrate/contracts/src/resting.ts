// What of contracts rests on documents that are about to be limited to some projects. A contract is known by its entity,
// so its record stays seen where its text goes, and what was read of it there is part of what a reader of it loses.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { documentOutside, type RestingReader, restingOutside } from "@civicsmith/kernel-passages";
import { sql } from "@civicsmith/kernel-store";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Contracts } from "../contract.ts";
import { type HeldVersion, heldVersion, versionCount } from "./bundle.ts";
import { ContractsState, text } from "./state.ts";
import { CONTRACT } from "./tables.ts";

/** Every document a version of a contract's terms names. A clause and what it requires lie within the text, and a period
 *  cites clauses, so neither names one besides. */
const namedIn = (version: HeldVersion): readonly string[] => [
  ...version.text.map((one) => one.document),
  ...(version.amendedBy === null ? [] : [version.amendedBy]),
];

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const contractsResting =
  (contracts: Contracts, whole: () => CallContext): RestingReader =>
  (documents, within, projects) => {
    const state = ContractsState.of(contracts);
    const asked = { documents, within, projects };
    const document = documentOutside(state.record, asked);
    const ctx = whole();
    const limited = new Set<string>(documents);
    const names = (bundle: Id<string>, contract: EntityId): boolean => {
      for (let version = versionCount(state, contract); version > 0; version--)
        if (namedIn(heldVersion(state, ctx, bundle, version)).some((one) => limited.has(one))) return true;
      return false;
    };
    const kept = state
      .rows(sql`SELECT entity, bundle FROM ${CONTRACT} ORDER BY entity`)
      .map((row) => ({ contract: text(row.entity) as EntityId, bundle: text(row.bundle) as Id<string> }))
      .filter(({ contract, bundle }) => names(bundle, contract))
      .map(({ bundle }) => ({ id: bundle, on: [document(bundle), "goes" as const] }));
    return restingOutside(state.record, asked, kept);
  };
