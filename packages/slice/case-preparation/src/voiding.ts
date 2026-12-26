// How a prepared case comes to be void, written once and for good, and what becomes of its text, which no read gives from
// that instant.
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CaseMoved } from "@civicsmith/slice-case-checks";
import { type Ended, type Held, stateOf } from "./held.ts";
import { nextAct, runIn, type State } from "./state.ts";
import { CASE_TEXT, DEALT, ENDED } from "./tables.ts";
import { accept, json } from "./values.ts";

/** Writes that a case is void for good, by whose act where it was one, and clears its text by what `moved` tells of it,
 *  answering whether that is gone. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function writeVoid(
  state: State,
  tx: Transaction,
  held: Held,
  { why, findings }: Ended,
  by: Actor | null,
  moved: CaseMoved | null,
): boolean {
  insertVoid(state, tx, held, { why, findings }, by);
  return clearText(state, tx, held, moved);
}
function insertVoid(state: State, tx: Transaction, held: Held, { why, findings }: Ended, by: Actor | null): void {
  const { project } = held.draft;
  runIn(
    tx,
    sql`INSERT INTO ${ENDED} (project, preparation, became, act, causes, findings, by_actor, at) VALUES (${project}, ${held.preparation}, 'void', ${nextAct(state, tx, project)}, ${json(why)}, ${json(findings)}, ${by}, ${state.instant()}) ON CONFLICT DO NOTHING`,
  );
}

/** Where a prepared case stands, for what is told to a member or to the package that signs: as `stateOf`, and a void it
 *  finds is written for good before anyone is told of it, whatever is changed back later. Its text is the consumer's to
 *  clear. It opens a commit where it finds one, so it is never asked within another. */
// canon:4v8k5m — A held check is void as soon as anything it covered changes
export function toldOf(state: State, held: Held): ReturnType<typeof stateOf> {
  const found = stateOf(state, held);
  const { stands } = found;
  if (stands.is === "void" && held.ended === null)
    state.transact(null, held.draft.project, (tx) => accept(insertVoid(state, tx, held, stands, null)));
  return found;
}

/** Clears for good the text of a case that has its check no more, and answers whether it is gone; under a litigation
 *  hold, which is asked in this very turn, it is kept, unless something the text quotes was itself removed though the
 *  hold stood (rule: the text). What moved is asked before the commit is opened (`stateOf`), `null` where nobody can
 *  tell. */
// canon:6v3f9w — Nothing named in a litigation hold is purged
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function clearText(state: State, tx: Transaction, held: Held, moved: CaseMoved | null): boolean {
  const { project } = held.draft;
  if (state.isHeldBack(project, held.as.case) && moved?.expunged !== true) return false;
  dropText(tx, held);
  return true;
}
export function dropText(tx: Transaction, { draft: { project }, preparation }: Held): void {
  runIn(tx, sql`DELETE FROM ${CASE_TEXT} WHERE project = ${project} AND preparation = ${preparation}`);
  runIn(tx, sql`DELETE FROM ${DEALT} WHERE project = ${project} AND preparation = ${preparation}`);
}
