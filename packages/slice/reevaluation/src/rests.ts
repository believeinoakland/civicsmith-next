// Which question rests on what: every id that a leg of its live basis or of an accepted version names, and every
// published case that has it as a finding. The consumer writes a question's rows anew from what a look at it read, so
// they are never mended a row at a time; no answer to a call is told from them.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { FindingPublished } from "@civicsmith/slice-publication";
import { idsOf, type LegHeld } from "./found.ts";
import { runIn, type State } from "./state.ts";
import { NAMED, RESTS } from "./tables.ts";

/** How a question comes by an id: a leg names it, or it is a case published with the question as a finding. */
export type How = "leg" | "finding";

/** Writes what a question rests on, in place of what was written before. */
export function writeRests(
  tx: Transaction,
  question: string,
  legs: readonly LegHeld[],
  published: readonly FindingPublished[],
): void {
  const all = new Map<string, readonly [string, How]>();
  for (const { target } of legs) for (const id of idsOf(target)) all.set(`${id} leg`, [id, "leg"]);
  for (const { at } of published) all.set(`${at.case} finding`, [at.case, "finding"]);
  runIn(tx, sql`DELETE FROM ${RESTS} WHERE question = ${question}`);
  for (const [id, how] of all.values())
    runIn(tx, sql`INSERT INTO ${RESTS} (id, question, how) VALUES (${id}, ${question}, ${how})`);
}

/** Keeps what a question rests on or is about, though a leg on it be withdrawn since. A purge of one bundle is counted in
 *  a scope where it cleared a row alone (`purgesSoFar`), and what a question names is held in another. */
export function writeNamed(tx: Transaction, legs: readonly LegHeld[], about: readonly string[]): void {
  for (const id of new Set([...legs.flatMap(({ target }) => idsOf(target)), ...about]))
    runIn(tx, sql`INSERT INTO ${NAMED} (id) VALUES (${id}) ON CONFLICT DO NOTHING`);
}

/** The questions a move of any of these ids reaches, one step up and no further, in the order of their ids. */
// canon:byg757 — A cascade goes one hop
export function questionsOn(state: State, ids: readonly string[], how: How | null = null): readonly string[] {
  const found = new Set<string>();
  for (const id of new Set(ids))
    for (const row of state.rows(sql`SELECT question, how FROM ${RESTS} WHERE id = ${id}`))
      if (how === null || row.how === how) found.add(String(row.question));
  return [...found].sort();
}

/** The questions such a move reaches, with every question that rests on one of those: each may read weaker by it, however
 *  far up it stands. What is told of the higher ones is `lookAt`'s to judge. */
export function questionsAbove(state: State, ids: readonly string[]): readonly string[] {
  const all = new Set<string>();
  for (
    let next = questionsOn(state, ids);
    next.length > 0;
    next = questionsOn(state, next).filter((one) => !all.has(one))
  )
    for (const one of next) all.add(one);
  return [...all].sort();
}
