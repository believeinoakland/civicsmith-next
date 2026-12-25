// An address cut back: a paid result's holds what a member searched for, so everything kept under it here is kept under
// the shorter one, or not at all. It is found however it is spelled, and within an archive's address of its copy.
import type { Row, Statement, Transaction } from "@civicsmith/kernel-store";
import { joinTransaction, sql } from "@civicsmith/kernel-store";
import type { Fetching, PublicAddress } from "../contract.ts";
import { hostOf, inBothSchemes } from "./address.ts";
import { keyOf } from "./attempts.ts";
import { copyAt, filedAs, httpsForm } from "./memento.ts";
import { FetchState, runIn } from "./state.ts";
import { ATTEMPT, HAND_OVER, HELD_ADDRESS, HELD_INDEX_ROW, INDEX_READ, INDEX_ROW, REACH, VISIT } from "./tables.ts";

/** The form two addresses are compared in here, one for both schemes: either may have been kept of the one cut. */
const plain = (text: string): string => keyOf(httpsForm(text));

export function namesAddress(kept: string, address: PublicAddress): boolean {
  const copy = copyAt(kept);
  return plain(kept) === plain(address) || (copy !== null && filedAs(copy.original) === filedAs(address));
}

// The host alone narrows the rows read, since a statement cannot compare addresses in their one form.
const narrowing = (address: PublicAddress): string => hostOf(address).replace(/^www\d*\./, "");

/** Runs the statements over each text the rows hold, as `text`, that is the address. */
function each(
  tx: Transaction,
  held: Statement,
  is: (text: string) => boolean,
  statements: (text: string) => readonly Statement[],
): void {
  for (const row of runIn(tx, held)) {
    const text = String((row as Row).text);
    if (is(text)) for (const statement of statements(text)) runIn(tx, statement);
  }
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutFetchedAddress(
  fetching: Fetching,
  tx: Transaction,
  address: PublicAddress,
  kept: PublicAddress,
): void {
  if (plain(address) === plain(kept)) return;
  const own = joinTransaction(tx, FetchState.of(fetching).store);
  const [to, filed, host] = [keyOf(kept), filedAs(address), narrowing(address)];
  const names = (text: string): boolean => namesAddress(text, address);
  const isFiled = (text: string): boolean => filedAs(text) === filed;

  each(own, sql`SELECT DISTINCT address AS text FROM ${ATTEMPT} WHERE instr(address, ${host}) > 0`, names, (text) => [
    sql`UPDATE ${ATTEMPT} SET key = ${to}, address = ${kept}, moved_to = NULL WHERE address = ${text}`,
  ]);
  each(own, sql`SELECT DISTINCT moved_to AS text FROM ${ATTEMPT} WHERE instr(moved_to, ${host}) > 0`, names, (text) => [
    sql`UPDATE ${ATTEMPT} SET moved_to = NULL WHERE moved_to = ${text}`,
  ]);
  for (const either of inBothSchemes(address)) runIn(own, sql`DELETE FROM ${REACH} WHERE key = ${keyOf(either)}`);

  // An archive files an address under more spellings than one, and lists it under the folder it lies in too.
  each(own, sql`SELECT DISTINCT key AS text FROM ${INDEX_READ} WHERE instr(key, ${host}) > 0`, isFiled, (text) => [
    sql`DELETE FROM ${INDEX_READ} WHERE key = ${text}`,
    sql`DELETE FROM ${INDEX_ROW} WHERE key = ${text}`,
  ]);
  each(
    own,
    sql`SELECT DISTINCT original AS text FROM ${INDEX_ROW} WHERE instr(lower(original), ${host}) > 0`,
    isFiled,
    (text) => [sql`DELETE FROM ${INDEX_ROW} WHERE original = ${text}`],
  );
  // A document's index rows are of the address it was held from, which it is held from no more.
  each(own, sql`SELECT DISTINCT key AS text FROM ${HELD_ADDRESS} WHERE instr(key, ${host}) > 0`, names, (text) => [
    sql`DELETE FROM ${HELD_INDEX_ROW} WHERE document IN (SELECT document FROM ${HELD_ADDRESS} WHERE key = ${text})`,
    sql`DELETE FROM ${HELD_ADDRESS} WHERE key = ${text}`,
  ]);
  each(
    own,
    sql`SELECT DISTINCT original AS text FROM ${HELD_INDEX_ROW} WHERE instr(lower(original), ${host}) > 0`,
    isFiled,
    (text) => [sql`DELETE FROM ${HELD_INDEX_ROW} WHERE original = ${text}`],
  );

  each(own, sql`SELECT DISTINCT address AS text FROM ${VISIT} WHERE instr(address, ${host}) > 0`, names, (text) => [
    sql`DELETE FROM ${VISIT} WHERE address = ${text}`,
  ]);
  each(
    own,
    sql`SELECT DISTINCT served_from AS text FROM ${VISIT} WHERE instr(served_from, ${host}) > 0`,
    names,
    (text) => [sql`DELETE FROM ${VISIT} WHERE served_from = ${text}`],
  );
  each(
    own,
    sql`SELECT DISTINCT original AS text FROM ${VISIT} WHERE instr(lower(original), ${host}) > 0`,
    isFiled,
    (text) => [sql`DELETE FROM ${VISIT} WHERE original = ${text}`],
  );
}

// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function cutHandOvers(signIns: Fetching, tx: Transaction, address: PublicAddress, kept: PublicAddress): void {
  if (plain(address) === plain(kept)) return;
  const own = joinTransaction(tx, FetchState.of(signIns).store);
  const names = (text: string): boolean => namesAddress(text, address);
  each(
    own,
    sql`SELECT DISTINCT address AS text FROM ${HAND_OVER} WHERE instr(address, ${narrowing(address)}) > 0`,
    names,
    (text) => [sql`DELETE FROM ${HAND_OVER} WHERE address = ${text}`],
  );
}
