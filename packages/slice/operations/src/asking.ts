// What is kept of a watch or a request beside its act: its addresses, and what it asks of its source; written as it is
// made, brought into step with each move of it, and let go of with it.
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { type ActMove, addressKey, type FrequencySet, type StandingAct } from "@civicsmith/slice-standing-acts";
import type { RequestFields } from "../contract.ts";
import type { WatchFields } from "./looking.ts";
import { fieldsOf } from "./sight.ts";
import { type OperationsState, runIn } from "./state.ts";
import { ADDRESS, PUT_AWAY, SOURCE } from "./tables.ts";
import { jsonOrNull, written, writtenOrNull } from "./values.ts";

export const addressesOf = (state: OperationsState, act: string): readonly Row[] =>
  state.rows(sql`SELECT * FROM ${ADDRESS} WHERE act = ${act} ORDER BY place`);

/** The addresses a watch or a request asks, in the order tried. */
const addressesIn = (act: StandingAct): readonly string[] =>
  act.kind === "watch" ? [fieldsOf<WatchFields>(act).address] : fieldsOf<RequestFields>(act).addresses;

/** Writes what an act that was made asks, beside it. */
export function keepAsking(state: OperationsState, tx: Transaction, act: StandingAct): void {
  runIn(tx, sql`INSERT INTO ${SOURCE} (act, kind, project) VALUES (${act.act}, ${act.kind}, ${act.project})`);
  keepAddresses(state, tx, act);
}

/** Has an act's addresses here be those it names: written anew where any is another, and else only as it now writes
 *  them. */
// canon:zsck4k — A request's addresses are ordered fallbacks for its one document, never a list of documents
function keepAddresses(state: OperationsState, tx: Transaction, act: StandingAct): void {
  const addresses = addressesIn(act);
  const before = addressesOf(state, act.act).map(({ address_key }) => String(address_key));
  const isAnother = written(before) !== written(addresses.map(addressKey));
  if (isAnother) runIn(tx, sql`DELETE FROM ${ADDRESS} WHERE act = ${act.act}`);
  addresses.forEach((address, place) => {
    runIn(
      tx,
      isAnother
        ? sql`INSERT INTO ${ADDRESS} (act, place, address, address_key) VALUES (${act.act}, ${place}, ${address}, ${addressKey(address)})`
        : sql`UPDATE ${ADDRESS} SET address = ${address} WHERE act = ${act.act} AND place = ${place}`,
    );
  });
}

/** What follows from a move. Set going again, its fallbacks and its quiet looks begin anew. */
export function askingMoved(state: OperationsState, tx: Transaction, act: StandingAct, move: ActMove): void {
  if (move === "changed" || move === "set_going") keepAddresses(state, tx, act);
  if (move === "stopped" || move === "set_going")
    runIn(tx, sql`UPDATE ${SOURCE} SET resume = NULL WHERE act = ${act.act}`);
  if (move !== "set_going") return;
  runIn(tx, sql`UPDATE ${SOURCE} SET quiet = 0 WHERE act = ${act.act}`);
  runIn(tx, sql`UPDATE ${ADDRESS} SET fallback = NULL, fallback_asked = 0 WHERE act = ${act.act}`);
}

/** Takes a member's own words out of a watch's frequency, which its history keeps too. */
export function forgetReason(state: OperationsState, tx: Transaction, { act }: StandingAct): void {
  const own = jsonOrNull<FrequencySet>(state.row(sql`SELECT own FROM ${SOURCE} WHERE act = ${act}`)?.own);
  if (own?.why.reason !== "own_words") return;
  const without: FrequencySet = { ...own, why: { reason: "own_words", words: "" } };
  runIn(tx, sql`UPDATE ${SOURCE} SET own = ${writtenOrNull(without)} WHERE act = ${act}`);
}

const digestOf = (key: string): string => sha256(`address put away ${key}`);

/** Whether the project's members expunged all of a watch of an address, and none has asked for one since. */
export const isPutAway = (state: OperationsState, project: string, key: string): boolean =>
  state.row(sql`SELECT at FROM ${PUT_AWAY} WHERE project = ${project} AND digest = ${digestOf(key)}`) !== null;

/** Lets a project's address be watched again, as one of its members asks. */
export const takeBack = (tx: Transaction, project: string | null, key: string): void =>
  void runIn(tx, sql`DELETE FROM ${PUT_AWAY} WHERE project IS ${project} AND digest = ${digestOf(key)}`);

/** Keeps that a project's members ended a watch of an address, as a digest alone. */
// canon:0k5j2t — Only a member asks that a document be monitored, or no longer monitored
export function putAway(state: OperationsState, tx: Transaction, { kind, project, act }: StandingAct): void {
  if (kind !== "watch" || project === null) return;
  for (const { address_key } of addressesOf(state, act))
    runIn(
      tx,
      sql`INSERT OR REPLACE INTO ${PUT_AWAY} (project, digest, at) VALUES (${project}, ${digestOf(String(address_key))}, ${state.instant()})`,
    );
}
