// The checks contracts registers with `kernel/record` for its bundle type: the record's file is one the contract's own
// record can be read from, and no other bundle holds the record of the same contract. The gate runs them on every
// write and the audit on every held bundle, through contracts' own handle, so they are fed the same input wherever they
// run.
import type { CheckSpec, CheckSubject } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { CONTRACT_KINDS, CONTRACT_TYPE } from "./declare.ts";
import { isObject } from "./passages.ts";
import { type ContractsState, text } from "./state.ts";
import { CONTRACT } from "./tables.ts";

const STAMP = [{ type: CONTRACT_TYPE, version: 1 }] as const;

/** The record's own file read as JSON, or `null` where it is absent or unreadable. */
function recordFile(subject: CheckSubject): { readonly [key: string]: unknown } | null {
  const held = subject.text("contract.json");
  if (held === null) return null;
  try {
    const parsed: unknown = JSON.parse(held);
    return isObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** The bundle holds `contract.json`, naming a contract entity, a kind from the closed list, and a period. */
// canon:zhr87p — A contract's own record is one per contract entity, keyed by that entity, with its kind
export const recordFormed: CheckSpec<"contract_record_malformed"> = {
  name: "contract_record_formed",
  invariant: 2,
  appliesTo: STAMP,
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["contract_record_malformed"],
  judge: (subject) => {
    const held = recordFile(subject);
    const formed =
      held !== null &&
      typeof held.contract === "string" &&
      typeof held.kind === "string" &&
      (CONTRACT_KINDS as readonly string[]).includes(held.kind) &&
      isObject(held.period);
    return formed ? [] : [{ code: "contract_record_malformed", severity: "error", path: "contract.json" }];
  },
};

/** No other bundle holds the record of the contract this one names. */
// canon:rv8nb9 — A contract is identified by its entity, and its record has no identity of its own
export function recordOnce(state: ContractsState): CheckSpec<"contract_record_twice"> {
  return {
    name: "contract_record_once",
    invariant: 1,
    appliesTo: STAMP,
    scopes: ["meaning"],
    readsAcross: [],
    codes: ["contract_record_twice"],
    judge: (subject) => {
      const held = recordFile(subject);
      if (held === null || typeof held.contract !== "string") return [];
      const [row] = state.rows(sql`SELECT bundle FROM ${CONTRACT} WHERE entity = ${held.contract}`);
      return row === undefined || text(row.bundle) === subject.id
        ? []
        : [{ code: "contract_record_twice", severity: "error", path: "contract.json" }];
    },
  };
}
