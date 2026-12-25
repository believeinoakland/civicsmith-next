// An address cut back: a paid result's holds what a member searched for, so an archive's copy and the team's receipt that
// name it go with it, and the two packages beneath cut back what they keep of it.
import { cutFetchedAddress, namesAddress, type PublicAddress } from "@civicsmith/intake-fetch";
import { cutHandOvers } from "@civicsmith/intake-member-sign-ins";
import { joinTransaction, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Attesting } from "../contract.ts";
import { AttestationsState, runIn } from "./state.ts";
import { ATTESTATION, TEAM_RECEIPT, WANTED } from "./tables.ts";

/** The host of a public address, whose form is one, without the `www.` that an archive may drop. */
const hostOf = (address: PublicAddress): string =>
  (/^https?:\/\/([^/:?#]+)/.exec(address)?.[1] ?? "").replace(/^www\d*\./, "");

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutAddress(attesting: Attesting, tx: Transaction, address: PublicAddress, kept: PublicAddress): void {
  const state = AttestationsState.of(attesting);
  const { fetching, signIns, store } = state;
  // The two are one but for the scheme.
  if (namesAddress(kept, address)) return;
  cutFetchedAddress(fetching, tx, address, kept);
  cutHandOvers(signIns, tx, address, kept);
  const own = joinTransaction(tx, store);
  /** Runs the statement over each text the rows hold, as `text`, that names the address, and answers what it returned. */
  const each = (held: Statement, statement: (text: string) => Statement) =>
    runIn(own, held).flatMap((row) => {
      const text = String(row.text);
      return namesAddress(text, address) ? runIn(own, statement(text)) : [];
    });
  // The host alone narrows the rows read, since a statement cannot compare addresses in their one form.
  const host = hostOf(address);
  const gone = each(
    sql`SELECT DISTINCT copy AS text FROM ${ATTESTATION} WHERE instr(lower(copy), ${host}) > 0`,
    (text) => sql`DELETE FROM ${ATTESTATION} WHERE copy = ${text} RETURNING capture, document`,
  );
  // A save whose copy went is held no more. It is owed again, for the address of another arrival that asked, which the
  // copy had spared; the consumer drops it where the document has none.
  for (const { capture = null, document = null } of gone)
    runIn(
      own,
      sql`UPDATE ${WANTED} SET state = 'owed', since = ${state.now()}, due = ${state.now()}, tries = 0 WHERE capture = ${capture} AND document = ${document} AND kind = 'archive_save' AND state = 'held' AND NOT EXISTS (SELECT 1 FROM ${ATTESTATION} WHERE capture = ${capture} AND document = ${document} AND copy IS NOT NULL)`,
    );
  each(
    sql`SELECT DISTINCT fetched_from AS text FROM ${TEAM_RECEIPT} WHERE instr(lower(fetched_from), ${host}) > 0`,
    (text) => sql`DELETE FROM ${TEAM_RECEIPT} WHERE fetched_from = ${text}`,
  );
}
