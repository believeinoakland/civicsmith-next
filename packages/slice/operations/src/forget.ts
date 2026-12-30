// What operations does as a document is expunged, in that very transaction: where the whole team could see it, its
// address is closed and every act that would fetch it is stopped; where it was limited, only the acts judged against it
// are. What stays names it no longer, and why an owner declined to have it watched goes.

import { documentFacts } from "@civicsmith/intake-capture";
import { type DocumentForgetter } from "@civicsmith/intake-withholding";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import { addressKey, closeAddress, haltAct, type StandingAct } from "@civicsmith/slice-standing-acts";
import type { Found } from "../contract.ts";
import { heldAct, stands } from "./sight.ts";
import { type OperationsState, plan, runIn } from "./state.ts";
import { ADDRESS, DECLINED_WHY, LOOK, SOURCE } from "./tables.ts";
import { textOrNull, written } from "./values.ts";

/** Why such an act stopped, as its history and the item of it say. */
const REMOVED = "document_removed" as string as ForeignCode;

const GONE: Found = { found: "indeterminate", why: "version_removed" };

/** The acts that stand over a document: of its address, and those judged against it. */
const actsOver = (state: OperationsState, document: string, key: string | null): readonly StandingAct[] =>
  state
    .rows(
      sql`SELECT act FROM ${SOURCE} WHERE against = ${document} OR act IN (SELECT act FROM ${ADDRESS} WHERE address_key = ${key}) ORDER BY seq`,
    )
    .map(({ act }) => heldAct(state, String(act)))
    .filter((act) => act !== null && stands(act)) as StandingAct[];

function letGo(state: OperationsState, tx: Transaction, document: string): void {
  // The reason may quote what went, and nobody could name the declining from now on to have it removed.
  runIn(tx, sql`DELETE FROM ${DECLINED_WHY} WHERE document = ${document}`);
  runIn(
    tx,
    sql`UPDATE ${LOOK} SET word = 'indeterminate', found = ${written(GONE)}, settled = 1, check_ms = NULL WHERE document = ${document} AND settled = 0`,
  );
  runIn(tx, sql`UPDATE ${LOOK} SET document = NULL WHERE document = ${document}`);
  runIn(tx, sql`UPDATE ${LOOK} SET against = NULL WHERE against = ${document}`);
  runIn(tx, sql`UPDATE ${LOOK} SET told_before = NULL WHERE told_before = ${document}`);
  const judged = runIn(
    tx,
    sql`UPDATE ${SOURCE} SET against = NULL, against_key = NULL, watching = NULL WHERE against = ${document} RETURNING act`,
  );
  // One that had its document, or could never tell a change in it, has neither reason not to run any more.
  for (const { act } of judged) {
    const held = heldAct(state, String(act));
    if (held !== null) plan(state, tx, held);
  }
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: OperationsState): DocumentForgetter =>
  (open, document) => {
    const tx = state.join(open);
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    // To close the address of a limited document, or to stop another's act for it, would tell of the document.
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
    const address = facts === null || facts.limitedTo !== null ? null : textOrNull(facts.address);
    if (address !== null) closeAddress(state.hold("watch"), tx, address);
    // The member's call may not see every act that stops, so each bundle is written by the system's next run.
    for (const act of actsOver(state, document, address === null ? null : addressKey(address)))
      haltAct(state.hold(act.kind), tx, null, act.act, REMOVED);
    letGo(state, tx, document);
  };
