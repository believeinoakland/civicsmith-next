// Asking for a check of an edition, by whatever changes what it is made from; and how far checking it has come.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { CheckOutcome, CheckTurn } from "../contract.ts";
import { checkedOf, type Edition, isChecking } from "./editions.ts";
import { marksOf } from "./findings.ts";
import { type HeldState, runIn } from "./state.ts";
import { CHECKING, EDITION, PROGRESS } from "./tables.ts";

/** Asks for an edition to be checked, anew where a check of it was under way, since what it is made from changed; and
 *  answers which asking that is. */
export function queueCheck(state: HeldState, tx: Transaction, edition: string): CheckTurn {
  const now = state.now();
  runIn(tx, sql`DELETE FROM ${PROGRESS} WHERE edition = ${edition}`);
  runIn(
    tx,
    sql`INSERT INTO ${CHECKING} (edition, since, tries, due) VALUES (${edition}, ${now}, 0, ${now}) ON CONFLICT (edition) DO UPDATE SET tries = 0, due = excluded.due`,
  );
  const [row] = runIn(tx, sql`UPDATE ${EDITION} SET asked = asked + 1 WHERE edition = ${edition} RETURNING asked`);
  if (row === undefined) throw new TypeError("import-keeping: a check asked for of an edition that is not held");
  return Number(row.asked) as CheckTurn;
}

/** How checking an edition stands: whether one waits or runs, and what the last that ended came to. */
export function outcomeOf(state: HeldState, edition: Edition): CheckOutcome {
  const checked = checkedOf(state, edition.id);
  return {
    waits: isChecking(state, edition),
    ended:
      checked === null ? null : { at: checked.at, turn: checked.turn as CheckTurn, marks: marksOf(state, edition.id) },
  };
}
