// What operations does as a document is expunged, in that very transaction: where the whole team could see it, its
// address is closed and every act that would fetch it is stopped; where it was limited, only the acts judged against it
// are. What stays names it no longer.

import { documentFacts } from "@civicsmith/intake-capture";
import { type DocumentForgetter } from "@civicsmith/intake-withholding";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Found } from "../contract.ts";
import { stop } from "./acting.ts";
import { close, keyOf } from "./address.ts";
import { type OperationsState, runIn } from "./state.ts";
import { ACT, ADDRESS, LOOK, RUN_LINK, RUN_PAGE, SWEPT } from "./tables.ts";
import { textOrNull, written } from "./values.ts";

const GONE: Found = { found: "indeterminate", why: "version_removed" };

/** The acts that stand over a document: of its address, and those judged against it. */
const actsOver = (state: OperationsState, document: string, key: string | null): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${ACT} WHERE state = 'standing' AND (against = ${document} OR act IN (SELECT act FROM ${ADDRESS} WHERE address_key = ${key})) ORDER BY seq`,
  );

function letGo(tx: Transaction, document: string): void {
  runIn(
    tx,
    sql`UPDATE ${LOOK} SET word = 'indeterminate', found = ${written(GONE)}, settled = 1, check_ms = NULL WHERE document = ${document} AND settled = 0`,
  );
  runIn(tx, sql`UPDATE ${LOOK} SET document = NULL WHERE document = ${document}`);
  runIn(tx, sql`UPDATE ${LOOK} SET against = NULL WHERE against = ${document}`);
  runIn(tx, sql`UPDATE ${ACT} SET against = NULL, against_key = NULL, watching = NULL WHERE against = ${document}`);
  runIn(tx, sql`UPDATE ${RUN_PAGE} SET document = NULL WHERE document = ${document}`);
  runIn(tx, sql`UPDATE ${RUN_LINK} SET document = NULL WHERE document = ${document}`);
  runIn(tx, sql`UPDATE ${SWEPT} SET document = NULL WHERE document = ${document}`);
}

// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const forgetterOf =
  (state: OperationsState): DocumentForgetter =>
  (open, document) => {
    const tx = state.join(open);
    const [facts = null] = documentFacts(state.given.capturing, [document]);
    // To close the address of a limited document, or to stop another's act for it, would tell of the document.
    // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
    const address = facts === null || facts.limitedTo !== null ? null : textOrNull(facts.address);
    const key = address === null ? null : keyOf(address);
    if (key !== null) close(state, tx, key);
    // The member's call may not see every act that stops, so each bundle is written by the system's next run.
    for (const act of actsOver(state, document, key))
      stop(state, tx, null, act, { by: null, reason: null, code: "document_removed" });
    letGo(tx, document);
  };
